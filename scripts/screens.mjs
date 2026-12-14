// npm run screens -- [nomes...] [--labels]
//
// Abre o app no Chrome (react-native-web, 390 × 844), roda as receitas de scripts/screens.recipes.mjs e salva
// em docs/prototype/app/ o print da tela (<nome>.png) e o lado a lado com o protótipo (<nome>-compare.png:
// protótipo à esquerda, app à direita, mesmo tamanho). Sem nomes, roda todas as receitas.
// --labels lista as labels de acessibilidade visíveis no fim de cada receita (para escrever passos novos).
//
// Chrome: CHROME_PATH, ou o primeiro que existir entre o do Linux (/usr/bin/google-chrome) e o do
// macOS (/Applications/Google Chrome.app). O playwright-core não baixa navegador.
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { chromium } from 'playwright-core';

import { chromePath } from './chrome.mjs';
import { RECIPES } from './screens.recipes.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SCREENS_DIR = join(ROOT, 'docs', 'prototype', 'screens');
const OUT_DIR = join(ROOT, 'docs', 'prototype', 'app');
const WIDTH = 390;
const HEIGHT = 844;
const GAP = 16;
/** Portas que outros serviços da VPS usam; o servidor do print nunca sobe nelas. */
const FORBIDDEN_PORTS = new Set([8081, 8095, 8097]);
const BUNDLE_TIMEOUT_MS = 5 * 60_000;
const STEP_TIMEOUT_MS = 20_000;

/** Conta de demonstração do mock, lida do próprio mock/core/db.ts para não ficar duas cópias. */
export function readDemoAccount(
  source = readFileSync(join(ROOT, 'mock', 'core', 'db.ts'), 'utf8'),
) {
  const read = (name) => {
    const match = source.match(new RegExp(`export const ${name} = '([^']+)'`));
    if (!match) throw new Error(`${name} não encontrado em mock/core/db.ts`);
    return match[1];
  };
  return { email: read('DEMO_EMAIL'), password: read('DEMO_PASSWORD') };
}

function freePort() {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => (FORBIDDEN_PORTS.has(port) ? resolve(freePort()) : resolve(port)));
    });
  });
}

function startExpoWeb(port) {
  const child = spawn('npx', ['expo', 'start', '--web', '--port', String(port)], {
    cwd: ROOT,
    // Grupo próprio: no fim, o sinal vai para o grupo pelo PID e derruba o Metro junto com o npx.
    detached: true,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, CI: '1', BROWSER: 'none', EXPO_NO_TELEMETRY: '1' },
  });
  let log = '';
  const keep = (chunk) => {
    log = (log + chunk.toString()).slice(-4000);
  };
  child.stdout.on('data', keep);
  child.stderr.on('data', keep);
  return { child, log: () => log };
}

function stopServer(child) {
  if (!child.pid || child.exitCode !== null) return;
  try {
    process.kill(-child.pid, 'SIGTERM');
  } catch {
    // o grupo já saiu
  }
}

async function waitForServer(url, server) {
  const deadline = Date.now() + BUNDLE_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (server.child.exitCode !== null) {
      throw new Error(`o expo start saiu (código ${server.child.exitCode}):\n${server.log()}`);
    }
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // ainda subindo
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`o servidor não respondeu em ${url}:\n${server.log()}`);
}

const byLabel = (page, label) =>
  page.locator(`[aria-label^="${label.replace(/"/g, '\\"')}"]:visible`).first();

async function runStep(page, step, account) {
  const [kind, value] = Object.entries(step)[0];
  switch (kind) {
    case 'login':
      await byLabel(page, 'Ir para a tela de entrar').click({ timeout: BUNDLE_TIMEOUT_MS });
      await byLabel(page, 'Seu e-mail').fill(account.email, { timeout: STEP_TIMEOUT_MS });
      await byLabel(page, 'Sua senha').fill(account.password, { timeout: STEP_TIMEOUT_MS });
      await byLabel(page, 'Entrar na conta').click({ timeout: STEP_TIMEOUT_MS });
      await byLabel(page, 'Entrar na conta').waitFor({
        state: 'detached',
        timeout: STEP_TIMEOUT_MS,
      });
      return;
    case 'tap':
      await byLabel(page, value).click({ timeout: STEP_TIMEOUT_MS });
      return;
    case 'fill':
      await byLabel(page, value[0]).fill(value[1], { timeout: STEP_TIMEOUT_MS });
      return;
    case 'wait':
      await byLabel(page, value).waitFor({ state: 'visible', timeout: STEP_TIMEOUT_MS });
      return;
    case 'gone':
      await byLabel(page, value).waitFor({ state: 'hidden', timeout: STEP_TIMEOUT_MS });
      return;
    case 'pause':
      await page.waitForTimeout(value);
      return;
    case 'xp':
      // mock/native.ts expõe a função só em desenvolvimento; espera o bundle carregar
      await page.waitForFunction(() => typeof globalThis.estudaDemoXp === 'function', null, {
        timeout: BUNDLE_TIMEOUT_MS,
      });
      await page.evaluate((xp) => globalThis.estudaDemoXp(xp), value);
      return;
    case 'streak':
      // mock/native.ts: põe o aluno de demonstração no streak dos protótipos (só em desenvolvimento)
      await page.waitForFunction(() => typeof globalThis.estudaDemoStreak === 'function', null, {
        timeout: BUNDLE_TIMEOUT_MS,
      });
      await page.evaluate((preset) => globalThis.estudaDemoStreak(preset), value);
      return;
    default:
      throw new Error(`passo desconhecido: ${kind}`);
  }
}

