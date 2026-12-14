// npm run ailog:hashes
//
// O merge do devloop refaz os commits da tarefa sobre a base nova, e o hash citado no AI_LOG.md deixa de estar
// no ramo. Este script troca cada um pelo hash curto do par no ramo: o commit com o mesmo assunto e a mesma
// data de autor ou, se a data mudou, o único commit do ramo com aquele assunto. Não mexe em hash que já é
// ancestral de HEAD nem em hash das tags evidence/*. Hash sem par fica como está e é listado, e também os
// citados diferentes que viram o mesmo hash do ramo, para alguém conferir. Só lê o git e reescreve o AI_LOG.md.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** O AI_LOG cita commit sempre entre crases. */
const CITED = /`([0-9a-f]{7,40})`/g;

export const citedHashes = (text) => [...new Set([...text.matchAll(CITED)].map((m) => m[1]))];

/**
 * cited: { hash, subject?, authorDate?, tagged? } (sem assunto e data quando o commit não está no repositório).
 * branch: { hash, full, subject, authorDate } de cada commit do ramo.
 */
export function pairHashes(cited, branch) {
  const replacements = {};
  const unpaired = [];
  for (const { hash, subject, authorDate, tagged } of cited) {
    // primeiro o ramo, depois a tag: assim a contagem "no ramo / em tag" do AI_LOG sai na mesma ordem
    if (branch.some((commit) => commit.full.startsWith(hash)) || tagged) continue;
    const sameSubject = subject ? branch.filter((commit) => commit.subject === subject) : [];
    const sameDate = sameSubject.filter((commit) => commit.authorDate === authorDate);
    const pairs = sameDate.length ? sameDate : sameSubject;
    if (pairs.length === 1) replacements[hash] = pairs[0].hash;
    else unpaired.push(hash);
  }
  return { replacements, unpaired };
}

/** Os hashes do ramo que recebem mais de um hash citado: o casamento pelo assunto pode juntar dois. */
export function sharedPairs(replacements) {
  const byTarget = new Map();
  for (const [cited, hash] of Object.entries(replacements)) {
    byTarget.set(hash, [...(byTarget.get(hash) ?? []), cited]);
  }
  return [...byTarget]
    .filter(([, cited]) => cited.length > 1)
    .map(([hash, cited]) => ({ hash, cited }));
}

export const replaceHashes = (text, replacements) =>
  text.replace(CITED, (match, hash) => (replacements[hash] ? `\`${replacements[hash]}\`` : match));

const git = (...args) =>
  execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

/** null quando o commit não está no repositório (nunca foi publicado, por exemplo). */
function readCommit(hash) {
  try {
    const [full, authorDate, subject] = git('log', '-1', '--format=%H%n%at%n%s', hash, '--').split(
      '\n',
    );
    return { full, authorDate, subject };
  } catch {
    return null;
  }
}

function main() {
  const file = join(git('rev-parse', '--show-toplevel'), 'AI_LOG.md');
  const text = readFileSync(file, 'utf8');
  const branch = git('log', '--format=%h%x00%H%x00%at%x00%s', 'HEAD')
    .split('\n')
    .map((line) => {
      const [hash, full, authorDate, subject] = line.split('\0');
      return { hash, full, authorDate, subject };
    });
  const tags = git('tag', '--list', 'evidence/*').split('\n').filter(Boolean);
  const tagged = new Set(tags.length ? git('rev-list', ...tags).split('\n') : []);

  const cited = citedHashes(text).map((hash) => {
    const commit = readCommit(hash);
    return commit ? { ...commit, hash, tagged: tagged.has(commit.full) } : { hash };
  });
  const { replacements, unpaired } = pairHashes(cited, branch);

  writeFileSync(file, replaceHashes(text, replacements));
  console.log(`${cited.length} hashes citados, ${Object.keys(replacements).length} trocados.`);
  if (unpaired.length) console.log(`Sem par no ramo (${unpaired.length}): ${unpaired.join(', ')}`);
  for (const { hash, cited: from } of sharedPairs(replacements)) {
    console.log(`Conferir: ${from.join(', ')} viraram o mesmo ${hash}`);
  }
}

if (process.argv[1]?.endsWith('ailog-hashes.mjs')) main();
