import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { citedHashes, pairHashes, replaceHashes, sharedPairs } from './ailog-hashes.mjs';

// O merge do devloop refaz os commits da tarefa sobre a base nova: o hash muda e o assunto fica. O script acha
// o commit do ramo pelo assunto e pela data de autor; se a data também mudou, basta o assunto ser único no ramo.

const onBranch = (hash: string, subject: string, authorDate: string) => ({
  hash,
  full: `${hash}${'0'.repeat(40 - hash.length)}`,
  subject,
  authorDate,
});

const BRANCH = [
  onBranch('aaaaaaa', 'test: [F01-T01] - prova a regra (vermelho)', '1797000000'),
  onBranch('bbbbbbb', 'feat: [F01-T01] - regra', '1797000100'),
  onBranch('ccccccc', 'chore: registros', '1797000200'),
  onBranch('ddddddd', 'chore: registros', '1797000200'),
];

describe('pairHashes', () => {
  it('troca o hash fora do ramo pelo do commit com o mesmo assunto e a mesma data de autor', () => {
    const cited = [
      {
        hash: '1111111',
        subject: 'test: [F01-T01] - prova a regra (vermelho)',
        authorDate: '1797000000',
      },
    ];

    expect(pairHashes(cited, BRANCH)).toEqual({
      replacements: { '1111111': 'aaaaaaa' },
      unpaired: [],
    });
  });

  it('não mexe em hash que já está no ramo nem em hash das tags evidence/*', () => {
    const cited = [
      { hash: 'bbbbbbb', subject: 'feat: [F01-T01] - regra', authorDate: '1797000100' },
      // mesmo assunto e data de um commit do ramo, mas guardado numa tag: fica como está
      {
        hash: '2222222',
        subject: 'test: [F01-T01] - prova a regra (vermelho)',
        authorDate: '1797000000',
        tagged: true,
      },
    ];

    expect(pairHashes(cited, BRANCH)).toEqual({ replacements: {}, unpaired: [] });
  });

  it('troca o hash com outra data de autor quando o assunto é único no ramo', () => {
    const cited = [
      { hash: '3333333', subject: 'feat: [F01-T01] - regra', authorDate: '1797009999' },
    ];

    expect(pairHashes(cited, BRANCH)).toEqual({
      replacements: { '3333333': 'bbbbbbb' },
      unpaired: [],
    });
  });

  it('lista, sem trocar, o hash com outra data e assunto repetido no ramo', () => {
    const cited = [{ hash: '7777777', subject: 'chore: registros', authorDate: '1797009999' }];

    expect(pairHashes(cited, BRANCH)).toEqual({ replacements: {}, unpaired: ['7777777'] });
  });

  it('lista, sem trocar, o hash com a mesma data e outro assunto', () => {
    const cited = [{ hash: '4444444', subject: 'feat: outra coisa', authorDate: '1797000100' }];

    expect(pairHashes(cited, BRANCH)).toEqual({ replacements: {}, unpaired: ['4444444'] });
  });

  it('lista o hash de um commit que não está no repositório (sem assunto nem data)', () => {
    expect(pairHashes([{ hash: '5555555' }], BRANCH)).toEqual({
      replacements: {},
      unpaired: ['5555555'],
    });
  });

  it('não escolhe no chute quando dois commits do ramo servem de par', () => {
    const cited = [{ hash: '6666666', subject: 'chore: registros', authorDate: '1797000200' }];

    expect(pairHashes(cited, BRANCH)).toEqual({ replacements: {}, unpaired: ['6666666'] });
  });
});

describe('sharedPairs', () => {
  it('lista os hashes citados diferentes que viram o mesmo hash do ramo, para alguém conferir', () => {
    const replacements = { '1111111': 'aaaaaaa', '8888888': 'aaaaaaa', '3333333': 'bbbbbbb' };

    expect(sharedPairs(replacements)).toEqual([{ hash: 'aaaaaaa', cited: ['1111111', '8888888'] }]);
  });

  it('não lista nada quando cada hash do ramo vem de um citado só', () => {
    expect(sharedPairs({ '1111111': 'aaaaaaa', '3333333': 'bbbbbbb' })).toEqual([]);
  });
});

