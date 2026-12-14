---
pattern: rebase-restores-stale-ailog
proposedAt: 2026-12-14T11:40:35Z
seen: 2
level: check,instruction
targets: .gitattributes, scripts/ailog-merge.test.ts, devloop/agent.md, CLAUDE.md
decidedBy: owner
decidedAt: 2026-12-14T11:42:57Z
story: RULE-rebase-restores-stale-ailog
status: applied
appliedAt: 2026-12-14T11:48:28Z
---
# Tire o `merge=union` do `AI_LOG.md` e trave isso com um teste, para que reescrever o AI_LOG gere conflito em vez de uma mistura silenciosa.

## Why
A linha `AI_LOG.md merge=union` do `.gitattributes` foi posta para que as linhas novas de cada tarefa não dessem conflito (progress.md:1072). Só que o union guarda as linhas dos dois lados. Quando uma tarefa reescreve a estrutura do arquivo, o rebase devolve a tabela velha junto com a nova, e não aparece conflito nenhum. Por isso a F14-T07 ficou vermelha duas vezes depois do rebase. O ramo tinha 248 e 249 linhas, sem a coluna "Recusado". Depois do rebase vieram 347 e 350 linhas, com a coluna de volta (reports 114 e 117), embora o revisor tivesse aprovado as duas vezes. A mesma mecânica explica as linhas duplicadas e o parágrafo velho que bloquearam a QC-06 (report 112).

## Apply
1. **Teste primeiro.** Crie `scripts/ailog-merge.test.ts` e faça um commit só com ele (`test: … (vermelho)`). O teste cobre três pontos:
   - Lê `.gitattributes` e falha se alguma linha aplicar `merge=union` a `AI_LOG.md` ou a `docs/ai-log-details.md`. Mensagem: "union mistura a tabela velha com a nova no rebase".
   - Lê `AI_LOG.md` e falha se houver mais de uma linha de cabeçalho de tabela que comece com `| Tarefa |`.
   - Lê `AI_LOG.md` e falha se alguma linha de tabela não vazia (começando com `|`, fora as linhas `|---`) aparecer duas vezes, igual, no arquivo. É a marca que o union deixa ao duplicar.

   Rode e veja o teste falhar no primeiro ponto, porque hoje o `.gitattributes` tem `AI_LOG.md merge=union` na linha 9.
2. **Correção.** Apague a linha 9 do `.gitattributes`. Deixe o union nos arquivos de registro do devloop, que só recebem linhas novas. Rode `npx jest scripts/ailog-merge.test.ts` e confira que fica verde. Se o segundo ou o terceiro ponto falhar no AI_LOG atual, tire a duplicata no mesmo commit e anote na seção "Erros do processo".
3. **Instrução.** Em `devloop/agent.md`, no item **MERGE CONFLICT**, acrescente uma linha: "No `AI_LOG.md`, mantenha a estrutura da base (colunas, seções, anexo) e acrescente só a linha da sua tarefa; nunca reponha linhas que a base tirou." O arquivo tem checksum, então essa mudança vem do autor, não de um worker.
4. Em `CLAUDE.md`, seção "Registro e limites", acrescente uma frase: "O `AI_LOG.md` não usa merge union: conflito nele se resolve à mão, guardando a estrutura da base; `scripts/ailog-merge.test.ts` confere."
5. **Ordem.** Faça essa mudança na integração antes da próxima tentativa da F14-T07. O Git lê o `.gitattributes` da árvore que está sendo rebaseada, então o próximo rebase já vai parar em conflito em vez de misturar as tabelas.

## Acceptance
- No histórico, `scripts/ailog-merge.test.ts` tem um commit vermelho próprio, que falha com o `.gitattributes` atual por causa do `AI_LOG.md merge=union`, antes do commit que tira a linha.
- Depois da correção, o `.gitattributes` não tem `merge=union` para `AI_LOG.md` nem para `docs/ai-log-details.md`, e o teste passa no gate `unit`.
- Recolocar `AI_LOG.md merge=union` deixa o teste vermelho de novo.
- Um `AI_LOG.md` com dois cabeçalhos `| Tarefa |`, ou com uma linha de tabela repetida igual, deixa o teste vermelho.
- `devloop/agent.md` (item MERGE CONFLICT) e `CLAUDE.md` (Registro e limites) trazem a regra de manter a estrutura da base no AI_LOG.
- A próxima tentativa da F14-T07 depois do rebase termina com o AI_LOG abaixo de 250 linhas e sem a coluna "Recusado", ou para num conflito explícito. Os testes de tamanho e de coluna não falham mais sem aviso.
