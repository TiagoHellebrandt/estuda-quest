# Estuda Quest

Módulo de gamificação do app do aluno, feito para o case de Desenvolvedor(a) Mobile da Estuda.com.

**Etapa atual:** o MVP dos [requisitos](docs/REQUIREMENTS.md) está implementado e coberto por testes automáticos. A API
é simulada dentro do app.

Ficou de fora:

- **Extras:** não há reações prontas no social, push nem som. Configurações só guardam a escolha e Notificações abre
  vazia.
- **Visual:** a tela de criar avatar e as telas P2 (conta, pesquisa, seguidores, configurações e notificações) ainda
  não passaram na conferência com o protótipo.
- **Qualidade:** o E2E com Maestro está escrito, mas nunca rodou. O Sentry e o SonarQube não estão ligados.

O que está aberto fica na [fila](devloop/queue.json).

- [Design system](design-system/README.md)
- [Requisitos do case](docs/REQUIREMENTS.md)
- [Requisito → onde está → teste](#requisito--onde-está--teste)
- [Como demonstrar](#como-demonstrar)
- [Spec (SDD)](docs/SDD.md) e [dados e API simulada](docs/DATA-API.md)
- [Decisões (ADR)](ADR.md)
- [Registro do uso de IA](AI_LOG.md)
- [Protótipos](#protótipos) e [Protótipo × app](#protótipo--app)
- [Regras para a IA](CLAUDE.md)

## Requisito → onde está → teste

| Requisito | Onde está | Teste |
|---|---|---|
| Bloco de 5 questões, timer e próximo bloco | `src/features/block/screens/BlockScreen.tsx`, `src/features/block/hooks/useBlock.ts` | `src/features/block/screens/BlockScreen.test.tsx`, `src/features/block/hooks/useBlock.test.tsx` |
| Pontos | `src/domain/points.ts`, `src/domain/totals.ts` | `src/domain/points.test.ts`, `src/domain/totals.test.ts` |
| Streak | `src/domain/streak.ts` | `src/domain/streak.test.ts` |
| Conquistas | `src/domain/achievements.ts`, `src/store/celebrated.ts` | `src/domain/achievements.test.ts`, `src/store/celebrated.test.ts` |
| Missões | `src/domain/missions.ts`, `src/features/missions/hooks/useMissions.ts` | `src/domain/missions.test.ts`, `src/features/missions/screens/MissionsScreen.test.tsx` |
| Ranking | `src/domain/ranking.ts`, `src/features/ranking/hooks/useRanking.ts` | `src/domain/ranking.test.ts`, `src/features/ranking/hooks/useRanking.test.tsx` |
| Dica ao errar | `src/features/hint/hooks/useHint.ts`, `src/api/hintStream.ts` | `src/app/hint.test.tsx`, `src/api/hintStream.test.ts` |
| Limite de dicas por plano | `src/domain/hints.ts` | `src/domain/hints.test.ts`, `mock/core/hint.test.ts` |
| Offline com idempotência | `src/domain/queue.ts`, `src/store/queueSender.ts` | `src/domain/queue.test.ts`, `src/store/queueSender.test.ts` |
| Token e refresh | `src/api/auth.ts`, `src/lib/expoSecureStorage.ts` | `src/api/auth.test.ts` |
| Zod | `src/domain/schemas.ts`, `src/api/httpClient.ts` | `src/domain/schemas.test.ts`, `src/api/httpClient.test.ts` |
| Feature flag | `src/app/useGamificationFlag.ts` | `src/app/gamificationGate.test.tsx` |
| Acessibilidade | `src/ui/IconButton.tsx`, `src/ui/useReduceMotion.ts` | `src/app/a11y.test.tsx` |
| Error Boundary | `src/ui/ErrorBoundary.tsx`, `src/app/useScreenErrorLayout.tsx` | `src/app/errorBoundary.test.tsx` |
| Skeleton | `src/ui/Skeleton.tsx` | `src/ui/Skeleton.test.tsx`, `src/features/ranking/screens/RankingScreen.test.tsx` |

## Como demonstrar

Com Node 24 (o mesmo do CI) e o app Expo Go no celular:

```bash
npm ci
npx expo start
```

`npm test` roda os testes.

**Conta de demonstração**, que só existe no mock dentro do app: `aluno@estudaquest.test` (Freemium, 3 dicas por dia) ou
`premium@estudaquest.test` (sem limite). Senha: `estuda123`.

**Painel de falhas:** toque longo no título do passo das boas-vindas (o primeiro é
"Cada pergunta vem num pergaminho") ou no título "Mapa de hoje", no alto do mapa. Cada chave tem três posições:
"Automático" (a falha acontece por sorteio ou uma vez), "Ligada" e "Desligada". Para ver uma falha na hora, escolha
"Ligada"; a exceção é o token, abaixo. Depois, volte para "Automático".

| Chave no painel | O que fazer | O que aparece |
|---|---|---|
| Erro 500 depois de gravar | Responder uma questão | A resposta é gravada, o servidor devolve 500 e o app reenvia com o mesmo `answerId`. Os pontos não somam duas vezes. |
| Token vence na 3ª resposta | Deixar em "Automático" e responder três questões do bloco | Um 401 no meio do bloco. O app renova o token e segue, sem pedir login. Acontece uma vez só por abertura do app. |
| Missões inválidas da IA | Ligar nas boas-vindas, antes de entrar | Entram as missões padrão, sem erro na tela. |
| Dica para no meio | Errar uma questão e pedir a dica | Depois de 5 s sem texto, entra a dica padrão. |
| Dica com JSON quebrado | Errar uma questão e pedir a dica | O texto parcial é descartado e entra a dica padrão. |
| Simular sem internet | Abrir um baú, voltar ao mapa, ligar a chave e abrir o baú de novo | Dá para responder. A resposta fica na fila. Ao desligar a chave, ela é enviada em até 30 s. |
| Troca de posição no ranking | Com ao menos um acerto na semana, rolar o ranking até a página seguinte | Um aluno muda de página e aparece uma vez só. |

## Protótipos

São 40 telas e estados, feitos no Claude Design e aprovados antes da spec. O protótipo é clicável, mas o link é
privado: não há endereço público. Abaixo, nove telas do fluxo principal, em 390 × 844 (pasta
[docs/prototype](docs/prototype)).

| Boas-vindas | Mapa do dia | Questão aberta |
|---|---|---|
| ![Boas-vindas](docs/prototype/01-welcome.png) | ![Mapa do dia](docs/prototype/02-map.png) | ![Questão aberta](docs/prototype/03-question.png) |
| **Errou: certa marcada** | **Dica da IA, só depois de errar** | **Resultado do bloco** |
| ![Errou](docs/prototype/04-wrong-answer.png) | ![Dica depois de errar](docs/prototype/05-hint-after-wrong.png) | ![Resultado](docs/prototype/06-block-result.png) |
| **Missões do dia** | **Ranking da semana** | **Sem internet** |
| ![Missões](docs/prototype/07-daily-missions.png) | ![Ranking](docs/prototype/08-ranking.png) | ![Sem internet](docs/prototype/09-offline.png) |

No resultado, o bloco perfeito com streak soma `(5 × 10 + 3 × 5) × 1,2 = 78`, a fórmula do [ADR](ADR.md) (decisão 2).
O aviso de desempate do ranking é anterior à decisão final: vale a regra do [ADR](ADR.md) (decisão 3), quem chegou
primeiro à pontuação.

## Protótipo × app

Cada imagem põe o protótipo à esquerda e o app à direita, na mesma tela. Os prints do app saem de `npm run screens`,
com a conta de demonstração zerada. Por isso os nomes, os pontos e o personagem mudam. Abaixo de cada imagem está o que
difere de propósito.

### Mapa do dia

![Mapa do dia: protótipo à esquerda, app à direita](docs/prototype/app/map-compare.png)

De propósito: a trilha tem contorno marrom para dar contraste de 3 na grama, o toque no baú tem 48 dp e os selos usam
a Inter, porque o app não carrega a Pixelify Sans.

### Questão: errou

![Questão depois de errar: protótipo à esquerda, app à direita](docs/prototype/app/wrong-compare.png)

De propósito: CERTA e SUA RESPOSTA ganharam ícone, e o contorno das alternativas é mais escuro, para dar contraste. O
protótipo tem a faixa sem internet e a folha de sair abertas por cima.

### Dica da IA, depois de errar

![Dica da IA: protótipo à esquerda, app à direita](docs/prototype/app/hint-compare.png)

De propósito: Parar tem 48 dp (44 no protótipo) e o cursor usa a Inter. O print do protótipo é o mesmo da questão,
com a folha de sair por cima; a dica dele está em [PerguntaDica](docs/prototype/source/PerguntaDica.dc.html).

### Resultado do bloco

![Resultado do bloco: protótipo à esquerda, app à direita](docs/prototype/app/result-compare.png)

De propósito: o selo mostra o nível no lugar de "+50 XP", porque a API não dá XP por bloco. Não há confete, que é
animação extra.

### Missões do dia

![Missões do dia: protótipo à esquerda, app à direita](docs/prototype/app/missions-compare.png)

De propósito: o prazo no cartão roxo é branco, para dar contraste de 4,5, e a explicação de cada missão é fixa por
tipo, porque a IA não manda subtítulo.

### Ranking da semana

![Ranking da semana: protótipo à esquerda, app à direita](docs/prototype/app/ranking-points-compare.png)

De propósito: a lista rola sem fim, no lugar dos botões de página, e não mostra acertos nem "subiu 4", que a API do
ranking não manda.

### Perfil

![Perfil: protótipo à esquerda, app à direita](docs/prototype/app/profile-compare.png)

De propósito: a engrenagem das configurações aparece também no aluno novo, com 48 dp, e seguidores e seguindo são
botões de 48 dp. Por isso a faixa azul fica mais alta.

### Plano

![Plano: protótipo à esquerda, app à direita](docs/prototype/app/plan-compare.png)

De propósito: o título "Plano" sai em branco (no protótipo ele some no fundo marinho), e "Quero o Premium" só avisa que
o Premium não está à venda, porque o app não cobra.

## Escopo e extras

O MVP cobre tudo o que o case pede, listado em [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md). Ele é a entrega obrigatória e
vem primeiro.

Escolhi os extras abaixo para deixar o produto melhor. Ficam separados do núcleo e fora da entrega
obrigatória:

- **Social (seguir, ver o perfil de outro aluno, pesquisar):** estudar com companhia motiva mais. O ranking já é um
  pouco social, e o social leva isso adiante.
- **Mapa lo-fi, com baús e caminhada:** jogos aconchegantes lo-fi estão em alta, porque as pessoas querem fugir das redes
  sociais. Para quem estuda pesado para o Enem, um joguinho dentro do app alivia a tensão.
- **Roupas por nível:** recompensa visível de progresso.
- **Animações do personagem**, como tapar os olhos quando o aluno digita a senha.

Privacidade no social: como há alunos menores de idade, o social é seguro pelo desenho. O aluno aparece só com apelido
e personagem, sem foto e sem chat aberto. As reações prontas, pensadas para o lugar do chat, ainda não foram feitas.
Verificar a idade com uma API foi descartado, porque cortaria o público jovem e tem custo. Detalhes no [ADR](ADR.md),
em "Extras".

## Como trabalhei

Coordenei o trabalho pelo Claude Duet, no celular, ligado a uma sessão do Claude Code numa VPS. A IA executa e eu
decido: cada etapa (design system, protótipos, spec) só avançou com a minha aprovação. Na fase do código, reviso o que
saiu de tempos em tempos.

1. **Antes do código:** design system, protótipos no Claude Design e [spec](docs/SDD.md), com duas revisões por
   subagentes que não tinham participado do trabalho.
2. **Código, pelo devloop:** um ciclo de agentes guiado pela spec. A spec vira uma [fila](devloop/queue.json) de tarefas
   pequenas. Para cada uma, um agente começa sem a conversa anterior, escreve o teste, faz o commit vermelho e só então o
   código. Depois rodam lint, typecheck, Prettier e testes, e um revisor independente lê o diff. A tarefa só passa com
   tudo verde.
3. **Em paralelo:** a VPS e um Mac trabalharam em tarefas diferentes, cada uma no seu branch.
4. **Conferência no celular:** abri o app no Expo Go e vi que as telas não seguiam o protótipo. Testes e
   revisor tinham passado, porque conferiam as regras e não o visual. A spec passou a exigir a fidelidade, com o print
   do app ao lado do protótipo, e entrou uma fase só para isso (F13).

Nem tudo saiu em linha reta. A junção dos PRs do Mac e o conserto do CI foram feitos na sessão, fora do loop. Ao
retomar uma tarefa, o devloop juntou trabalho num commit `wip:`, e o ramo tem 13 deles (contagem de 14/12):

- 6 juntaram teste e código e ficaram; o commit vermelho original está numa tag `evidence/*`;
- 6 foram desfeitos por um commit que os reverte, e o teste voltou sozinho, antes do código;
- 1 veio depois do vermelho, com o verde e uma correção que trazia o próprio teste.

As tarefas de cada grupo estão no [AI_LOG](AI_LOG.md#erros-do-processo), junto com os prompts, os erros da IA e o que
foi recusado.

## Cobertura dos testes

Medida em 14/12/2026, no commit `ee2345b`, com `npx jest --ci --coverage --coverageReporters=json-summary
--coverageReporters=text-summary`: 900 testes, todos verdes. Esse commit só pôs uma tarefa na fila; o código medido é o
do último commit de código antes dele, `820a12b`.

| Escopo | Linhas | Ramos | Funções |
|---|---|---|---|
| Regras de negócio (`src/domain`) | 100% (234/234) | 98,38% (122/124) | 100% (102/102) |
| Total (`src/`) | 97,97% (2907/2967) | 91,72% (1862/2030) | 96,14% (1171/1218) |

O CI barra `src/domain` abaixo de 95% (linhas, ramos, funções e instruções). O total não tem limite. O número do total
só conta `src/`; os testes do `mock/` rodam, mas a pasta não entra na medida.

## Plano de qualidade com SonarQube

Ainda não está ligado: é o próximo passo depois da entrega. Hoje o CI roda lint, typecheck, Prettier e testes.

- **Onde:** SonarQube Cloud (antigo SonarCloud), que é gratuito para repositório público e analisa pull requests. A
  alternativa é o SonarQube Community em Docker na VPS, que exige manter o servidor.
- **O que medir:** bugs, vulnerabilidades, code smells, código duplicado e cobertura, em `src/` e `mock/`, com os
  arquivos `*.test.*` marcados como teste.
- **Como:** o CI passaria a rodar `npx jest --ci --coverage`, que gera `coverage/lcov.info` e o scanner envia o relatório
  (`sonar.javascript.lcov.reportPaths`). O token fica nos segredos do GitHub Actions, nunca no repositório.
- **Regra de entrada, só para código novo:** nenhum bug ou vulnerabilidade, cobertura de pelo menos 80% e no máximo 3%
  de duplicação. Se não passar, o merge não entra.
- **Ordem:** primeiro só medir e anotar o ponto de partida; depois ligar o bloqueio.

## Histórico

Os primeiros commits, de 11/12/2026, foram refeitos uma vez: o `AI_LOG.md` perdeu menções a infraestrutura pessoal e
ganhou prompts mais claros. Os outros arquivos, as mensagens e as datas ficaram iguais. Os commits com o mesmo horário
foram criados em sequência, de uma vez. Daqui em diante, o histórico não é reescrito: um commit por passo, em português.
