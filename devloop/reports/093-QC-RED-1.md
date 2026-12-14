# Iteration 093 — QC-RED-1 — PASSED (worker srv2170663/w1)

- When: 2026-12-14T07:45:57Z
- Integration HEAD: 8ea0747

## Gates
```
PASS  typecheck         5s  npx tsc --noEmit  (queued 0s)
PASS  lint              7s  npx eslint . --max-warnings 0  (queued 0s)
PASS  unit             43s  npx jest --ci  (queued 0s)
PASS  format            3s  npx prettier --check .  (queued 0s)
verify: ALL GREEN (4 gates)
```
## Code review
**Veredito: PASS.** O conserto ataca a causa do vermelho e não enfraquece nenhum teste. O histórico, que barrou a tentativa anterior, agora está certo.

Não consegui rodar o Jest aqui, porque o comando pedia aprovação. A revisão é só de leitura. O "verde" vem do registro da tentativa (`verify --quick` GREEN, 113 arquivos de teste achados), não de uma execução minha.

- **Causa e conserto:** o worktree dos gates periódicos fica dentro de `.git/`, e o `jest-haste-map` 29.7 ignora todo caminho absoluto que tenha `/.git/`. Por isso o Jest dizia "No tests found". O mapa próprio (`scripts/jest-haste-map.js`) troca só o `_ignore`. Ele aplica o filtro de `.git`, `.hg` e `.sl` ao caminho relativo ao projeto e mantém no caminho absoluto o padrão do usuário e o `node_modules`.
- **Cache:** o `HasteMap.create` só chama `new` num mapa próprio e não prepara o cache. O construtor chama o `setupCachePath`, e o `build` espera essa preparação terminar. Conferi isso no código instalado.
- **Testes:** o primeiro teste falharia com o mapa padrão, que esconde o `src/a.test.ts` dentro de `.git/`. Ou seja, ele testa o comportamento de verdade. O segundo garante que a `.git` de dentro do projeto continua ignorada.
- **Histórico:** primeiro o teste vermelho (`ad51ed5`), depois o código (`6bccfb2`), depois a fila e o progresso (`ba09a4e`). Não há commit `wip`.
- **Config do Jest:** ela saiu do `package.json` para o `jest.config.js` sem perder nada. O `maxWorkers: '50%'` da F13-T08 foi junto, e as plataformas do preset `jest-expo` foram repetidas no `haste`.

Ficam três avisos, nenhum bloqueia:

1. No modo watch, o watcher ainda usa o padrão de fábrica, que ignora tudo dentro de `.git/`. Não afeta os gates, mas vale um comentário.
2. O teste cria pastas temporárias com `mkdtempSync` e não as apaga no fim.
3. A F13-T00 lista o `jest.config.js` em `touches` (`devloop/queue.json:1654`). Antes o arquivo não existia (aviso N0116, marcado como wontfix); agora existe, e o aviso pode ser revisto.

{"blocking": [], "nits": [{"file": "scripts/jest-haste-map.js", "line": 31, "rule": "consistência", "fix": "O modo watch (`watch()`) ainda passa ao watcher o `_options.ignorePattern` de fábrica, que tem as pastas de versão no caminho absoluto. Num projeto dentro de .git o watch não veria mudanças. Não afeta os gates; vale um comentário dizendo que o watch fica de fora."}, {"file": "scripts/jest-haste-map.test.ts", "line": 21, "rule": "limpeza de teste", "fix": "As pastas temporárias de mkdtempSync (projeto e cache) não são apagadas; apagar com fs.rmSync(..., { recursive: true, force: true }) num afterEach."}, {"file": "devloop/queue.json", "line": 1654, "rule": "touches", "fix": "Agora que o jest.config.js existe, o N0116 (wontfix) pode ser revisto: o touches da F13-T00 voltou a apontar para um arquivo real."}]}
REVIEW: PASS

## Browser QA
QA: SKIPPED (QA disabled)
