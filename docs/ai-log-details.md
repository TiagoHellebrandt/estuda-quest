# Detalhe do AI_LOG

Texto inteiro do que o [AI_LOG](../AI_LOG.md) resume. Só mudou o lugar: os fatos e os hashes são os mesmos do
registro. Os hashes estão no ramo de entrega ou numa tag `evidence/*`.

## Prompts principais

Editei os prompts 1 a 3 para ficarem claros e curtos: não são transcrições literais, mas o pedido é o mesmo. Nos
prompts 4 a 9, dos protótipos, fiz o pedido por voz, e ele está resumido em uma frase; o prompt enviado à IA é
trecho real, encurtado com "...". No prompt 6, o corte tirou também uma menção ao prazo. Nos prompts 10 e 11, os
trechos também são reais.

### Prompt 1

**Extrair o design system (11/12/2026)**

**Pedi à IA:**

1. Ler o PDF do case e levantar todos os requisitos.
2. Abrir no Chrome o site da Estuda.com e a página do app na Play Store e extrair fontes, cores, espaçamentos, raios,
   sombras e componentes. Salvar em um arquivo de design tokens em JSON, com um resumo em Markdown.
3. Criar o repositório do case e subir o design system como primeiro commit.
4. Registrar desde o início, no `AI_LOG.md`, os prompts, os erros da IA e o que foi recusado.

**Para quê:** ter uma base visual fiel à Estuda.com e revisá-la antes de qualquer protótipo de tela ou código.

### Prompt 2

**Revisar o design system (11/12/2026)**

**Pedi à IA:**

1. Conferir de novo o design system contra o site e a página do app na Play Store e corrigir o que estiver errado.
   O app.estuda.com tem bloqueio antirrobô: não contornar, só registrar.
2. Criar o `CLAUDE.md` com as regras do case.
3. Registrar no `AI_LOG.md` o que a IA errou e o que foi corrigido.
4. Mostrar o design system de forma visual.

**Para quê:** corrigir os erros da primeira extração e decidir a aprovação vendo o resultado, ainda antes de protótipos
e código.

### Prompt 3

**Planejar o case (11/12/2026)**

**Pedi à IA:**

1. Depois do design system, escrever a especificação completa (Spec Driven Development): funcional, técnica,
   arquitetura, telas, critérios de aceite testáveis e tarefas pequenas, em arquivos no repositório.
2. Esperar a minha aprovação do design system, dos protótipos e da spec antes de implementar.
3. Preparar as tarefas para o devloop, um ciclo de agentes guiado por spec, com o commit do teste antes do commit da
   regra.
4. Usar Expo com TypeScript strict e confirmar a versão exata do SDK que traz o React Native 0.81, exigido pelo case.

**Para quê:** só escrever código com escopo e critérios já aprovados, manter o teste primeiro visível no histórico e
poder testar o app no celular pelo Expo Go.

### Prompt 4

**Protótipos: primeira versão (11/12/2026, Claude Design)**

**Pedi:** telas de alto nível, com várias opções de personagem e animação, o personagem andando até a fase e
as questões em cartas que abrem como modal.

**Prompt enviado à IA:**

> Cubra todas as telas e estados que as especificações do PDF exigem, e diga qual requisito cada tela atende; misture o
> design system da Estuda.com com o estilo de jogo (personagem editável, trilha, coletar cartas)... texto do botão azul
> em azul-marinho (contraste 2,88 < 4,5); fonte Inter; contorno com sombra dura só em elementos de jogo; transição base
> 300 ms; cores de disciplina fora das alternativas.

**Para quê:** ver todas as telas e estados exigidos pelo case, cada uma ligada ao seu requisito, já com o design system
e a camada de jogo, antes de escrever a spec.

### Prompt 5

**Protótipos: caminhada, termos e telas que faltavam (11/12/2026, Claude Design)**

**Pedi:** ajustes, porque a caminhada parecia de lado, o termo devia ser o do PDF e faltavam telas.

**Prompt enviado à IA:**

> refazer a caminhada (ciclo de passos de frente/3/4); trocar 'ofensiva' pelo termo do PDF, 'sequência diária
> (streak)'; faltam login, criar conta, recuperar senha, configurações, onboarding, conquistas, missões do dia...
> confira o PDF para não faltar tela; perfil de outro usuário ao tocar no ranking, sem dados sensíveis; pesquisar e
> seguir usuários.

**Para quê:** corrigir a animação, usar o vocabulário do case e completar as telas que faltavam.

### Prompt 6

**Protótipos: mapa visto de cima com baús (11/12/2026, Claude Design)**

**Pedi:** trocar as caixas de correio, porque pegar cartas dos outros soa estranho, por um mapa lo-fi visto de
cima com baús e pergaminhos.

**Prompt enviado à IA:**

> mapa top-down, jogo aconchegante lo-fi, tocar no ponto para andar (sem joystick...); caminhada em 4
> direções conforme o movimento; cada fase é um baú: o personagem para, o baú abre, o pergaminho sobe e vira o cartão da
> questão; baús bloqueados trancados.

**Para quê:** trocar uma metáfora que soava estranha por uma que combina com o mapa e com a questão aberta como cartão.

### Prompt 7

**Protótipos: personagem tapa os olhos na senha (11/12/2026, Claude Design)**

**Pedi:** que o personagem tampasse os olhos quando o aluno digita a senha.

**Prompt enviado à IA:**

> quando o campo de senha ganhar foco, o personagem tampa os olhos com as mãos; ao sair, abaixa; em 'mostrar senha',
> espia entre os dedos; respeitar Reduzir movimento.

**Para quê:** dar ao personagem uma reação no login que mostra que a senha é privada, sem atrapalhar quem desliga as
animações.

### Prompt 8

**Protótipos: revisão de UX com usuários simulados (11/12/2026, Claude Design)**

**Pedi:** revisar o protótipo contra o PDF como designer de produto e simular usuários reais para achar
travas.

**Prompt enviado à IA:**

> revisão como designer de produto sênior das 22 telas: becos sem saída, falta de voltar/cancelar, estados vazios,
> textos confusos, onboarding, conflitos com o PDF; rode pelo menos 2 subagentes simulando usuários (aluno de 15 anos
> sem tutorial; aluno Freemium que fica offline e perde a sessão no meio do bloco); corrija o que for erro e traga o que
> for escolha de produto.

**Para quê:** achar travas de uso e conflitos com o case antes da spec, separando erro, que a IA corrige, de escolha de
produto, que fica comigo.

**Resultado:** 6 travas corrigidas.

### Prompt 9

**Protótipos: estados da pergunta e anti-cola (11/12/2026, Claude Design)**

**Pedi:** mostrar as telas da pergunta e tratar quem sai do app para colar.

**Prompt enviado à IA:**

> seção Pergunta com estados lado a lado: cronômetro cheio e 5 alternativas, selecionada, acertou rápido (+15), errou
> com a correta marcada, dica em streaming com parar e 'Restam X de 3', dica padrão, dicas acabaram, tempo esgotado,
> última questão; anti-cola sem acusar: cronômetro segue, perde o bônus de rapidez, aviso neutro, servidor registra o
> evento.

**Para quê:** ver todos os estados da questão sem precisar jogar e definir o anti-cola ([ADR](../ADR.md), em "Extras").

### Prompt 10

**Revisão crítica isolada (11/12/2026, Claude Code)**

**Pedi:** antes do push, uma avaliação crítica feita por um subagente novo, sem o contexto da conversa, no
papel de avaliador técnico da Estuda.

**Prompt enviado à IA:**

> Você é o avaliador técnico da Estuda.com. Recebeu um repositório como entrega parcial de um case para a vaga de
> Desenvolvedor(a) Mobile... Não penalize o que falta (código, testes, CI, ADR, spec). Julgue com rigor o que já foi
> feito... Somente leitura... Cite arquivo e linha, ou hash do commit, em cada crítica.

**Para quê:** ver o repositório como um avaliador veria, sem o viés de quem fez, e corrigir antes de publicar.

**Resultado:** nota 6 de 10 e cinco problemas graves. Pedi sete ajustes a partir dela, aplicados nos commits
seguintes: este registro revisado, o [ADR](../ADR.md), o escopo no [README](../README.md) e as correções do design system.

### Prompt 11

**Segunda revisão isolada, com o PDF inteiro (12/12/2026, Claude Code)**

**Pedi:** repetir a revisão com um subagente novo, agora usando o texto completo do PDF do case como
critério, e abrir o relatório com a nota comparada à anterior.

**Para quê:** conferir se os ajustes da primeira revisão resolveram os problemas e achar o que ainda contraria o case.

**Resultado:** nota 6,5 de 10. Aprovei nove ajustes, cada um com o seu porquê:

- **Dica só depois de errar:** o PDF pede "Dica ao errar"; antes de responder, a dica deixaria o aluno comparar
  alternativas até achar a certa.
- **ADR com as decisões centrais primeiro:** o avaliador procura ali o que o PDF exige (fila offline, mock, dica em
  streaming, desempate, pontos); os extras foram para o fim.
- **Pontos 18 com streak:** a folha mostrava 15 e contrariava o multiplicador 1,2 aprovado.
- **Motivo do Expo nas minhas palavras:** o PDF pede o CLI, então a troca precisa ser uma escolha explicada.
- **Este registro com os porquês:** sem eles, uma correção parece só obediência, e não decisão.
- **O `.pyc` fora do repositório:** trazia um caminho local da máquina.
- **Prints dos protótipos:** os protótipos estavam só fora do repositório, e quem avalia não teria como vê-los.
- **Seção "Como trabalhei" no README:** mostrar o processo (aprovação por etapa e devloop) sem precisar ler o log.
- **Decisões de pontos, XP e roupas:** fechar os números antes do código, para os testes terem um valor certo.

### Prompt 12

**Começar a implementação pelo devloop (12/12/2026, Claude Code)**

**Pedi:** dar push dos commits, passar os nomes de arquivo para o inglês, salvar o SDD e o contrato de dados
e API aprovados, prazo às 11h, toque de 48 dp, e começar o devloop pela F01, com teste primeiro, AI_LOG a cada tarefa
e push ao fim de cada fase.

**Para quê:** sair da spec aprovada para o código, com o teste antes da regra visível no histórico.

### Prompt 13

**Integrar os PRs do Mac e destravar o CI (13/12/2026, Claude Code, fora do devloop)**

**Pedi:** fazer o merge do PR #2 na `devloop/app/main`, resolver os conflitos dos PRs #3 e #4 e o CI
vermelho do #4, integrar os dois, liberar as tarefas que esperavam cada PR e corrigir o teste que fazia o CI passar
dos 15 minutos.

**Como foi feito:** pelo Claude Code nesta sessão, fora do loop do devloop, porque é trabalho de integração entre
branches e de CI, não uma tarefa da fila. Merge sem squash, com o CI verde antes de cada um.

**Resultado:**

- **PR #2 (F09):** sem conflito; merge em `45c56a6` e tarefas da F09 liberadas em `15493b8`.
- **PR #4 (F10):** conflito só no índice de `src/ui`, que passou a exportar `ErrorBoundary` e `Icon` (`8e893f6`). O CI
  vermelho vinha de testes de `blockRun` e `BlockScreen` que estavam na branch sem os módulos; com a
  `devloop/app/main` junta, os módulos existem. Merge em `b979f02`; F10 e F12 liberadas em `c6f9569`.
- **CI de 15 minutos (`35775e6`):** os testes passavam em cerca de um minuto, mas o Jest não saía. O TanStack agenda a
  coleta de cada consulta sem tela para uma semana depois (o `gcTime` do app), e esse timer segurava o processo até o
  GitHub cancelar o job. No setup do Jest, os timers do TanStack deixaram de segurar o processo; o app não mudou. Com
  `--runInBand`, 16 arquivos travavam sozinhos; depois, a suíte inteira saiu em 26 s e o CI em cerca de 2 minutos.
- **PR #3 (F11):** os dois lados tinham criado o `TextField`. A primeira junção uniu os dois (`0d6b4f7`); depois do
  merge do #4, que já trazia a sua própria união, ficou a dele (`113b685`). Merge em `45fb37d`; F11 liberada em
  `f25a46d`.

### Prompt 14

**Telas fora do protótipo (13/12/2026, Claude Code, fora do devloop)**

**Vi no Expo Go:** ao abrir o app no celular, a tela "Mapa do dia" estava muito diferente do protótipo. Pedi, por
voz: "Então, comparando o protótipo, não está sendo fiel. Então, tem que ajustar isso. Ajusta o SDD se for preciso,
porque o SDD tem que ficar extremamente fiel ao protótipo."

**O que a sessão achou:** o app foi aberto no Chrome da VPS, numa cópia descartável, e cada tela principal foi posta
ao lado do seu protótipo (`docs/prototype/divergences-2026-12-13/`). Nenhuma segue o protótipo:

