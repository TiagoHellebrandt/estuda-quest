# AI_LOG

- **Ferramentas:** Claude Code (modelo Claude Opus 5.5), com acesso ao Chrome, e Claude Design para os protótipos.
- **Pedidos:** 14 principais, o do trabalho no Mac e as tarefas do devloop (96 linhas na tabela).
- **Erros e recusas:** 21 erros numerados, 8 do Mac (M1 a M8) e os de cada tarefa. As recusas estão abaixo.
- **Grave 1:** as telas saíram fora do protótipo ([erro 21](#erros-e-invenções-da-ia)).
- **Grave 2:** a IA propôs mostrar a dica antes de o aluno errar, contra o PDF ([erro 15](#erros-e-invenções-da-ia)).
- **Grave 3:** o app dizia "Confirmado pelo servidor" para resposta recusada ([F13-T04](#implementação-pelo-devloop)).
- **Recusei** cortar os recursos sociais e gerar a dica em tempo real ([por quê](#o-que-foi-recusado-e-por-quê)).
- **A IA recusou** ampliar o `touches` de dentro do loop, usar `--passWithNoTests` e mexer em tarefas fechadas na fila.
- **Histórico:** o ramo tem 13 commits `wip`; o que houve com cada um está em [Erros do processo](#erros-do-processo).

Registro escrito pela IA durante o trabalho e revisado por mim, Tiago.

O texto inteiro de cada prompt e de cada tarefa está no anexo [docs/ai-log-details.md](docs/ai-log-details.md).

## Prompts principais

| # | Quando | O que pedi |
|---|---|---|
| [1](docs/ai-log-details.md#prompt-1) | 11/12/2026 | Ler o PDF do case, extrair do site e da Play Store o design system em tokens JSON, criar o repositório e começar este registro. |
| [2](docs/ai-log-details.md#prompt-2) | 11/12/2026 | Conferir de novo o design system, sem contornar o bloqueio antirrobô do app.estuda.com, criar o `CLAUDE.md` e mostrar o design system de forma visual. |
| [3](docs/ai-log-details.md#prompt-3) | 11/12/2026 | Escrever a spec completa, esperar a minha aprovação de cada etapa, preparar as tarefas do devloop com o teste antes da regra e usar o Expo SDK que traz o React Native 0.81. |
| [4](docs/ai-log-details.md#prompt-4) | 11/12/2026, Claude Design | Protótipos: telas de alto nível, com várias opções de personagem e animação, o personagem andando até a fase e as questões em cartas que abrem como modal. |
| [5](docs/ai-log-details.md#prompt-5) | 11/12/2026, Claude Design | Protótipos: ajustes, porque a caminhada parecia de lado, o termo devia ser o do PDF e faltavam telas. |
| [6](docs/ai-log-details.md#prompt-6) | 11/12/2026, Claude Design | Protótipos: trocar as caixas de correio por um mapa lo-fi visto de cima com baús e pergaminhos. |
| [7](docs/ai-log-details.md#prompt-7) | 11/12/2026, Claude Design | Protótipos: o personagem tampa os olhos quando o aluno digita a senha. |
| [8](docs/ai-log-details.md#prompt-8) | 11/12/2026, Claude Design | Protótipos: revisar contra o PDF como designer de produto e simular usuários reais para achar travas. Resultado: 6 travas corrigidas. |
| [9](docs/ai-log-details.md#prompt-9) | 11/12/2026, Claude Design | Protótipos: mostrar as telas da pergunta e tratar quem sai do app para colar. |
| [10](docs/ai-log-details.md#prompt-10) | 11/12/2026, Claude Code | Antes do push, uma avaliação crítica por um subagente novo, sem o contexto da conversa, no papel de avaliador técnico da Estuda. Resultado: nota 6 de 10. |
| [11](docs/ai-log-details.md#prompt-11) | 12/12/2026, Claude Code | Repetir a revisão com um subagente novo, com o texto completo do PDF como critério. Resultado: nota 6,5 de 10 e nove ajustes aprovados. |
| [12](docs/ai-log-details.md#prompt-12) | 12/12/2026, Claude Code | Dar push, passar os nomes de arquivo para o inglês, salvar o SDD e o contrato aprovados e começar o devloop pela F01, com teste primeiro. |
| [13](docs/ai-log-details.md#prompt-13) | 13/12/2026, Claude Code, fora do devloop | Integrar os PRs #2 a #4 do Mac, resolver os conflitos e o CI vermelho e corrigir o teste que fazia o CI passar dos 15 minutos. |
| [14](docs/ai-log-details.md#prompt-14) | 13/12/2026, Claude Code, fora do devloop | Por voz, ao ver no Expo Go que as telas não seguiam o protótipo: ajustar as telas e o SDD. Resultado: a fase F13 (erro 21). |

## Erros e invenções da IA

| # | O que aconteceu | Como foi percebido | Correção |
|---|---|---|---|
| 1 | A IA chutou nomes de pacote para achar o app na Play Store (`com.estuda.app`, `com.estuda`, `br.com.estuda`, `com.estudacom`). Nenhum existe. | A loja devolveu 404 nos quatro. | O pacote certo, `br.com.estudavest`, foi confirmado pelo link no próprio site. |
| 2 | O filtro que a IA usou para baixar os prints da loja deixou de fora o da tela de questão, o mais importante para o case. As medidas iam sair sem ele. | Ao abrir a página no Chrome, apareceu um print que não estava entre os baixados. | Print incluído; alternativa, letra e botão foram medidos nele. |
| 3 | O design system dizia que "não deu para medir animação" e trazia 250 ms e uma curva escolhidos pela IA. | Na revisão, o CSS do site mostrou a transição declarada em centenas de elementos. | 300 ms com `ease`, como observado. |
| 4 | Raio do chip registrado como 6. | Nova medição nos prints deu 8,9. | Raio 10, igual a botão e cartão; altura de 44 incluída. |
| 5 | A folha visual usava raio 20, do cartão do site, nos cartões da base, que deveria seguir o app. | O cartão do app mede de 8,4 a 10,1. | Tokens separados: `cartaoApp` 10 e `cartaoJogo` 20. |
| 6 | Os fundos verde e vermelho foram anotados como se fossem de certo e errado no site, e as 13 cores de disciplina ficaram de fora. | No site eles são os fundos de Biologia e Português. | Origem corrigida, cores de disciplina incluídas e proibidas nas alternativas. |
| 7 | Faltava dizer que o app dos prints usa Roboto e que a tela de questão tem fundo branco. | Prints abertos em tamanho cheio. | Os dois registrados; a fonte virou decisão para eu aprovar. |
| 8 | A folha visual tinha os valores copiados à mão, sem ligação com os tokens. | Revisão do HTML. | `generate_preview.py` monta a folha a partir dos tokens e confere os contrastes. |
| 9 | No protótipo, as telas de pergunta ficaram escondidas atrás do baú. | Eu, ao revisar o protótipo. | Seção "Pergunta" com os 10 estados visíveis sem jogar (prompt 9). |
| 10 | As trilhas do mapa eram diagonais e não combinavam com a caminhada em 4 direções. | Eu, ao revisar o protótipo. | Trilhas retas em grade ([ADR](ADR.md), em "Extras"). |
| 11 | Este registro dizia que todos os erros tinham sido percebidos pela própria IA. | Eu, ao revisar o registro. | Atribuição corrigida, erro por erro. |
| 12 | Oito cores do app, tiradas de pixel de print, estavam marcadas como `observado`, e raios arredondados de 8,4 a 8,9 para 10 como `aproximado`. | Revisão isolada (prompt 10). | Cores como `aproximado` e raios como `derivado`. |
| 13 | O chip tinha 44 de altura, abaixo da área de toque de 48 que o próprio `CLAUDE.md` exige. | Revisão isolada (prompt 10). | Chip com 48. |
| 14 | A borda da alternativa (`#DCDCDC`) dava 1,37 no branco, e o gerador só conferia texto. | Revisão isolada (prompt 10). | Borda `#858585` (3,69) e checagem de 3 para contornos e ícones. |
| 15 | O resumo do PDF perdeu o "ao errar" da dica, e a IA propôs no ADR mostrar a dica antes de confirmar. Isso contrariava o case e deixava o aluno comparar dicas para achar a certa. | Segunda revisão isolada (prompt 11). | Dica só depois de errar, no ADR, no `REQUIREMENTS.md` e no `CLAUDE.md`. |
| 16 | A folha visual mostrava "+15 pontos" ao lado de 7 dias de streak; com o multiplicador, são 18. | Segunda revisão isolada (prompt 11). | "+18 pontos" e a fórmula fixada no ADR, decisão 2. |
| 17 | A IA importou o gerador para testar um contraste e adicionou a pasta inteira: um `.pyc` com caminho local entrou no commit `80b7be3`. | Segunda revisão isolada (prompt 11). | Arquivo tirado num commit novo e `__pycache__/` no `.gitignore`. |
| 18 | Ao montar o projeto, a IA instalou `eslint-config-expo` 58, feito para outro SDK, e o `npx expo install` pôs Jest e tipos nas dependências do app. | A IA, ao conferir o `package.json` e o `expo install --check`. | Versões do SDK 54 pelo `npx expo install` e ferramentas movidas para `devDependencies` (F01-T01). |
| 19 | A IA instalou o MSW 3, que só tem ESM, e depois tentou fazer o Jest do Expo transformar as dependências só-ESM do MSW 2.15; não funcionou. | Os testes falharam ao carregar o `msw/node`. | MSW fixado em 2.10.5, a última versão sem dependências só-ESM (F01-T02). |
| 20 | O primeiro teste vermelho da F01-T03 falhou pelo motivo errado: o pacote `yaml` vinha como ESM no ambiente do Expo, e não por faltar o workflow. | A IA, ao ler a mensagem do teste antes de seguir. | `yaml` mapeado para o build CommonJS no mesmo commit vermelho, ainda não publicado, que passou a falhar por faltar o `ci.yml` (F01-T03). |
| 21 | As telas saíram fora do protótipo: mapa de blocos chapados com botões empilhados, sem abas, sem o personagem em pixel art e com cartões genéricos no lugar do baú, do resultado, das missões, do ranking e do perfil. O critério de pronto só pedia testes de funcionamento, e o protótipo não chegava ao agente que construía as telas. | Eu, ao abrir o app no Expo Go em 13/12/2026. | Protótipos inteiros em `docs/prototype/`, fidelidade no SDD e no `CLAUDE.md`, print ao lado do protótipo para fechar a tarefa e a fase F13 na fila (prompt 14). |

Os erros 1 e 2 foram percebidos pela própria IA ao conferir o resultado. Os erros 3 a 8 apareceram na segunda revisão,
que pedi (prompt 2): a IA os achou ao medir de novo. O 9, o 10 e o 11 eu percebi. Do 12 ao 14,
pela revisão isolada do prompt 10, que também pedi. Do 15 ao 17, pela segunda revisão isolada (prompt 11). Do 18 ao 20, pela própria IA na F01. O 21 eu percebi, ao testar no celular.

## Erros do processo

Ao retomar uma tarefa, o harness juntava o trabalho anterior num commit `wip:`. Em 14/12, o `git log --grep '^wip:'`
mostra 13 no ramo, um por tarefa (outros `wip` citados no anexo saíram do ramo):

- **Vermelho numa tag `evidence/*`; o `wip`, com teste e código, ficou:** F08-T02, F08-T05, F09-T01, F13-T02, F13-T04 e
  F13-T11.
- **Desfeitos por um commit que os reverte, com o vermelho sozinho no ramo depois:** F06-T05, F10-T01, F10-T06, F11-T02, F14-T03 e
  F14-T07 (esta caiu em `wip` três vezes, já no devloop 0.20.2, que segundo a fila da F14-T05 não juntaria mais).
- **F13-T12c:** os vermelhos já estavam no ramo; o `wip` juntou o verde e a correção das linhas de 72, com o teste dela.

Nem todo commit que este log já citou está no histórico. O `npm run ailog:hashes` troca o hash pelo do commit do ramo
com o mesmo assunto; o conteúdo pode não ser idêntico. Na F14-T06, oito sem par nem tag viraram "commit não publicado".
Em 14/12, são 233 hashes citados aqui e no anexo: 225 no ramo e 8 alvo de tag `evidence/*`. Desde a F14-T08, um teste
falha se um hash citado não for ancestral de `HEAD` nem alvo dessas tags. Ele não confere se o commit é o certo para a
frase.

O `.gitattributes` aplicava `merge=union` ao `AI_LOG.md`. O union guarda as linhas dos dois lados, e o rebase da
F14-T07 devolveu a tabela velha junto com a nova, sem conflito (reports 114 e 117); a QC-06 caiu do mesmo jeito
(report 112). Em 14/12, a RULE-rebase-restores-stale-ailog tirou o union do AI_LOG, e `scripts/ailog-merge.test.ts`
barra a volta dele, um segundo cabeçalho `| Tarefa |` e linha de tabela repetida igual. O cabeçalho da tabela de erros
do Mac era igual ao da tabela de erros da VPS e passou a ser `| # (Mac) |`.

## O que foi recusado e por quê

Da revisão isolada (prompt 10), recusei duas sugestões:

- **Cortar os recursos sociais.** Recusei porque estudar com companhia motiva mais e o ranking já é um pouco social.
  Eles ficaram como extra, fora da entrega obrigatória ([README](README.md)).
- **Trocar a dica pré-gerada em lote por dica gerada em tempo real.** Recusei porque o lote custa menos e é mais
  confiável: cada dica é revisada antes de ir ao ar ([ADR](ADR.md), decisão 6).

Antes disso, não recusei sugestões inteiras, mas pedi ajustes:

- **Roupas por missão viraram roupas por nível**, com o nível no perfil e as roupas bloqueadas em sombra: uma
  recompensa visível de progresso.
- **As caixas de correio viraram baús com pergaminho**, porque pegar cartas dos outros soava estranho (prompt 6).
- **"Ofensiva" virou "streak"**, para usar o termo do PDF (prompt 5).
- **Telas extras nos protótipos**, para não faltar nenhuma tela que o PDF pede (prompt 5): boas-vindas, entrar,
  criar conta, recuperar senha, configurações, notificações, plano, conquistas, missões do dia, perfil de outro aluno,
  pesquisar, seguir/seguidores e estados vazios.

No devloop, a IA recusou:

- **Ampliar o `touches` da tarefa de dentro do loop** (F07-T01): a revisão anterior pediu que isso venha da sessão.
- **`--passWithNoTests` e mexer no `loop.sh` do harness** (QC-RED-1): fora do repositório e fora da tarefa.
- **Mexer em notas e `touches` de tarefas fechadas na fila** (QC-06): é ajuste da sessão.
- **Mexer no `devloop/agent.md`** (RULE-rebase-restores-stale-ailog): tem checksum, e a linha vem do autor.

## Decisões da IA que aprovei (11/12/2026)

- Expo SDK 54 (React Native 0.81.5, React 19.1.0). O motivo está no [ADR](ADR.md), decisão 1.
- Texto marinho sobre o azul do app, e não branco como no app atual (contraste de 2,88 no original).
- Camada de jogo com contorno preto e sombra dura, vinda da página do banco de questões.
- Inter como fonte única, e não a Roboto do app atual nem a Montserrat do material do case.

## Decisões de produto e técnica

Aprovei em 12/12/2026: dicas pré-geradas em lote, streak ×1,2, 7 roupas nos níveis 2 a 8 com XP de
(nível + 1) × 100, acerto +10 e missão +40 a +60, e o anti-cola registrado como extra. Todas estão no [ADR](ADR.md),
junto com pontos, desempate, fila offline, API mock, dica pré-gerada em lote, Zod e, à parte, os extras.

## Trabalho em paralelo no Mac: theme e componentes base

**Pedi (12/12/2026, Claude Code no Mac):** trabalhar em paralelo com a VPS, num branch a partir de
`devloop/app/main`, seguindo o `docs/ARCHITECTURE.md`: `src/theme` (tokens com os valores do design system aprovado,
tema, `ThemeProvider`, `useTheme`, `makeStyles`) e os 17 componentes base de `src/ui`; depois a F09 e a F11. Cada
teste em commit próprio antes do código, push a cada etapa, sem squash e sem mexer nas pastas da VPS.

**Para quê:** deixar a interface base pronta para as telas da VPS usarem, com cor, fonte e medida saindo só do theme.

As etapas, cada uma com o teste vermelho e o verde, e onde ficou a lógica da F09 estão no
[anexo](docs/ai-log-details.md#trabalho-no-mac).

Os erros M1 a M8 (prefixo M, de Mac, para não colidir com a numeração da VPS) estão no
[anexo](docs/ai-log-details.md#erros-m1-a-m8).

## Implementação pelo devloop

Cada tarefa do [SDD](docs/SDD.md) tem um commit com o teste falhando e, depois, o commit que o faz passar.

Os hashes são os do `devloop/app/main`. O loop reescreve os commits da tarefa ao integrar (sem squash, mas tirando os
registros do meio), e os primeiros registros das F06-T02 e F06-T03 citavam hashes do branch da tarefa, que não ficam
no histórico; foram trocados pelos hashes integrados em 13/12/2026, na revisão dos pontos da segunda revisão isolada.
Commits que ficaram fora do histórico: ver "Erros do processo".

| Tarefa | Teste primeiro | O que a IA errou ou inventou |
|---|---|---|
| F01-T01 Projeto Expo SDK 54, TypeScript strict, ESLint sem any, Prettier | `3cd8ae9` (vermelho) → `4afab42` (verde) | Erro 18: pacotes fora do SDK 54 e ferramentas nas dependências do app. |
| F01-T02 Jest, RNTL e MSW | `4b9cd2e` (vermelho) → `c47b188` (verde) | Erro 19: MSW 3 só-ESM e tentativa de transformar dependências. |
| F01-T03 CI no GitHub Actions | `2e3c685` (vermelho) → `eb5ae27` (verde); CI verde no GitHub | Erro 20: teste vermelho pelo motivo errado. |
| F01 ajuste: padrões de [ARCHITECTURE.md](docs/ARCHITECTURE.md) no lint | Conferido com arquivos temporários que violavam cada regra (8 erros esperados, `src/theme` e `src/app` livres) e apagados depois | Nada |
| F02-T01 Schemas Zod do contrato | `fa70d25` (vermelho) → `73b264c` (verde) | O par schema e tipo com o mesmo nome deu 35 avisos de `no-redeclare` no lint; a regra saiu dos `.ts`, porque o TypeScript já barra redeclaração |
| F02-T02 calculatePoints e clampElapsedMs | `f098da5` (vermelho) → `97bf26b` (verde) | Nada |
| F02-T03 toSpDay, computeStreak e resolveAnswerInstant | `1a29d9e` (vermelho) → `5f6dfd7` (verde) | Nada |
| F02-T04 newAchievements | `2032078` (vermelho) → `bdaa9a0` (verde) | Nada |
| F02-T05 compareRanking, mergeRankingPages e weekStart | `7c24328` (vermelho) → `793f066` (verde) | Nada |
| F02-T06 pickMissions e missionProgress | `e7c84b6` (vermelho) → `019b8d3` (verde) | Nada |
| F02-T07 xpToNext, levelFromXp e roupas liberadas | `23d53a0` (vermelho) → `a00cfb5` (verde) | Nada |
| F02-T08 canRequestHint | `4169f00` (vermelho) → `545b3ed` (verde) | Nada |
| F02-T09 queueReducer e nextRetryDelayMs | `5ca6868` (vermelho) → `bf15ebd` (verde) | Nada |
| F02-T10 Total exibido e isNewerTotals | `9c79d1f` (vermelho) → `8b4845d` (verde) | Nada |
| F03-T01 mock/core com banco, relógio e falhas | `e93cc50` (vermelho) → `458e302` (verde) | Nada |
| F03-T02 Handlers MSW das 12 rotas e das 4 sociais | `22dcf12` (vermelho) → `deadf3b` (verde) | Nada |
| F03-T03 Falhas do PDF no mock | `22ad546` (vermelho) → `d05e7fa` (verde) | Nada |
| F03-T04 Gerador hintLines em NDJSON | `fa558c6` (vermelho) → `d2d9ef8` (verde) | Nada |
| F03-T05 MSW no app e offline pelo NetInfo | `406757f` (vermelho) → `16c19e2` (verde) | A primeira versão pôs um handler genérico de offline (http.all), que fez o MSW tratar rota sem handler como conhecida; o teste da F01-T02 pegou, e virou uma guarda em cada rota |
| F03-T06 Dados do mock | `c21aaeb` (vermelho) → `9e87e0c` (verde) | Nada |
| F04-T01 Cliente HTTP com Zod em toda resposta | `b163ba3` (vermelho) → `7a86a09` (verde) | Nada |
| F04-T02 Access token em memória, refresh no SecureStore e refreshOnce | `ca9fc24` (vermelho) → `f7b3cba` (verde) | O expo install gravou o plugin no app.json fora do Prettier; corrigido no próprio commit, antes de publicar |
| F04-T03 Telas Entrar (S02) e Boas-vindas (S01) | `fd3f99c` (vermelho) → `8223f79` (verde) | Duas: as telas importaram src/app (o lint de camadas barrou, e o useServices foi para src/lib); e trocar o navegador inteiro na saída fez o React Navigation ignorar o initialRouteName (virou um navegador só, com telas condicionais) |
| F05-T01 Fila em Zustand salva no AsyncStorage | `374db6d` (vermelho) → `91a7c1a` (verde) | Nada |
| F05-T02 Envio da fila em ordem | `73ba7bc` (vermelho) → `390915b` (verde) | Nada |
| F05-T03 Totais confirmados mais pendentes, com número animado | `294a52c` (vermelho) → `25ea8b8` (verde) | Nada |
| F05-T04 Faixa Sem internet e sessão salva ao abrir sem rede | `3d9366a` (vermelho) → `5e0fdbc` (verde) | Nada |
| F06-T01 Busca do bloco e pré-carga do próximo, salvos para offline | `f69fd3e` (vermelho) → `a561303` (verde) | O wrapper do teste vermelho era uma arrow sem nome e o lint barrou (react/display-name); corrigido no verde, sem mudar o que o teste prova |
| [F06-T02](docs/ai-log-details.md#f06-t02) Questão com timer por dificuldade e resposta na hora (S07) | `29c81c8` (vermelho) → `944780b` e `e057c23` (verde); `9f0137f` (vermelho) → `d62ee43` (verde) | O mock do jest-expo devolvia `undefined` no `randomUUID`; o uuid v4 passou a sair do Node. A revisão barrou um `wip` e um ícone importado direto na feature. |
| [F06-T03](docs/ai-log-details.md#f06-t03) Timer zerado: errada, gabarito e dica liberada | `f58cf94` (vermelho) → `8d5a643` (verde) | O `jest.useFakeTimers` não movia o timer já criado pela tela; o relógio virou um `clock` injetado nos serviços. |
| [F06-T04](docs/ai-log-details.md#f06-t04) Resultado do bloco (S10) | `88823ad` (vermelho) → `17fa5cf` (verde) | A primeira versão abria o resultado por `useEffect` com regra do lint desligada; antes do commit, virou o aviso `onFinished` do `useBlockRun`. |
| [F10-T05](docs/ai-log-details.md#f10-t05) E2E com Maestro de um fluxo | `ea06a40` (vermelho) → `fd4f31c` (verde) | Sem baú no Mapa, a IA criou o link `estudaquest://block` para o fluxo chegar ao bloco. O fluxo não rodou num aparelho: nesta máquina não há Maestro nem emulador. |
| [F06-T06](docs/ai-log-details.md#f06-t06) Anti-cola com aviso neutro (S09) | `c520bac` (vermelho) → `c8cb20b` (ajuste do teste) → `1644bfb` (verde) | O teste vermelho conferia a fila depois do envio, mas online ela já tinha esvaziado; corrigido num commit só de teste. |
| [F07-T01](docs/ai-log-details.md#f07-t01) Porta da dica (hintStream) | `d27df7d` (vermelho) → `7d1925b` (ajuste do teste) → `316ee9c` (verde) → `0595bfa` e `bfb0277` (comentários) | O primeiro teste montava a cota com o campo errado. A revisão barrou duas tentativas pelo histórico (`wip`); os commits originais voltaram por cherry-pick. |
| [F07-T02](docs/ai-log-details.md#f07-t02) Dica só depois de errar, com Parar (S08) | `a312134` (vermelho) → `f4330c0` (verde) | A primeira versão definia o `getAccessToken` depois do cliente HTTP que o usa; corrigido antes do commit. |
| [F07-T03](docs/ai-log-details.md#f07-t03) Contador, limite, 429 e caminho para o Plano (S17) | `b3e2864` (vermelho) → `96b3070` (verde) | Nenhum erro nos gates. Mexeu fora do `touches` (`src/api`, `src/app`, navegação e `pt-BR.ts`). |
| [F08-T01](docs/ai-log-details.md#f08-t01) Feature flag e porta do módulo (S23) | `cd9780d` (vermelho) → `3590b12` (verde) | A tela S23 buscava a flag de novo depois do erro e entrava em laço; o estado de erro passou a ficar até chegar valor. A revisão barrou um `wip`. |
| [F07-T04](docs/ai-log-details.md#f07-t04) Dica offline padrão e espera da resposta confirmada | `352a32d` (vermelho) → `5b4611a` (verde) → `09d3453` (ajuste) | A IA chamou o `act` do RNTL 14 sem `await`, e três casos do teste vermelho falhavam pelo motivo errado; corrigido antes do commit. |
| [QC-01](docs/ai-log-details.md#qc-01) Limpeza dos 38 nits abertos da revisão | `af33b92` (vermelho) → `d818cc3` (verde) | 20 nits resolvidos, 10 wontfix e 8 perguntas. A IA escreveu um motivo que ninguém decidiu e um horário inventado (02:00); os dois foram corrigidos. |
| [QC-02](docs/ai-log-details.md#qc-02) Limpeza dos 39 nits abertos da revisão | `29e7433` (vermelho) → `d634ead` (verde) | 21 nits resolvidos, 10 wontfix e 8 perguntas. A IA escreveu um ramo do `useLevelUp` sem teste no vermelho e o tirou na revisão. |
| [F08-T03](docs/ai-log-details.md#f08-t03) Conquista animada uma vez (S11) e selos no perfil (S15) | `724fdf8` (vermelho) → `cb0923d` (verde) | Pela leitura literal do DATA-API, a conquista nunca animaria depois de um 500 com retry; a regra `toCelebrate` anima o que ainda não foi celebrado. |
| [F08-T04](docs/ai-log-details.md#f08-t04) Ranking com useInfiniteQuery, minha linha fixa e vazio (S14) | `a49803f` (vermelho) → `c8c6913` (verde) | O teste do aluno repetido passaria mesmo sem a falha do mock; depois do verde, a IA acrescentou a conta das linhas, que prova a repetida. |
| [F08-T05](docs/ai-log-details.md#f08-t05) Missões do dia com padrão silencioso e resgate de XP (S12) | `1aaa4eb` (vermelho) → ajuste do teste (tag `evidence/F08-T05-red-2`) → `d7e1665` (vermelho) → commit não publicado (verde) | A primeira versão oferecia "Resgatar" nas missões padrão, que o servidor não conhece (404 sempre); virou teste vermelho e a padrão mostra "Concluída". |
| [F06-T05](docs/ai-log-details.md#f06-t05) Lista de baús do Mapa (S06, versão P0) | `4d98ae9` (vermelho) → `33a2cbe` (verde) | O primeiro código não conferia se o bloco pré-carregado também já estava feito; a revisão do próprio diff pegou antes do commit. |
| [F08-T06](docs/ai-log-details.md#f08-t06) Nível e roupas no perfil e subiu de nível (S13, S15) | `5694385` (vermelho) → `4a8746b` (verde); correção: `2941cdb` (vermelho) → `c9900be` (verde) | `act` sem `await` no teste vermelho do aviso (o mesmo erro da F07-T04). A revisão barrou a roupa bloqueada com contraste 4,29:1; o fundo virou `background` (5,27). |
| [F10-T02](docs/ai-log-details.md#f10-t02) Skeletons nas telas que carregam (R13) | `f1ad546` (vermelho) → `fc9008e` (verde) | O teste buscava o skeleton sem `includeHiddenElements`, e o "sumiu" passaria sempre; corrigido antes do verde. |
| [F10-T03](docs/ai-log-details.md#f10-t03) Labels, área de toque de 48 dp e reduzir movimento (R13) | `bf07780` e `715a1c4` (vermelho) → commit seguinte (verde) | A primeira auditoria começava em `screen.root` e ignorava irmãos; trocada por `screen.container`. De novo, `render` sem `await` no teste do hook. |
| [F09-T02](docs/ai-log-details.md#f09-t02) (fila da VPS) Ligar o mapa do PR #2 no lugar da lista de baús | `e22039c` (vermelho) → commit seguinte (verde) | Nada. A ligação ficou em `src/app` (`renderMap`), e a feature map só separou o `DayMap` do `MapScreen`. |
| [F08-T02](docs/ai-log-details.md#f08-t02) Streak na tela e streak perdido (S16) | `27ca2e7` (vermelho) → dois ajustes do teste → verde (os três em commits não publicados) | O teste do ×1,2 errou duas vezes (MSW confirmou a resposta; depois esperou o cache e não o render) e saía 15 em vez de 18; corrigido buscando o `/me` antes. |
| [F10-T01](docs/ai-log-details.md#f10-t01) Error Boundary por rota, ligado ao reporter (R13) | `fe411bd` e `ad36688` (vermelho) → commit seguinte (verde) | O teste voltava ao mapa com `BackHandler.mockPressBack`, que não existe neste Jest; trocado por um toque no atalho do mapa, num commit de teste próprio. |
| [F09-T01](docs/ai-log-details.md#f09-t01) Criar avatar ligado ao primeiro login (S05) | `af86e16` (vermelho, tag `evidence/F09-T01-red`); no ramo, o `wip` `6311b1f` → `19eec6e` (conflito) | O contrato não tem "primeiro login"; a IA decidiu guardar no aparelho quem já salvou o personagem. Dois testes do `authFlow` quebraram e o Criar avatar foi desligado neles. |
| [F09-T03](docs/ai-log-details.md#f09-t03) Baú que vira questão na abertura do bloco (S07) | `06d0e95` (vermelho) → commit seguinte (verde) | Três testes antigos chegavam à questão perto do limite de 1000 ms do `findBy`; a IA deu a eles uma espera explícita pelo baú. |
| [F11-T01](docs/ai-log-details.md#f11-t01) Criar conta e Recuperar senha ligados à entrada (S03, S04) | `cd4044e` (vermelho) → commit seguinte (verde) | O contrato não tem rota de cadastro nem de senha; a IA não inventou rota, e o Criar conta volta ao Entrar com aviso. |
| [F10-T04](docs/ai-log-details.md#f10-t04) Painel de falhas ligado ao app (S24, R12) | `382c4ce` (vermelho) → commit seguinte (verde) | Nenhum protótipo tem logo: o toque longo ficou no título "Estuda Quest" das boas-vindas e no "Mapa do dia". |
| [F12-T01](docs/ai-log-details.md#f12-t01) README com "Como trabalhei" e plano do SonarQube | Não se aplica (documento) | No rascunho, a IA citou `npm run screens` como se já existisse; tirou ao conferir o `package.json`. |
| [F12-T02](docs/ai-log-details.md#f12-t02) ADR final em uma página, com os limites conhecidos, e AI_LOG | Não se aplica (documento) | O ADR antigo dizia que a dica chega em streaming pelo `expo/fetch`; com o mock, ela vem direto do gerador. Corrigido. |
| [F11-T02](docs/ai-log-details.md#f11-t02) Pesquisar, perfil de outro aluno e seguidores ligados às rotas sociais (S18 a S20) | `9515737` (vermelho) → commit seguinte (verde) | A IA acrescentou campos e três rotas de lista no mock e no DATA-API, que as telas do Mac pediam: decisão para eu conferir. |
| [F10-T06](docs/ai-log-details.md#f10-t06) App abre no Expo Go: polyfills antes do MSW | `795d908` (vermelho) → commit seguinte (verde) | Várias tentativas acabaram num `wip`; a cada vez, revert e cherry-pick, com os 4 vermelhos antes do código. A IA trocou um campo `#privado` por `WeakSet`. |
| [F11-T03](docs/ai-log-details.md#f11-t03) Configurações e Notificações ligadas ao perfil (S21, S22) | `a3bf9cd` (vermelho) → commit seguinte (verde) | Ao ligar o "Sair", a IA viu que fila, totais e cache passariam ao próximo aluno; sair agora limpa os três. |
| [QC-03](docs/ai-log-details.md#qc-03) Limpeza dos 28 nits abertos da revisão | `64a660e` (vermelho) → `d75180a` (verde) | 19 nits resolvidos. A tipagem do `screenLayout` não compilou, e a IA escreveu um motivo inventado no `MISSIONS_KEY`; os dois corrigidos. |
| [F13-T00](docs/ai-log-details.md#f13-t00) Print das telas pelo navegador (`npm run screens`), com o lado a lado do protótipo | `09d8896` (vermelho) → `89981f6` (verde) | A receita de "errou" tocava na "Alternativa E", mas as questões do mock têm 4 alternativas; trocada pela A da primeira questão. |
| [F13-T01](docs/ai-log-details.md#f13-t01) Cabeçalho do jogo e barra de cinco abas | `8a554bd` e `ed1bb96` (vermelhos) → commit seguinte (verde) | A IA desenhou o botão do Mapa com 56 e a seta com 44, mas no HTML o contorno soma por fora (62 e 46); o lado a lado mostrou. Os pontos ficariam em zero até a 1ª resposta (`seedTotals`). |
| [F13-T07](docs/ai-log-details.md#f13-t07) Missões do dia iguais ao protótipo (S12) | `dec883d` (vermelho) → commit seguinte (verde) | O teste esperava um só "2 de 2", mas duas missões do dia têm a mesma meta; corrigido no commit do código. |
| [F13-T11](docs/ai-log-details.md#f13-t11) Plano, carregando, erro e sem internet (S17 e estados) | `27ce72b` (vermelho) → commit seguinte (verde) | Nada. Dois lados criaram `fonte.estilo.nota` e `typography.cardTitle` com valores diferentes; o das Missões ficou e os do Plano ganharam outro nome. |
| [F13-T02](docs/ai-log-details.md#f13-t02) Personagem em pixel art, com 4 direções e passo | `e9ecd8c` e `978ca9a` (vermelhos) → commits seguintes (verdes) | O teste de cor lia `fill` como texto, mas o `react-native-svg` entrega `{ payload }`; o teste passou a converter, sem mudar o que confere. |
| [F13-T03](docs/ai-log-details.md#f13-t03) Mapa do dia em pixel art, com toque para andar (S06) | `2994292` (vermelho) → commit seguinte (verde) | Nada. O contorno da trilha mudou de propósito para passar 3:1 na grama. |
| [F13-T09a](docs/ai-log-details.md#f13-t09a) Perfil igual ao protótipo (S15) | `4e5f494` (vermelho) → commit seguinte (verde) | Um teste procurava um "Nível 3" único, que também está na etiqueta da roupa; e o `unlockedOn` recebia a data inteira. Os dois corrigidos no commit do código. |
| [F13-T04](docs/ai-log-details.md#f13-t04) Pergaminho da questão e folha de sair do baú (S07, parte a) | `7a45e8c` (vermelho) → commit seguinte (verde); nova tentativa: `83f2c2d` (vermelho) → commit seguinte (verde) | O app dizia "Confirmado pelo servidor." também quando o servidor recusava (409 ou 422); a revisão barrou, e `deliveryOf` passou a decidir. |
| [QC-04](docs/ai-log-details.md#qc-04) Limpeza dos 34 nits abertos da revisão | `e0aaf97` (vermelho) → `5de6229` (verde) | O primeiro handler do voltar do Android agia mesmo com outra tela por cima; visto ao revisar o próprio diff. 16 done, 9 wontfix, 9 ask. |
| [F13-T04b](docs/ai-log-details.md#f13-t04b) Baú e pergaminho abrindo iguais ao protótipo (S07, parte b) | `220057d` (vermelho) → commit seguinte (verde) | O primeiro teste do baú não esperava o `render` assíncrono do RNTL 14 e falhou por isso; corrigido antes do verde. |
| [F13-T05](docs/ai-log-details.md#f13-t05) Dica e saída do app dentro da questão (S08, S09) | `88ee3d7` (vermelho) → commit seguinte (verde) | O primeiro print caiu na dica padrão (o mock sorteia `hintBrokenJson`). Na 2ª tentativa, a revisão barrou o print, que saiu com a dica inteira e sem cursor. |
| [F13-T09b](docs/ai-log-details.md#f13-t09b) Subiu de nível e coleção completa em tela cheia (S13) | `2bcd1f7` (vermelho) → commit seguinte (verde) | O teste de reduzir movimento não incluía elementos escondidos, e "0 confetes" passaria sempre; corrigido. O teste do erro do "Vestir agora" entrou junto com o código, não antes. |
| [F13-T09c](docs/ai-log-details.md#f13-t09c) Streak perdido em tela cheia (S16) e a semana do streak no perfil | `0701903` (vermelho) → commit seguinte (verde) | O palco da cena saiu com altura 0 no navegador, e o print mostrava só a folha; corrigido antes do commit do código. |
| [F13-T10](docs/ai-log-details.md#f13-t10) Boas-vindas e Entrar iguais ao protótipo (S01, S02) | `e37f190` (vermelho) → commit seguinte (verde) | O passo parado usava `setInterval` do React, que pendurava o Jest; virou animação do Reanimated. A grama e o personagem saíram mais baixos; o lado a lado mostrou. |
| [F13-T06](docs/ai-log-details.md#f13-t06) Resultado do bloco igual ao protótipo (S10) | `8af9c47` (vermelho) → `9b44fc2` (verde) | Quarta tentativa. Um `wip` antigo tinha marcadores de conflito em dez arquivos e foi deixado de lado; no conflito, um token saiu duplicado no JSON. |
| [F13-T06b](docs/ai-log-details.md#f13-t06b) Aba Conquistas igual ao protótipo (S11) | `a98928d` (vermelho) → `42a1a3b` (verde); depois `f1e3fb1` → `29aaf6b` e `cca9e19`, `d5e78d5` → `9da14d8` | A IA ignorou o `grayscale` do selo não liberado; a revisão barrou. Depois, a revisão barrou o histórico (`wip`) e os commits voltaram por cherry-pick. |
| [F13-T08](docs/ai-log-details.md#f13-t08) Ranking igual ao protótipo (S14) | `0d44860` (vermelho) → `32789a9` (verde); dois conflitos de merge resolvidos dentro deles | O botão azul saiu com contorno preto, mas no CSS o `.bp` zera a borda; no conflito, o Ranking herdou o contorno do perfil. A revisão barrou um `wip`. |
| [QC-RED-1](docs/ai-log-details.md#qc-red-1) Gate unit vermelho no ramo de integração ("No tests found") | `fedbeb6` (vermelho) → commit seguinte (verde) | O Jest não achava testes no worktree dentro de `.git`. A primeira ideia da IA, `<rootDir>` no `hasteMapModulePath`, não funciona nessa chave. A revisão barrou um `wip`. |
| [QC-05](docs/ai-log-details.md#qc-05) Limpeza dos 46 nits abertos da revisão | `c17d871`, `5736475` e `c3b4ac6` (testes) → `b167f43` (código) | O primeiro teste do pódio passou sem código, porque o aluno de demonstração se chama "Você" no mock; o teste passou a dar outro nome. 25 done, 13 wontfix, 8 ask. |
| [F14-T02](docs/ai-log-details.md#f14-t02) ADR em dia, em até uma página | sem teste (documento) → `6b5da67` e o ajuste seguinte | Saíram do ADR três afirmações velhas, entre elas "o Hermes não tem `ReadableStream`": o Expo injeta um polyfill. Nada testado num aparelho. |
| [F14-T03](docs/ai-log-details.md#f14-t03) Cobertura no CI, com limite em src/domain | `38a732d` (vermelho) → `687f5e1` (verde) | Nada pulado nem baixado. Sob carga, o teste do mapa passou dos 5 s e ganhou timeout próprio de 15 s. A primeira tentativa virou `wip`. |
| [F14-T05](docs/ai-log-details.md#f14-t05) Hashes do AI_LOG no ramo de entrega | teste em commit próprio (vermelho), antes do script | A tarefa esperava acertar os 65 hashes; só 3 tinham par. A frase sobre o devloop 0.20.2 não pôde ser conferida no Mac. |
| [F14-T02b](docs/ai-log-details.md#f14-t02b) ADR: três limites achados na conferência do PDF | sem teste (documento) → commit seguinte | Nada mudou no código. Dois testes estouraram os 5 s com a máquina carregada; sozinhos passam em 6 s. |
| [F14-T00](docs/ai-log-details.md#f14-t00) CI sem estouro de memória no npm test | `48f0202` (vermelho) → `8e69345` (verde) | No teste, a IA mexeu sem necessidade no tipo da config de cobertura; desfeito antes do commit. Que o run do GitHub fica verde só dá para ver depois do merge. |
| [F14-T01](docs/ai-log-details.md#f14-t01) README de entrega | teste vermelho → README (commit seguinte) | O rascunho mandava ligar a chave do token, que faz o reenvio levar 401 de novo; e a 1ª tentativa apagou da fila um critério. A revisão barrou. |
| [F13-T12a](docs/ai-log-details.md#f13-t12a) Criar conta e Recuperar senha iguais ao protótipo (S03, S04) | `c94fe1e` (vermelho) → `eb0fb38` (verde); nits: `da7e994` (vermelho) → `adc629e` (verde) | A nota do apelido saiu com altura de linha 1,45 e o link dos termos sem negrito; o lado a lado mostrou. O contador do reenviar usava `setTimeout` por segundo. |
| [F14-T04](docs/ai-log-details.md#f14-t04) Galeria protótipo × app no README | `1007323` (vermelho) → commit seguinte (verde) | A linha da dica, tirada da nota, falava do X e do texto parcial, mas o lado do protótipo é a folha de sair por cima; corrigida ao olhar as imagens. |
| [F13-T10b](docs/ai-log-details.md#f13-t10b) Criar avatar igual ao protótipo (S05) | `cc54270` (vermelho) → `6a064d2` (verde); `eee647e` (vermelho) → `da3dacc` (verde) | O fixture dava 460 XP para "faltam 40", número do protótipo que não bate com o domínio. A revisão barrou o grupo sem opção marcada e, depois, um `wip`. |
| [F14-T06](docs/ai-log-details.md#f14-t06) AI_LOG legível e verdadeiro | commit de teste (vermelho) → commit seguinte | A troca automática deixaria frases erradas (o mesmo hash como o da tentativa e o do histórico); corrigidas à mão. Um hash ficou escrito duas vezes. |
| [F14-T09](docs/ai-log-details.md#f14-t09) README com a cobertura real dos testes | commit de teste (vermelho) → commit seguinte | A primeira versão do teste lia o `jest.config.js` com `require()`; o lint barrou antes do commit, e passou a `jest.requireActual`. |
| [F13-T12b](docs/ai-log-details.md#f13-t12b) Pesquisa, perfil de outro aluno e seguidores iguais ao protótipo (S18, S19, S20) | `7b7f8d7` (vermelho) → `90fd37d` (verde) | O "0 ALUNOS" saiu 8 px abaixo (espaço entre blocos somado à margem do título); o lado a lado mostrou. O teste de acessibilidade pegou toques com largura 0. |
| [QC-06](docs/ai-log-details.md#qc-06) Limpeza dos 31 nits abertos da revisão | `568f388` (vermelho) → `72e9c8c` (código) | A tentativa anterior foi descartada porque um merge enxertou trechos velhos no AI_LOG; a nova só acrescentou a linha da tarefa. |
| [RULE-rebase-restores-stale-ailog](docs/ai-log-details.md#rule-rebase-restores-stale-ailog) Tirar o `merge=union` do AI_LOG | `deabe0d` (vermelho) → `39f7659` (verde) | Nada inventado. O teste pegou também o cabeçalho da tabela de erros do Mac, igual ao da VPS; passou a `# (Mac)`. |
| [F13-T12c](docs/ai-log-details.md#f13-t12c) Configurações e notificações iguais ao protótipo (S21, S22) | `1312ff6` e `67f16cf` (vermelho) → `6e74d27` (`wip`, verde) | As linhas saíram todas com 56 de altura, lendo errado o HTML (as em `<div>`/`<a>` dão 72); a revisão achou. O filtro em pílula saiu esmagado (`flex: 0` nas abas), achado no lado a lado. |
| F14-T07 AI_LOG enxuto, com o detalhe em [docs/ai-log-details.md](docs/ai-log-details.md) | `1b98b4a` (`wip`); refeito: `434b666` (desfaz) → `d50c33d` (vermelho) → commit seguinte (verde) | Num resumo, a IA escreveu "16 px mais baixas", conta que o texto original não traz; tirada ao reler. Nas voltas à base nova, a união trouxe a tabela antiga; tirada, e M1 a M8 foram para o anexo. |
| [F14-T08](docs/ai-log-details.md#f14-t08) AI_LOG conferido de ponta a ponta | commit de teste (vermelho) → commit seguinte | A primeira versão do texto levou o AI_LOG a 254 linhas, acima do limite de 250 que o teste confere; encurtado antes do commit. |