async function visibleLabels(page) {
  return page.$$eval('[aria-label]', (nodes) =>
    nodes
      .filter((node) => node.getClientRects().length > 0)
      .map((node) => node.getAttribute('aria-label')),
  );
}

/** Protótipo à esquerda, app à direita, os dois em 390 × 844, desenhados pelo próprio Chrome. */
async function compare(browser, prototypePng, appPng, outPath) {
  const page = await browser.newPage({ viewport: { width: WIDTH * 2 + GAP, height: HEIGHT } });
  const img = (png) =>
    `<img src="data:image/png;base64,${png.toString('base64')}" width="${WIDTH}" height="${HEIGHT}">`;
  await page.setContent(
    `<body style="margin:0;display:flex;gap:${GAP}px;background:#888">${img(prototypePng)}${img(appPng)}</body>`,
  );
  await page.waitForFunction(() => [...document.images].every((image) => image.complete));
  await page.screenshot({ path: outPath });
  await page.close();
}

async function runRecipe(browser, url, name, account, showLabels) {
  const recipe = RECIPES[name];
  const context = await browser.newContext({
    viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: 1,
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
  });
  const page = await context.newPage();
  try {
    await page.goto(url);
    // Na primeira abertura o Metro ainda monta o bundle web; com o cache frio, passa de um minuto.
    await page.locator('[aria-label]').first().waitFor({ timeout: BUNDLE_TIMEOUT_MS });
    for (const step of recipe.steps) await runStep(page, step, account);
    // As animações de entrada assentam antes do print.
    await page.waitForTimeout(600);
    if (showLabels) console.log(`  labels: ${JSON.stringify(await visibleLabels(page))}`);
    const appPath = join(OUT_DIR, `${name}.png`);
    const appPng = await page.screenshot({ path: appPath });
    const prototypePng = readFileSync(join(SCREENS_DIR, `${recipe.prototype}.png`));
    await compare(browser, prototypePng, appPng, join(OUT_DIR, `${name}-compare.png`));
  } catch (error) {
    // Se a página caiu, o print e as labels também falham: o erro que conta é o original.
    try {
      if (showLabels) console.log(`  labels: ${JSON.stringify(await visibleLabels(page))}`);
      writeFileSync(join(OUT_DIR, `${name}-failed.png`), await page.screenshot());
    } catch (captureError) {
      console.error(`  sem o print da falha: ${String(captureError)}`);
    }
    throw error;
  } finally {
    await context.close();
  }
}

async function main() {
  const args = process.argv.slice(2);
  const showLabels = args.includes('--labels');
  const asked = args.filter((arg) => !arg.startsWith('--'));
  const names = asked.length > 0 ? asked : Object.keys(RECIPES);
  const unknown = names.filter((name) => !RECIPES[name]);
  if (unknown.length > 0) {
    console.error(
      `Receita desconhecida: ${unknown.join(', ')}. Há: ${Object.keys(RECIPES).join(', ')}.`,
    );
    return 1;
  }

  mkdirSync(OUT_DIR, { recursive: true });
  const account = readDemoAccount();
  const port = await freePort();
  const url = `http://localhost:${port}`;
  console.log(`Subindo o app no navegador em ${url}…`);
  const server = startExpoWeb(port);
  const stop = () => stopServer(server.child);
  process.on('SIGINT', () => {
    stop();
    process.exit(130);
  });

  let browser;
  let failures = 0;
  try {
    await waitForServer(url, server);
    browser = await chromium.launch({
      executablePath: chromePath(),
      args: ['--no-sandbox'],
    });
    for (const name of names) {
      try {
        await runRecipe(browser, url, name, account, showLabels);
        console.log(
          `ok   ${name} (${RECIPES[name].prototype}) → docs/prototype/app/${name}-compare.png`,
        );
      } catch (error) {
        failures += 1;
        console.error(`FALHA ${name}: ${error instanceof Error ? error.message : error}`);
      }
    }
  } finally {
    await browser?.close();
    stop();
  }
  return failures > 0 ? 1 : 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().then(
    (code) => process.exit(code),
    (error) => {
      console.error(error);
      process.exit(1);
    },
  );
}
