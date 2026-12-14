import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

type Step = { run?: string; uses?: string };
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
        'npm test -- --ci',
      ]),
    );
  });
});
