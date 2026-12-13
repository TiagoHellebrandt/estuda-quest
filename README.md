# Estuda Quest

Módulo de gamificação do app do aluno, feito para o case de Desenvolvedor(a) Mobile da Estuda.com.

**Etapa atual:** design system, protótipos e spec aprovados; a implementação segue pelo devloop, na ordem do
[SDD](docs/SDD.md). O que falta está na fila, em [devloop/queue.json](devloop/queue.json).

- [Design system](design-system/README.md)
- [Requisitos do case](docs/REQUIREMENTS.md)
- [Spec (SDD)](docs/SDD.md) e [dados e API simulada](docs/DATA-API.md)
- [Decisões (ADR)](ADR.md)
- [Registro do uso de IA](AI_LOG.md)
- [Protótipos](#protótipos)
- [Regras para a IA](CLAUDE.md)

## Como rodar

Com Node 24 (o mesmo do CI) e o app Expo Go no celular:

```bash
npm ci
npx expo start
```

A API é simulada dentro do app, e a conta de demonstração só existe nesse mock: `aluno@estudaquest.test` (ou `premium@estudaquest.test`), senha
`estuda123`. O painel de falhas abre com um toque longo no título "Estuda Quest" (boas-vindas) ou "Mapa de hoje".
`npm test` roda os testes.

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

## Escopo e extras

O MVP cobre tudo o que o case pede, listado em [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md). Ele é a entrega obrigatória e
vem primeiro.

Os extras abaixo foram escolha do Tiago para deixar o produto melhor. Ficam separados do núcleo e fora da entrega
obrigatória:

- **Social (seguir, ver o perfil de outro aluno, pesquisar):** estudar com companhia motiva mais. O ranking já é um
  pouco social, e o social leva isso adiante.
- **Mapa lo-fi, com baús e caminhada:** jogos aconchegantes lo-fi estão em alta, porque as pessoas querem fugir das redes
  sociais. Para quem estuda pesado para o Enem, um joguinho dentro do app alivia a tensão.
- **Roupas por nível:** recompensa visível de progresso.
- **Animações do personagem**, como tapar os olhos quando o aluno digita a senha.

Privacidade no social: como há alunos menores de idade, o social é seguro pelo desenho. O aluno aparece só com apelido
e personagem, sem foto, e em vez de chat aberto há só reações prontas. Verificar a idade com uma API foi descartado,
porque cortaria o público jovem e tem custo. Detalhes no [ADR](ADR.md), em "Extras".

## Como trabalhei

O Tiago coordenou o trabalho pelo Claude Duet, no celular, ligado a uma sessão do Claude Code numa VPS. A IA executa e
ele decide: cada etapa (design system, protótipos, spec) só avançou com a aprovação dele. Na fase do código, ele revisa o
que saiu de tempos em tempos.

1. **Antes do código:** design system, protótipos no Claude Design e [spec](docs/SDD.md), com duas revisões por
   subagentes que não tinham participado do trabalho.
2. **Código, pelo devloop:** um ciclo de agentes guiado pela spec. A spec vira uma [fila](devloop/queue.json) de tarefas
   pequenas. Para cada uma, um agente começa sem a conversa anterior, escreve o teste, faz o commit vermelho e só então o
   código. Depois rodam lint, typecheck, Prettier e testes, e um revisor independente lê o diff. A tarefa só passa com
   tudo verde.
3. **Em paralelo:** a VPS e um Mac trabalharam em tarefas diferentes, cada uma no seu branch.
4. **Conferência no celular:** o Tiago abriu o app no Expo Go e viu que as telas não seguiam o protótipo. Testes e
   revisor tinham passado, porque conferiam as regras e não o visual. A spec passou a exigir a fidelidade, com o print
   do app ao lado do protótipo, e entrou uma fase só para isso (F13, na fila).

Nem tudo saiu em linha reta. A junção dos PRs do Mac e o conserto do CI foram feitos na sessão, fora do loop. Em algumas
tarefas, um commit `wip:` juntou o que devia estar separado; quando isso misturou teste e código, houve casos desfeitos
com `revert` e refeitos na ordem. O registro dos prompts, dos erros da IA e do que foi recusado está no
[AI_LOG](AI_LOG.md).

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
