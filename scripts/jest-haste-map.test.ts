/**
 * @jest-environment node
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// O worktree dos gates periódicos do devloop fica dentro de `.git/` (ex.: `.git/devloop/app/periodic-wt`).
// O jest-haste-map ignora todo caminho absoluto com `/.git/`, e o Jest não achava nenhum teste ali.
// O mapa do projeto só ignora `.git` dentro da pasta do projeto.

type HasteMapInstance = {
  build: () => Promise<{ hasteFS: { getAllFiles: () => string[] } }>;
};
type HasteMapClass = new (options: Record<string, unknown>) => HasteMapInstance;

// eslint-disable-next-line @typescript-eslint/no-require-imports
const ProjectHasteMap = require('./jest-haste-map.js') as HasteMapClass;

// as pastas temporárias de cada teste (projeto e cache), apagadas no fim
const temporary: string[] = [];
const tempDir = (prefix: string): string => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  temporary.push(dir);
  return dir;
};

afterEach(() => {
  temporary.splice(0).forEach((dir) => fs.rmSync(dir, { recursive: true, force: true }));
});

function projectInsideGitDir(): string {
  const base = tempDir('haste-');
  const rootDir = path.join(base, '.git', 'devloop', 'app', 'periodic-wt');
  fs.mkdirSync(path.join(rootDir, 'src'), { recursive: true });
  fs.mkdirSync(path.join(rootDir, '.git', 'objects'), { recursive: true });
  fs.writeFileSync(path.join(rootDir, 'src', 'a.test.ts'), 'export {};\n');
  fs.writeFileSync(path.join(rootDir, '.git', 'objects', 'b.ts'), 'export {};\n');
  return rootDir;
}

async function filesFound(rootDir: string): Promise<string[]> {
  const map = new ProjectHasteMap({
    id: 'qc-red-1',
    rootDir,
    roots: [rootDir],
    extensions: ['ts'],
    platforms: [],
    maxWorkers: 1,
    useWatchman: false,
    resetCache: true,
    cacheDirectory: tempDir('haste-cache-'),
  });
  const { hasteFS } = await map.build();
  return hasteFS.getAllFiles().map((file) => path.relative(rootDir, file));
}

describe('mapa de arquivos do Jest', () => {
  it('acha os testes de um projeto que fica dentro de uma pasta .git', async () => {
    const rootDir = projectInsideGitDir();
    expect(await filesFound(rootDir)).toContain(path.join('src', 'a.test.ts'));
  });

  it('continua ignorando a pasta .git de dentro do projeto', async () => {
    const rootDir = projectInsideGitDir();
    expect(await filesFound(rootDir)).not.toContain(path.join('.git', 'objects', 'b.ts'));
  });
});
