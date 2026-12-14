import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { texts } from '@/content/pt-BR';

const root = join(__dirname, '..');
const readme = readFileSync(join(root, 'README.md'), 'utf8');

const TITLE = '## Requisito → onde está → teste';
const REQUIREMENTS = [
  'Pontos',
  'Streak',
  'Missões',
  'Ranking',
  'Dica ao errar',
  'Offline com idempotência',
  'Token e refresh',
  'Zod',
  'Feature flag',
  'Acessibilidade',
  'Error Boundary',
  'Skeleton',
];

/** Linhas da tabela de requisitos, sem o cabeçalho e o separador. */
function tableRows(markdown: string): string[][] {
  const section = markdown.split(`${TITLE}\n`)[1]?.split('\n## ')[0] ?? '';
  return section
    .split('\n')
    .filter((line) => line.startsWith('|'))
    .slice(2)
    .map((line) =>
      line
        .split('|')
        .slice(1, -1)
        .map((cell) => cell.trim()),
    );
}

/** Arquivo da raiz citado só pelo nome, como `ADR.md` ou `jest.config.js`. */
const ROOT_FILE = /^[\w.-]+\.[a-z]{2,4}$/i;

/** Caminhos citados numa célula: entre crases ou como destino de link, em pasta ou na raiz. */
const paths = (cell: string): string[] =>
  [...cell.matchAll(/`([^`]+)`|\]\(([^)#]+)\)/g)]
    .map((match) => match[1] ?? match[2] ?? '')
    .filter((text) => text.includes('/') || ROOT_FILE.test(text));

const missingPaths = (rows: string[][]): string[] =>
  rows.flatMap((row) => row.flatMap(paths)).filter((path) => !existsSync(join(root, path)));

const rows = tableRows(readme);

describe('README de entrega: tabela requisito → código → teste', () => {
  it('tem uma linha para cada item dos requisitos', () => {
    const names = rows.map(([name]) => name);
    expect(names).toEqual(expect.arrayContaining(REQUIREMENTS));
  });

  it('cada linha aponta um arquivo de src/ e um arquivo de teste', () => {
    const incomplete = rows.filter(([, code = '', test = '']) => {
      const hasCode = paths(code).some((path) => path.startsWith('src/'));
      const hasTest = paths(test).some((path) => /\.test\.tsx?$/.test(path));
      return !hasCode || !hasTest;
    });
    expect(rows.length).toBeGreaterThan(0);
    expect(incomplete).toEqual([]);
  });

  it('todo caminho citado existe no repositório', () => {
    expect(rows.length).toBeGreaterThan(0);
    expect(missingPaths(rows)).toEqual([]);
  });

  it('a conferência acusa um caminho que não existe', () => {
    const fake = tableRows(
      `${TITLE}\n\n| a | b | c |\n|---|---|---|\n| X | \`src/nao-existe.ts\` | [t](src/nada.test.ts) |\n`,
    );
    expect(missingPaths(fake)).toEqual(['src/nao-existe.ts', 'src/nada.test.ts']);
  });

  it('a conferência também vê um arquivo da raiz citado só pelo nome', () => {
    const fake = tableRows(
      `${TITLE}\n\n| a | b | c |\n|---|---|---|\n| X | \`ADR.md\` e \`NAO-EXISTE.md\` | \`uuid\` |\n`,
    );
    expect(missingPaths(fake)).toEqual(['NAO-EXISTE.md']);
  });
});

/** Trecho da seção "Como demonstrar", até a próxima seção. */
const demoSection = readme.split('## Como demonstrar\n')[1]?.split('\n## ')[0] ?? '';
const panelLine =
  demoSection.split('\n\n').find((paragraph) => paragraph.includes('Painel de falhas')) ?? '';