describe('citedHashes e replaceHashes', () => {
  const text = [
    '| `1111111` (vermelho) → `2222222` (verde) | de novo `1111111`, só de dígitos `7072100` |',
    'tag evidence/F01-T01-red, uuid 123e4567-e89b-12d3-a456-426614174000, `decada`, `#1111111`',
  ].join('\n');

  it('acha cada hash citado entre crases uma vez só', () => {
    expect(citedHashes(text)).toEqual(['1111111', '2222222', '7072100']);
  });

  it('troca todas as citações do hash e deixa o resto do texto igual', () => {
    expect(replaceHashes(text, { '1111111': 'aaaaaaa' })).toBe(
      text.replaceAll('`1111111`', '`aaaaaaa`'),
    );
  });
});

// A tabela do devloop fica curta: uma ou duas frases por célula e o detalhe em docs/ai-log-details.md.
describe('AI_LOG.md enxuto, com o detalhe no anexo', () => {
  const ROOT = join(__dirname, '..');
  const DETAILS = join(ROOT, 'docs', 'ai-log-details.md');
  const aiLog = readFileSync(join(ROOT, 'AI_LOG.md'), 'utf8');

  /** Âncora como o GitHub gera do título: minúsculas, sem pontuação, espaço vira hífen. */
  const slug = (heading: string) =>
    heading
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N} _-]/gu, '')
      .replace(/ /g, '-');

  const devloopRows = () => {
    const section = aiLog.split(/^## Implementação pelo devloop$/m)[1] ?? '';
    const body = section.split(/^## /m)[0];
    return body
      .split('\n')
      .filter((line) => line.startsWith('|') && !/^\|[-| ]+\|$/.test(line))
      .map((line) => line.slice(1, -1).split(/(?<!\\)\|/));
  };

  it('tem a tabela do devloop', () => {
    expect(devloopRows().length).toBeGreaterThan(50);
  });

  it('nenhuma célula da tabela do devloop passa de 300 caracteres', () => {
    const long = devloopRows()
      .flat()
      .map((cell) => cell.trim())
      .filter((cell) => cell.length > 300)
      .map((cell) => `${cell.length}: ${cell.slice(0, 60)}`);

    expect(long).toEqual([]);
  });

  it('todo link para docs/ai-log-details.md aponta para uma âncora que existe lá', () => {
    const links = [...aiLog.matchAll(/\(docs\/ai-log-details\.md#([^)\s]+)\)/g)].map((m) => m[1]);
    expect(links.length).toBeGreaterThan(50);
    expect(existsSync(DETAILS)).toBe(true);

    const anchors = new Set(
      [...readFileSync(DETAILS, 'utf8').matchAll(/^#{1,6} (.+)$/gm)].map((m) => slug(m[1])),
    );
    expect(links.filter((anchor) => !anchors.has(decodeURIComponent(anchor)))).toEqual([]);
  });

  it('a tabela não tem a coluna Recusado', () => {
    expect(devloopRows()[0].map((cell) => cell.trim())).not.toContain('Recusado');
  });

  it('o AI_LOG fica abaixo de 250 linhas', () => {
    expect(aiLog.trimEnd().split('\n').length).toBeLessThan(250);
  });
});

// O que o AI_LOG e o anexo citam tem de existir para quem clona o repositório. No CI, isso pede o histórico
// inteiro (fetch-depth: 0).
describe('hashes e tabelas do AI_LOG e do anexo', () => {
  const ROOT = join(__dirname, '..');
  const read = (file: string) => readFileSync(join(ROOT, file), 'utf8');
  const git = (...args: string[]) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' });
  const lines = (output: string) => output.split('\n').filter(Boolean);

  it('todo hash citado é ancestral de HEAD ou alvo de uma tag evidence/*', () => {
    const reachable = lines(git('rev-list', 'HEAD'));
    const targets = lines(git('tag', '--list', 'evidence/*')).map((tag) =>
      git('rev-parse', `${tag}^{commit}`).trim(),
    );
    const known = [...reachable, ...targets];
    const hashes = citedHashes(`${read('AI_LOG.md')}\n${read('docs/ai-log-details.md')}`);

    expect(hashes.length).toBeGreaterThan(100);
    expect(hashes.filter((hash) => !known.some((full) => full.startsWith(hash)))).toEqual([]);
  });

  it('a tabela dos erros do Mac não tem linha em branco no meio', () => {
    // uma linha em branco encerra a tabela em Markdown: o que vem depois dela vira texto solto
    const table = read('docs/ai-log-details.md')
      .split(/\n\s*\n/)
      .find((block) => block.startsWith('| # (Mac) |'));

    expect(table?.match(/^\| M\d+/gm)).toEqual([1, 2, 3, 4, 5, 6, 7, 8].map((n) => `| M${n}`));
  });
});
