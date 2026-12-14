# Iteration 120 — RULE-rebase-restores-stale-ailog — PASSED (worker srv2170663/w2)

- When: 2026-12-14T11:48:25Z
- Integration HEAD: aaf03c0

## Gates
```
PASS  typecheck         5s  npx tsc --noEmit  (queued 0s)
PASS  lint              6s  npx eslint . --max-warnings 0  (queued 0s)
PASS  unit             56s  npx jest --ci  (queued 0s)
PASS  format            3s  npx prettier --check .  (queued 0s)
verify: ALL GREEN (4 gates)
```
## Code review
**Revisão da RULE-rebase-restores-stale-ailog: aprovada, sem bloqueio.**

A mudança faz o que a regra `devloop/rules/rebase-restores-stale-ailog.md` pede:

- **Teste primeiro:** o commit `016ee60` traz só `scripts/ailog-merge.test.ts` e vem antes do commit que tira a linha. O teste cobre os três pontos da regra: o `merge=union` no `AI_LOG.md` e no `docs/ai-log-details.md`, o cabeçalho `| Tarefa |` repetido e a linha de tabela repetida igual. A mensagem de erro é a que a regra pede.
- **Correção:**
  - A linha `AI_LOG.md merge=union` saiu do `.gitattributes`, e o union continua nos arquivos de registro do devloop.
  - O cabeçalho da tabela de erros do Mac era igual ao da tabela da VPS e virou `| # (Mac) |`. O caso ficou anotado no AI_LOG.
- **Instrução:** o `CLAUDE.md` ganhou a frase da regra em "Registro e limites".
- **`devloop/agent.md` sem mudança:** está certo. O arquivo tem checksum, e a própria regra diz que essa linha vem do autor. Está registrado nas notas da fila e no AI_LOG, então essa parte continua com você.
- **Escopo:** só os arquivos que a regra pede, mais o AI_LOG e a fila.

**O que eu não confirmei:** o jest e um script Python que procurava linhas repetidas pediram aprovação, e eu não rodei nenhum dos dois. Conferi à mão que:
- o `AI_LOG.md` tem um único cabeçalho `| Tarefa |`;
- as duas linhas da F13-T12b são diferentes (uma diz "commit seguinte", a outra `6c80ce1`), então não contam como repetidas.

Não conferi as linhas repetidas no arquivo inteiro. Para o verde do gate, conto com o "quick gates verdes" das notas do worker.

**Ajustes pequenos (não bloqueiam):**
- `unionLinesFor` só reconhece o nome exato do arquivo. Um padrão como `/AI_LOG.md merge=union` ou `*.md merge=union` passaria sem aviso.
- O arquivo de teste exporta funções. Elas ficariam melhor num módulo à parte, ou sem `export`.

{"blocking": [], "nits": [{"file": "scripts/ailog-merge.test.ts", "line": 18, "rule": "teste que prova a regra", "fix": "Reconhecer também padrões de .gitattributes que alcançam o AI_LOG (ex.: '/AI_LOG.md', '*.md'), por exemplo pedindo ao git: `git check-attr merge -- AI_LOG.md docs/ai-log-details.md`."}, {"file": "scripts/ailog-merge.test.ts", "line": 11, "rule": "convenção", "fix": "Tirar o `export` das funções auxiliares do arquivo .test.ts, ou movê-las para um módulo em scripts/ se forem reaproveitadas."}]}
REVIEW: PASS

## Browser QA
QA: SKIPPED (QA disabled)