describe('README de entrega: Como demonstrar', () => {
  it('diz onde abre o painel de falhas, com os títulos que têm o toque longo no código', () => {
    // WelcomeScreen: onLongPress no título do passo; MapScreen: onTitleLongPress no GameHeader.
    expect(panelLine).toContain(texts.welcome.steps[0]!.title);
    expect(panelLine).toContain(texts.map.title);
    expect(panelLine).not.toContain(`"${texts.appName}"`);
  });

  it('cita a conta de demonstração do mock e o que cada chave do painel mostra', () => {
    expect(demoSection).toContain('npm ci');
    expect(demoSection).toContain('npx expo start');
    expect(demoSection).toContain('aluno@estudaquest.test');
    [
      'Erro 500 depois de gravar',
      'Token vence na 3ª resposta',
      'Missões inválidas da IA',
      'Dica para no meio',
      'Dica com JSON quebrado',
      'Simular sem internet',
      'Troca de posição no ranking',
    ].forEach((key) => expect(demoSection).toContain(key));
  });
});

/** Trecho da seção "Protótipo × app", até a próxima seção. */
const gallerySection = (markdown: string): string =>
  markdown.split('## Protótipo × app\n')[1]?.split('\n## ')[0] ?? '';

/** Imagens da galeria, cada uma com a linha que vem logo depois dela. */
const galleryImages = (section: string): { path: string; next: string }[] => {
  const lines = section.split('\n');
  return lines.flatMap((line, index) => {
    const path = /^!\[[^\]]*\]\(([^)]+)\)$/.exec(line.trim())?.[1];
    if (path === undefined) return [];
    const next = lines.slice(index + 1).find((after) => after.trim() !== '') ?? '';
    return [{ path, next: next.trim() }];
  });
};

const missingImages = (images: { path: string }[]): string[] =>
  images.map(({ path }) => path).filter((path) => !existsSync(join(root, path)));

describe('README de entrega: galeria protótipo × app', () => {
  const images = galleryImages(gallerySection(readme));

  it('mostra de 6 a 9 lados a lados de docs/prototype/app/', () => {
    expect(images.length).toBeGreaterThanOrEqual(6);
    expect(images.length).toBeLessThanOrEqual(9);
    images.forEach(({ path }) =>
      expect(path).toMatch(/^docs\/prototype\/app\/[a-z-]+-compare\.png$/),
    );
  });

  it('toda imagem citada na galeria existe', () => {
    expect(missingImages(images)).toEqual([]);
  });

  it('cada imagem tem uma linha do que difere de propósito', () => {
    images.forEach(({ next }) => expect(next).toMatch(/^De propósito: \S/));
  });

  it('a conferência acusa uma imagem que não existe', () => {
    const fake = galleryImages(
      gallerySection(
        '## Protótipo × app\n\n![x](docs/prototype/app/nada-compare.png)\n\nDe propósito: x\n',
      ),
    );
    expect(missingImages(fake)).toEqual(['docs/prototype/app/nada-compare.png']);
  });
});

/** Seção da cobertura, até a próxima seção. */
const coverageSection = readme.split('## Cobertura dos testes\n')[1]?.split('\n## ')[0] ?? '';

describe('README de entrega: cobertura dos testes', () => {
  const jestConfig = jest.requireActual<{
    coverageThreshold: Record<string, Record<string, number>>;
  }>('../jest.config.js');
  const limits = Object.values(jestConfig.coverageThreshold['./src/domain/'] ?? {});

  it('mostra a cobertura de src/domain e a total, com data e commit medido', () => {
    expect(coverageSection).toContain('src/domain');
    expect(coverageSection).toContain('Total');
    expect(coverageSection).toMatch(/\d{2}\/\d{2}\/\d{4}/);
    expect(coverageSection).toMatch(/commit `[0-9a-f]{7}`/);
  });

  it('cita o mesmo limite de src/domain que o jest.config.js cobra no CI', () => {
    const [limit] = limits;
    expect(limits).toEqual([limit, limit, limit, limit]);
    expect(coverageSection).toContain(`O CI barra \`src/domain\` abaixo de ${limit}%`);
  });
});
