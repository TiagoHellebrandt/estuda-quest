import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

type Step = { run?: string; uses?: string; env?: Record<string, string> };
type Workflow = {
  on: Record<string, unknown>;
  jobs: Record<string, { steps: Step[] }>;
};

const workflow = parse(
  readFileSync(join(__dirname, '..', '.github', 'workflows', 'ci.yml'), 'utf8'),
) as Workflow;
const runs = Object.values(workflow.jobs)
  .flatMap((job) => job.steps)
  .map((step) => step.run ?? '');

describe('CI no GitHub Actions', () => {
  it('roda em push e em pull request', () => {
    expect(Object.keys(workflow.on)).toEqual(expect.arrayContaining(['push', 'pull_request']));
  });

  it('instala pelo lockfile e roda lint, typecheck, formatação e testes', () => {
    expect(runs).toEqual(
      expect.arrayContaining([
        'npm ci',
        'npm run lint',
        'npm run typecheck',
        'npx prettier --check .',
      ]),
    );
  });

  it('roda os testes com cobertura, para o relatório sair no log', () => {
    const testStep = runs.find((run) => run.startsWith('npm test'));
    expect(testStep).toBeDefined();
    expect(testStep?.split(' ')).toEqual(expect.arrayContaining(['--ci', '--coverage']));
  });

  // O runner do GitHub tem pouca memória: sem limite, o npm test estourou o heap (exit 134).
  const testStep = Object.values(workflow.jobs)
    .flatMap((job) => job.steps)
    .find((step) => (step.run ?? '').startsWith('npm test'));

  it('limita os workers do Jest no passo de testes', () => {
    const match = /--maxWorkers[= ](\d+)/.exec(testStep?.run ?? '');
    expect(match).not.toBeNull();
    expect(Number(match?.[1])).toBeGreaterThanOrEqual(1);
    expect(Number(match?.[1])).toBeLessThanOrEqual(2);
  });

  it('dá memória ao Node no passo de testes (NODE_OPTIONS com --max-old-space-size)', () => {
    const options = `${testStep?.env?.NODE_OPTIONS ?? ''} ${testStep?.run ?? ''}`;
    expect(options).toMatch(/--max-old-space-size=\d+/);
  });
});

type Thresholds = Record<
  string,
  { statements?: number; branches?: number; functions?: number; lines?: number }
>;

describe('Limite de cobertura no jest.config.js', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const config = require('../jest.config.js') as { coverageThreshold?: Thresholds };
  const domain = Object.entries(config.coverageThreshold ?? {}).find(
    ([path]) => path.replace(/^\.\//, '').replace(/\/$/, '') === 'src/domain',
  )?.[1];

  it('tem coverageThreshold para src/domain', () => {
    expect(domain).toBeDefined();
  });

  it('cada métrica de src/domain pede pelo menos 80%', () => {
    for (const key of ['statements', 'branches', 'functions', 'lines'] as const) {
      expect(domain?.[key]).toBeGreaterThanOrEqual(80);
    }
  });
});

describe('Memória dos workers no jest.config.js', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const config = require('../jest.config.js') as {
    workerIdleMemoryLimit?: string | number;
    maxWorkers?: string | number;
  };

  it('define workerIdleMemoryLimit, para reciclar o worker que acumula memória', () => {
    expect(config.workerIdleMemoryLimit).toBeDefined();
  });

  it('mantém o maxWorkers local em 50%', () => {
    expect(config.maxWorkers).toBe('50%');
  });
});