- **Mapa:** grade de blocos chapados, personagem num círculo e três botões empilhados ("Ver meu perfil", "Ver
  ranking", "Missões do dia"), mais uma lista de baús embaixo. O protótipo é um mapa em pixel art, visto de cima, com
  caminho de areia, árvores, baús com selos, o personagem em sprite e a barra de abas.
- **Em todas as telas:** falta a barra de cinco abas, o cabeçalho com os selos de streak e de pontos e o personagem em
  pixel art; as telas terminam com um botão "Voltar" que o protótipo não tem.
- **Questão, resultado, missões, ranking, perfil, boas-vindas e Criar avatar:** cartões brancos genéricos no lugar do
  baú e do pergaminho, do resultado roxo com a tabela de pontos, das missões com XP e resgate, do ranking com o
  personagem, do perfil com o cabeçalho azul e do céu com o personagem.

**Por que aconteceu:** o critério de pronto de cada tarefa só pedia testes de funcionamento. Nenhuma tarefa nem as
instruções do agente citavam o protótipo, e o repositório só tinha 9 prints dele, sem a fonte; o agente que construía
cada tela não tinha como ver o visual pedido. As telas feitas no Mac (PRs #2 a #4) seguiram o mesmo caminho. Os
testes e o revisor passaram tudo, porque conferiam as regras e não o visual (erro 21).

**O que foi feito:**

- Os 42 protótipos entraram em `docs/prototype/`, com o print e a fonte de cada um e uma tabela que liga cada tela do
  app aos seus protótipos.
- O SDD e o `CLAUDE.md` passaram a exigir fidelidade ao protótipo e o print do app ao lado dele para fechar uma tarefa
  de tela. As abas seguem o protótipo: Missões, Ranking, Mapa, Conquistas e Perfil.
- Nova fase F13 na fila, antes do que falta: o print das telas pelo navegador (F13-T00), o cabeçalho e as abas, o
  personagem em pixel art, o mapa e, depois, cada tela. As regras e os dados não mudam.

## Trabalho no Mac

| Etapa | Teste primeiro | O que a IA errou ou inventou |
|---|---|---|
| `src/theme/tokens.ts` | `c46fb59` (vermelho) → `fb3f615` (verde); o teste lê o `tokens.json` e compara | Erro M1 |
| Theme, provider, `useTheme`, `makeStyles` e fontes | `8fd7551` (vermelho) → `01b41cd` (verde) | Erro M2 |
| Cores do personagem (`cor.avatar`, derivadas) | `103b765` (vermelho) → `4c2ab7e` (verde) | Nada |
| 17 componentes de `src/ui` | Um par por componente, de `23702bf` a `2451eaa` | Erros M3 e M4 |
| F09-T02 Mapa com toque para andar em 4 direções | `9e39ebe` → `9fa9061` (caminho), `cad1325` → `8e98693` (cores do mapa), `a101f13` → `aa41fdd` (Avatar virado), `6e2c536` → `acc802d` (mapa do dia), `c6f64db` → `6914309` (useWalker), `be91ed0` → `84cc499` (tela) | Nada |
| F09-T03 Baú abre e o pergaminho vira a questão | `c051b90` → `9090ccb` | Nada |
| F09-T01 Criar avatar (S05) | `1d19635` → `20c9d46` (regras), `05405fb` → `84353e8` (tela) | Erros M5 e M6 |
| F11-T01 Criar conta e Recuperar senha (S03, S04) | `2779ccb` → `ea999d8` (TextField), `c4e16fd` → `f6796e7` (validação), `01ba766` → `db1b2e2` (personagem tapa os olhos), `76140c5` → `70d2517` (telas) | Erros M7 e M8 |
| F11-T02 Pesquisar, perfil de outro aluno, seguir e seguidores (S18 a S20) | `ea007e8` → `1e207f9` | Nada |
| F11-T03 Configurações e Notificações (S21, S22) | `0613f53` → `2d3a084` | Nada |
| F10-T04 Painel de falhas (S24) | `145882c` → `994f936` | Nada |
| F10-T01 ErrorBoundary por tela (parte de `src/ui`) | `b57af81` → `0ece320` | Nada |

**Onde ficou a lógica da F09:** o `ARCHITECTURE.md` pede regra pura em `src/domain`, mas `src/domain` é da VPS. As
regras puras do mapa e do editor ficaram em `src/features/map/logic` e `src/features/avatar/logic`, sem React e com
teste próprio, e podem ir para o domínio na junção. O tipo `AvatarDraft` repete a forma do schema `Avatar` até o
domínio publicar o `z.infer`. Os textos estão em `src/content/pt-BR.extras.ts`, para não colidir com o `pt-BR.ts`. Na F11 vale o
mesmo: validação em `src/features/auth/logic` e tipos sociais em `src/features/social/types.ts`, porque o contrato
lista as 4 rotas sociais sem schema de resposta.

**F10 no Mac (12/12, à noite):** pedi, pela VPS, que o Mac não ficasse parado esperando o CI e pegasse
uma parte adiante sem colidir. A F07 e a F08 são da VPS, então o Mac pegou o painel de falhas e o `ErrorBoundary`; ligar
os dois em cada rota, no `reporter` e no toque longo do logo fica com a VPS. Na junção com a `devloop/app/main`, os dois
`TextField` (o da VPS, para o Entrar, e o do Mac, para Criar conta) viraram um só, com as duas intenções e os dois
testes.

### Erros M1 a M8

| # (Mac) | O que aconteceu | Como foi percebido | Correção |
|---|---|---|---|
| M1 | O `ARCHITECTURE.md` fala em Inter nos pesos 400, 500, 600 e 700, mas o design system aprovado usa 400, 700 e 900, com itálico no placar, no destaque e no selo. | A IA, ao comparar os dois documentos. | Valeu o design system, como o próprio `ARCHITECTURE.md` manda ("os valores finais vêm do design system"). |
| M2 | O `@expo/vector-icons` não carregava no Jest: o `expo-font` pede o `expo-asset`, que a IA não instalou junto. | Teste de prova antes do primeiro componente. | `expo-asset` instalado num commit próprio (`79caff0`). |
| M3 | O teste do Skeleton buscava um elemento escondido do leitor de tela sem `includeHiddenElements` e usava `UNSAFE_queryByType`, que o RNTL 14 não tem mais. | Os testes falharam no commit do código. | Busca com `includeHiddenElements` e falta de spinner conferida pela role `progressbar`. |
| M4 | O script de gates da IA não parava quando um teste falhava, e o commit do Skeleton saiu vermelho. | A IA, ao ler a saída depois do commit. | O commit ainda não tinha ido para o GitHub: foi corrigido com `--amend` antes do push, e o script passou a falhar junto com o teste. |
| M5 | O teste vermelho de `toggleItem` esperava trocar o chapéu sem receber o catálogo, que é o único jeito de saber o lugar da roupa já vestida. A primeira tentativa de código escondia um mapa global para compensar. | A IA, ao ver o teste falhar e o atalho ficar frágil. | O catálogo virou argumento obrigatório, e o teste foi ajustado no commit do código (`20c9d46`), como diz a mensagem dele. |
| M6 | O `onPress` de salvar devolvia a promessa do `onSave`, e o `fireEvent.press` do RNTL 14 esperava por ela: o teste de "botão desabilitado enquanto salva" travou até o tempo limite. | O teste estourou 5 s. | O toque dispara o salvamento sem devolver a promessa (`void save()`). |
| M7 | A IA escreveu `as` para calar o TypeScript duas vezes (nas cores do personagem e na validação dos formulários), contra o `ARCHITECTURE.md`. | A IA, ao revisar o próprio diff antes do commit. | Os dois trocados por código sem cast antes de commitar. |
| M8 | No teste de "tapar os olhos", a IA escreveu uma asserção sem efeito (`toBeNull` sem os parênteses, que nunca falha). | A IA, ao reler o teste antes do commit vermelho. | Linha trocada por uma conferência real: as mãos têm a cor da pele. |

## Tarefas do devloop

Uma seção por tarefa, na ordem da tabela. Onde a tarefa teve mais de uma linha (nova tentativa ou conflito), elas
ficam juntas.

### F06-T02

**F06-T02 Questão com timer por dificuldade e resposta na hora (S07)**

- **Teste primeiro:** `29c81c8` (vermelho) → `944780b` e `e057c23` (verde); `9f0137f` (vermelho) → `d62ee43` (verde)
- **O que a IA errou ou inventou:** O mock automático do jest-expo devolve undefined no randomUUID do expo-crypto; o jest.setup passou a gerar o uuid v4 pelo Node. A tentativa 001 não fez commit (o hook do Bash apontava para um guard.py que não existia no worktree). A tentativa 003 juntou os dois commits verdes num `wip` e citou aqui hashes fora do histórico, e a revisão barrou; nesta tentativa os dois commits originais voltaram por cherry-pick, com a hora de autoria original e hashes novos. A IA também importou o Ionicons direto na feature; a revisão barrou e o ícone passou para `Icon` em `src/ui`. No teste novo de dois toques, a IA primeiro disparou dois `fireEvent.press` sem esperar e o teste falhou pelo motivo errado (fila vazia); passou para o hook, e a guarda foi conferida trocando `stateRef` por `state` (o teste falha com 2 itens)

### F06-T03

**F06-T03 Timer zerado: errada, gabarito e dica liberada**

- **Teste primeiro:** `f58cf94` (vermelho) → `8d5a643` (verde)
- **O que a IA errou ou inventou:** O "relógio falso" virou um `clock` injetado no `createTestServices` (o `jest.useFakeTimers` depois de montar a tela não move o setInterval já criado com timer real). Sem toque, a alternativa enviada é `''` (TIMED_OUT_ALTERNATIVE_ID): o schema aceita, o mock conta como errada e a dica cai na dica geral. O efeito do timer zerado ficou sem lista de dependências, com o comentário do porquê (o `submit` muda a cada render e o stateRef impede a resposta dobrada)

### F06-T04

**F06-T04 Resultado do bloco (S10)**

- **Teste primeiro:** `88823ad` (vermelho) → `17fa5cf` (verde)
- **O que a IA errou ou inventou:** A primeira versão abria o resultado com um `useEffect` na fase `finished` e um `eslint-disable` de `exhaustive-deps`; antes do commit, a IA trocou por um aviso no `next` do `useBlockRun` (`onFinished` com o resumo), que dispara uma vez só e sem desligar regra do lint. Os pontos do resultado são os otimistas das 5 respostas; o total do aluno o servidor corrige depois

### F10-T05

**F10-T05 E2E com Maestro de um fluxo**

- **Teste primeiro:** `ea06a40` (vermelho) → `fd4f31c` (verde)
- **O que a IA errou ou inventou:** O Mapa ainda não tem o baú (F06-T05 não está nas dependências), então o fluxo não tinha como chegar ao bloco; a IA criou o link `estudaquest://block` (React Navigation `linking`, `scheme` no app.json) em vez de mexer no Mapa que outra tarefa está fazendo. O app.json não tinha `android.package` nem `ios.bundleIdentifier`, que o Maestro precisa como appId; entrou `com.estudaquest.app`. Nesta máquina não há Maestro, Java nem emulador: o fluxo não foi rodado num aparelho. O teste no Jest confere o arquivo do fluxo contra o app (appId, link que vira a rota Block, textos de pt-BR.ts lidos como regex, conta de demonstração do mock)

### F06-T06

**F06-T06 Anti-cola com aviso neutro (S09)**

- **Teste primeiro:** `c520bac` (vermelho) → `c8cb20b` (ajuste do teste) → `1644bfb` (verde)
- **O que a IA errou ou inventou:** O teste vermelho conferia o `answerId` lido da fila depois do envio, mas online a fila já tinha esvaziado; o teste passou a conferir a fila vazia e o registro no mock, num commit só de teste. A IA escolheu contar só o `background` do AppState (o `inactive` do iOS também aparece com a central de controle e com ligação), e o tempo da questão continua correndo, como o DATA-API aprova

### F07-T01

**F07-T01 Porta da dica (hintStream)**

- **Teste primeiro:** `d27df7d` (vermelho) → `7d1925b` (ajuste do teste) → `316ee9c` (verde) → `0595bfa` e `bfb0277` (comentários)
- **O que a IA errou ou inventou:** O primeiro teste vermelho montava a cota do `start` com o campo errado; virou `resetsAt`, como no `HintQuota`, num commit só de teste. A revisão reprovou duas tentativas pelo histórico, não pelo código: ao retomar a tarefa, o harness juntou teste e código num commit `wip` e o AI_LOG citava hashes que não estavam no branch. Nesta tentativa a IA não reescreveu o código: trouxe os quatro commits originais com `git cherry-pick`, na ordem, viu o teste falhar sem o módulo antes de trazer o código, e cita aqui só hashes deste branch. O tempo de 5 s recomeça a cada pedaço (a SDD diz "5 s sem pedaço"); o comentário foi alinhado. O teste injeta o `fetch` global, que passa pelo MSW; o caminho real do `expo/fetch` não foi rodado num aparelho
- **Recusado:** Ampliar o `touches` da tarefa na fila de dentro do loop (a revisão anterior pediu que isso venha da sessão)

### F07-T02

**F07-T02 Dica só depois de errar, com Parar (S08)**

- **Teste primeiro:** `a312134` (vermelho) → `f4330c0` (verde)
- **O que a IA errou ou inventou:** O lint barra a feature block de importar a feature hint (e o contrário), então a IA não pôs o painel direto na tela do bloco: o `BlockScreen` recebe um `renderHint` e o `src/app` monta a rota `BlockRoute` com o `HintPanel`; o teste de integração ficou em `src/app/hint.test.tsx`. O `answerId` de cada resposta passou a ficar no `useBlockRun`, porque a dica é pedida sobre ela. O `HintSource` entrou nos serviços com o plano B (`hintLines` do mock), que é o caminho do app. Parar tira o texto parcial na hora, sem esperar a porta. A primeira versão definia o `getAccessToken` depois do cliente HTTP que o usa; corrigido antes do commit. A espera da resposta confirmada e a dica offline ficam para a F07-T04 (o teste espera a fila esvaziar antes de pedir)

### F07-T03

**F07-T03 Contador, limite, 429 e caminho para o Plano (S17)**

- **Teste primeiro:** `b3e2864` (vermelho) → `96b3070` (verde)
- **O que a IA errou ou inventou:** Nenhum erro apareceu nos gates. A cota vem do `GET /me` (chave e schema em `src/api/me.ts`), sobe com o `start` da dica pelo novo `onQuota` do `hintStream` e é confirmada de novo no fim, porque o servidor pode devolver a dica. Sem a cota carregada o botão continua e quem barra é o 429; o `BlockRoute` já busca o `/me` ao abrir o bloco, para o botão não aparecer e sumir. A tela do Plano só mostra: não há assinatura no app. Fora do `touches` mexeu em `src/api`, `src/app`, `src/lib/navigation.ts` e `pt-BR.ts`. Não foi visto num aparelho

### F08-T01

**F08-T01 Feature flag e porta do módulo (S23)**

- **Teste primeiro:** `cd9780d` (vermelho) → `3590b12` (verde)
- **O que a IA errou ou inventou:** A primeira versão fazia a tela S23 montar outra consulta da flag: depois do erro ela buscava de novo, voltava para "carregando" e desmontava, em laço; corrigido com o estado de erro mantido até chegar valor e o "Tentar de novo" por refetchQueries. A revisão reprovou uma tentativa pelo histórico: ao retomar a tarefa, o harness juntou teste e código num commit `wip` (com marcas de conflito no AI_LOG) e a linha citava hashes fora do branch. Nesta tentativa a IA trouxe os commits originais com `git cherry-pick`, na ordem, viu os 4 testes da porta falharem antes de trazer o código, e resolveu o conflito no próprio cherry-pick do código (Bloco, Resultado e, depois da F07-T03, o Plano dentro da flag ligada; rotas e textos das duas partes). Na segunda vez o harness juntou de novo tudo num `wip`; a IA refez o cherry-pick dos mesmos commits sobre a integração nova, de novo com os 4 testes vermelhos antes do código. A flag fica na persistência do TanStack (raiz `flags`), não numa fatia do Zustand como diz o ARCHITECTURE.md; o disco guarda até 7 dias (maxAge), então depois de uma semana sem rede ela volta a desligada

### F07-T04

**F07-T04 Dica offline padrão e espera da resposta confirmada**

- **Teste primeiro:** `352a32d` (vermelho) → `5b4611a` (verde) → `09d3453` (ajuste)
- **O que a IA errou ou inventou:** Na primeira versão do teste vermelho, três dos quatro casos falhavam na preparação, não pelo que faltava: a IA chamou o `act` do RNTL 14 sem `await` e a árvore do teste seguinte saía vazia. Com o `await`, os quatro passaram a falhar pelo motivo certo antes do commit. Offline, o `useHint` mostra a dica padrão sem chamar a porta da dica, então a cota não muda. Online, com a resposta ainda na fila, a dica espera a resposta sair da fila (`awaitConfirmed`, que ouve a fila e a rede); se a rede cai durante a espera, entra a dica padrão, e Parar cancela a espera. A revisão reprovou uma tentativa pelo histórico: o harness juntou teste e código num `wip`. Nesta tentativa a IA trouxe os commits originais com `git cherry-pick`, na ordem, e viu os quatro testes falharem antes de trazer o código. Depois, pelos apontamentos da revisão, a espera só aparece se a resposta ainda está na fila (sem passar por "Esperando…" quando já foi confirmada) e o teste do Parar deixou de esperar 20 ms de relógio. Fora do `touches`, mexeu em `pt-BR.ts` (texto da espera). Não foi visto num aparelho

### QC-01

**QC-01 Limpeza dos 38 nits abertos da revisão**

- **Teste primeiro:** `af33b92` (vermelho) → `d818cc3` (verde)
- **O que a IA errou ou inventou:** Prompt: resolver os nits abertos de `devloop/nits.jsonl`, do mais antigo ao mais novo. Resultado: 20 resolvidos, 10 marcados como wontfix com o motivo (5 são ajuste de `touches` de tarefas já fechadas, que cabe à sessão) e 8 viraram pergunta (ask) para o autor: token de ícone, design do botão, E2E e expo/fetch num aparelho, SDD do Parar, logout e cache, flag no ADR, botão Tentar de novo. Erros da IA: o teste vermelho da troca de bloco travou a execução do Jest, que não saiu depois de falhar, e a IA precisou rodá-lo de novo com `timeout`. Um `pkill` largo derrubou a própria execução seguinte. A IA escreveu no `useHint` um motivo que ninguém decidiu ("a cota não depender de quando o aluno ficou sem internet"); trocou pelo que o código faz. Também gravou nas linhas dos nits um horário inventado (02:00) e o corrigiu para o horário real. Não foi visto num aparelho

### QC-02

**QC-02 Limpeza dos 39 nits abertos da revisão**

- **Teste primeiro:** `29e7433` (vermelho) → `d634ead` (verde)
- **O que a IA errou ou inventou:** Prompt: resolver os nits abertos de `devloop/nits.jsonl`, do mais antigo ao mais novo. Resultado: 21 resolvidos, 10 wontfix com o motivo (3 são ajuste de `touches`, que cabe à sessão; 2 esperam uma tarefa de abas que não está na fila; 2 já estão na F10-T01; 2 pediriam reescrever histórico publicado; 1 o Zod já impede) e 8 viraram pergunta (ask) para o autor: aluno trocado no aparelho (celebradas e /me, junto da N0030), missões padrão também em falha de rede, resgatada só na tela, estado offline do mapa, duas celebrações juntas, Card game no aviso de nível, token de altura de linha. A fila vazia passou a invalidar me, ranking e missões, como o DATA-API pede no passo 6 e o código ainda não fazia. Erros da IA: escreveu no `useLevelUp` um ramo para uma segunda subida com o aviso aberto, sem teste no commit vermelho, e o tirou na própria revisão. Dois nits partiam de premissas que não valiam e a IA conferiu antes de seguir: o hash citado na N0065 é o do commit da tentativa, não o do histórico publicado (`c9900be`), e o /me sem avatar da N0073 não passa pelo Zod. O `UNSAFE_queryAllByType` sugerido na N0067 não existe no RNTL 14; virou um percurso da árvore pelo tipo. Não foi visto num aparelho

### F08-T03

**F08-T03 Conquista animada uma vez (S11) e selos no perfil (S15)**

- **Teste primeiro:** `724fdf8` (vermelho) → `cb0923d` (verde)
- **O que a IA errou ou inventou:** Prompt: animar cada conquista uma vez só, mesmo com resposta repetida, e mostrar os selos no perfil. A leitura literal do DATA-API ("`replayed: true` não anima") ignoraria a resposta repetida inteira, mas o mock devolve a conquista também na repetida, e no caso do PDF (500 depois de gravar) a repetida é a primeira resposta que chega: a conquista nunca animaria. A regra ficou no domínio (`toCelebrate`): anima o que ainda não está em `celebrated`, marcado antes de animar, e o teste cobre o 500 seguido do retry. A lista `celebrated` reidrata junto com a fila, antes do primeiro envio. A F08-T02 (em paralelo) também cria o perfil; a rota, as chaves de texto e o botão no mapa seguem as mesmas linhas dela para a integração juntar sem conflito grande. A lista `celebrated` é do aparelho, não do aluno: outro aluno no mesmo aparelho não vê a animação de uma conquista que o primeiro já viu

### F08-T04

**F08-T04 Ranking com useInfiniteQuery, minha linha fixa e vazio (S14)**

- **Teste primeiro:** `a49803f` (vermelho) → `c8c6913` (verde)
- **O que a IA errou ou inventou:** Prompt: ranking da semana paginado, sem aluno repetido entre páginas, com a minha linha sempre visível e o vazio. O `useRanking` junta as páginas pelo `mergeRankingPages` do domínio (vale a versão mais nova) e a minha linha vem do `me` da resposta mais nova. Puxar para atualizar corta o cache para a página 1 antes de buscar, para recomeçar dela sem apagar a lista da tela. O teste do aluno repetido usa a falha `rankingShift` do mock. Depois do verde, a IA viu que o teste ainda passaria se a falha não acontecesse e acrescentou a conta das linhas (2 × perPage − 1), que prova que havia uma repetida. A posição na lista é a da ordem junta, não a que veio na página; a da minha linha é a do servidor. Fora do `touches`, mexeu em `RootNavigator`, `navigation.ts`, `pt-BR.ts` e no botão "Ver ranking" do mapa, até as abas existirem. Não foi visto num aparelho

### F08-T05

**F08-T05 Missões do dia com padrão silencioso e resgate de XP (S12)**

- **Teste primeiro:** `1aaa4eb` (vermelho) → ajuste do teste (dentro da tag `evidence/F08-T05-red-2`) → `d7e1665` (vermelho) → commit não publicado (F08-T05, missões com padrão silencioso) (verde)
- **O que a IA errou ou inventou:** Prompt: tela de missões em que missão inválida vira as padrão sem erro para o aluno, progresso do dia e resgate conferido pelo servidor. O GET passa com `z.unknown()` e o schema roda no `pickMissions`, para a falha não virar erro de tela; o aviso vai para o `reporter`. O dia vem do `serverTime` do `/me`. Erro da IA: a primeira versão oferecia "Resgatar" também nas missões padrão, mas o servidor não conhece os ids delas e responderia 404 sempre; achado na revisão do próprio diff, virou teste vermelho e agora a padrão concluída mostra "Concluída" sem resgate (decisão a confirmar com o autor). O teste do resgate deixava aviso de `act` porque a resposta chegava durante o `findBy`; o clique agora fica num `act` assíncrono. O "Resgatada" fica no estado da tela: ao voltar à tela o botão reaparece e o servidor responde `alreadyClaimed` sem dar XP de novo. O harness juntou a tentativa num `wip` com conflito contra a F08-T04 (ranking); a IA voltou o branch para a base e trouxe os commits originais com `git cherry-pick`, na ordem, resolvendo o conflito no do código: rota, tipo da rota, textos e botão no mapa ficaram com o ranking e as missões juntos. Fora do `touches`, mexeu em `RootNavigator`, `navigation.ts`, `pt-BR.ts` e no botão do mapa. Não foi visto num aparelho

### F06-T05

**F06-T05 Lista de baús do Mapa (S06, versão P0)**

- **Teste primeiro:** `4d98ae9` (vermelho) → `33a2cbe` (verde)
- **O que a IA errou ou inventou:** Ao trocar o bloco salvo pelo pré-carregado, o primeiro código não conferia se o pré-carregado também já estava feito; a revisão do próprio diff pegou antes do commit. Nas retomadas, o harness juntou teste e código num commit `wip` (na última, com marcas de conflito contra as missões da F08-T05); a IA o desfez com `git revert`, trouxe os dois commits originais com `git cherry-pick`, na ordem, viu os testes falharem antes de trazer o código e resolveu o conflito no commit do código: o mapa mantém os botões de perfil, ranking e missões acima da lista de baús. O código antigo buscava o `/me` com chave própria; passou a usar o `meQuery` de `src/api/me.ts`, e o teste conta só os botões de baú

### F08-T06

**F08-T06 Nível e roupas no perfil e subiu de nível (S13, S15)**

- **Teste primeiro:** `5694385` (vermelho) → `4a8746b` (verde)
- **O que a IA errou ou inventou:** Prompt: mostrar no perfil o nível, a barra de XP do nível e as 7 roupas, com a bloqueada em sombra, e o aviso "Subiu de nível" com a roupa nova e a coleção completa. O nível e as roupas liberadas vêm do `/me` (vale o servidor); o XP só desenha a barra, pelo `levelProgress` novo no domínio (o `levelFromXp` passou a usá-lo). A roupa bloqueada aparece em sombra, sem o nome, só com o nível que a libera. O aviso S13 fica por cima de qualquer tela, como o da conquista, e só aparece quando o nível do cache do `/me` sobe depois de aberto (o resgate de missão grava o nível novo no cache); o nível com que o app abre não anima. Erro da IA: no teste vermelho do aviso, a IA chamou o `act` do RNTL 14 sem `await` (o mesmo erro da F07-T04), e os casos falhariam mesmo com o código pronto; corrigido junto com o código, depois de ver pelo log que o nível subia mas a tela não atualizava. Fora do `touches`, mexeu em `src/domain/level.ts`, `pt-BR.ts` e `RootNavigator` (monta o aviso). Não foi visto num aparelho

**F08-T06 (fix-forward) Contraste da roupa bloqueada**

- **Teste primeiro:** `2941cdb` (vermelho) → `c9900be` (verde)
- **O que a IA errou ou inventou:** Prompt: corrigir o bloqueio da revisão independente. A IA tinha usado `color.skeleton` (#D6DADD) como fundo da roupa bloqueada, com a legenda em `textSecondary`: 4,29:1, abaixo do 4,5 exigido, e com o token de "carregando" num conteúdo real. O gerador do design system só confere os pares que conhece, por isso o gate não pegou. Correção: fundo `background` (5,27 com `textSecondary`) e contorno tracejado em `border` (3,23, acima de 3 para contorno); a sombra fica no ícone cinza. O teste agora confere o estilo, não só o `testID` (nit da revisão). `touches` passou a listar `src/domain/level.ts`, `pt-BR.ts` e `RootNavigator`. Na retomada, o harness tinha juntado teste e código num `wip` e a revisão reprovou o histórico; o trabalho foi descartado e a IA trouxe os quatro commits originais com `git cherry-pick`, na ordem, vendo cada teste falhar antes do código (os hashes desta linha e da anterior são os deste branch)

### F10-T02

**F10-T02 Skeletons nas telas que carregam (R13)**

- **Teste primeiro:** `f1ad546` (vermelho) → `fc9008e` (verde)
- **O que a IA errou ou inventou:** Prompt: carregando mostra skeleton, não spinner. As seis telas que buscam dados já passavam pelo `ScreenState`, com três barras iguais; cada uma ganhou um skeleton com a forma do próprio conteúdo (baús, questão com timer e alternativas, cartões de missão, linhas do ranking, selos, cartões do plano), medido pelos tokens do theme. O teste segura os GETs no MSW (`holdApiReads`, em `test/utils.tsx`, fora do `touches`), confere o skeleton, o "Carregando" ocupado e a ausência de `ActivityIndicator`, e depois solta a resposta e vê o conteúdo no lugar. Erro da IA: o teste buscava o skeleton sem `includeHiddenElements`; como o `Skeleton` fica fora da árvore de acessibilidade, o RNTL 14 não o achava e o "sumiu" passaria sempre. Corrigido junto com o código, antes do verde. Uma execução do Jest ficou presa num pipe com `sed`/`head` e foi parada; as seguintes rodaram com `timeout` e `--forceExit`. Na retomada, o harness juntou teste e código num `wip` com conflito contra a F08-T06 (perfil e AI_LOG); a IA voltou o branch para a base e trouxe os dois commits originais com `git cherry-pick`, viu os 6 testes novos falharem antes do código e resolveu o conflito do perfil mantendo nível, roupas e o skeleton (os hashes desta linha são os deste branch). Não foi visto num aparelho

### F10-T03

**F10-T03 Labels, área de toque de 48 dp e reduzir movimento (R13)**

- **Teste primeiro:** `bf07780` e `715a1c4` (vermelho) → commit seguinte (verde)
- **O que a IA errou ou inventou:** Prompt: toda ação tem `accessibilityLabel`, área de toque de 48 dp e "reduzir movimento" troca animação por troca direta. A IA escreveu uma auditoria (`test/a11y.ts`) que percorre a árvore renderizada e acusa todo toque ou campo sem label ou menor que 48 dp (conta o `hitSlop`), e a rodou em cada tela: boas-vindas, entrar com erro, mapa, perfil, ranking, missões, questão com resposta errada e dica, resultado, plano e gamificação desligada. As telas já cumpriam a regra (os componentes de `src/ui` exigem label no tipo e têm 48 dp), então esse teste nasceu verde; para não ser um teste que passa sempre, um caso prova que a auditoria pega toque sem label, pequeno e campo sem label. O que faltava era a troca de tela: o `RootNavigator` animava sempre. Agora usa `useStackScreenOptions`, que põe `animation: 'none'` com "reduzir movimento" ligado. Erros da IA: a primeira versão da auditoria começava em `screen.root`, que é só o primeiro elemento, e ignorava irmãos e folhas por cima (trocado por `screen.container`); no teste do hook, chamou o `render` do RNTL 14 sem `await` (o mesmo erro da F07-T04 e da F08-T06) e corrigiu num commit de teste próprio, antes do código. Rodar um arquivo que monta o `AppRoot` sozinho deixa o Jest aberto (já acontecia no `gamificationGate`); localmente com `--forceExit`. Fora do `touches`: `src/app` e `test/`. Sem teste com leitor de tela de verdade nem num aparelho

### F09-T02

**F09-T02 (fila da VPS) Ligar o mapa do PR #2 no lugar da lista de baús**

- **Teste primeiro:** `e22039c` (vermelho) → commit seguinte (verde)
- **O que a IA errou ou inventou:** Prompt: ligar o mapa top-down do PR #2 com o `blocksCompleted` real, sem recriar o que o Mac fez. Como uma feature não importa outra, a ligação ficou no `src/app`, no mesmo padrão da dica no bloco: a tela do mapa (feature block) ganhou `renderMap`, que recebe `blocksCompleted` e o avatar do `/me` e o `openNext` do bloco; o `MapRoute` do `RootNavigator` encaixa o `DayMap`. Na feature map, a única mudança foi separar o corpo da tela (`DayMap`, sem `Screen` nem título) do `MapScreen`, que continua igual por fora e com os testes do PR #2 verdes. O baú liberado é sempre o seguinte ao último feito, então o índice que o mapa devolve não é usado: abre o próximo bloco do aluno, como a lista fazia. O teste novo monta o `AppRoot` com o mock e confere os baús aberto, liberado e trancado e a abertura do bloco depois de o personagem andar; a auditoria de acessibilidade (F10-T03) passou a entrar pelo baú do mapa. Sem a `renderMap`, a lista da versão P0 continua (testes da feature block). Fora do `touches`: `src/features/map`. Não foi visto num aparelho

### F08-T02

**F08-T02 Streak na tela e streak perdido (S16)**

- **Teste primeiro:** `27ca2e7` (vermelho) → commit não publicado (F08-T02, teste do ×1,2 sem rede) e commit não publicado (F08-T02, teste do ×1,2 busca o /me antes) (ajustes do teste) → commit não publicado (F08-T02, streak do servidor no perfil) (verde)
- **O que a IA errou ou inventou:** O protótipo 38 não está no repositório, então o streak perdido virou um estado do cartão de streak no perfil, com "Começar de novo" levando a um bloco. A regra é a função pura `streakView` (perdido = streak em zero depois de já ter respondido); a tela lê só o `/me` e não soma a fila nem o relógio. O teste do ×1,2 no otimista errou duas vezes: primeiro desligou só a porta de rede e o MSW confirmou a resposta (a fila esvaziou); depois esperou o cache do `/me` e não o novo render, e na suíte inteira o otimista saiu 15 em vez de 18. Corrigido buscando o `/me` antes de montar o hook. Ao retomar a tarefa, o harness juntou teste e código num `wip` com conflito no AI_LOG (a linha da F07-T04 entrou na integração); a IA trouxe os commits originais com `git cherry-pick` sobre a integração nova, viu os testes falharem antes de trazer o código e manteve as duas linhas. Na segunda vez, o conflito veio com a linha da QC-01; o mesmo caminho: cherry-pick dos originais, os testes vermelhos conferidos de novo antes do código, as duas linhas mantidas. Na terceira vez, o `wip` (`ed3d0e6`) veio com conflito em sete arquivos (nível, roupas, selos, ranking e missões já integrados no perfil, no mapa e nas rotas); a resolução ficou num commit próprio por cima do `wip`, sem reescrever a branch: o perfil junta o cartão de streak com nível, roupas e selos, o teste junta as duas suítes, e o label do botão do perfil no Mapa ficou o da integração, que outros testes já usam. Sem abas ainda, o perfil abre por um botão no Mapa e por `estudaquest://profile`. Não foi visto num aparelho

### F10-T01

**F10-T01 Error Boundary por rota, ligado ao reporter (R13)**

- **Teste primeiro:** `fe411bd` e `ad36688` (vermelho) → commit seguinte (verde)
- **O que a IA errou ou inventou:** Prompt: envolver cada rota com o `ErrorBoundary` do PR #4, sem recriá-lo, e mandar o erro para o reporter. A ligação é um `screenLayout` no navegador, que vale para toda rota, com e sem sessão, inclusive as que vierem depois. O teste monta o `AppRoot` com o ranking e as boas-vindas quebrando de propósito. Erro da IA: o teste voltava ao mapa com `BackHandler.mockPressBack`, que não existe neste Jest; passou a tocar no atalho do mapa que continua montado embaixo, num commit de teste próprio. O lint barrou a primeira versão da função (componente sem nome). Limite: o aviso só tem "Tentar de novo"; no iOS, a questão e o resultado abrem em tela cheia sem gesto de voltar. Na retomada, o harness juntou teste e código num `wip` com conflito neste arquivo (contra a linha da F08-T02); a IA o desfez com `git revert`, trouxe os três commits originais com `git cherry-pick`, na ordem, viu os 4 testes falharem antes de trazer o código e manteve as duas linhas (os hashes desta linha são os deste branch). Não foi visto num aparelho

### F09-T01

**F09-T01 Criar avatar ligado ao primeiro login (S05)**

- **Teste primeiro:** `af86e16` (vermelho, na tag `evidence/F09-T01-red`); na branch integrada, o `wip` `6311b1f` (teste e código juntos) → `19eec6e` (fix do conflito)
- **O que a IA errou ou inventou:** Prompt: ligar o `CreateAvatarScreen` do PR #2 sem recriá-lo; o primeiro login abre a tela e salvar vai por `PUT /me/avatar`. O contrato não tem campo de "primeiro login", então a IA decidiu guardar no aparelho os alunos que já salvaram o personagem (store persistida `avatarSetup`) e só perguntar depois do login digitado, não ao reabrir o app. O catálogo do domínio não diz o lugar da roupa no corpo, e o editor exige: a IA criou o mapa de lugares em `src/app/avatarCatalog.ts`, pelo nome de cada roupa. A primeira execução dos gates quebrou dois testes do `authFlow`, que esperavam o mapa logo depois do login; a IA desligou o Criar avatar nesses testes (e por padrão no `createTestServices`) em vez de mudar o que eles conferem, porque o fluxo novo tem teste próprio. Na retomada, o `wip` veio com conflito no `RootNavigator` (o mapa do PR #2 entrou como `MapRoute`) e neste arquivo; a resolução manteve o Criar avatar no primeiro login e o `MapRoute` no grupo do mapa.

### F09-T03

**F09-T03 Baú que vira questão na abertura do bloco (S07)**

- **Teste primeiro:** `06d0e95` (vermelho) → commit seguinte (verde)
- **O que a IA errou ou inventou:** Prompt: ligar o `ChestReveal` do PR #2 na abertura do bloco, sem recriá-lo. A tela do bloco ganhou o encaixe `renderOpening` (mesmo padrão da dica), e o `BlockRoute` no `src/app` passa o baú; a questão e o timer só montam depois do `onDone`, para o tempo não correr durante a animação. A primeira suíte completa passou, mas três testes antigos que abrem o bloco (`hint`, `a11y`, `map`) chegavam à questão em ~950 ms, perto do limite de 1000 ms do `findBy`: a IA deu a eles uma espera explícita pelo baú, em vez de deixar um teste no limite.

### F11-T01

**F11-T01 Criar conta e Recuperar senha ligados à entrada (S03, S04)**

- **Teste primeiro:** `cd4044e` (vermelho) → commit seguinte (verde)
- **O que a IA errou ou inventou:** Prompt: ligar as telas do PR #3 sem recriá-las, com a tela abrindo pela navegação real. O Entrar ganhou "Criar conta" e "Esqueci minha senha". O critério pede que a tela fale com o mock, mas o contrato não tem rota de cadastro nem de senha e a spec diz "só tela": a IA não inventou rota; o teste percorre o app real e termina no login pelo mock. Como o envio do Criar conta não teria efeito nenhum, a IA fez voltar ao Entrar com o aviso de que a conta não é criada nesta versão.

### F10-T04

**F10-T04 Painel de falhas ligado ao app (S24, R12)**

- **Teste primeiro:** `382c4ce` (vermelho) → commit seguinte (verde)
- **O que a IA errou ou inventou:** Prompt: ligar o `FaultPanelScreen` do PR #4 sem recriá-lo; o toque longo do logo abre e cada chave liga a falha no mock. Nenhum protótipo tem logo: a IA usou o título "Estuda Quest" das boas-vindas e, com a sessão aberta, o título "Mapa do dia", para o painel abrir também no meio da demonstração (modo avião, falha da dica). A rota `Faults` fica num lugar só da pilha, valendo para qualquer grupo. O painel fala com o mock por `src/app/faultBoard.ts`, que lê o `getMock()` a cada chamada, porque o `resetMock` troca o mock depois de o painel abrir; o teste prova isso. Fora do `touches`: uma linha em `WelcomeScreen` e uma em `MapScreen` (o `onLongPress` no título). Não foi visto num aparelho

### F12-T01

**F12-T01 README com "Como trabalhei" e plano do SonarQube**

- **Teste primeiro:** Não se aplica (documento)
- **O que a IA errou ou inventou:** Prompt: escrever no README o "Como trabalhei" e o plano do SonarQube, só com o que de fato aconteceu e sem dado pessoal. No rascunho, a IA citou `npm run screens` como se já existisse; ao conferir o `package.json`, viu que a F13-T00 ainda está pendente e tirou o comando. O SonarQube ficou descrito como plano, não como algo ligado.

### F12-T02

**F12-T02 ADR final em uma página, com os limites conhecidos, e AI_LOG**

- **Teste primeiro:** Não se aplica (documento)
- **O que a IA errou ou inventou:** Prompt: fechar o ADR em uma página, com os limites conhecidos, e o AI_LOG. O ADR antigo passava de uma página e dizia que a dica chega em streaming pelo `expo/fetch`; no app com o mock, ela vem direto do gerador (plano B do DATA-API), e o ADR não tinha sido atualizado. Cada limite foi conferido no código antes de entrar

### F11-T02

**F11-T02 Pesquisar, perfil de outro aluno e seguidores ligados às rotas sociais (S18 a S20)**

- **Teste primeiro:** `9515737` (vermelho) → commit seguinte (verde)
- **O que a IA errou ou inventou:** Prompt: ligar as telas do PR #3 às rotas sociais sem recriá-las. O Perfil ganhou "Pesquisar alunos" e "Seguidores e seguindo"; o seguir muda na hora e volta, com aviso, se o servidor recusar. As telas do Mac pediam o que o contrato não tinha: contadores de seguidores no perfil público e listas de seguidores. A IA acrescentou os dois campos e três rotas de lista no mock e no `docs/DATA-API.md` (a SDD, aprovada, não foi mudada e ainda fala em 4 rotas sociais): **decisão para eu conferir**. Nas telas, só entraram props opcionais (voltar, estados da lista, aviso de erro e não seguir a si mesmo), porque sem o "Voltar" não havia como sair na web. Limite: as listas mostram só os 50 primeiros. Na retomada, o harness juntou teste e código num `wip` com conflito neste arquivo; a IA o desfez com `git revert`, trouxe os três commits originais com `git cherry-pick`, na ordem, viu os 5 testes da tela falharem antes de trazer o código e manteve todas as linhas (os hashes desta linha são os deste branch). Também tirou dos "Limites conhecidos" do `ADR.md` o trecho que dava pesquisa e seguidores como não ligados. Não foi visto num aparelho

### F10-T06

**F10-T06 App abre no Expo Go: polyfills antes do MSW**

- **Teste primeiro:** `795d908` (vermelho) → commit seguinte (verde)
- **O que a IA errou ou inventou:** Prompt: o app quebra no Expo Go 54 com "Property 'BroadcastChannel' doesn't exist"; definir, só onde faltam, BroadcastChannel, Event, EventTarget, MessageEvent e CloseEvent, importados antes de tudo no `index.ts`. O teste apaga os cinco globais e carrega `mock/polyfills`, `msw/native` e `mock/msw` em `jest.isolateModules`; com um `polyfills.ts` vazio (não commitado) ele falhou com `ReferenceError: BroadcastChannel is not defined`, o mesmo erro do aparelho. Erro da IA nas tentativas anteriores: duas foram descartadas na revisão porque, ao resolver conflito, o teste e o código acabaram num commit `wip` só, e o AI_LOG citava hashes que o branch não tinha; esta tentativa refez os dois commits do zero sobre a base. Na retomada seguinte, o harness juntou tudo num `wip` de novo, com conflito neste arquivo (contra a linha da F12-T01); a IA o desfez com `git revert`, trouxe os dois commits originais com `git cherry-pick`, na ordem, viu os 4 testes falharem antes de trazer o código e manteve as duas linhas (os hashes desta linha são os deste branch). Na retomada depois, o `wip` voltou com conflito contra a linha da F12-T02; o mesmo caminho: revert do `wip`, cherry-pick do teste, os 4 vermelhos conferidos de novo (com um `polyfills.ts` vazio, `ReferenceError: BroadcastChannel is not defined`) e só depois o código, com as duas linhas mantidas. Na retomada seguinte (a revisão tinha passado; só o merge deu conflito), o `wip` voltou de novo; o mesmo caminho, agora sem conflito no AI_LOG (que passou a usar merge union): revert do `wip`, cherry-pick do teste, os 4 vermelhos conferidos (`ReferenceError: BroadcastChannel is not defined` com um `polyfills.ts` vazio não commitado) e só depois o código; os hashes desta linha são os deste branch. A IA chegou a usar um campo `#privado` no evento e trocou por um `WeakSet` no módulo, para não depender de como o Hermes trata esse recurso. `npx expo export --platform android` terminou sem erro. Não foi visto num aparelho com o Expo Go

### F11-T03

**F11-T03 Configurações e Notificações ligadas ao perfil (S21, S22)**

- **Teste primeiro:** `a3bf9cd` (vermelho) → commit seguinte (verde)
- **O que a IA errou ou inventou:** Prompt: ligar as telas do PR #3 sem recriá-las. O Perfil ganhou "Configurações", e de lá se chega a Notificações, ao Plano e a "Sair da conta"; as três chaves ficam guardadas no aparelho. Como a spec diz "só tela", a IA não inventou rota: Notificações abre vazia. Nas telas entraram só props opcionais (voltar, ver notificações, aviso ao sair). Ao ligar o "Sair", que ainda não tinha botão, a IA viu que a fila, os totais e o cache passariam para o próximo aluno: sair agora limpa os três e, com resposta por enviar, não sai e avisa. Não foi visto num aparelho nem comparado com o protótipo (F13)

### QC-03

**QC-03 Limpeza dos 28 nits abertos da revisão**

- **Teste primeiro:** `64a660e` (vermelho) → `d75180a` (verde)
- **O que a IA errou ou inventou:** Prompt: resolver os nits abertos de `devloop/nits.jsonl`, do mais antigo ao mais novo. Resultado: 19 resolvidos, 7 wontfix com o motivo (4 são ajuste de `touches` ou notas de tarefa fechada, que cabem à sessão; o `accessibilityLabel` é obrigatório no `Button`; a comparação com o protótipo é da F13; 1 é recomendação de processo sobre histórico já publicado) e 2 viraram pergunta (ask): aviso de nível no meio do bloco (junto da N0063) e a frase do Recuperar senha, que promete um e-mail que não sai. O mapa de lugares das roupas foi para a feature avatar, e roupa sem lugar agora fica fora em vez de ir para a cabeça; o polyfill desfaz o parar no fim do despacho, como no DOM; o `:id` das rotas sociais do mock vem dos parâmetros do MSW. Erro da IA: a primeira tipagem do `screenLayout` com `ScreenLayoutArgs` e `NativeStackNavigationProp<RootStackParams>` não compilou (o navegador passa a união das props de cada rota); virou o tipo da própria prop do `Stack.Navigator`. A IA também escreveu de início um motivo inventado no comentário do `MISSIONS_KEY` ("resgate e progresso mudam com a mesma resposta") e o trocou, depois de conferir a chave, pelo que o código faz: a chave leva o dia. Na primeira tentativa, o harness juntou teste e código num `wip` e a revisão barrou; esta refez sobre a base nova com `git cherry-pick` dos dois commits originais, na ordem, viu os testes falharem antes do código (`Cannot find module './catalog'` e o evento parado que não chegava de novo) e juntou no ADR as duas intenções do conflito (substitutos do mock e Configurações/Notificações da F11-T03). Dos nits da revisão: o comentário do `avatarOnFirstLogin` não cita mais o arquivo; interceptar o barrel `@/ui` no `chestReveal.test.tsx` foi tentado e recusado pelo Jest (`Cannot redefine property: useReduceMotion`), então o teste continua no módulo próprio. Não foi visto num aparelho

### F13-T00

**F13-T00 Print das telas pelo navegador (`npm run screens`), com o lado a lado do protótipo**

- **Teste primeiro:** `09d8896` (vermelho) → `89981f6` (verde)
- **O que a IA errou ou inventou:** Prompt: abrir o app no Chrome da VPS com react-native-web, entrar com a conta de demonstração do mock e salvar o print de cada tela e o lado a lado com o protótipo. O caminho já tinha sido provado numa cópia descartável; a IA o refez no repositório. O `babel.config.js` pedido com `babel-preset-expo` não carregava (`Cannot find module 'babel-preset-expo'`: o pacote só existia dentro do `expo`), então entrou `babel-preset-expo ~54.0.12` em devDependencies, a mesma versão que o `expo` traz. O Jest não lê `.mjs` sem transformar (`Unexpected token 'export'`): entrou um `transform` para `.mjs` no `jest` do `package.json` (o projeto não tem `jest.config.js`). Erro da IA: a primeira receita de "errou" e "dica" tocava na "Alternativa E", mas as questões do mock têm 4 alternativas; trocou pela A da primeira questão do mock ("Água com areia"), que é errada. O lado a lado é desenhado pelo próprio Chrome (as duas imagens numa página), sem biblioteca de imagem. Os 11 prints mostram que as telas ainda estão longe do protótipo (é o que as próximas tarefas da F13 corrigem). `npx expo export --platform android` sem erro. Não foi visto no Expo Go

### F13-T01

**F13-T01 Cabeçalho do jogo e barra de cinco abas**

- **Teste primeiro:** `8a554bd` e `ed1bb96` (vermelhos) → commit seguinte (verde)
- **O que a IA errou ou inventou:** Prompt: fazer o cabeçalho e a barra de abas fiéis a `Trilha`, `Missoes`, `RankingNovo` e `PerfilNovo`, com os valores do servidor. Os ícones são os SVG do protótipo (`react-native-svg`, que roda no Expo Go). Erros da IA achados nela mesma: a primeira versão desenhou o botão do Mapa com 56 e a seta com 44, mas no HTML o contorno soma por fora (62 e 46); o lado a lado mostrou. Os pontos do cabeçalho ficariam em zero até a primeira resposta, porque nada punha o `GET /me` nos totais da fila; a correção virou função de domínio (`seedTotals`), com teste antes. O `seedTotals` é a segunda rodada de vermelho: a tela já estava escrita, sem commit, quando ele entrou. Onde o protótipo manda diferente do texto da tarefa, valeu o protótipo: o sino só no Mapa, o Ranking com a lupa e sem selos, o Perfil sem cabeçalho do jogo. Difere ainda: o ponto vermelho do sino (o contrato não tem avisos, então não há não lidos); o miolo do Mapa, das Missões, do Ranking e do Perfil (F13-T03, T07, T08 e T09), inclusive o título "Meu perfil" e os três botões do Perfil, que o herói azul substitui na T09; os números são os da conta de demonstração, nova. O toque de 48 dp dos botões de 40 e 44 vem por `hitSlop`, sem mudar o desenho. O contorno no botão do Mapa segue o protótipo e a tarefa, embora o `CLAUDE.md` só cite contorno em pontos, streak, missões, conquistas e ranking. Os testes de navegação que usavam os três botões ou "Mapa do dia" passaram a usar as abas e "Mapa de hoje"

### F13-T07

**F13-T07 Missões do dia iguais ao protótipo (S12)**

- **Teste primeiro:** `dec883d` (vermelho) → commit seguinte (verde)
- **O que a IA errou ou inventou:** Prompt: deixar a tela fiel a `Missoes` com os dados reais, sem mudar a regra das missões padrão nem a do resgate. Erro da IA: o teste esperava um só "2 de 2", mas duas missões do dia têm a mesma meta; corrigido no commit do código. Ajuste no teste antigo de resgate: o "+XP" solto virou o aviso "+XP. Confirmado pelo servidor.", porque o selo "+XP" agora fica sempre no cartão. Diferenças do protótipo: (1) o prazo no cartão roxo é branco, porque o lilás #efe4ff dá 4,0 de contraste; (2) a explicação de cada missão é fixa por tipo, porque o contrato da IA não tem subtítulo ("Você errou 2 de Química ontem" não existe nos dados); (3) a faixa "Nível 5! Ver a roupa" ficou de fora: a tela de subir de nível (S13) já abre por cima; (4) o "+XP" que sobe no cartão (animação) não foi feito; (5) a caixa pontilhada "Só do protótipo" não é do app; (6) a silhueta da próxima roupa é sempre a do protótipo. O print usa a conta zerada (0/3, nível 1) e mostra só a primeira dobra; o estado de resgate foi conferido no navegador com o progresso do mock trocado só para isso, e a troca foi desfeita

### F13-T11

**F13-T11 Plano, carregando, erro e sem internet (S17 e estados)**

- **Teste primeiro:** `27ce72b` (vermelho) → commit seguinte (verde)
- **O que a IA errou ou inventou:** Prompt: deixar o Plano igual a `Plano`, o erro de tela igual ao cartão "Erro numa tela" de `Estados` e a faixa igual a `Offline`, com testes antes e o lado a lado de `npm run screens -- plan`. Entraram tokens novos com a origem no protótipo (marinho do topo, apoio `#B9D7EA`, lâmpada gasta, dez estilos de texto e as medidas do Plano), e o `generate_preview.py` confere os pares novos. Diferenças de propósito, por regra do CLAUDE.md ou por ser coisa do protótipo: o traço da lâmpada gasta foi de `#7FA1B5` (2,86) para `#86A8BC` (3,11), o mínimo de ícone; o título "Plano" aparece em branco (no HTML ele sai marinho sobre marinho, invisível); a nota "No protótipo o botão só mostra o estado Premium..." virou "O plano vem do servidor, e nada é cobrado aqui.", e "Quero o Premium" só avisa que o Premium não está à venda, porque o app não cobra; os pesos 800 do HTML viram 900, que é o que o navegador desenha com a Inter carregada. O contorno preto do cartão Premium e das lâmpadas segue o protótipo aprovado, embora o CLAUDE.md reserve o contorno a pontos, streak, missões, conquistas e ranking. O que o lado a lado ainda mostra: o app tem 3 dicas sobrando (o mock começa o dia sem dica usada; o protótipo mostra 2) e os blocos ficam uns 4 px mais altos. A faixa "Sem internet" perdeu o detalhe e o "Ver fila" da nota da tarefa não entrou: o app não tem tela de fila, e o protótipo `Offline` não mostra esse botão. Na mesclagem com as Missões do dia (F13-T07) os dois lados criaram `fonte.estilo.nota` e `typography.cardTitle` com valores diferentes: o das Missões ficou, e os do Plano viraram `notaRodape` e `planTitle`. Recusado: nada.

### F13-T02

**F13-T02 Personagem em pixel art, com 4 direções e passo**

- **Teste primeiro:** `e9ecd8c` e `978ca9a` (vermelhos) → commits seguintes (verdes)
- **O que a IA errou ou inventou:** Prompt: trocar o personagem de círculos pelo sprite 16 × 22 do protótipo, nas 4 direções e com o passo, a partir dos dados do avatar de hoje. O sprite não foi redesenhado: um script fora do repositório leu os `<rect>` de `Trilha.dc.html` (corpo parado e 4 quadros por direção, boné e bolsa), `Avatar.dc.html` (saia, jaleco, óculos, longo, coque, cacheado, de frente e de perfil) e `Entrar.dc.html` (mãos nos olhos) e gerou `src/ui/characterSprites.ts`; ele conferiu que, no passo, as camadas só sobem 1 pixel junto com a cabeça, e o código faz isso. Para a esquerda, o perfil espelhado, como no protótipo. Derivado (o protótipo não tem e está marcado no arquivo): de costas, saia, cabelos e jaleco iguais aos de frente; óculos de perfil; cachecol e coroa nas 3 direções; o tênis troca a cor do sapato. As roupas de nível seguem o guarda-roupa de `Perfil.dc.html` pelo nível (2 boné, 3 bolsa, 4 óculos, 5 tênis, 6 cachecol, 7 jaleco, 8 coroa), não os nomes de hoje do catálogo, que a tarefa do Perfil troca. Os penteados 0 a 4 são os 5 do protótipo; 5 a 7, que o schema ainda aceita, repetem a lista. As 5 primeiras cores de pele e de cabelo viraram as do protótipo; a cor da roupa e a parte de baixo existem no componente, mas o schema ainda não as tem (ficam no azul e na calça). Erro da IA: o teste de cor lia `fill` como texto, mas o `react-native-svg` entrega `{ payload }` ao nativo; o teste passou a converter, sem mudar o que confere. A tentativa anterior caiu porque `npm run screens` só procurava o Chrome do Linux; agora acha o do macOS. No lado a lado, o personagem bate com o do protótipo; o resto da tela Criar avatar (céu, chips, "Começar a trilha") é da F13-T10. Não foi visto no Expo Go

### F13-T03

**F13-T03 Mapa do dia em pixel art, com toque para andar (S06)**

- **Teste primeiro:** `2994292` (vermelho) → commit seguinte (verde)
- **O que a IA errou ou inventou:** Prompt: trocar a grade de blocos chapados e a lista "Baús" pelo mapa de `Trilha.dc.html`, com os blocos e o `blocksCompleted` reais, sem mudar a regra dos baús nem do caminho. A trilha, os 5 baús, as árvores, os lagos, as flores, o INÍCIO e os sprites (árvore 10 × 10, baú fechado e aberto 18 × 14, cadeado 7 × 8) foram lidos dos `<rect>` e das posições do HTML por um script fora do repositório; nada foi redesenhado. A trilha virou `TRAIL_MAP` (13 × 41 casas de 30) com os baús na ordem da caminhada, de baixo para cima; o `DAY_MAP` antigo e os testes dele ficaram como estavam. Regras novas, com teste antes: `restingPoint` (o personagem espera ao lado do último baú feito, ou no INÍCIO) e `nearestWithin` (toque a até 3 casas da trilha; mais longe, o aviso "Toque na trilha ou perto dela."). As labels dos baús passaram a ser as do protótipo ("Baú 1, feito", "Baú 3, o de agora", "Baú 4, trancado"), e o baú feito e o trancado agora andam até lá e avisam, como no HTML (antes ficavam desabilitados). O cartão "Missões de hoje · N de 3" vem das missões do dia, montado em `src/app` para a feature do mapa não importar a das missões. Tokens novos com a origem no protótipo: o chão em xadrez, a trilha, a árvore, o lago, a sombra, o baú cinza (o filtro `grayscale` do HTML calculado em cor), quatro estilos de texto, medidas e duas sombras. Diferenças de propósito: (1) o contorno da trilha é `#8a5a2b`, não o `#d9bf86` do HTML, que dá 1,2:1 na grama; o design system pede a trilha a 3:1 (3,64 e 3,34 nas duas casas do xadrez), e o `generate_preview.py` ganhou o par do xadrez; (2) o INÍCIO e os selos ficam na Inter, porque o app não carrega a Pixelify Sans; (3) o botão de cada baú tem 48 dp em volta do desenho de 36 × 28, e o "Ver missões e recompensas" tem 48 de altura (44 no HTML); (4) o seletor de ritmo e a nota técnica são só do protótipo (o passo é o Normal, 170 ms); (5) ao chegar no baú de agora, o app abre a cena do baú que já existe (F09-T03), não o pergaminho em cima do mapa. O que o lado a lado ainda mostra: a conta de demonstração está zerada (0 de 3 missões, nenhum baú feito, personagem no INÍCIO e câmera embaixo), enquanto o protótipo tem 2 baús feitos; o estado com 2 feitos (selos 5/5 com o visto) foi conferido no navegador com o mock trocado só para isso, e a troca foi desfeita; o ponto vermelho do sino é da F13-T01. Não foi visto no Expo Go

### F13-T09a

**F13-T09a Perfil igual ao protótipo (S15)**

- **Teste primeiro:** `4e5f494` (vermelho) → commit seguinte (verde)
- **O que a IA errou ou inventou:** Prompt: deixar o Perfil fiel a `PerfilNovo` (e a `Perfil` onde o aluno já tem progresso), com os dados reais e o lado a lado de `npm run screens -- profile`. A tarefa F13-T09 foi dividida: esta parte é o Perfil; Subiu de nível, Coleção completa e Streak perdido em tela cheia (S13, S16) e a semana do streak ficaram na F13-T09b. A arte das 7 roupas, da gota e da estrela foi lida dos `<rect>` do HTML por um script fora do repositório (`src/ui/outfitSprites.ts`, `pixelSprites.ts`), nada redesenhado. Regra nova, com teste antes: `achievementProgress` (o quanto já foi até a marca da conquista). Os nomes das roupas passaram a ser os do protótipo (Boné azul, Bolsa de explorador...), porque os antigos não batiam com a arte de cada nível. Erros da IA corrigidos no commit do código: um teste procurava um "Nível 3" único, mas a etiqueta da roupa do nível 3 também diz isso; o texto `unlockedOn` recebia a data inteira e quebrava o teste que monta todos os textos com números. Diferenças de propósito: (1) a engrenagem de `Perfil` entra também no aluno novo (em `PerfilNovo` ela não aparece, mas as Configurações precisam de entrada), com 48 dp (44 no HTML), e por isso a linha do nível quebra como em `Perfil`; (2) "seguidores" e "seguindo" são botões de 48 dp (32 no HTML), o que deixa a faixa azul uns 13 px mais alta; (3) o tracejado da roupa escondida usa a borda de controle (3,42), não o `#9aa5b1` (2,3); (4) a pesquisa de alunos sai do perfil e fica só na lupa do Ranking, como nos protótipos; (5) "Editar avatar", "Ver todas", o recorde, a semana do streak, o detalhe da roupa tocada e o cartão do plano de `Perfil` não entraram (o contrato não tem recorde nem dias da semana; o resto fica para a T09b). O lado a lado mostra o nome "Você" e outro cabelo e pele: são os dados do aluno de demonstração do mock

### F13-T04

**F13-T04 Pergaminho da questão e folha de sair do baú (S07, parte a)**

- **Teste primeiro:** `7a45e8c` (vermelho) → commit seguinte (verde)
- **O que a IA errou ou inventou:** Prompt: deixar a questão fiel a `PerguntaAberta` e aos estados (escolhida, acertou, errou, tempo, última, folha de sair), sem mudar as regras. A tarefa era grande para uma tentativa e foi dividida: a abertura do baú e do pergaminho (`Carta`, `CartaContinuar`) ficou na F13-T04b. Entrou o passo de escolher e confirmar do protótipo: o toque marca SUA ESCOLHA e só "Confirmar resposta" grava; os testes de tela, da dica, de a11y e o fluxo do Maestro passaram a confirmar. Erro da IA: o teste da escolha conferia a fila online, onde o envio a esvazia na hora; corrigido no commit do código (o teste fica sem rede). O teste do Timer comparava a cor do anel como texto, mas o react-native-svg guarda a cor processada; ajustado. Diferenças do protótipo, de propósito: o contorno da alternativa é o aprovado de 3,62 (o `#DCDCDC` do protótipo dá 1,4); CERTA e SUA RESPOSTA ganharam um ícone pequeno (regra de ícone e texto); "PERGAMINHO N DE 5" usa a Inter, porque a Pixelify Sans não está no app; a folha de sair diz "Suas respostas ficam salvas" sem "o baú continua do próximo pergaminho", porque o app reabre o bloco do começo; o cronômetro não para com a folha aberta, para não mudar o tempo da resposta; o laranja do anel nos 10 s finais fica abaixo de 3, mas o tempo também vai em texto. No lado a lado ainda difere: o botão da dica no quadro de erro é o de hoje (a F13-T05 o refaz) e o protótipo do print traz a folha e a faixa sem internet abertas por cima.

**F13-T04 (nova tentativa: conflito e revisão)**

- **Teste primeiro:** `83f2c2d` (vermelho) → commit seguinte (verde)
- **O que a IA errou ou inventou:** Prompt: resolver o conflito com o mapa (F13-T03) e o perfil (F13-T09a) mantendo os dois lados, e corrigir o bloqueio da revisão. Conflito: tokens.json juntado por um merge de três vias do JSON (base, integração e a tentativa), sem valor em choque; `mapa.campo` e `mapa.campoXadrez` ficaram ao lado do novo `mapa.grama`, com os mesmos valores. Erro da IA na tentativa anterior, apontado pela revisão: o aviso abaixo do acerto dizia "Confirmado pelo servidor." sempre que a resposta saía da fila, inclusive quando o servidor recusava (409 ou 422). Agora a store guarda o resultado de cada envio (só na sessão) e `deliveryOf`, no domínio, diz confirmado só com `confirmed`; recusada mostra "O servidor não aceitou esta resposta. Os pontos dela não contam." em vermelho (5,28 sobre o verde suave). O bônus do rótulo passou a usar `earnsSpeedBonus`, a mesma função de `calculatePoints`. Os prints `question` e `wrong` foram refeitos e seguem como na revisão.

### QC-04

**QC-04 Limpeza dos 34 nits abertos da revisão**

- **Teste primeiro:** `e0aaf97` (vermelho) → `5de6229` (verde)
- **O que a IA errou ou inventou:** Prompt: resolver os nits abertos de `devloop/nits.jsonl`, do mais antigo ao mais novo, com teste antes do que muda comportamento. Com código: sair cancela as consultas antes de limpar o cache e mostra um aviso se der erro; a faixa marinho do Plano só com dados; o quadro de acerto volta a ser lido junto; o voltar do Android pergunta antes de sair do baú (só com a tela em foco, porque a dica pode abrir o Plano por cima). Erro da IA, visto ao revisar o próprio diff: o primeiro handler do voltar agia mesmo com outra tela por cima. Também conferido: o `progress.md` dizia que o Jest não lê o `babel.config.js`, mas o `jest-expo` o lê; a correção ficou no progresso. 16 done, 9 wontfix, 9 ask (tokens novos, mudanças de comportamento e registros que a sessão decide)

### F13-T04b

**F13-T04b Baú e pergaminho abrindo iguais ao protótipo (S07, parte b)**

- **Teste primeiro:** `220057d` (vermelho) → commit seguinte (verde)
- **O que a IA errou ou inventou:** Prompt: trocar a abertura do baú (estrela num quadrado amarelo que fechava sozinha em 0,9 s) pelos estados de `Carta` e `CartaContinuar`: baú fechado no chão com a folha "Chegou no baú N", baú aberto com os pergaminhos e "Pegar o pergaminho N", e o pergaminho que sobe e desenrola com "Pular animação"; o timer só começa quando o pergaminho abre, também nos pergaminhos seguintes. Baú, pergaminhos dentro dele e árvores vieram dos `<rect>` do HTML (os do baú já eram os de `trailScenery.ts`); posições do HTML em `chestScene.ts`. Tokens novos com origem `Carta.dc.html`: papel, bastão, tinta, linha e campo do pergaminho, brilho do baú, selo "N PERGAMINHOS" (13/900 itálico), sombra da folha e as durações de 1,6 s, 1,5 s e 2,1 s. Diferenças do protótipo, anotadas: "Pular animação" com 48 dp (44 no HTML); a borda da trilha usa o `mapa.trilha` já aprovado (o `#d9bf86` do HTML não passa 3:1 na grama); o brilho do baú fica parado na opacidade do meio, sem pulsar; o botão "Testar sem internet" é controle do protótipo e não entrou. Erro da IA: o primeiro teste do baú não esperava o `render` assíncrono do RNTL 14 e falhou por isso, não pela falta do código; corrigido antes do verde. Limite: a volta ao baú no meio do bloco (CartaContinuar) existe no componente (`taken` > 0) e tem teste, mas o app ainda recomeça o bloco do 1 ao reabrir, porque retomar o bloco é regra do servidor e fica fora desta tarefa.

### F13-T05

**F13-T05 Dica e saída do app dentro da questão (S08, S09)**

- **Teste primeiro:** `88ee3d7` (vermelho) → commit seguinte (verde)
- **O que a IA errou ou inventou:** Prompt: deixar a dica e o aviso de saída fiéis a `PerguntaDica`, `PerguntaDicaPadrao`, `PerguntaSemDicas` e `PerguntaSaiuDoApp`, sem mudar as regras de cota, 429 e offline. Entrou: o botão "Entender o erro com a IA · restam N de 3 hoje" (roxo suave, contorno e sombra dura, lâmpada do protótipo); o quadro "DICA DA IA" com o cursor ▌ roxo no fim do texto, "Escrevendo…" e Parar; "Restam N de 3 dicas hoje" no fim; a dica padrão com o rótulo de cada caso ("· A IA NÃO RESPONDEU" ou "· SEM INTERNET") e o fim da frase de cada um; "Acabaram as 3 dicas de hoje" com "Ver o Premium" para o Plano, também no 429; o aviso amarelo "Você saiu do app por N s…" com o relógio e o X ("Fechar aviso"), que fecha sem devolver o bônus. Os segundos fora saem de `awaySeconds`, no domínio (nunca 0, nunca negativo), com o relógio dos serviços. Tokens novos com a origem (observado): `cor.suave.aviso`, `cor.jogo.ambar`, `semantico.fundo.aviso`, `semantico.borda.aviso`, `semantico.quest.cursorDica`, `fonte.estilo.textoDica` e `medida.pararMargem`; o `HintCounter` saiu. Erros da IA: o primeiro print caiu na dica padrão, porque com a semente fixa o mock sorteia `hintBrokenJson` na primeira dica; a receita passou a seguir o protótipo (acerta as duas primeiras e erra a terceira, pergaminho 3 de 5). O cursor ficou numa linha própria quando o texto enchia a largura; foi para dentro do mesmo texto, como o `<span>` no `<p>` do HTML, e o teste do pedaço passou a buscar pelo começo do texto; o teste do cursor busca também os elementos escondidos, porque o cursor fica fora do leitor de tela. Diferenças de propósito: Parar, Ver o Premium e o X com 48 dp (44 no protótipo); o X usa o ícone `close` do Ionicons no lugar do caractere ×; o cursor usa a Inter, sem a Pixelify Sans; Parar antes de a dica sair (resposta ainda na fila) diz "Você parou a dica.", porque essa não conta no limite; Parar tira o texto parcial da tela, como a regra já aprovada (o protótipo o mantém); a dica padrão sem internet continua depois do toque, como hoje; sem o `/me` carregado, o 429 diz "Acabaram as dicas de hoje", sem o número do limite (o protótipo mostra "as 3"). Segunda tentativa: a revisão barrou o print, porque a receita esperava o Parar e ainda pausava 1000 ms, e nesse tempo o mock (uma palavra a cada 60 a 180 ms) terminava a dica; o print saiu com a dica inteira, sem cursor nem Parar, e a nota anterior dizia o contrário. A pausa caiu para 600 ms e o novo print mostra a dica pela metade com o cursor ▌, "Escrevendo…" e Parar, como o estado inicial de `PerguntaDica.dc.html`. O código e os testes da primeira tentativa foram reaproveitados (teste vermelho antes, de novo). O PNG do protótipo `PerguntaDica.png` é um quadro quebrado: mostra a folha de sair e a faixa sem internet abertas por cima, com `{leaveText}` e `{offText}` sem preencher; por isso o HTML vale. Fora isso, no lado a lado difere só o que vem do mock (outra questão, 4 alternativas em vez de 5, Baú 1, streak e pontos).

### F13-T09b

**F13-T09b Subiu de nível e coleção completa em tela cheia (S13)**

- **Teste primeiro:** `2bcd1f7` (vermelho) → commit seguinte (verde)
- **O que a IA errou ou inventou:** Prompt: deixar o Subiu de nível fiel a `SubiuNivel` e `SubiuNivelMax` com os dados reais do `/me` e o lado a lado de `npm run screens -- level-up level-up-max`. A tarefa F13-T09b foi dividida: esta parte é o S13; Streak perdido (S16) e a semana do streak ficaram na F13-T09c. O aviso em folha virou tela cheia marinha (`Takeover` e `LevelUpBackdrop` em `src/ui`: os 12 raios do HTML girando e os 14 confetes caindo uma vez; com reduzir movimento, raios parados e sem confete), com "VOCÊ SUBIU DE NÍVEL", o selo "Nível N", o personagem com a roupa ganha, "Você ganhou: …" (todas as roupas, se pular nível), "Coleção: N de 7 roupas", a próxima roupa em sombra com o XP que falta e, depois da última roupa, "Coleção completa" com as 7 roupas. "Vestir agora" grava pelo `PUT /me/avatar` (com aviso se o servidor recusar) e "Voltar às missões" abre a aba Missões. Regras novas, com teste antes: `xpForLevel`, `xpUntil`, `nextItem`, `ownedCount` e `withEquipped`. Para o print chegar ao nível 5 e ao 9 sem responder dezenas de questões, `mock/native.ts` expõe, só em desenvolvimento, uma função que muda o XP do aluno de demonstração, e as receitas ganharam o passo `xp`. Erros da IA corrigidos antes do commit do código: o teste de reduzir movimento procurava os raios e o confete sem incluir elementos escondidos do leitor de tela, então "0 confetes" passaria mesmo com confete na tela (agora inclui os escondidos e confere os 14 no caso normal); a grade da coleção completa saiu primeiro com a roupa grande e a silhueta do corpo, e o HTML usa só a roupa, menor (`OutfitArt compact`). O teste do aviso de erro do Vestir agora entrou junto com o código, não antes. Diferenças de propósito: (1) "VOCÊ SUBIU DE NÍVEL" em Inter 700, porque o app ainda não carrega a Pixelify Sans; (2) o título em 700 (800 no HTML), porque a Inter do app vai de 400 a 900 sem o 800; (3) o personagem é o do aluno de demonstração, só com a roupa nova (no protótipo ele já veste as outras); (4) o confete do print está no começo da queda, o do protótipo no meio

### F13-T09c

**F13-T09c Streak perdido em tela cheia (S16) e a semana do streak no perfil**

- **Teste primeiro:** `0701903` (vermelho) → commit seguinte (verde)
- **O que a IA errou ou inventou:** Prompt: deixar o Streak perdido fiel a `StreakPerdido` e pôr no cartão do streak a semana de `Perfil` (S T Q Q S S D), com os dados reais e o lado a lado de `npm run screens -- profile`. Regra nova, com teste antes: `streakWeek` (os dias da semana atual saem do `current` e do `todayCounted` do servidor e do dia de hoje do servidor, sem somar nada no app; domingo é sempre o escudo). A cena do streak perdido abre por cima do Perfil quando o `/me` diz que o streak voltou a zero depois de o aluno já ter respondido (céu fechado, nuvem e 7 gotas de chuva, gota apagada com fumaça, personagem com o rosto triste do HTML por cima do rosto, folha branca), e "Começar um novo streak hoje" leva ao Mapa, como o link do HTML; com reduzir movimento, a chuva para e a fumaça some, como o `.rm`. Para o print, `mock/native.ts` expõe só em desenvolvimento uma função que leva o relógio do mock à sexta 11/12 (o dia do protótipo) e põe o aluno de demonstração no streak aceso ou perdido; as receitas ganharam o passo `streak` e os prints `profile-streak` (Perfil) e `streak-lost` (StreakPerdido); `profile` (PerfilNovo) não mudou. Erro da IA corrigido antes do commit do código: o palco da cena saiu com altura 0 no navegador (posição absoluta com `alignSelf: 'center'`), e o print mostrava só a folha; virou uma camada de borda a borda com o palco de 390 no meio. Diferenças de propósito: (1) o contrato não manda o recorde nem o tamanho do streak que acabou, então não há "Recorde: 12 dias" no perfil, o título é "Seu streak acabou" (sem o número) e a folha tem só o quadro "Para o selo de fogo", em largura inteira; (2) "Ontem ficou sem nenhum bloco" virou "Um dia ficou sem nenhum bloco", porque o app não sabe qual dia quebrou; (3) com o selo de fogo já ganho, o quadro some; (4) no lugar do recorde fica o "Hoje já contou." / "Responda hoje para manter o streak." que já existia; (5) o personagem não fica dessaturado (o `filter: saturate(.55)` do HTML) e é o do aluno de demonstração; (6) o dia sem bloco antes do streak usa o mesmo círculo vazio do "ainda não", com o texto "sem bloco" para o leitor de tela

### F13-T10

**F13-T10 Boas-vindas e Entrar iguais ao protótipo (S01, S02)**

- **Teste primeiro:** `e37f190` (vermelho) → commit seguinte (verde)
- **O que a IA errou ou inventou:** Prompt: deixar Boas-vindas e Entrar fiéis a `BoasVindas` e `Entrar`, sem mudar login e refresh, com o lado a lado de `npm run screens -- welcome login`. A tarefa foi dividida: esta parte é S01 e S02; o Criar avatar (S05) foi para a F13-T10b, porque a tentativa anterior da tarefa inteira caiu sem commit. Boas-vindas: três passos sobre o céu de cada cor (azul, pêssego, lavanda) com grama e duas nuvens em pixel art (`SkyScene` em `src/ui`); no 1, o personagem entra andando da esquerda e fica no passo parado; no 2, os seis dias com fogo (o último apagado) e o 5 em itálico; no 3, a amiga de cabelo longo, o personagem de boné e bolsa e o amigo de coque e jaleco, com as cores de pele e cabelo do HTML (tokens novos). Folha branca com os pontos da apresentação (lista de abas para o leitor de tela), título, texto, Continuar (Criar minha conta no último) e Já tenho conta; Pular vai a Criar conta, como no HTML. Entrar: céu azul com o personagem de camisa amarela, boné e bolsa, "Estuda Quest" na Pixelify Sans (fonte nova, `@expo-google-fonts/pixelify-sans`), Voltar, "Que bom te ver de novo", campos com placeholder, olho da senha, Esqueci minha senha, Entrar, "Ainda não tem conta? Criar conta", os exemplos e a nota da renovação. Com a senha em foco, o personagem tapa os olhos; com a senha à mostra, espia (a mão esquerda do `.hp` do HTML). Os textos de erro passaram aos do protótipo (vazio, incompleto, senha curta e "E-mail ou senha não conferem. Confira e tente de novo." para o 401); a regra de validação é a mesma. "Exemplo: entrar" e "Exemplo: senha errada" usam a conta de demonstração do mock, que é o servidor do app. Erros da IA corrigidos antes do commit do código: o passo parado e a entrada andando saíram com `setInterval`/`setTimeout` do React, que deixavam timers vivos em todo teste que abre nas Boas-vindas e penduravam o Jest; viraram animação do Reanimated, com o fim da entrada no callback. Um teste do vermelho não esperava o `changeText` e deixava o Jest pendurado; ganhou o `await`. A grama saiu 6 px mais baixa (no HTML a borda soma à altura) e o personagem 11 px mais baixo (a caixa de 120 × 165 do HTML); corrigidos pelo lado a lado. Testes já existentes ajustados aos textos novos, sem mudar o que provam: cabeçalho "Entrar" → "Que bom te ver de novo", "Ir para a tela de entrar" → "Já tenho conta" (também no `.maestro` e no `npm run screens`), o toque longo do painel de falhas passou ao título do passo (as Boas-vindas não mostram mais "Estuda Quest"), e o teste do `App` procura o primeiro passo. Diferenças de propósito: (1) contorno do campo no cinza acessível (3,69) em vez do `#dcdcdc` (1,37), pela regra de contraste de contornos; (2) Pular, Voltar, olho e links com 44 desenhados, como no HTML, e 48 dp pela folga de toque (o "Criar conta" no meio da frase tem a altura da linha e a folga); (3) o aviso de erro em 14/700 (600 no HTML, peso que o app não carrega); (4) as animações de entrada da folha e do passo 2 e 3 (`.up`, `.pop`) e a transição das mãos não foram feitas (extras de animação). No lado a lado, Boas-vindas (passo 1) e Entrar batem; os passos 2 e 3 foram conferidos num print à parte. Não foi visto no Expo Go

### F13-T06

**F13-T06 Resultado do bloco igual ao protótipo (S10)**

- **Teste primeiro:** `8af9c47` (vermelho) → `9b44fc2` (verde)
- **O que a IA errou ou inventou:** Prompt: deixar o resultado do bloco fiel a `Resultado` com os valores reais do bloco e o lado a lado de `npm run screens -- result`. Quarta tentativa: as anteriores caíram na revisão pela fonte do topo, pelo "baú 6 liberado" no último baú, pelo histórico (teste e código num commit `wip` só) e pela linha "Confirmado pelo servidor" aparecer com resposta recusada. Esta tentativa partiu da base nova e reaproveitou o código da tentativa de 13/12 (commit não publicado (F13-T06, botão do próximo baú), que não estava na base), aplicado de novo em dois commits novos: primeiro só os testes (vermelho, 28 falhas por falta da tela, do `blockDeliveryOf` e dos tokens), depois o código. A tarefa foi dividida de novo: esta parte é a S10; a aba Conquistas (S11) foi para a F13-T06b, como na tentativa de 13/12, porque essa divisão tinha se perdido com o trabalho descartado. Correções desta vez: a linha do servidor sai de `blockDeliveryOf` (domínio): confirmado só quando o servidor confirmou cada resposta do bloco (a rota leva os `answerIds`), recusada (409 ou 422) mostra ícone de alerta e "O servidor não aceitou N resposta(s) deste bloco...", e sem notícia segue "Enviando ao servidor…"; os produtos "5 × 10 = 50" saem do `pointsBreakdown` e não mais de conta no `pt-BR.ts`; `useNextBlockSaved` é chamado uma vez só. Erros da IA corrigidos antes do commit: o commit `wip` da tentativa de 02:56, commit não publicado (wip da F13-T06), tinha marcadores de conflito gravados em dez arquivos e foi deixado de lado; no conflito com a F13-T10 o token `fonte.familia.pixel` saiu duplicado no JSON e a junção do `Button.tsx` perdeu o fecho do estilo `onSky`; os dois foram consertados (um token só, com as duas origens, e `pixelFontFamily` agora dá 500 e 700). Diferenças de propósito no lado a lado: selo "Nível N" no lugar de "+50 XP" (o contrato não dá XP por bloco); sem confete (animação é extra); personagem, baú, pontos e streak são os da conta de demonstração. Não foi visto no Expo Go

### F13-T06b

**F13-T06b Aba Conquistas igual ao protótipo (S11)**

- **Teste primeiro:** `a98928d` (vermelho) → `42a1a3b` (verde); `f1e3fb1` → `29aaf6b`; `cca9e19` e `d5e78d5` → `9da14d8`
- **O que a IA errou ou inventou:** Prompt: deixar a aba Conquistas fiel a `ConquistasNovo` (nenhuma liberada) e `Conquistas` (com progresso), com os valores do `GET /me`, e o lado a lado de `npm run screens -- achievements` e `achievements-some`. Cada conquista tem três estados: liberada (selo colorido com contorno, "Desbloqueada em DD/MM", barra verde cheia), começada (selo cinza com contorno, o que falta, barra roxa) e bloqueada sem começar (selo cinza com cadeado, a meta e "0 de N"); as duas primeiras abrem os detalhes ao toque, como a folha do HTML. Achados no lado a lado e corrigidos: o `.gm` do protótipo soma a borda ao selo (70 por fora, não 64); o título é 800 no HTML e o app não carrega esse peso (ficou 900, mais perto que 700); o botão "Abrir o primeiro baú" (`bp tap gm`) não tem contorno, porque o `border:0` do `.bp` vem depois do `.gm`. Por isso a variante `primaryGame` perdeu a borda e ficou só com a sombra dura, o que também deixa o Perfil fiel ao `PerfilNovo` (print refeito). Erro da IA corrigido antes do commit: o primeiro texto de progresso dizia "Falta 5"; ficou "Faltam 5", e "Falta 1" só quando falta um. Diferenças de propósito: o `/me` não diz quantas o aluno acertou no melhor baú, então o "Primeiro bloco perfeito" ainda não liberado mostra "0 de 5" só para quem não respondeu nada, e nunca barra de progresso (o trilho vazio aparece, como nas outras bloqueadas); a folha dos detalhes usa a `Sheet` do app (título à esquerda e X), sem o "Ver a animação de novo" (cada conquista anima uma vez só) e sem a hora ("às 15h42"), porque o domínio não tem hora de São Paulo e a tarefa não mexe nele. No `achievements-some` os números são os da conta de demonstração (83 questões, não 78). Segunda tentativa (`f1e3fb1` vermelho → `29aaf6b` verde): a revisão barrou o selo da conquista começada, que saía no fundo azulado do app com o ícone marinho. No HTML o selo não liberado leva `filter: grayscale(1)`, então o fundo vira cinza neutro e o ícone quase preto; a IA tinha ignorado o filtro. Agora o cartão e a folha usam os tokens derivados `neutro.cinzaSeloInativo` (#f0f0f0, grayscale de #efeff7) e `neutro.grafiteSeloInativo` (#222222, grayscale de #022940). Erro da IA corrigido antes do commit: o primeiro teste procurava o traço do ícone com `findAll`, que esta versão do RNTL não tem; passou a percorrer o `toJSON()`. Terceira tentativa: a revisão aprovou a tela e barrou só o histórico, porque o loop tinha juntado testes e código num commit `wip`, commit não publicado (wip da F13-T06b). O trabalho foi descartado e esta tentativa partiu da base nova; os quatro commits reais das tentativas anteriores, que não estavam em nenhuma branch, foram reaplicados um a um com cherry-pick, na mesma ordem e com a data original, e viraram os hashes desta linha. O vermelho foi conferido de novo depois do primeiro (10 falhas por falta da tela e das receitas). Também entraram os dois avisos da revisão, com teste antes: com streak em 7 e a conquista ainda não liberada pelo servidor o texto fica "7 de 7 dias.", sem "Faltam 0"; o ícone da recompensa na folha usa o token novo `medida.conquistaRecompensaIcone` (22, observado no HTML). Erro da IA nesta tentativa: o primeiro teste do streak em 7 contava o domingo 06/12, que não entra no streak, e falhava pelo motivo errado; foi corrigido num commit de teste próprio (`d5e78d5`) antes do código. Os prints foram gerados de novo e saíram idênticos. Não foi visto no Expo Go

### F13-T08

**F13-T08 Ranking igual ao protótipo (S14)**

- **Teste primeiro:** `0d44860` (vermelho) → `32789a9` (verde)
- **O que a IA errou ou inventou:** Prompt: deixar o Ranking fiel a `RankingNovo` (sem pontos na semana) e a `Ranking` (com pontos), com os dados reais do `useInfiniteQuery` e sem mexer na regra de juntar páginas. Sem pontos: o cartão com o meu personagem (do GET /me), "Você ainda não está no ranking", o texto e "Abrir o primeiro baú" (vai ao Mapa), e "Quem está no topo agora" com os três primeiros. Com pontos: o topo roxo com a busca, o selo "Fecha dom 23h59 · Brasília", o aviso de desempate que abre a folha "Como funciona o desempate", o pódio (2º, 1º, 3º), a lista paginada do 4º em diante subindo 56 sobre o pódio e a minha linha lima fixa. Tokens novos com a origem no protótipo (medidas das linhas e do pódio, oito estilos de texto, três brancos translúcidos sobre o roxo, raio 14). A receita `ranking` espera "Topo da semana", e entrou a receita `ranking-points`, que acerta uma questão e compara com `Ranking`. O teste de a11y das abas passou a esperar "Topo da semana" no lugar da lista, porque o aluno novo não vê a lista; o teste de a11y do caminho da questão ganhou limite de 15 s, porque as duas esperas do baú (até 4 s cada) não cabem nos 5 s padrão com a máquina carregada. Erro da IA: o primeiro print tinha o botão azul com contorno preto, mas no CSS o `.bp` zera a borda do `.gm` e fica só a sombra; e as linhas do topo saíram com 56 no total, quando o CSS soma 8 em cima e embaixo. Diferenças que ficam: (1) sem "41 acertos", selos de empate e "subiu 4", que a API do ranking não manda; (2) a lista rola sem fim, no lugar dos botões de página do protótipo (a tarefa pede `useInfiniteQuery`); (3) as bolinhas coloridas da lista viraram o personagem de cada aluno, como em `RankingNovo`; (4) o aviso de desempate tem 48 de altura (44 no protótipo) e a folha não traz o exemplo Marina e Joana, que é de dados inventados; (5) pódio e linhas não abrem o perfil do aluno; (6) o personagem do convite não balança (o `bob` do protótipo). Quarta tentativa: a revisão aprovou a tela e barrou só o histórico, porque o loop tinha juntado testes e código num commit `wip` e o vermelho citado aqui antes (commit não publicado (F13-T08, primeiro teste vermelho do Ranking)) não estava na branch. Esta tentativa partiu da base e refez a branch em dois commits: primeiro só os testes (RankingScreen, Avatar, Button, tokens e a11y), conferidos vermelhos (10 falhas por falta da tela, das variantes e dos tokens), depois o código, com `verify --quick` verde. Avisos da revisão que ficam abertos: o pódio mostra o nome do aluno, e não "Você", quando ele está entre os três; falta teste do aluno no pódio e da lista com até três alunos. Não foi visto no Expo Go

**F13-T08 conflito de merge**

- **Teste primeiro:** dentro de `0d44860` → `32789a9`
- **O que a IA errou ou inventou:** Prompt: resolver os marcadores de conflito com o perfil, o mapa e o baú (F13-T09a, F13-T03, F13-T04b) mantendo os dois lados. Tokens e testes de tokens juntaram as duas listas; o `tokens.json` foi mesclado por estrutura (base, integração e tentativa anterior), sem valor em choque, e o `preview.html` foi gerado de novo. Erro da IA: na primeira resolução o Ranking herdou o `primaryGame` do perfil, com contorno preto de 3, e o lado a lado mostrou a diferença; o `primaryGame` revisado ficou como está e o Ranking passou a usar a variante nova `primaryShadow` (azul com sombra dura, sem contorno, porque no CSS o `.bp` vem depois do `.gm`). O botão igual em `PerfilNovo` tem o mesmo CSS e segue com contorno: fica para o perfil decidir

**F13-T08 terceiro conflito de merge**

- **Teste primeiro:** dentro de `32789a9`
- **O que a IA errou ou inventou:** Prompt: resolver os marcadores com F13-T09c e F13-T10 mantendo os dois lados. Os dois lados só acrescentavam tokens: ficaram os dois, o `tokens.json` mesclado por chave (27 entradas do ranking, sem choque) e o `preview.html` gerado de novo. Achados: a receita `ranking-points` ainda tocava em "Próxima questão", botão que não existe desde o pergaminho (as resoluções anteriores só rodaram `ranking`); o gate de testes estourava os 5 s com o MacBook ocupado, e passou duas vezes com o Jest em metade dos núcleos, sem mexer em teste nem em tempo limite. Difere do protótipo, como antes: acertos, selos de empate e "subiu 4", que a API não manda.

### QC-RED-1

**QC-RED-1 Gate unit vermelho no ramo de integração ("No tests found")**

- **Teste primeiro:** `fedbeb6` (vermelho) → commit seguinte (verde)
- **O que a IA errou ou inventou:** Prompt: consertar o gate unit dos gates periódicos, sem enfraquecer teste. Causa: o worktree periódico do devloop fica em `.git/devloop/app/periodic-wt`, e o jest-haste-map ignora todo caminho absoluto com `/.git/`, então o Jest não achava nenhum teste. Conserto: mapa de arquivos próprio (`scripts/jest-haste-map.js`, por `haste.hasteMapModulePath`) que aplica o filtro das pastas de versão só ao caminho relativo ao projeto; o padrão do usuário e o `node_modules` seguem no caminho absoluto. A config do Jest saiu do `package.json` para `jest.config.js` (com o `maxWorkers: '50%'` da F13-T08), porque o caminho do mapa precisa ser absoluto e o `haste` do preset não é juntado. Conferido num worktree dentro de `.git`: o Jest acha os 113 arquivos de teste. Erro da IA: a primeira ideia foi usar `<rootDir>` no `hasteMapModulePath`, mas o Jest não troca `<rootDir>` nessa chave. Segunda tentativa: a revisão aprovou o conserto e barrou só o histórico (tudo num `wip`); o teste vermelho original, que estava fora da branch, foi reaplicado com cherry-pick (hoje `fedbeb6`) e o código refeito por cima, já com os dois avisos da revisão. Recusado: `--passWithNoTests` e mexer no `loop.sh` do harness (fora do repo e fora da tarefa).

### QC-05

**QC-05 Limpeza dos 46 nits abertos da revisão**

- **Teste primeiro:** `c17d871`, `5736475` e `c3b4ac6` (testes) → `b167f43` (código)
- **O que a IA errou ou inventou:** Prompt: resolver os nits abertos de `devloop/nits.jsonl`, do mais antigo ao mais novo, com teste antes do que muda comportamento. Com código: o pódio do Ranking diz "Você" quando o aluno está entre os três, como a lista; a lista de abas da Apresentação deixou de ser `accessible`, para o iOS não juntar as três abas num item só; o aviso de saída do app ficou sem `role` de alerta, só com a região viva educada (o protótipo usa `role=status`); o relógio do aviso usa o token novo `medida.avisoSaidaIconeTopo` (1, observado no `margin-top` do HTML) no lugar da borda do cartão; a chuva do streak perdido só repete se a primeira queda terminou; a folha do streak perdido ganhou a fileira de quadros do protótipo (`gap` 10, o token que estava sem uso); a tela do baú já começa no estágio do baú, sem um quadro com o chão claro; `fireBadgeDaysLeft` e `dayMonth` foram para o domínio, com teste; a estrela usa o `STAR_ROWS` do `pixelSprites`; a senha errada do exemplo virou `DEMO_WRONG_PASSWORD` no mock; o `leftApp` saiu do retorno do `useBlockRun`; os testes ganharam `afterEach`/`finally` para os spies e apagam as pastas temporárias. Testes sem mudança de código: raios parados com reduzir movimento, perfeito bloqueado sem o "0 de 5", perfil sem a cena com o streak aceso. Erros da IA: o primeiro teste do pódio passou sem código, porque o aluno de demonstração se chama "Você" no mock; o teste passou a dar outro nome ao aluno. O teste do nível com o `/me` sumindo (N0153) não chegava a desenhar o `/me` vazio, e conferindo o `RootNavigator` o aviso de nível desmonta ao sair da conta; o teste saiu num commit próprio (`5736475`) e o nit ficou como wontfix. Diferença consciente registrada: o ícone da conquista bloqueada (`achievementLockedIcon`, #8A96A3) tem 2,7 sobre o fundo, abaixo de 3; é decorativo, e o cadeado, o nome e a meta levam o sentido. Também corrigidos: as notas da F13-T06b (trilho vazio no perfeito bloqueado), da F13-T08 (limite de 15 s no teste de a11y) e da F13-T05 (429 sem o número quando não há `/me`). Nada visto no Expo Go; os prints não mudam (no mock o aluno já se chama "Você"). 25 done, 13 wontfix, 8 ask; os tokens de traço, tamanho de ícone e opacidade ficaram como pergunta à sessão, como a N0004

### F14-T02

**F14-T02 ADR em dia, em até uma página**

- **Teste primeiro:** sem teste (documento) → `6b5da67` e o ajuste seguinte
- **O que a IA errou ou inventou:** Prompt: tirar do ADR o que deixou de ser verdade e conferir cada limite contra o código. Saíram três afirmações velhas: "as telas ainda não são fiéis ao protótipo" (hoje faltam só as da F13-T10b e da F13-T12), "ainda falta abrir no celular" (o app abriu no Expo Go em 13/12) e "o Hermes não tem `ReadableStream`" como motivo de a dica não usar o `expo/fetch`: o Expo injeta um polyfill no pacote nativo (`expo/virtual/streams.js`). Entrou que criar conta e recuperar senha são só tela. Os limites foram conferidos lendo o código; nada foi testado num aparelho nesta tarefa.

### F14-T03

**F14-T03 Cobertura no CI, com limite em src/domain**

- **Teste primeiro:** `38a732d` (vermelho) → `687f5e1` (verde)
- **O que a IA errou ou inventou:** Prompt: rodar os testes do CI com `--coverage` e pôr `coverageThreshold` em `src/domain`, no valor que a cobertura de hoje já passa. Medido antes: 99,66% instruções, 98,38% ramos, 100% funções e linhas; limite em 95% nas quatro (abaixo do medido, acima de 80%). `collectCoverageFrom` cobre `src/` sem os testes, e o relatório sai no log. Achado: com `--coverage` sob carga, o teste do mapa "tocar no baú liberado…" (anda e abre o baú em tempo real, ~2,5 s sozinho) passou dos 5 s padrão; ganhou timeout próprio de 15 s, como já fazem `chestReveal` e `a11y`. Nada foi pulado nem baixado. O harness juntou a primeira tentativa num `wip`; voltou por revert dele e cherry-pick dos commits originais.

### F14-T05

**F14-T05 Hashes do AI_LOG no ramo de entrega**

- **Teste primeiro:** teste em commit próprio (vermelho), antes do script
- **O que a IA errou ou inventou:** Prompt: trocar cada hash citado fora do ramo pelo par de mesmo assunto e data de autor, e registrar as 5 tarefas sem teste antes no histórico. A tarefa esperava acertar os 65 hashes; só 3 tinham par. A frase pedida sobre o devloop 0.20.2 não pôde ser conferida no Mac e foi escrita com essa ressalva

### F14-T02b

**F14-T02b ADR: três limites achados na conferência do PDF**

- **Teste primeiro:** sem teste (documento) → commit seguinte
- **O que a IA errou ou inventou:** Prompt: pôr nos limites conhecidos do ADR o fluxo do Maestro que nunca rodou num aparelho, o import do mock no `hintStream.ts` e o número animado pelo JS, conferindo cada um no código. Conferido: `.maestro/block-flow.yaml` existe e nunca rodou (o ADR já dizia "o E2E com Maestro nunca rodou"; a linha passou a citar o arquivo); `src/api/hintStream.ts` importa `mock/core/hint`, `mock/core/routes/auth` e `mock/msw` no topo; `useAnimatedNumber` anima na thread de UI, mas troca o número na tela com `setState` pelo `scheduleOnRN` a cada inteiro, e nada no repo mede 60 fps. As duas tentativas anteriores caíram sem commit. No gate de testes rápido, `socialScreens` e `settingsScreens` estouraram os 5 s do Jest com a máquina carregada (load 6,5); sozinhos passam em 6 s. Nada mudou no código por isso

### F14-T00

**F14-T00 CI sem estouro de memória no npm test**

- **Teste primeiro:** `48f0202` (vermelho) → `8e69345` (verde)
- **O que a IA errou ou inventou:** Prompt: deixar o CI verde de novo; o `npm test -- --ci` do GitHub Actions parava com "JavaScript heap out of memory" (exit 134). O teste do CI agora confere `workerIdleMemoryLimit` no `jest.config.js`, `--maxWorkers` de 1 ou 2 e `--max-old-space-size` no passo de testes. Conserto: `workerIdleMemoryLimit: '512MB'` (o Jest recicla o worker que acumula memória entre arquivos), e no CI `--maxWorkers=2` com `NODE_OPTIONS=--max-old-space-size=4096`. O `maxWorkers: '50%'` local ficou igual. Conferido aqui com o comando do CI: 114 arquivos e 848 testes passam, pico de 1,3 GB. Que o run do GitHub fica verde só dá para ver depois do merge. Erro da IA: no teste, mexeu sem necessidade no tipo da config do bloco de cobertura, que já existia; desfeito antes do commit. Nada foi pulado nem enfraquecido.

### F14-T01

**F14-T01 README de entrega**

- **Teste primeiro:** teste vermelho → README (commit seguinte)
- **O que a IA errou ou inventou:** Prompt: pôr no README a etapa atual, a tabela requisito → código → teste (todo caminho citado tem de existir) e o "Como demonstrar". Erros da IA: na primeira tentativa, o rascunho mandava pôr a chave do token em "Ligada", que faz o reenvio levar 401 de novo, e ligar o "sem internet" com o baú aberto, de onde o painel não abre; o texto foi corrigido. A mesma tentativa manteve o painel de falhas no título "Estuda Quest", que não abre nada, e apagou da fila o critério que pedia a correção; a revisão barrou. Nesta tentativa, conferido no código: o toque longo está no título do passo das boas-vindas (`WelcomeScreen.tsx`) e no "Mapa de hoje" (`MapScreen.tsx`), e o teste passou a conferir esses títulos pelo `pt-BR.ts`. O critério ficou na fila como estava. Nada visto no Expo Go

### F13-T12a

**F13-T12a Criar conta e Recuperar senha iguais ao protótipo (S03, S04)**

- **Teste primeiro:** `c94fe1e` (vermelho) → `eb0fb38` (verde); nits: `da7e994` (vermelho) → `adc629e` (verde)
- **O que a IA errou ou inventou:** Prompt: refazer as duas telas fiéis a `CriarConta` e `RecuperarSenha`, com teste antes. A F13-T12 inteira (nove telas em três áreas) não cabia numa tentativa; a IA a dividiu na fila em T12a (estas duas), T12b (pesquisa, perfil de outro aluno e seguidores) e T12c (configurações e notificações). O Criar conta passou a ter os campos do protótipo (nome, apelido no ranking, e-mail, senha com o olho, as duas regras da senha e os termos); a confirmação de senha saiu. As regras novas são funções puras com teste (`passwordRules`, `validateCreateAccount`, que reaproveita o `validateSignUp` sem mudar seus testes, e `maskEmail`). O apelido segue o contrato (2 a 30), por isso o erro diz "pelo menos 2 letras" e não as 3 do protótipo; o nome fica só na tela, porque o contrato não tem cadastro. O Recuperar senha ganhou o cartão do cadeado e a confirmação do protótipo, com o e-mail mascarado e o reenviar parado por 30 s. Erros da IA achados no lado a lado: a nota do apelido saiu com altura de linha 1,45 e empurrava o resto 6 px (virou 1,21), e o link dos termos saiu sem negrito. O primeiro contador do reenviar usava um `setTimeout` por segundo e só andava um segundo por vez no teste com relógio falso; virou `setInterval`. Ainda difere, de propósito: a borda dos campos e o círculo da regra pendente usam `#858585` (3,69) no lugar de `#DCDCDC` e `#B8C2CC`, que ficam abaixo de 3 no branco (CLAUDE.md); o personagem do cabeçalho é o atual, até a F13-T02 trazer o pixel art; o botão de demonstração "Exemplo: preencher" do protótipo não entra; o botão principal tem 50 e não 52; a folha dos termos tem também o X de fechar do `Sheet`; o cadeado e o envelope seguem o contorno de jogo do protótipo, embora o CLAUDE.md só cite contorno em pontos, streak, missões, conquistas e ranking. O `TextField` mudou para o `.inp` do protótipo (rótulo, 52 de altura, borda de 2), o que aproxima também o Entrar (o print `login` fica para a tarefa do Entrar). 2ª tentativa: a revisão reprovou a 1ª porque o vermelho e o verde tinham virado um commit só (`wip`) no rebase do harness; a IA reaplicou os commits originais em ordem com `cherry-pick` sobre a base nova (datas de autor reais) e resolveu os conflitos: a base já tinha `note`, `noteBold` e `footnote` com outros tamanhos, então os estilos de 13 do campo viraram `fieldNote`, `fieldNoteStrong` e `fieldNoteBold` (tokens `notaCampo*`), o rótulo usa o `label` e o rodapé o `footnote` da base; o `.bs` do formulário virou a variante `formOutline` para não mudar o `outline` da folha de sair do baú. Nits da revisão feitos: `medida.textoEstreito` (300, observado) no lugar do `maxWidth` solto, a nota do campo vai no `accessibilityHint` do campo e o erro dos termos no da caixa. Não feito: mover `errorText.ts` de `logic/` (já era assim antes) 3ª tentativa: a integração recusou a 2ª por conflito; a IA reaplicou os quatro commits de novo por cherry-pick, na ordem vermelho, verde, vermelho, verde, sobre a base com o Entrar e as Boas-vindas novos (F13-T10). Conflitos resolvidos: os tokens mesclados chave a chave com os da F13-T06b, T08, T09 e T10b; o `TextField` já tinha ganho a variante `form` (o `.inp` do Entrar: rótulo, 52 de altura, borda de 2 e o anel de foco) e o `trailing`, então o padrão `app` voltou ao da base e o Criar conta e o Recuperar senha passaram a usar `variant="form"` com o `hint` e o `reveal` desta tarefa (o print `login` não muda); os ícones `eye` e `eyeOff` já existiam e a cópia saiu; o teste da entrada passou a esperar o título "Que bom te ver de novo" do Entrar novo. O teste do Entrar da F13-T10 (`welcomeLogin.test.tsx`) tocava "Já tem conta?", que neste Criar conta é só texto; o link é "Já tem conta? Entrar" (`accountText.loginA11y`), e o teste passou a tocar nele, sem mudar o que confere. As receitas `signup` e `recover` tocavam "Ir para a tela de entrar", que as Boas-vindas novas não têm; passaram a tocar "Já tenho conta". Prints refeitos: o lado a lado bate em estrutura, textos, cores e contornos; difere o que está acima (personagem do cabeçalho, "Exemplo: preencher", bordas em `#858585`). A fila foi dividida de novo com o nit da revisão: sem o critério de print combinado e com o "Done when" em cada parte. Não foi visto no Expo Go

### F14-T04

**F14-T04 Galeria protótipo × app no README**

- **Teste primeiro:** `1007323` (vermelho) → commit seguinte (verde)
- **O que a IA errou ou inventou:** Prompt: pôr no README a seção "Protótipo × app" com 6 a 9 lados a lados que já existem em `docs/prototype/app/`, cada um com uma linha do que difere de propósito, tirada da nota da tarefa da tela neste registro; o teste confere que toda imagem existe e tem a linha. Entraram 8: mapa, errou, dica, resultado, missões, ranking com pontos, perfil e plano. Não há lado a lado de "sem internet" (nenhum `*-compare.png` dele), então ficou de fora. Erro da IA achado ao olhar as imagens: a linha da dica, tirada da nota, falava do X e do texto parcial, mas o lado do protótipo nos prints da questão, do erro e da dica é o mesmo quadro com a folha de sair por cima; a linha passou a dizer isso e a apontar o `PerguntaDica`. Notas antigas que a tarefa seguinte desfez (o botão da dica da F13-T04, a semana do streak da F13-T09a) não entraram. O painel de falhas já dizia o título do passo das boas-vindas, conferido em `WelcomeScreen.tsx`. Nenhum print novo nem tela mudada

### F13-T10b

**F13-T10b Criar avatar igual ao protótipo (S05)**

- **Teste primeiro:** `cc54270` (vermelho) → `6a064d2` (verde); `eee647e` (vermelho) → `da3dacc` (verde)
- **O que a IA errou ou inventou:** Prompt: deixar o Criar avatar fiel a `Avatar.dc.html`, com o PUT /me/avatar como hoje e o lado a lado de `npm run screens -- avatar`. Feito: céu azul com duas nuvens e a grama do HTML (`#5cc16b` com a linha `#2f9e44`; o `SkyScene` ganhou a cor da grama), Fechar (X) e Sortear visual (dado, ícone novo) em quadrados brancos (`IconButton variant="surface"`), "Seu personagem"; o personagem grande de 144 no passo parado, o pequeno andando à direita e o selo "VISUAL BÁSICO" (muda para "BOLSA DE EXPLORADOR" ou "JALECO" com a roupa especial); folha branca com Pele, Cabelo (Curto, Longo, Coque, Cacheado, Boné), Cor do cabelo, Cor da roupa, Parte de baixo (Calça, Saia), Roupa especial (Nenhuma, Explorador, Jaleco) e Acessório (Nenhum, Óculos, Tênis, Cachecol, Coroa), a nota das roupas e o aviso lavanda de quando chega a roupa bloqueada (na do nível seguinte, "Faltam N XP", pelo `xpUntil` do domínio); "Começar a trilha" no rodapé. Regra nova em `features/avatar/logic/look.ts`, pura: uma roupa por grupo (`pickInGroup`), o selo e o sorteio. Decisões: (1) cor da roupa e parte de baixo mudam só a prévia: o contrato `Avatar` (DATA-API) não as guarda e a tarefa pede o PUT como hoje; ampliar o contrato fica para o autor decidir; (2) o boné do nível 2 (`outfit-1`) não aparece nas roupas: no protótipo o "Boné" é um cabelo, livre; (3) Fechar segue para a trilha sem salvar, como o link do HTML. Diferenças de propósito: o anel da bolinha não escolhida no cinza acessível `#858585` (3,69) em vez do `#d6dadd` (1,4), pela regra de contraste de contornos; botões de texto com 48 dp (44 no HTML); o selo tem contorno preto e sombra dura como no protótipo, fora da lista do CLAUDE.md (mesma questão do nit da F13-T12, para o ADR); a nuvem não flutua (extra de animação); o aviso da roupa bloqueada usa `accessibilityLiveRegion` (só o Android anuncia). Erro da IA: o fixture do teste vermelho dava 460 XP para "faltam 40" no nível 4, número do protótipo que não bate com o domínio (o 5 começa em 1400); passou a 1360, sem mudar o que o teste prova. Testes do fluxo do primeiro login ajustados aos textos novos ("Salvar personagem" → "Começar a trilha", radios com o nome da cor), e a roupa liberada passou do boné (nível 2) à bolsa (nível 3). Nova tentativa (o harness descartou a anterior, que juntou teste e código num `wip`): os commits de teste e de código da tentativa foram reaplicados em dois commits, nessa ordem, com os tokens mesclados aos da F13-T06b. A revisão reprovou o grupo sem opção marcada: o contrato aceita pele e cor do cabelo até 5 e cabelo até 7, a tela tem 5 opções; a IA tinha tratado isso como detalhe do dado de demonstração, e era defeito da tela. Correção, com teste antes: `withinPrototype` (pura, em `look.ts`) leva o que passa de 4 para a última opção ao abrir. Os pontos do dado eram traços de 0,01, que quase não apareciam; passaram a traços de 0,5. A receita `avatar` toca Pele média clara, Curto e Castanho, porque o aluno de demonstração tem pele e cabelo sorteados pelo mock. No lado a lado bate a estrutura, os textos, as cores, as opções marcadas e o pixel art; difere só o anel mais escuro e a altura de 48 dp dos botões de texto. Mais uma tentativa: a revisão barrou o histórico de novo, porque o `wip` da tentativa anterior juntou os testes do `withinPrototype` ao código; os quatro commits reais foram reaplicados por cherry-pick, na ordem vermelho, verde, vermelho, verde, e os tokens mesclados chave a chave com os do Ranking e do aviso de saída. Os imports de `ChoiceChip` e `OptionSwatch` passaram ao alias `@/`, e o ADR diz que o valor salvo acima da 5ª opção é gravado como a última. As nuvens usam as posições do HTML (24/62 e 30/110); o deslocamento no print do protótipo vem da animação `floaty`, capturada no meio. Não foi visto no Expo Go

### F14-T06

**F14-T06 AI_LOG legível e verdadeiro**

- **Teste primeiro:** commit de teste (vermelho) → commit seguinte
- **O que a IA errou ou inventou:** Prompt: casar os hashes também só pelo assunto, pôr um resumo no topo, escrever abertura, pedidos e recusas em 1ª pessoa, registrar o sexto `wip` e juntar as linhas repetidas. Erros da IA, achados antes do commit: a troca automática deixaria frases erradas (o mesmo hash citado como o da tentativa e o do histórico), corrigidas à mão; ao juntar as linhas da F11-T03, o mesmo hash ficou escrito duas vezes. A tarefa falava em linha repetida da QC-03, mas só há uma; a repetida era a da F13-T06b

### F14-T09

**F14-T09 README com a cobertura real dos testes**

- **Teste primeiro:** commit de teste (vermelho) → commit seguinte
- **O que a IA errou ou inventou:** Prompt: pôr no README a cobertura de `src/domain` e a total, medidas numa execução de verdade, sem arredondar para cima, com data, commit medido e o limite do CI; o teste confere o limite contra o `jest.config.js`. Erro da IA, achado pelo lint antes do commit: a primeira versão do teste lia o `jest.config.js` com `require()`; passou a `jest.requireActual`.

### F13-T12b

**F13-T12b Pesquisa, perfil de outro aluno e seguidores iguais ao protótipo (S18, S19, S20)**

- **Teste primeiro:** `7b7f8d7` (vermelho) → `90fd37d` (verde)
- **O que a IA errou ou inventou:** Prompt: deixar as três telas sociais fiéis a `Pesquisar`, `PesquisarVazio`, `PerfilAluno`, `Seguindo` e `SeguindoVazio`, com teste antes e o lado a lado de `npm run screens -- search`. Feito: a busca com a lupa dentro do campo "Nome ou @apelido", os exemplos (bia, @enzo, xyz) que preenchem o campo, a contagem "N alunos", as linhas num cartão só com o personagem no círculo, nome, nível e a pílula Seguir/Seguindo (seguir já pela busca), o vazio "Ninguém com “…”" e a nota de quem aparece; o perfil com o cartão em degradê e contorno de jogo, o personagem de 128 com a sombra no chão, seguidores e seguindo, o Seguir grande, os três números (streak, posição no ranking, pontos na semana), as conquistas em selos redondos e a nota de privacidade; as listas com as abas "Seguidores · N" e "Seguindo · N", "segue você" e "Seguir de volta" nos meus seguidores, a lupa no cabeçalho e o cartão vazio com "Buscar colegas". Tokens novos com a origem: `semantico.texto.streak`, `semantico.icone.vazio`, `fonte.estilo.nomePerfil` e 15 medidas (seguir, exemplos, busca, palco do perfil, círculo do vazio). Receitas `search` (PesquisarVazio), `search-list` (Pesquisar), `student` (PerfilAluno) e `friends` (SeguindoVazio). Ainda difere, de propósito: o `@apelido` das linhas e do perfil não existe na API (só `displayName`), então a linha mostra "Nível N"; sem texto, a busca não mostra "Sugestões perto de você no ranking", que a API não tem, e sim a dica de digitar; o menu "Mais opções" do perfil (compartilhar, bloquear, denunciar) não entra, porque não há rota para isso no DATA-API; "Vocês se seguem" não entra, porque o perfil público não diz se o aluno me segue; a posição no ranking vem das páginas do ranking da semana já carregadas (o `GET /users/:id` não a traz), e fora delas aparece "—"; o laranja do streak é o `#E95B0C` (3,52, texto grande) e o azul do ranking o `#005C99`, porque `#FF7240` (2,72) e `#00A3DE` (2,88) não passam no branco; as bordas do campo e dos exemplos usam `#858585` no lugar de `#DCDCDC` (contraste); o Seguir, os exemplos e as abas têm 48 dp de toque pela folga, e os contadores do perfil 48 de altura (44 no protótipo); a barra de abas não aparece nas telas abertas por cima (é a navegação de hoje, não desta tarefa); os protótipos `Seguindo` e `SeguindoVazio` se contradizem (título "Seus amigos" com Seguidores primeiro, ou "Seguidores e seguindo" com Seguindo primeiro): vale o `Seguindo`, e nas listas de outro aluno o título fica "Seguidores e seguindo"; o cartão do perfil e o Seguir grande seguem o contorno de jogo do protótipo, embora o CLAUDE.md só cite contorno em pontos, streak, missões, conquistas e ranking. O lado a lado bate em estrutura, textos, cores e pixel art fora disso. Erro da IA achado no lado a lado: o "0 ALUNOS" saiu 8 px abaixo porque o espaço entre os blocos da tela somava com a margem do título. O teste de acessibilidade pegou os exemplos e a linha com largura de toque 0 (`minWidth: 0`), corrigido. Não foi visto no Expo Go

### QC-06

**QC-06 Limpeza dos 31 nits abertos da revisão**

- **Teste primeiro:** `568f388` (vermelho) → `72e9c8c` (código)
- **O que a IA errou ou inventou:** Prompt: resolver os nits abertos de `devloop/nits.jsonl`, do mais antigo ao mais novo, com teste antes do que muda comportamento. Testes novos: nenhum quadro do chão escurece atrás do baú quando o bloco chega (conferido que falha com o estágio inicial antigo) e o `ailog:hashes` lista os citados diferentes que viram o mesmo hash do ramo. Com código: sai o `toggleItem` sem uso; `randomLook` ganha tipo; o `TextLink` tira a altura do `makeStyles`; saem os tokens `medida.campoAltura` e `medida.campoRecuo` (o preview gerado de novo não mudou); testes do CI e do README mais precisos; ADR e README em dia. Erro da IA: a tentativa anterior foi descartada porque um merge enxertou trechos velhos no AI_LOG; desta vez o AI_LOG só ganhou esta linha, e as nits dele ficaram para a F14-T07 e a F14-T08.
- **Recusado:** Mexer em notas e `touches` de tarefas fechadas na fila, que é ajuste da sessão.

### RULE-rebase-restores-stale-ailog

**RULE-rebase-restores-stale-ailog Tirar o `merge=union` do AI_LOG**

- **Teste primeiro:** `deabe0d` (vermelho) → `39f7659` (verde)
- **O que a IA errou ou inventou:** Prompt: seguir a regra aprovada em `devloop/rules/rebase-restores-stale-ailog.md`. O teste novo barra `merge=union` no `AI_LOG.md` e no `docs/ai-log-details.md`, mais de um cabeçalho da tabela de tarefas e linha de tabela repetida igual. Ficou vermelho pelo union e por um cabeçalho repetido (o da tabela de erros do Mac, igual ao da VPS), que passou a ser `# (Mac)`. O `CLAUDE.md` ganhou a frase da regra. Nada inventado.
- **Recusado:** Mexer no `devloop/agent.md` (item MERGE CONFLICT): tem checksum, e a própria regra diz que essa linha vem do autor.

### F13-T12c

**F13-T12c Configurações e notificações iguais ao protótipo (S21, S22)**

- **Teste primeiro:** `1312ff6` e `67f16cf` (vermelho) → `6e74d27` (`wip`, verde; a tentativa anterior, refeita sobre a base nova, juntou o verde e a correção das linhas de 72 num commit só)
- **O que a IA errou ou inventou:** Prompt: deixar as duas telas fiéis a `Configuracoes` e `Notificacoes`, com teste antes e o lado a lado de `npm run screens -- settings`. Feito: cartão do aluno com "Editar" (abre o Criar avatar e volta), seções Conta, Preferências, Plano, Privacidade e Sobre, "Sair da conta" com a folha de confirmação, "Excluir conta", a chave do protótipo (`ToggleSwitch`), "Reduzir movimento" ligado aos componentes animados; nas Notificações, engrenagem, filtro Todas/Não lidas, grupos por dia, ícones por tipo e o "Tudo em dia". Ainda difere, de propósito: a API não tem `@apelido` nem e-mail no `/me`, então o cartão mostra só o nível e a linha do e-mail não tem subtítulo; o que não tem rota (nome, e-mail, senha, privacidade, bloqueados, ajuda, termos, excluir conta) avisa "Ainda não disponível nesta versão" e não finge que mudou; a chave desligada é `#8F8F90` no lugar de `#B8C2CC` (contraste); o contrato não tem avisos, então o app abre em "Tudo em dia" (a lista cheia foi conferida no navegador com avisos temporários, fora do commit); os ícones dos avisos seguem o contorno preto do protótipo, embora o CLAUDE.md não cite notificações; erro da IA, achado na revisão: as linhas tinham todas 56, lendo errado o HTML; lá `.row` tem `min-height:56px; padding:8px 0` sem `box-sizing`, então só as linhas em `<button>` dão 56, e as em `<div>`/`<a>` (chaves, Notificações, Plano, Versão) dão 72, como o PNG. Corrigido com o token derivado `medida.linhaBlocoAltura` e o print refeito. A chave "Missões do dia" saiu, porque o protótipo não a tem. Erro da IA achado no lado a lado: o filtro em pílula saiu esmagado, com `flex: 0` nas abas. Não foi visto no Expo Go
- **Recusado:** Nada

### F14-T08

**F14-T08 AI_LOG conferido de ponta a ponta**

- **Teste primeiro:** commit de teste (vermelho) → commit seguinte
- **O que a IA errou ou inventou:** Prompt: conferir os hashes de novo, contar os commits `wip` em grupos, atualizar os números do resumo, consertar a tabela do Mac e pôr a decisão 1 do ADR e o "Como trabalhei" do README em 1ª pessoa. O teste novo lê o AI_LOG e o anexo; no vermelho, apontou três hashes da F14-T07 que eram de antes da integração. A tabela do Mac já não tinha a linha em branco. O CI passou a baixar o histórico inteiro, com as tags, porque o teste lê o git. Erro da IA: a primeira versão do texto levou o AI_LOG a 254 linhas, acima do limite de 250 que o teste confere; encurtado antes do commit
- **Recusado:** Nada
