# Iteration 092 — QC-RED-1 — FAILED: red (work discarded) (worker srv2170663/w1)

- When: 2026-12-14T07:41:35Z
- Integration HEAD: f1ca7b1

## Gates
```
PASS  typecheck         5s  npx tsc --noEmit  (queued 0s)
PASS  lint              6s  npx eslint . --max-warnings 0  (queued 0s)
PASS  unit             46s  npx jest --ci  (queued 0s)
PASS  format            3s  npx prettier --check .  (queued 0s)
verify: ALL GREEN (4 gates)
```
## Code review
**Veredito: FAIL.** O conserto em si está certo, mas o histórico desta branch quebra a regra de teste primeiro.

**O conserto**
- A causa foi achada na raiz. O worktree dos gates periódicos fica dentro de `.git/`, e o jest-haste-map ignora todo caminho absoluto que tenha `/.git/`. Por isso o Jest não achava nenhum teste ali.
- O mapa próprio do Jest (`scripts/jest-haste-map.js`) passa a filtrar `.git` só pelo caminho relativo ao projeto. Assim a `.git` de dentro do projeto continua ignorada.
- O conflito do `package.json` foi resolvido mantendo as duas intenções: a config foi para o `jest.config.js` e o `maxWorkers: '50%'` da F13-T08 foi junto.
- Nenhum teste foi enfraquecido, e `--passWithNoTests` foi recusado.
- O teste novo monta um projeto dentro de uma pasta `.git` e confere duas coisas: que o teste é achado e que a `.git` interna continua ignorada. Com o bug, ele falharia.

**O que bloqueia: o histórico**
- A branch tem só dois commits: `a7e92fc wip: QC-RED-1 - previous work`, que junta o teste, o mapa, o `jest.config.js`, o `package.json` e os registros num commit só, e a resolução do conflito por cima.
- O commit vermelho `e9819ca` e o verde `185cd05` existem só em `origin/devloop/app/QC-RED-1`. Conferi que `e9819ca` não está no histórico de HEAD.
- O CLAUDE.md pede que o commit do teste venha antes do commit da regra, com histórico real e sem squash.
- O `AI_LOG.md` e o `devloop/progress.md` citam `e9819ca` → `185cd05` como prova de teste primeiro, mas esses hashes não estão nesta branch. A F13-T08 foi barrada antes exatamente por isso.

**Nits (não bloqueiam)**
- O comentário no topo de `scripts/jest-haste-map.js` ainda diz que o mapa é ligado no `package.json`. Agora é no `jest.config.js`.
- O `_ignore` passa o caminho relativo também para o `ignorePattern` do usuário. Se um dia entrar um `modulePathIgnorePatterns` com `<rootDir>`, ele deixa de pegar. Hoje o projeto não usa essa chave, então não há efeito.

{"blocking": [{"file": "scripts/jest-haste-map.test.ts", "line": 1, "rule": "CLAUDE.md Regras: teste primeiro, o commit do teste vem antes do commit da regra; histórico real, sem squash", "problem": "A branch tem o teste, o mapa do Jest, o jest.config.js e o package.json num único commit 'wip: QC-RED-1 - previous work' (a7e92fc). Os commits vermelho e verde citados no AI_LOG.md e no devloop/progress.md (e9819ca → 185cd05) existem só em origin/devloop/app/QC-RED-1 e não estão no histórico de HEAD. Não há prova na branch de que o teste veio antes e estava vermelho.", "fix": "Refazer a branch a partir de 5e772bb em commits separados: primeiro só scripts/jest-haste-map.test.ts, conferido vermelho; depois scripts/jest-haste-map.js, jest.config.js (com maxWorkers '50%') e package.json; por fim os registros. Atualizar os hashes no AI_LOG.md e no devloop/progress.md para os commits reais da branch. Pode partir de e9819ca/185cd05 ou separar por arquivo com git checkout <wip> -- <testes>, como na F13-T08."}], "nits": [{"file": "scripts/jest-haste-map.js", "line": 1, "rule": "comentário desatualizado", "fix": "Trocar 'config haste.hasteMapModulePath no package.json' por 'no jest.config.js'."}, {"file": "scripts/jest-haste-map.js", "line": 25, "rule": "robustez", "fix": "O ignorePattern do usuário (modulePathIgnorePatterns, que usa caminho absoluto) passa a receber o caminho relativo. Hoje não há nenhum; se entrar um, testar o caminho absoluto contra o padrão do usuário e só o relativo contra VCS_DIRECTORIES."}]}
REVIEW: FAIL

## Browser QA
