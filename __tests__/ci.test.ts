import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

type Step = {
  run?: string;
  uses?: string;
  env?: Record<string, string>;
  with?: Record<string, unknown>;
};
type Workflow = {
  on: Record<string, unknown>;
  jobs: Record<string, { steps: Step[] }>;
};

const workflow = parse(
  readFileSync(join(__dirname, '..', '.github', 'workflows', 'ci.yml'), 'utf8'),
) as Workflow;
const steps = Object.values(workflow.jobs).flatMap((job) => job.steps);
const runs = steps.map((step) => step.run ?? '');
/** O passo `npm test`, usado pelos testes de cobertura e de memória. */
const testStep = steps.find((step) => (step.run ?? '').startsWith('npm test'));

describe('CI no GitHub Actions', () => {
  it('roda em push e em pull request', () => {
    expect(Object.keys(workflow.on)).toEqual(expect.arrayContaining(['push', 'pull_request']));
  });

  it('baixa o histórico inteiro e as tags, que o teste dos hashes do AI_LOG lê', () => {
    const checkout = steps.find((step) => step.uses?.startsWith('actions/checkout@'));

    expect(checkout?.with?.['fetch-depth']).toBe(0);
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
    expect(testStep).toBeDefined();
    expect(testStep?.run?.split(' ')).toEqual(expect.arrayContaining(['--ci', '--coverage']));
  });

  // O runner do GitHub tem pouca memória: sem limite, o npm test estourou o heap (exit 134).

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

  it('o limite de src/domain é 95% em cada métrica, para uma baixa ser notada', () => {
    expect(domain).toEqual({ statements: 95, branches: 95, functions: 95, lines: 95 });
  });
});

describe('Memória dos workers no jest.config.js', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const config = require('../jest.config.js') as {
    workerIdleMemoryLimit?: string | number;
    maxWorkers?: string | number;
  };

  it('define workerIdleMemoryLimit, para reciclar o worker que acumula memória', () => {
    const limit = config.workerIdleMemoryLimit;
    // um número positivo (bytes ou fração da memória) ou um texto como '512MB'
    if (typeof limit === 'number') expect(limit).toBeGreaterThan(0);
    else expect(limit).toMatch(/^[1-9]\d*(KB|MB|GB|%)$/);
  });

  it('mantém o maxWorkers local em 50%', () => {
    expect(config.maxWorkers).toBe('50%');
  });
});
