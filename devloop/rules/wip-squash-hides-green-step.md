---
pattern: wip-squash-hides-green-step
proposedAt: 2026-12-13T00:26:39Z
seen: 2
status: proposed
level: check,instruction,review
targets: scripts/check-history.mjs, scripts/check-history.test.ts, devloop/gates.json, devloop/agent.md, devloop/review.md
---
# Nenhuma tarefa sai com um commit `wip:` no seu intervalo, nem com o AI_LOG citando um hash que não está no histórico do branch

## Why
Ao retomar uma tarefa (FIX-FORWARD, RESUME ou entrega de outra máquina), a função `continue_wip` do harness (`/home/tiago/devloop/skills/devloop/scripts/loop.sh:777-801`) junta o trabalho anterior num único commit `wip: <tarefa> - previous work`. O teste vermelho e o código verde ficam no mesmo commit, e o AI_LOG continua citando os hashes antigos, que só existem em `origin/devloop/app/<tarefa>`. Isso custou a tentativa 003 da F06-T02 (o wip `49c4337` e o AI_LOG:290 citando `b6c6989` e `b531218`) e a tentativa da F07-T01 (o wip `c358447` e o AI_LOG:292 citando `4380a75`, `dcd548a` e `01c7be7`). A F06-T02 só passou na tentativa 004, quando o agente trouxe os commits de volta com `git cherry-pick` (`devloop/progress.md:285-287`). Esse aprendizado ficou no progress.md, e a F07-T01 não o leu. A causa está no harness, que fica fora deste repo. Por isso a regra do projeto precisa de um gate que reprove o erro antes da revisão, e não só da memória do agente.

## Apply
1. Criar `scripts/check-history.mjs`, em Node puro e sem dependências:
   - A base vem de `process.env.DEVLOOP_BASE`, que o harness passa a todo gate (`verify_run` em loop.sh:741). Sem essa variável, por exemplo no GitHub Actions, o script imprime `history: sem DEVLOOP_BASE, pulado` e sai com 0.
   - Regra 1: lista `git log --format='%h %s' $BASE..HEAD`. Se algum assunto começar com `wip:`, imprime `FAIL history: commit wip no intervalo da tarefa: <hash> <assunto>` e a correção: "refaça os passos reais com `git reset --hard $DEVLOOP_BASE` e `git cherry-pick` dos commits `test:` e `feat:` de `origin/devloop/<feature>/<tarefa>`, e cite no AI_LOG os hashes novos".
   - Regra 2: pega as linhas acrescentadas em `git diff $BASE..HEAD -- AI_LOG.md` (as que começam com `+`). Em cada uma, procura tokens com `/\b[0-9a-f]{7,40}\b/` que tenham pelo menos uma letra. Todo token que resolve para commit (`git cat-file -e <t>^{commit}`) e não passa em `git merge-base --is-ancestor <t> HEAD` vira `FAIL history: AI_LOG cita <t>, que não está no histórico deste branch`.
   - Sai com 1 se houver qualquer FAIL e com 0 se não houver.
2. Criar `scripts/check-history.test.ts` com o docblock `@jest-environment node`. Cada caso monta um repo git temporário em `os.tmpdir()` com `execFileSync('git', …)` e roda o script com `DEVLOOP_BASE` apontando para o commit base. Casos:
   - (a) `test: … (vermelho)` e depois `feat: …`, com o AI_LOG citando os dois hashes: sai com 0.
   - (b) um único `wip: X - previous work` com teste e código juntos: sai com 1, e a saída cita o hash do wip.
   - (c) os commits verdes num branch à parte, um wip no branch atual e o AI_LOG citando os hashes do branch à parte: sai com 1 e cita cada hash.
   - (d) o caso (c) corrigido com `git reset --hard base`, `git cherry-pick` dos dois commits e o AI_LOG trocado pelos hashes novos: sai com 0.
   - (e) sem `DEVLOOP_BASE`: sai com 0.
   Commitar o teste antes do script, como pede a regra do projeto. O teste tem de falhar sem o script e passar com ele.
3. Acrescentar no fim de `devloop/gates.json`, sem tocar nos outros gates: `{"name": "history", "command": "node scripts/check-history.mjs"}`. O gate fica sem `affected`/`affectedPaths`, para rodar em toda tentativa.
4. Em `devloop/agent.md`, na seção "When the prompt says", acrescentar uma linha depois de RESUME (é um arquivo protegido, então a mudança é feita na sessão, como ajuste de regra aprovado): "**FIX-FORWARD ou RESUME com um commit `wip: … previous work`**: o harness juntou os passos anteriores. Antes de qualquer outra coisa, substitua o wip pelos commits reais: `git reset --hard <base do wip>` e depois `git cherry-pick` só dos commits `test:` e `feat:` de `origin/devloop/<feature>/<tarefa>` (sem os `chore(devloop)`). Esta é a única exceção à regra de não reescrever o branch. Marque `claimed` de novo e cite no AI_LOG só hashes de `git log` deste branch. O gate `history` reprova o wip e o hash de fora."
5. Em `devloop/review.md`, acrescentar à lista do que bloqueia: "o intervalo tem commit `wip:`, o teste chega junto com o código num só commit, ou o AI_LOG cita hash que não está em `git log <DIFF>`."
6. Rodar `node scripts/check-history.mjs` com `DEVLOOP_BASE=8898fcf` sobre `49c4337` (o wip da F06-T02) e ver o FAIL. Rodar de novo com `DEVLOOP_BASE=be93070` sobre o branch corrigido da F07-T01 e ver o resultado verde.

## Acceptance
- `npx jest scripts/check-history.test.ts` passa nos cinco casos, e o commit do teste vem antes do commit do script.
- Num intervalo com um commit `wip:`, `node scripts/check-history.mjs` sai com 1 e imprime o hash e o assunto do wip.
- Se uma linha nova do AI_LOG cita um hash que existe no repo mas não é ancestral de HEAD, o script sai com 1 e cita esse hash.
- Depois de reset e cherry-pick, com o AI_LOG nos hashes novos, o script sai com 0.
- Sem `DEVLOOP_BASE`, o script sai com 0, e o CI do GitHub não muda.
- `devloop/gates.json` tem o gate `history` no fim, e os quatro gates de antes continuam iguais.
- `devloop/agent.md` traz a instrução de trocar o wip por cherry-pick, e `devloop/review.md` traz o item de bloqueio do wip e do hash de fora.
