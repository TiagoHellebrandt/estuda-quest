import { readFileSync } from 'fs';
import { join } from 'path';

// O `merge=union` guarda as linhas dos dois lados. Quando uma tarefa reescreve a estrutura do AI_LOG, o rebase
// devolvia a tabela velha junto com a nova, sem conflito (F14-T07, reports 114 e 117; QC-06, report 112).
// Estas funções acham a marca que o union deixa; o teste as aplica aos arquivos reais do repo.

const ROOT = join(__dirname, '..');
const LOG_FILES = ['AI_LOG.md', 'docs/ai-log-details.md'];

export function unionLinesFor(gitattributes: string, files: readonly string[]): string[] {
  return gitattributes
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '' && !line.startsWith('#'))
    .filter((line) => {
      const [pattern, ...attrs] = line.split(/\s+/);
      return files.includes(pattern) && attrs.includes('merge=union');
    });
}

export function taskHeaders(log: string): string[] {
  return log.split('\n').filter((line) => line.startsWith('| Tarefa |'));
}

export function repeatedTableRows(log: string): string[] {
  const seen = new Set<string>();
  const repeated = new Set<string>();
  for (const line of log.split('\n')) {
    const row = line.trimEnd();
    if (!row.startsWith('|') || row.startsWith('|---') || row.replace(/[|\s]/g, '') === '')
      continue;
    if (seen.has(row)) repeated.add(row);
    seen.add(row);
  }
  return [...repeated];
}

const read = (file: string) => readFileSync(join(ROOT, file), 'utf8');

describe('unionLinesFor', () => {
  it('acha a linha que põe union no AI_LOG e deixa os registros do devloop', () => {
    const attrs = 'devloop/progress.md merge=union\nAI_LOG.md merge=union\n';
    expect(unionLinesFor(attrs, LOG_FILES)).toEqual(['AI_LOG.md merge=union']);
  });

  it('não acusa nada quando o AI_LOG não tem union', () => {
    expect(unionLinesFor('devloop/progress.md merge=union\n', LOG_FILES)).toEqual([]);
  });
});

describe('taskHeaders e repeatedTableRows', () => {
  it('acham dois cabeçalhos | Tarefa | e a linha repetida igual', () => {
    const log = [
      '| Tarefa | Teste primeiro |',
      '|---|---|',
      '| F01-T01 | `aaa` |',
      '| Tarefa | Teste primeiro |',
      '|---|---|',
      '| F01-T01 | `aaa` |',
    ].join('\n');
    expect(taskHeaders(log)).toHaveLength(2);
    expect(repeatedTableRows(log)).toEqual(['| Tarefa | Teste primeiro |', '| F01-T01 | `aaa` |']);
  });

  it('não acusam um log com um cabeçalho e linhas distintas', () => {
    const log = ['| Tarefa | Teste |', '|---|---|', '| F01-T01 | a |', '| F01-T02 | b |'].join(
      '\n',
    );
    expect(taskHeaders(log)).toHaveLength(1);
    expect(repeatedTableRows(log)).toEqual([]);
  });
});

describe('AI_LOG sem merge union', () => {
  it('o .gitattributes não aplica merge=union ao AI_LOG.md nem ao docs/ai-log-details.md', () => {
    const lines = unionLinesFor(read('.gitattributes'), LOG_FILES);
    if (lines.length > 0) {
      throw new Error(
        `union mistura a tabela velha com a nova no rebase: tire do .gitattributes ${lines.join(', ')}`,
      );
    }
  });

  it('o AI_LOG.md tem um único cabeçalho | Tarefa |', () => {
    expect(taskHeaders(read('AI_LOG.md'))).toHaveLength(1);
  });

  it('nenhuma linha de tabela do AI_LOG.md aparece duas vezes igual', () => {
    expect(repeatedTableRows(read('AI_LOG.md'))).toEqual([]);
  });
});
