---
pattern: prototype-copy-overrides-spec-tiebreak
proposedAt: 2026-12-13T23:15:59Z
seen: 2
status: proposed
level: spec,instruction,review,check
targets: docs/SDD.md, docs/prototype/README.md, CLAUDE.md, devloop/review.md, src/content/pt-BR.test.ts, src/features/block/screens/ResultScreen.test.tsx
---
# Copie do protótipo o texto da tela, mas nunca uma regra de negócio nem um valor: todo texto que afirma uma regra (desempate, limites) ou mostra um número (próximo baú) vem da spec e do domínio, e o teste cobre o caso de borda.

## Why
Hoje `docs/SDD.md:117` e `docs/prototype/README.md:5` só aceitam uma diferença com o protótipo quando ele contradiz uma regra do `CLAUDE.md` (contraste, 48 dp, labels). O `CLAUDE.md` (Design) manda copiar os "textos". Por isso o agente copiou o texto do protótipo ao pé da letra, mesmo onde ele contradiz a spec. Na F13-T08, `tieShort` e `tieSteps` prometeram desempate por "mais acertos", contra `SDD.md:60`, `DATA-API.md:349` e `compareRanking`. Na F13-T06, "baú N+1 liberado" saiu de `chest + 1` sem limite e prometeu o baú 6 depois do último. As duas tentativas foram perdidas inteiras na revisão.

## Apply
1. **Spec** (`docs/SDD.md:117` e `docs/prototype/README.md:5`): trocar "Diferença só onde o protótipo contradiz uma regra do `CLAUDE.md`" por "Diferença só onde o protótipo contradiz uma regra do `CLAUDE.md`, a spec (`SDD.md`, `DATA-API.md`) ou os dados que a API manda. O protótipo é exemplo visual: texto que descreve uma regra segue a spec, e número que aparece na tela vem do domínio ou do servidor, nunca do exemplo do protótipo."
2. **Instrução** (`CLAUDE.md`, seção Design, logo depois do item de fidelidade), com estas palavras: "Texto que afirma uma regra (desempate, pontos, limites, o que libera o quê) segue a spec, não o protótipo. Texto com um número que muda (baú N, posição, contagens) recebe um valor calculado em função pura do domínio, que trata a borda (último baú, sem próximo, zero). A diferença com o protótipo vai para o AI_LOG."
3. **Revisão** (`devloop/review.md`): o agente não pode editar este arquivo, porque ele tem checksum. Quem aplica é o humano. Na lista "Block only for real problems", acrescentar: "- copy in `src/content/pt-BR.ts` that states a business rule different from the spec, or shows a computed value (next chest, rank, counts) without a test at its boundary (last item, none, zero); the prototype's wording never overrides the spec."
4. **Check** (testes de regressão para os dois casos que já aconteceram; o lint não consegue barrar isso de forma geral):
   - Em `src/content/pt-BR.test.ts` (novo), conferir que os textos de desempate do ranking (`tieShort` e cada item de `tieSteps`) não contêm `/acerto/i` e mencionam a ordem de chegada (`/primeiro|chegou/i`). O teste fica vermelho com o texto copiado do protótipo e verde com o texto da spec.
   - Em `src/features/block/screens/ResultScreen.test.tsx`, renderizar o resultado com `chest: 5` (último baú do mapa) e conferir que nenhum texto bate com `/baú 6/i` e que o botão mostra o texto sem baú liberado (por exemplo "Voltar ao mapa"). O teste fica vermelho com `chest + 1` sem limite e verde quando o próximo baú vem de uma função do domínio que devolve `null` no último.
   - Commitar os testes antes da correção, como `test: … (vermelho)`, e confirmar que falham pelo motivo certo.

## Acceptance
- `docs/SDD.md` e `docs/prototype/README.md` dizem que a spec e os dados da API valem mais que o texto do protótipo.
- O `CLAUDE.md` (Design) tem a regra sobre texto de regra e número calculado, com caso de borda.
- O `devloop/review.md` tem o item que bloqueia texto de regra contrário à spec e valor calculado sem teste de borda.
- `pt-BR.test.ts` falha com "mais acertos" em `tieShort` ou `tieSteps` e passa com "quem chegou primeiro".
- `ResultScreen.test.tsx` falha quando o resultado do baú 5 mostra "baú 6" e passa quando mostra o texto sem próximo baú.
- `npm test`, lint e typecheck verdes.
