import { getStateFromPath } from '@react-navigation/native';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseAllDocuments } from 'yaml';

import { linking } from '@/app/linking';
import { texts } from '@/content/pt-BR';

import { DEMO_EMAIL, DEMO_PASSWORD } from '../mock/core/db';

// O Maestro não roda no Jest (pede emulador). Este teste prova que o fluxo do bloco em .maestro
// só usa o que existe no app: o appId do app.json, o link que abre o bloco, os textos de pt-BR.ts
// e a conta de demonstração do mock. Se um texto mudar no app, o teste quebra antes do Maestro.

type Command = Record<string, unknown> | string;
type Config = { appId: string };

const root = join(__dirname, '..');
const [configDoc, commandsDoc] = parseAllDocuments(
  readFileSync(join(root, '.maestro', 'block-flow.yaml'), 'utf8'),
);
const config = configDoc?.toJS() as Config;
const commands = (commandsDoc?.toJS() ?? []) as Command[];
const app = JSON.parse(readFileSync(join(root, 'app.json'), 'utf8')) as {
  expo: { scheme?: string; android?: { package?: string }; ios?: { bundleIdentifier?: string } };
};

/** Todos os comandos, com os de dentro de repeat. */
function flatten(list: Command[]): Command[] {
  return list.flatMap((command) => {
    if (typeof command === 'object' && 'repeat' in command) {
      const repeat = command.repeat as { commands: Command[] };
      return [command, ...flatten(repeat.commands)];
    }
    return [command];
  });
}
const all = flatten(commands);
const valuesOf = (name: string) =>
  all.flatMap((c) => (typeof c === 'object' && name in c ? [c[name]] : []));

/** Textos que o aluno pode ver: os fixos e os montados com valores de exemplo. */
function shownTexts(node: unknown): string[] {
  if (typeof node === 'string') return [node];
  if (typeof node === 'function') {
    const fn = node as (...args: unknown[]) => string;
    return [fn('A', 'texto'), fn(3, 5), fn(5, 5), fn(3)];
  }
  if (node && typeof node === 'object') return Object.values(node).flatMap(shownTexts);
  return [];
}
const known = shownTexts(texts);
const selectorText = (selector: unknown) =>
  typeof selector === 'string' ? selector : (selector as { text?: string; visible?: string }).text;

describe('E2E do fluxo do bloco no Maestro', () => {
  it('abre o app pelo appId de Android e iOS do app.json, com o estado limpo', () => {
    expect(config.appId).toBe(app.expo.android?.package);
    expect(config.appId).toBe(app.expo.ios?.bundleIdentifier);
    expect(commands[0]).toEqual({ launchApp: { clearState: true } });
  });

  it('entra com a conta de demonstração do mock', () => {
    expect(valuesOf('inputText')).toEqual([DEMO_EMAIL, DEMO_PASSWORD]);
  });

  it('abre o bloco por um link que o app leva à tela do bloco, com o próximo bloco do aluno', () => {
    const [link] = valuesOf('openLink') as string[];
    const prefix = `${app.expo.scheme}://`;
    expect(linking.prefixes).toContain(prefix);
    expect(link?.startsWith(prefix)).toBe(true);
    const state = linking.getStateFromPath?.(link!.slice(prefix.length), linking.config);
    const route = state?.routes.at(-1);
    expect(route?.name).toBe('Block');
    expect(route?.params).toEqual({ afterBlockId: null });
  });

  it('o link sem a parte do bloco segue o caminho padrão da navegação', () => {
    expect(linking.getStateFromPath?.('mapa', linking.config)).toEqual(
      getStateFromPath('mapa', linking.config),
    );
  });

  it('responde as 5 questões do bloco e chega ao resultado', () => {
    const repeat = all.find((c) => typeof c === 'object' && 'repeat' in c) as {
      repeat: { times: number };
    };
    expect(repeat.repeat.times).toBe(5);
    expect(valuesOf('tapOn').map(selectorText)).toEqual(
      expect.arrayContaining([texts.block.confirm, texts.block.next, texts.block.toResult]),
    );
    // o baú abre antes da primeira questão (F13-T04b)
    expect(valuesOf('tapOn').map(selectorText)).toEqual(
      expect.arrayContaining([texts.chest.open, 'Pegar o pergaminho \\d']),
    );
    expect(valuesOf('assertVisible').map(selectorText)).toEqual(
      expect.arrayContaining([texts.result.totalLabel]),
    );
    expect(valuesOf('tapOn').at(-1)).toBe(texts.result.backToTrail);
    expect(valuesOf('assertVisible').at(-1)).toBe(texts.map.title);
  });

  it('cada texto tocado ou esperado existe em pt-BR.ts (o Maestro lê o texto como regex)', () => {
    const selectors = [
      ...valuesOf('tapOn'),
      ...valuesOf('assertVisible'),
      ...valuesOf('extendedWaitUntil').map((w) => (w as { visible: unknown }).visible),
    ].map(selectorText);
    expect(selectors.length).toBeGreaterThan(5);
    for (const selector of selectors) {
      const pattern = new RegExp(`^(?:${selector})$`);
      expect({ selector, found: known.some((text) => pattern.test(text)) }).toEqual({
        selector,
        found: true,
      });
    }
  });
});
