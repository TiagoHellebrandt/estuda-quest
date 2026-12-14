# AI_LOG

Ferramentas: Claude Code (modelo Claude Opus 5.5), com acesso ao Chrome, e Claude Design para os protótipos. Registro
escrito pela IA durante o trabalho e revisado pelo Tiago.

Os prompts 1 a 3 foram editados para ficarem claros e curtos: não são transcrições literais, mas o pedido é o mesmo. Nos
prompts 4 a 9, dos protótipos, o pedido do Tiago foi feito por voz e está resumido em uma frase; o prompt enviado à IA é
trecho real, encurtado com "...". No prompt 6, o corte tirou também uma menção ao prazo. Nos prompts 10 e 11, os
trechos também são reais.

## Prompts principais

### 1. Extrair o design system (11/12/2026)

**Pedido:**

1. Ler o PDF do case e levantar todos os requisitos.
2. Abrir no Chrome o site da Estuda.com e a página do app na Play Store e extrair fontes, cores, espaçamentos, raios,
   sombras e componentes. Salvar em um arquivo de design tokens em JSON, com um resumo em Markdown.
3. Criar o repositório do case e subir o design system como primeiro commit.
4. Registrar desde o início, no `AI_LOG.md`, os prompts, os erros da IA e o que foi recusado.

**Para quê:** ter uma base visual fiel à Estuda.com e revisá-la antes de qualquer protótipo de tela ou código.

### 2. Revisar o design system (11/12/2026)

**Pedido:**

1. Conferir de novo o design system contra o site e a página do app na Play Store e corrigir o que estiver errado.
   O app.estuda.com tem bloqueio antirrobô: não contornar, só registrar.
2. Criar o `CLAUDE.md` com as regras do case.
3. Registrar no `AI_LOG.md` o que a IA errou e o que foi corrigido.
4. Mostrar o design system de forma visual.

**Para quê:** corrigir os erros da primeira extração e decidir a aprovação vendo o resultado, ainda antes de protótipos
e código.

### 3. Planejar o case (11/12/2026)

**Pedido:**

1. Depois do design system, escrever a especificação completa (Spec Driven Development): funcional, técnica,
   arquitetura, telas, critérios de aceite testáveis e tarefas pequenas, em arquivos no repositório.
2. Esperar a aprovação do Tiago para o design system, dos protótipos e da spec antes de implementar.
3. Preparar as tarefas para o devloop, um ciclo de agentes guiado por spec, com o commit do teste antes do commit da
   regra.
4. Usar Expo com TypeScript strict e confirmar a versão exata do SDK que traz o React Native 0.81, exigido pelo case.

**Para quê:** só escrever código com escopo e critérios já aprovados, manter o teste primeiro visível no histórico e
poder testar o app no celular pelo Expo Go.

### 4. Protótipos: primeira versão (11/12/2026, Claude Design)

**Pedido do Tiago:** telas de alto nível, com várias opções de personagem e animação, o personagem andando até a fase e
as questões em cartas que abrem como modal.

**Prompt enviado à IA:**

> Cubra todas as telas e estados que as especificações do PDF exigem, e diga qual requisito cada tela atende; misture o
> design system da Estuda.com com o estilo de jogo (personagem editável, trilha, coletar cartas)... texto do botão azul
> em azul-marinho (contraste 2,88 < 4,5); fonte Inter; contorno com sombra dura só em elementos de jogo; transição base
> 300 ms; cores de disciplina fora das alternativas.

**Para quê:** ver todas as telas e estados exigidos pelo case, cada uma ligada ao seu requisito, já com o design system
e a camada de jogo, antes de escrever a spec.

### 5. Protótipos: caminhada, termos e telas que faltavam (11/12/2026, Claude Design)

**Pedido do Tiago:** a caminhada parecia de lado, o termo devia ser o do PDF e faltavam telas.

**Prompt enviado à IA:**

> refazer a caminhada (ciclo de passos de frente/3/4); trocar 'ofensiva' pelo termo do PDF, 'sequência diária
> (streak)'; faltam login, criar conta, recuperar senha, configurações, onboarding, conquistas, missões do dia...
> confira o PDF para não faltar tela; perfil de outro usuário ao tocar no ranking, sem dados sensíveis; pesquisar e
> seguir usuários.

**Para quê:** corrigir a animação, usar o vocabulário do case e completar as telas que faltavam.

### 6. Protótipos: mapa visto de cima com baús (11/12/2026, Claude Design)

**Pedido do Tiago:** trocar as caixas de correio, porque pegar cartas dos outros soa estranho, por um mapa lo-fi visto de
cima com baús e pergaminhos.

**Prompt enviado à IA:**

> mapa top-down, jogo aconchegante lo-fi, tocar no ponto para andar (sem joystick...); caminhada em 4
> direções conforme o movimento; cada fase é um baú: o personagem para, o baú abre, o pergaminho sobe e vira o cartão da
> questão; baús bloqueados trancados.

**Para quê:** trocar uma metáfora que soava estranha por uma que combina com o mapa e com a questão aberta como cartão.

### 7. Protótipos: personagem tapa os olhos na senha (11/12/2026, Claude Design)

**Pedido do Tiago:** o personagem tampar os olhos quando o aluno digita a senha.

**Prompt enviado à IA:**

> quando o campo de senha ganhar foco, o personagem tampa os olhos com as mãos; ao sair, abaixa; em 'mostrar senha',
> espia entre os dedos; respeitar Reduzir movimento.

**Para quê:** dar ao personagem uma reação no login que mostra que a senha é privada, sem atrapalhar quem desliga as
animações.

### 8. Protótipos: revisão de UX com usuários simulados (11/12/2026, Claude Design)

**Pedido do Tiago:** revisar o protótipo contra o PDF como designer de produto e simular usuários reais para achar
travas.

**Prompt enviado à IA:**

> revisão como designer de produto sênior das 22 telas: becos sem saída, falta de voltar/cancelar, estados vazios,
> textos confusos, onboarding, conflitos com o PDF; rode pelo menos 2 subagentes simulando usuários (aluno de 15 anos
> sem tutorial; aluno Freemium que fica offline e perde a sessão no meio do bloco); corrija o que for erro e traga o que
> for escolha de produto.

**Para quê:** achar travas de uso e conflitos com o case antes da spec, separando erro, que a IA corrige, de escolha de
produto, que fica com o Tiago.

**Resultado:** 6 travas corrigidas.

### 9. Protótipos: estados da pergunta e anti-cola (11/12/2026, Claude Design)

**Pedido do Tiago:** mostrar as telas da pergunta e tratar quem sai do app para colar.

**Prompt enviado à IA:**

> seção Pergunta com estados lado a lado: cronômetro cheio e 5 alternativas, selecionada, acertou rápido (+15), errou
> com a correta marcada, dica em streaming com parar e 'Restam X de 3', dica padrão, dicas acabaram, tempo esgotado,
> última questão; anti-cola sem acusar: cronômetro segue, perde o bônus de rapidez, aviso neutro, servidor registra o
> evento.

**Para quê:** ver todos os estados da questão sem precisar jogar e definir o anti-cola ([ADR](ADR.md), em "Extras").

### 10. Revisão crítica isolada (11/12/2026, Claude Code)

**Pedido do Tiago:** antes do push, uma avaliação crítica feita por um subagente novo, sem o contexto da conversa, no
papel de avaliador técnico da Estuda.

**Prompt enviado à IA:**

> Você é o avaliador técnico da Estuda.com. Recebeu um repositório como entrega parcial de um case para a vaga de
> Desenvolvedor(a) Mobile... Não penalize o que falta (código, testes, CI, ADR, spec). Julgue com rigor o que já foi
> feito... Somente leitura... Cite arquivo e linha, ou hash do commit, em cada crítica.

**Para quê:** ver o repositório como um avaliador veria, sem o viés de quem fez, e corrigir antes de publicar.

**Resultado:** nota 6 de 10 e cinco problemas graves. O Tiago pediu sete ajustes a partir dela, aplicados nos commits
seguintes: este registro revisado, o [ADR](ADR.md), o escopo no [README](README.md) e as correções do design system.

### 11. Segunda revisão isolada, com o PDF inteiro (12/12/2026, Claude Code)

**Pedido do Tiago:** repetir a revisão com um subagente novo, agora usando o texto completo do PDF do case como
critério, e abrir o relatório com a nota comparada à anterior.

**Para quê:** conferir se os ajustes da primeira revisão resolveram os problemas e achar o que ainda contraria o case.

**Resultado:** nota 6,5 de 10. O Tiago aprovou nove ajustes, cada um com o seu porquê:

- **Dica só depois de errar:** o PDF pede "Dica ao errar"; antes de responder, a dica deixaria o aluno comparar
  alternativas até achar a certa.
- **ADR com as decisões centrais primeiro:** o avaliador procura ali o que o PDF exige (fila offline, mock, dica em
  streaming, desempate, pontos); os extras foram para o fim.
- **Pontos 18 com streak:** a folha mostrava 15 e contrariava o multiplicador 1,2 aprovado.
- **Motivo do Expo nas palavras dele:** o PDF pede o CLI, então a troca precisa ser uma escolha explicada.
- **Este registro com os porquês:** sem eles, uma correção parece só obediência, e não decisão.
- **O `.pyc` fora do repositório:** trazia um caminho local da máquina.
- **Prints dos protótipos:** os protótipos estavam só fora do repositório, e quem avalia não teria como vê-los.
- **Seção "Como trabalhei" no README:** mostrar o processo (aprovação por etapa e devloop) sem precisar ler o log.
- **Decisões de pontos, XP e roupas:** fechar os números antes do código, para os testes terem um valor certo.

### 12. Começar a implementação pelo devloop (12/12/2026, Claude Code)

**Pedido do Tiago:** dar push dos commits, passar os nomes de arquivo para o inglês, salvar o SDD e o contrato de dados
e API aprovados, prazo às 11h, toque de 48 dp, e começar o devloop pela F01, com teste primeiro, AI_LOG a cada tarefa
e push ao fim de cada fase.

**Para quê:** sair da spec aprovada para o código, com o teste antes da regra visível no histórico.

### 13. Integrar os PRs do Mac e destravar o CI (13/12/2026, Claude Code, fora do devloop)

**Pedido do Tiago:** fazer o merge do PR #2 na `devloop/app/main`, resolver os conflitos dos PRs #3 e #4 e o CI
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

### 14. Telas fora do protótipo (13/12/2026, Claude Code, fora do devloop)

**O que o Tiago viu:** ao abrir o app no Expo Go do celular, a tela "Mapa do dia" estava muito diferente do
protótipo. Pedido dele, por voz: "Então, comparando o protótipo, não está sendo fiel. Então, tem que ajustar isso.
Ajusta o SDD se for preciso, porque o SDD tem que ficar extremamente fiel ao protótipo."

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

## Erros e invenções da IA

| # | O que aconteceu | Como foi percebido | Correção |
|---|---|---|---|
| 1 | A IA chutou nomes de pacote para achar o app na Play Store (`com.estuda.app`, `com.estuda`, `br.com.estuda`, `com.estudacom`). Nenhum existe. | A loja devolveu 404 nos quatro. | O pacote certo, `br.com.estudavest`, foi confirmado pelo link no próprio site. |
| 2 | O filtro que a IA usou para baixar os prints da loja deixou de fora o da tela de questão, o mais importante para o case. As medidas iam sair sem ele. | Ao abrir a página no Chrome, apareceu um print que não estava entre os baixados. | Print incluído; alternativa, letra e botão foram medidos nele. |
| 3 | O design system dizia que "não deu para medir animação" e trazia 250 ms e uma curva escolhidos pela IA. | Na revisão, o CSS do site mostrou a transição declarada em centenas de elementos. | 300 ms com `ease`, como observado. |
| 4 | Raio do chip registrado como 6. | Nova medição nos prints deu 8,9. | Raio 10, igual a botão e cartão; altura de 44 incluída. |
| 5 | A folha visual usava raio 20, do cartão do site, nos cartões da base, que deveria seguir o app. | O cartão do app mede de 8,4 a 10,1. | Tokens separados: `cartaoApp` 10 e `cartaoJogo` 20. |
| 6 | Os fundos verde e vermelho foram anotados como se fossem de certo e errado no site, e as 13 cores de disciplina ficaram de fora. | No site eles são os fundos de Biologia e Português. | Origem corrigida, cores de disciplina incluídas e proibidas nas alternativas. |
| 7 | Faltava dizer que o app dos prints usa Roboto e que a tela de questão tem fundo branco. | Prints abertos em tamanho cheio. | Os dois registrados; a fonte virou decisão para o Tiago aprovar. |
| 8 | A folha visual tinha os valores copiados à mão, sem ligação com os tokens. | Revisão do HTML. | `generate_preview.py` monta a folha a partir dos tokens e confere os contrastes. |
| 9 | No protótipo, as telas de pergunta ficaram escondidas atrás do baú. | Tiago, ao revisar o protótipo. | Seção "Pergunta" com os 10 estados visíveis sem jogar (prompt 9). |
| 10 | As trilhas do mapa eram diagonais e não combinavam com a caminhada em 4 direções. | Tiago, ao revisar o protótipo. | Trilhas retas em grade ([ADR](ADR.md), em "Extras"). |
| 11 | Este registro dizia que todos os erros tinham sido percebidos pela própria IA. | Tiago, ao revisar o registro. | Atribuição corrigida, erro por erro. |
| 12 | Oito cores do app, tiradas de pixel de print, estavam marcadas como `observado`, e raios arredondados de 8,4 a 8,9 para 10 como `aproximado`. | Revisão isolada (prompt 10). | Cores como `aproximado` e raios como `derivado`. |
| 13 | O chip tinha 44 de altura, abaixo da área de toque de 48 que o próprio `CLAUDE.md` exige. | Revisão isolada (prompt 10). | Chip com 48. |
| 14 | A borda da alternativa (`#DCDCDC`) dava 1,37 no branco, e o gerador só conferia texto. | Revisão isolada (prompt 10). | Borda `#858585` (3,69) e checagem de 3 para contornos e ícones. |
| 15 | O resumo do PDF perdeu o "ao errar" da dica, e a IA propôs no ADR mostrar a dica antes de confirmar. Isso contrariava o case e deixava o aluno comparar dicas para achar a certa. | Segunda revisão isolada (prompt 11). | Dica só depois de errar, no ADR, no `REQUIREMENTS.md` e no `CLAUDE.md`. |
| 16 | A folha visual mostrava "+15 pontos" ao lado de 7 dias de streak; com o multiplicador, são 18. | Segunda revisão isolada (prompt 11). | "+18 pontos" e a fórmula fixada no ADR, decisão 2. |
| 17 | A IA importou o gerador para testar um contraste e adicionou a pasta inteira: um `.pyc` com caminho local entrou no commit `80b7be3`. | Segunda revisão isolada (prompt 11). | Arquivo tirado num commit novo e `__pycache__/` no `.gitignore`. |
| 18 | Ao montar o projeto, a IA instalou `eslint-config-expo` 58, feito para outro SDK, e o `npx expo install` pôs Jest e tipos nas dependências do app. | A IA, ao conferir o `package.json` e o `expo install --check`. | Versões do SDK 54 pelo `npx expo install` e ferramentas movidas para `devDependencies` (F01-T01). |
| 19 | A IA instalou o MSW 3, que só tem ESM, e depois tentou fazer o Jest do Expo transformar as dependências só-ESM do MSW 2.15; não funcionou. | Os testes falharam ao carregar o `msw/node`. | MSW fixado em 2.10.5, a última versão sem dependências só-ESM (F01-T02). |
| 20 | O primeiro teste vermelho da F01-T03 falhou pelo motivo errado: o pacote `yaml` vinha como ESM no ambiente do Expo, e não por faltar o workflow. | A IA, ao ler a mensagem do teste antes de seguir. | `yaml` mapeado para o build CommonJS no mesmo commit vermelho, ainda não publicado, que passou a falhar por faltar o `ci.yml` (F01-T03). |
| 21 | As telas saíram fora do protótipo: mapa de blocos chapados com botões empilhados, sem abas, sem o personagem em pixel art e com cartões genéricos no lugar do baú, do resultado, das missões, do ranking e do perfil. O critério de pronto só pedia testes de funcionamento, e o protótipo não chegava ao agente que construía as telas. | Tiago, ao abrir o app no Expo Go em 13/12/2026. | Protótipos inteiros em `docs/prototype/`, fidelidade no SDD e no `CLAUDE.md`, print ao lado do protótipo para fechar a tarefa e a fase F13 na fila (prompt 14). |

Os erros 1 e 2 foram percebidos pela própria IA ao conferir o resultado. Os erros 3 a 8 apareceram na segunda revisão,
pedida pelo Tiago (prompt 2): a IA os achou ao medir de novo. O 9, o 10 e o 11 foram percebidos pelo Tiago. Do 12 ao 14,
pela revisão isolada do prompt 10, também pedida por ele. Do 15 ao 17, pela segunda revisão isolada (prompt 11). Do 18 ao 20, pela própria IA na F01. O 21 foi percebido pelo Tiago, ao testar no celular.

## O que foi recusado e por quê

Da revisão isolada (prompt 10), o Tiago recusou duas sugestões:

- **Cortar os recursos sociais.** Ficaram como extra, fora da entrega obrigatória, porque estudar com companhia motiva
  mais e o ranking já é um pouco social ([README](README.md)).
- **Trocar a dica pré-gerada em lote por dica gerada em tempo real.** Ficou o lote, porque custa menos e é mais
  confiável: cada dica é revisada antes de ir ao ar ([ADR](ADR.md), decisão 6).

Antes disso, ele não recusou sugestões inteiras, mas pediu ajustes:

- **Roupas por missão viraram roupas por nível**, com o nível no perfil e as roupas bloqueadas em sombra: uma
  recompensa visível de progresso.
- **As caixas de correio viraram baús com pergaminho**, porque pegar cartas dos outros soava estranho (prompt 6).
- **"Ofensiva" virou "streak"**, para usar o termo do PDF (prompt 5).
- **Telas extras nos protótipos**, para não faltar nenhuma tela que o PDF pede (prompt 5): boas-vindas, entrar,
  criar conta, recuperar senha, configurações, notificações, plano, conquistas, missões do dia, perfil de outro aluno,
  pesquisar, seguir/seguidores e estados vazios.

## Decisões da IA aprovadas pelo Tiago (11/12/2026)

- Expo SDK 54 (React Native 0.81.5, React 19.1.0). O motivo está no [ADR](ADR.md), decisão 1.
- Texto marinho sobre o azul do app, e não branco como no app atual (contraste de 2,88 no original).
- Camada de jogo com contorno preto e sombra dura, vinda da página do banco de questões.
- Inter como fonte única, e não a Roboto do app atual nem a Montserrat do material do case.

## Decisões de produto e técnica

Aprovadas pelo Tiago em 12/12/2026: dicas pré-geradas em lote, streak ×1,2, 7 roupas nos níveis 2 a 8 com XP de
(nível + 1) × 100, acerto +10 e missão +40 a +60, e o anti-cola registrado como extra. Todas estão no [ADR](ADR.md),
junto com pontos, desempate, fila offline, API mock, dica pré-gerada em lote, Zod e, à parte, os extras.

## Trabalho em paralelo no Mac: theme e componentes base

**Pedido do Tiago (12/12/2026, Claude Code no Mac):** trabalhar em paralelo com a VPS, num branch a partir de
`devloop/app/main`, seguindo o `docs/ARCHITECTURE.md`: `src/theme` (tokens com os valores do design system aprovado,
tema, `ThemeProvider`, `useTheme`, `makeStyles`) e os 17 componentes base de `src/ui`; depois a F09 e a F11. Cada
teste em commit próprio antes do código, push a cada etapa, sem squash e sem mexer nas pastas da VPS.

**Para quê:** deixar a interface base pronta para as telas da VPS usarem, com cor, fonte e medida saindo só do theme.

| Etapa | Teste primeiro | O que a IA errou ou inventou | Recusado |
|---|---|---|---|
| `src/theme/tokens.ts` | `c46fb59` (vermelho) → `fb3f615` (verde); o teste lê o `tokens.json` e compara | Erro M1 | Nada |
| Theme, provider, `useTheme`, `makeStyles` e fontes | `8fd7551` (vermelho) → `01b41cd` (verde) | Erro M2 | Nada |
| Cores do personagem (`cor.avatar`, derivadas) | `103b765` (vermelho) → `4c2ab7e` (verde) | Nada | Nada |
| 17 componentes de `src/ui` | Um par por componente, de `23702bf` a `2451eaa` | Erros M3 e M4 | Nada |
| F09-T02 Mapa com toque para andar em 4 direções | `9e39ebe` → `9fa9061` (caminho), `cad1325` → `8e98693` (cores do mapa), `a101f13` → `aa41fdd` (Avatar virado), `6e2c536` → `acc802d` (mapa do dia), `c6f64db` → `6914309` (useWalker), `be91ed0` → `84cc499` (tela) | Nada | Nada |
| F09-T03 Baú abre e o pergaminho vira a questão | `c051b90` → `9090ccb` | Nada | Nada |
| F09-T01 Criar avatar (S05) | `1d19635` → `20c9d46` (regras), `05405fb` → `84353e8` (tela) | Erros M5 e M6 | Nada |
| F11-T01 Criar conta e Recuperar senha (S03, S04) | `2779ccb` → `ea999d8` (TextField), `c4e16fd` → `f6796e7` (validação), `01ba766` → `db1b2e2` (personagem tapa os olhos), `76140c5` → `70d2517` (telas) | Erros M7 e M8 | Nada |
| F11-T02 Pesquisar, perfil de outro aluno, seguir e seguidores (S18 a S20) | `ea007e8` → `1e207f9` | Nada | Nada |
| F11-T03 Configurações e Notificações (S21, S22) | `0613f53` → `2d3a084` | Nada | Nada |
| F10-T04 Painel de falhas (S24) | `145882c` → `994f936` | Nada | Nada |
| F10-T01 ErrorBoundary por tela (parte de `src/ui`) | `b57af81` → `0ece320` | Nada | Nada |

| # | O que aconteceu | Como foi percebido | Correção |
|---|---|---|---|
| M1 | O `ARCHITECTURE.md` fala em Inter nos pesos 400, 500, 600 e 700, mas o design system aprovado usa 400, 700 e 900, com itálico no placar, no destaque e no selo. | A IA, ao comparar os dois documentos. | Valeu o design system, como o próprio `ARCHITECTURE.md` manda ("os valores finais vêm do design system"). |
| M2 | O `@expo/vector-icons` não carregava no Jest: o `expo-font` pede o `expo-asset`, que a IA não instalou junto. | Teste de prova antes do primeiro componente. | `expo-asset` instalado num commit próprio (`79caff0`). |
| M3 | O teste do Skeleton buscava um elemento escondido do leitor de tela sem `includeHiddenElements` e usava `UNSAFE_queryByType`, que o RNTL 14 não tem mais. | Os testes falharam no commit do código. | Busca com `includeHiddenElements` e falta de spinner conferida pela role `progressbar`. |
| M4 | O script de gates da IA não parava quando um teste falhava, e o commit do Skeleton saiu vermelho. | A IA, ao ler a saída depois do commit. | O commit ainda não tinha ido para o GitHub: foi corrigido com `--amend` antes do push, e o script passou a falhar junto com o teste. |

| M5 | O teste vermelho de `toggleItem` esperava trocar o chapéu sem receber o catálogo, que é o único jeito de saber o lugar da roupa já vestida. A primeira tentativa de código escondia um mapa global para compensar. | A IA, ao ver o teste falhar e o atalho ficar frágil. | O catálogo virou argumento obrigatório, e o teste foi ajustado no commit do código (`20c9d46`), como diz a mensagem dele. |
| M6 | O `onPress` de salvar devolvia a promessa do `onSave`, e o `fireEvent.press` do RNTL 14 esperava por ela: o teste de "botão desabilitado enquanto salva" travou até o tempo limite. | O teste estourou 5 s. | O toque dispara o salvamento sem devolver a promessa (`void save()`). |
| M7 | A IA escreveu `as` para calar o TypeScript duas vezes (nas cores do personagem e na validação dos formulários), contra o `ARCHITECTURE.md`. | A IA, ao revisar o próprio diff antes do commit. | Os dois trocados por código sem cast antes de commitar. |
| M8 | No teste de "tapar os olhos", a IA escreveu uma asserção sem efeito (`toBeNull` sem os parênteses, que nunca falha). | A IA, ao reler o teste antes do commit vermelho. | Linha trocada por uma conferência real: as mãos têm a cor da pele. |

**Onde ficou a lógica da F09:** o `ARCHITECTURE.md` pede regra pura em `src/domain`, mas `src/domain` é da VPS. As
regras puras do mapa e do editor ficaram em `src/features/map/logic` e `src/features/avatar/logic`, sem React e com
teste próprio, e podem ir para o domínio na junção. O tipo `AvatarDraft` repete a forma do schema `Avatar` até o
domínio publicar o `z.infer`. Os textos estão em `src/content/pt-BR.extras.ts`, para não colidir com o `pt-BR.ts`. Na F11 vale o
mesmo: validação em `src/features/auth/logic` e tipos sociais em `src/features/social/types.ts`, porque o contrato
lista as 4 rotas sociais sem schema de resposta.

**F10 no Mac (12/12, à noite):** o Tiago pediu, pela VPS, que o Mac não ficasse parado esperando o CI e pegasse
uma parte adiante sem colidir. A F07 e a F08 são da VPS, então o Mac pegou o painel de falhas e o `ErrorBoundary`; ligar
os dois em cada rota, no `reporter` e no toque longo do logo fica com a VPS. Na junção com a `devloop/app/main`, os dois
`TextField` (o da VPS, para o Entrar, e o do Mac, para Criar conta) viraram um só, com as duas intenções e os dois
testes.

Os erros M1 a M8 levam o prefixo M (Mac) para não colidir com a numeração da VPS, e a junção manteve o prefixo.

## Implementação pelo devloop

Cada tarefa do [SDD](docs/SDD.md) tem um commit com o teste falhando e, depois, o commit que o faz passar.

Os hashes são os do `devloop/app/main`. O loop reescreve os commits da tarefa ao integrar (sem squash, mas tirando os
registros do meio), e os primeiros registros das F06-T02 e F06-T03 citavam hashes do branch da tarefa, que não ficam
no histórico; foram trocados pelos hashes integrados em 13/12/2026, na revisão dos pontos da segunda revisão isolada.

| Tarefa | Teste primeiro | O que a IA errou ou inventou | Recusado |
|---|---|---|---|
| F01-T01 Projeto Expo SDK 54, TypeScript strict, ESLint sem any, Prettier | `3cd8ae9` (vermelho) → `4afab42` (verde) | Erro 18: pacotes fora do SDK 54 e ferramentas nas dependências do app. | Nada |
| F01-T02 Jest, RNTL e MSW | `4b9cd2e` (vermelho) → `c47b188` (verde) | Erro 19: MSW 3 só-ESM e tentativa de transformar dependências. | Nada |
| F01-T03 CI no GitHub Actions | `2e3c685` (vermelho) → `eb5ae27` (verde); CI verde no GitHub | Erro 20: teste vermelho pelo motivo errado. | Nada |
| F01 ajuste: padrões de [ARCHITECTURE.md](docs/ARCHITECTURE.md) no lint | Conferido com arquivos temporários que violavam cada regra (8 erros esperados, `src/theme` e `src/app` livres) e apagados depois | Nada | Nada |
| F02-T01 Schemas Zod do contrato | `fa70d25` (vermelho) → `73b264c` (verde) | O par schema e tipo com o mesmo nome deu 35 avisos de `no-redeclare` no lint; a regra saiu dos `.ts`, porque o TypeScript já barra redeclaração | Nada |
| F02-T02 calculatePoints e clampElapsedMs | `f098da5` (vermelho) → `97bf26b` (verde) | Nada | Nada |
| F02-T03 toSpDay, computeStreak e resolveAnswerInstant | `1a29d9e` (vermelho) → `5f6dfd7` (verde) | Nada | Nada |
| F02-T04 newAchievements | `2032078` (vermelho) → `bdaa9a0` (verde) | Nada | Nada |
| F02-T05 compareRanking, mergeRankingPages e weekStart | `7c24328` (vermelho) → `793f066` (verde) | Nada | Nada |
| F02-T06 pickMissions e missionProgress | `e7c84b6` (vermelho) → `019b8d3` (verde) | Nada | Nada |
| F02-T07 xpToNext, levelFromXp e roupas liberadas | `23d53a0` (vermelho) → `a00cfb5` (verde) | Nada | Nada |
| F02-T08 canRequestHint | `4169f00` (vermelho) → `545b3ed` (verde) | Nada | Nada |
| F02-T09 queueReducer e nextRetryDelayMs | `5ca6868` (vermelho) → `bf15ebd` (verde) | Nada | Nada |
| F02-T10 Total exibido e isNewerTotals | `9c79d1f` (vermelho) → `8b4845d` (verde) | Nada | Nada |
| F03-T01 mock/core com banco, relógio e falhas | `e93cc50` (vermelho) → `458e302` (verde) | Nada | Nada |
| F03-T02 Handlers MSW das 12 rotas e das 4 sociais | `22dcf12` (vermelho) → `deadf3b` (verde) | Nada | Nada |
| F03-T03 Falhas do PDF no mock | `22ad546` (vermelho) → `d05e7fa` (verde) | Nada | Nada |
| F03-T04 Gerador hintLines em NDJSON | `fa558c6` (vermelho) → `d2d9ef8` (verde) | Nada | Nada |
| F03-T05 MSW no app e offline pelo NetInfo | `406757f` (vermelho) → `16c19e2` (verde) | A primeira versão pôs um handler genérico de offline (http.all), que fez o MSW tratar rota sem handler como conhecida; o teste da F01-T02 pegou, e virou uma guarda em cada rota | Nada |
| F03-T06 Dados do mock | `c21aaeb` (vermelho) → `9e87e0c` (verde) | Nada | Nada |
| F04-T01 Cliente HTTP com Zod em toda resposta | `b163ba3` (vermelho) → `7a86a09` (verde) | Nada | Nada |
| F04-T02 Access token em memória, refresh no SecureStore e refreshOnce | `ca9fc24` (vermelho) → `f7b3cba` (verde) | O expo install gravou o plugin no app.json fora do Prettier; corrigido no próprio commit, antes de publicar | Nada |
| F04-T03 Telas Entrar (S02) e Boas-vindas (S01) | `fd3f99c` (vermelho) → `8223f79` (verde) | Duas: as telas importaram src/app (o lint de camadas barrou, e o useServices foi para src/lib); e trocar o navegador inteiro na saída fez o React Navigation ignorar o initialRouteName (virou um navegador só, com telas condicionais) | Nada |
| F05-T01 Fila em Zustand salva no AsyncStorage | `374db6d` (vermelho) → `91a7c1a` (verde) | Nada | Nada |
| F05-T02 Envio da fila em ordem | `73ba7bc` (vermelho) → `390915b` (verde) | Nada | Nada |
| F05-T03 Totais confirmados mais pendentes, com número animado | `294a52c` (vermelho) → `25ea8b8` (verde) | Nada | Nada |
| F05-T04 Faixa Sem internet e sessão salva ao abrir sem rede | `3d9366a` (vermelho) → `5e0fdbc` (verde) | Nada | Nada |
| F06-T01 Busca do bloco e pré-carga do próximo, salvos para offline | `f69fd3e` (vermelho) → `a561303` (verde) | O wrapper do teste vermelho era uma arrow sem nome e o lint barrou (react/display-name); corrigido no verde, sem mudar o que o teste prova | Nada |
| F06-T02 Questão com timer por dificuldade e resposta na hora (S07) | `29c81c8` (vermelho) → `944780b` e `e057c23` (verde); `9f0137f` (vermelho) → `d62ee43` (verde) | O mock automático do jest-expo devolve undefined no randomUUID do expo-crypto; o jest.setup passou a gerar o uuid v4 pelo Node. A tentativa 001 não fez commit (o hook do Bash apontava para um guard.py que não existia no worktree). A tentativa 003 juntou os dois commits verdes num `wip` e citou aqui hashes fora do histórico, e a revisão barrou; nesta tentativa os dois commits originais voltaram por cherry-pick, com a hora de autoria original e hashes novos. A IA também importou o Ionicons direto na feature; a revisão barrou e o ícone passou para `Icon` em `src/ui`. No teste novo de dois toques, a IA primeiro disparou dois `fireEvent.press` sem esperar e o teste falhou pelo motivo errado (fila vazia); passou para o hook, e a guarda foi conferida trocando `stateRef` por `state` (o teste falha com 2 itens) | Nada |
| F06-T03 Timer zerado: errada, gabarito e dica liberada | `f58cf94` (vermelho) → `8d5a643` (verde) | O "relógio falso" virou um `clock` injetado no `createTestServices` (o `jest.useFakeTimers` depois de montar a tela não move o setInterval já criado com timer real). Sem toque, a alternativa enviada é `''` (TIMED_OUT_ALTERNATIVE_ID): o schema aceita, o mock conta como errada e a dica cai na dica geral. O efeito do timer zerado ficou sem lista de dependências, com o comentário do porquê (o `submit` muda a cada render e o stateRef impede a resposta dobrada) | Nada |
| F06-T04 Resultado do bloco (S10) | `88823ad` (vermelho) → `17fa5cf` (verde) | A primeira versão abria o resultado com um `useEffect` na fase `finished` e um `eslint-disable` de `exhaustive-deps`; antes do commit, a IA trocou por um aviso no `next` do `useBlockRun` (`onFinished` com o resumo), que dispara uma vez só e sem desligar regra do lint. Os pontos do resultado são os otimistas das 5 respostas; o total do aluno o servidor corrige depois | Nada |
| F10-T05 E2E com Maestro de um fluxo | `ea06a40` (vermelho) → `fd4f31c` (verde) | O Mapa ainda não tem o baú (F06-T05 não está nas dependências), então o fluxo não tinha como chegar ao bloco; a IA criou o link `estudaquest://block` (React Navigation `linking`, `scheme` no app.json) em vez de mexer no Mapa que outra tarefa está fazendo. O app.json não tinha `android.package` nem `ios.bundleIdentifier`, que o Maestro precisa como appId; entrou `com.estudaquest.app`. Nesta máquina não há Maestro, Java nem emulador: o fluxo não foi rodado num aparelho. O teste no Jest confere o arquivo do fluxo contra o app (appId, link que vira a rota Block, textos de pt-BR.ts lidos como regex, conta de demonstração do mock) | Nada |
| F06-T06 Anti-cola com aviso neutro (S09) | `c520bac` (vermelho) → `c8cb20b` (ajuste do teste) → `1644bfb` (verde) | O teste vermelho conferia o `answerId` lido da fila depois do envio, mas online a fila já tinha esvaziado; o teste passou a conferir a fila vazia e o registro no mock, num commit só de teste. A IA escolheu contar só o `background` do AppState (o `inactive` do iOS também aparece com a central de controle e com ligação), e o tempo da questão continua correndo, como o DATA-API aprova | Nada |
| F07-T01 Porta da dica (hintStream) | `d27df7d` (vermelho) → `7d1925b` (ajuste do teste) → `316ee9c` (verde) → `0595bfa` e `bfb0277` (comentários) | O primeiro teste vermelho montava a cota do `start` com o campo errado; virou `resetsAt`, como no `HintQuota`, num commit só de teste. A revisão reprovou duas tentativas pelo histórico, não pelo código: ao retomar a tarefa, o harness juntou teste e código num commit `wip` e o AI_LOG citava hashes que não estavam no branch. Nesta tentativa a IA não reescreveu o código: trouxe os quatro commits originais com `git cherry-pick`, na ordem, viu o teste falhar sem o módulo antes de trazer o código, e cita aqui só hashes deste branch. O tempo de 5 s recomeça a cada pedaço (a SDD diz "5 s sem pedaço"); o comentário foi alinhado. O teste injeta o `fetch` global, que passa pelo MSW; o caminho real do `expo/fetch` não foi rodado num aparelho | Ampliar o `touches` da tarefa na fila de dentro do loop (a revisão anterior pediu que isso venha da sessão) |
| F07-T02 Dica só depois de errar, com Parar (S08) | `a312134` (vermelho) → `f4330c0` (verde) | O lint barra a feature block de importar a feature hint (e o contrário), então a IA não pôs o painel direto na tela do bloco: o `BlockScreen` recebe um `renderHint` e o `src/app` monta a rota `BlockRoute` com o `HintPanel`; o teste de integração ficou em `src/app/hint.test.tsx`. O `answerId` de cada resposta passou a ficar no `useBlockRun`, porque a dica é pedida sobre ela. O `HintSource` entrou nos serviços com o plano B (`hintLines` do mock), que é o caminho do app. Parar tira o texto parcial na hora, sem esperar a porta. A primeira versão definia o `getAccessToken` depois do cliente HTTP que o usa; corrigido antes do commit. A espera da resposta confirmada e a dica offline ficam para a F07-T04 (o teste espera a fila esvaziar antes de pedir) | Nada |
| F07-T03 Contador, limite, 429 e caminho para o Plano (S17) | `b3e2864` (vermelho) → `96b3070` (verde) | Nenhum erro apareceu nos gates. A cota vem do `GET /me` (chave e schema em `src/api/me.ts`), sobe com o `start` da dica pelo novo `onQuota` do `hintStream` e é confirmada de novo no fim, porque o servidor pode devolver a dica. Sem a cota carregada o botão continua e quem barra é o 429; o `BlockRoute` já busca o `/me` ao abrir o bloco, para o botão não aparecer e sumir. A tela do Plano só mostra: não há assinatura no app. Fora do `touches` mexeu em `src/api`, `src/app`, `src/lib/navigation.ts` e `pt-BR.ts`. Não foi visto num aparelho | Nada |
| F08-T01 Feature flag e porta do módulo (S23) | `cd9780d` (vermelho) → `3590b12` (verde) | A primeira versão fazia a tela S23 montar outra consulta da flag: depois do erro ela buscava de novo, voltava para "carregando" e desmontava, em laço; corrigido com o estado de erro mantido até chegar valor e o "Tentar de novo" por refetchQueries. A revisão reprovou uma tentativa pelo histórico: ao retomar a tarefa, o harness juntou teste e código num commit `wip` (com marcas de conflito no AI_LOG) e a linha citava hashes fora do branch. Nesta tentativa a IA trouxe os commits originais com `git cherry-pick`, na ordem, viu os 4 testes da porta falharem antes de trazer o código, e resolveu o conflito no próprio cherry-pick do código (Bloco, Resultado e, depois da F07-T03, o Plano dentro da flag ligada; rotas e textos das duas partes). Na segunda vez o harness juntou de novo tudo num `wip`; a IA refez o cherry-pick dos mesmos commits sobre a integração nova, de novo com os 4 testes vermelhos antes do código. A flag fica na persistência do TanStack (raiz `flags`), não numa fatia do Zustand como diz o ARCHITECTURE.md; o disco guarda até 7 dias (maxAge), então depois de uma semana sem rede ela volta a desligada | Nada |
| F07-T04 Dica offline padrão e espera da resposta confirmada | `352a32d` (vermelho) → `5b4611a` (verde) → `09d3453` (ajuste) | Na primeira versão do teste vermelho, três dos quatro casos falhavam na preparação, não pelo que faltava: a IA chamou o `act` do RNTL 14 sem `await` e a árvore do teste seguinte saía vazia. Com o `await`, os quatro passaram a falhar pelo motivo certo antes do commit. Offline, o `useHint` mostra a dica padrão sem chamar a porta da dica, então a cota não muda. Online, com a resposta ainda na fila, a dica espera a resposta sair da fila (`awaitConfirmed`, que ouve a fila e a rede); se a rede cai durante a espera, entra a dica padrão, e Parar cancela a espera. A revisão reprovou uma tentativa pelo histórico: o harness juntou teste e código num `wip`. Nesta tentativa a IA trouxe os commits originais com `git cherry-pick`, na ordem, e viu os quatro testes falharem antes de trazer o código. Depois, pelos apontamentos da revisão, a espera só aparece se a resposta ainda está na fila (sem passar por "Esperando…" quando já foi confirmada) e o teste do Parar deixou de esperar 20 ms de relógio. Fora do `touches`, mexeu em `pt-BR.ts` (texto da espera). Não foi visto num aparelho | Nada |
| QC-01 Limpeza dos 38 nits abertos da revisão | `af33b92` (vermelho) → `d818cc3` (verde) | Prompt: resolver os nits abertos de `devloop/nits.jsonl`, do mais antigo ao mais novo. Resultado: 20 resolvidos, 10 marcados como wontfix com o motivo (5 são ajuste de `touches` de tarefas já fechadas, que cabe à sessão) e 8 viraram pergunta (ask) para o autor: token de ícone, design do botão, E2E e expo/fetch num aparelho, SDD do Parar, logout e cache, flag no ADR, botão Tentar de novo. Erros da IA: o teste vermelho da troca de bloco travou a execução do Jest, que não saiu depois de falhar, e a IA precisou rodá-lo de novo com `timeout`. Um `pkill` largo derrubou a própria execução seguinte. A IA escreveu no `useHint` um motivo que ninguém decidiu ("a cota não depender de quando o aluno ficou sem internet"); trocou pelo que o código faz. Também gravou nas linhas dos nits um horário inventado (02:00) e o corrigiu para o horário real. Não foi visto num aparelho | Nada |
| QC-02 Limpeza dos 39 nits abertos da revisão | `29e7433` (vermelho) → `d634ead` (verde) | Prompt: resolver os nits abertos de `devloop/nits.jsonl`, do mais antigo ao mais novo. Resultado: 21 resolvidos, 10 wontfix com o motivo (3 são ajuste de `touches`, que cabe à sessão; 2 esperam uma tarefa de abas que não está na fila; 2 já estão na F10-T01; 2 pediriam reescrever histórico publicado; 1 o Zod já impede) e 8 viraram pergunta (ask) para o autor: aluno trocado no aparelho (celebradas e /me, junto da N0030), missões padrão também em falha de rede, resgatada só na tela, estado offline do mapa, duas celebrações juntas, Card game no aviso de nível, token de altura de linha. A fila vazia passou a invalidar me, ranking e missões, como o DATA-API pede no passo 6 e o código ainda não fazia. Erros da IA: escreveu no `useLevelUp` um ramo para uma segunda subida com o aviso aberto, sem teste no commit vermelho, e o tirou na própria revisão. Dois nits partiam de premissas que não valiam e a IA conferiu antes de seguir: o `c7df214` da N0065 é o commit da tentativa, não o do histórico publicado (`c9900be`), e o /me sem avatar da N0073 não passa pelo Zod. O `UNSAFE_queryAllByType` sugerido na N0067 não existe no RNTL 14; virou um percurso da árvore pelo tipo. Não foi visto num aparelho | Nada |
| F08-T03 Conquista animada uma vez (S11) e selos no perfil (S15) | `724fdf8` (vermelho) → `cb0923d` (verde) | Prompt: animar cada conquista uma vez só, mesmo com resposta repetida, e mostrar os selos no perfil. A leitura literal do DATA-API ("`replayed: true` não anima") ignoraria a resposta repetida inteira, mas o mock devolve a conquista também na repetida, e no caso do PDF (500 depois de gravar) a repetida é a primeira resposta que chega: a conquista nunca animaria. A regra ficou no domínio (`toCelebrate`): anima o que ainda não está em `celebrated`, marcado antes de animar, e o teste cobre o 500 seguido do retry. A lista `celebrated` reidrata junto com a fila, antes do primeiro envio. A F08-T02 (em paralelo) também cria o perfil; a rota, as chaves de texto e o botão no mapa seguem as mesmas linhas dela para a integração juntar sem conflito grande. A lista `celebrated` é do aparelho, não do aluno: outro aluno no mesmo aparelho não vê a animação de uma conquista que o primeiro já viu | Nada |
| F08-T04 Ranking com useInfiniteQuery, minha linha fixa e vazio (S14) | `a49803f` (vermelho) → `c8c6913` (verde) | Prompt: ranking da semana paginado, sem aluno repetido entre páginas, com a minha linha sempre visível e o vazio. O `useRanking` junta as páginas pelo `mergeRankingPages` do domínio (vale a versão mais nova) e a minha linha vem do `me` da resposta mais nova. Puxar para atualizar corta o cache para a página 1 antes de buscar, para recomeçar dela sem apagar a lista da tela. O teste do aluno repetido usa a falha `rankingShift` do mock. Depois do verde, a IA viu que o teste ainda passaria se a falha não acontecesse e acrescentou a conta das linhas (2 × perPage − 1), que prova que havia uma repetida. A posição na lista é a da ordem junta, não a que veio na página; a da minha linha é a do servidor. Fora do `touches`, mexeu em `RootNavigator`, `navigation.ts`, `pt-BR.ts` e no botão "Ver ranking" do mapa, até as abas existirem. Não foi visto num aparelho | Nada |
| F08-T05 Missões do dia com padrão silencioso e resgate de XP (S12) | `1aaa4eb` (vermelho) → `398ca81` (ajuste do teste) → `d7e1665` (vermelho) → `587ee37` (verde) | Prompt: tela de missões em que missão inválida vira as padrão sem erro para o aluno, progresso do dia e resgate conferido pelo servidor. O GET passa com `z.unknown()` e o schema roda no `pickMissions`, para a falha não virar erro de tela; o aviso vai para o `reporter`. O dia vem do `serverTime` do `/me`. Erro da IA: a primeira versão oferecia "Resgatar" também nas missões padrão, mas o servidor não conhece os ids delas e responderia 404 sempre; achado na revisão do próprio diff, virou teste vermelho e agora a padrão concluída mostra "Concluída" sem resgate (decisão a confirmar com o autor). O teste do resgate deixava aviso de `act` porque a resposta chegava durante o `findBy`; o clique agora fica num `act` assíncrono. O "Resgatada" fica no estado da tela: ao voltar à tela o botão reaparece e o servidor responde `alreadyClaimed` sem dar XP de novo. O harness juntou a tentativa num `wip` com conflito contra a F08-T04 (ranking); a IA voltou o branch para a base e trouxe os commits originais com `git cherry-pick`, na ordem, resolvendo o conflito no do código: rota, tipo da rota, textos e botão no mapa ficaram com o ranking e as missões juntos. Fora do `touches`, mexeu em `RootNavigator`, `navigation.ts`, `pt-BR.ts` e no botão do mapa. Não foi visto num aparelho | Nada |
| F06-T05 Lista de baús do Mapa (S06, versão P0) | `8d16849` (vermelho) → `263ee50` (verde) | Ao trocar o bloco salvo pelo pré-carregado, o primeiro código não conferia se o pré-carregado também já estava feito; a revisão do próprio diff pegou antes do commit. Nas retomadas, o harness juntou teste e código num commit `wip` (na última, com marcas de conflito contra as missões da F08-T05); a IA o desfez com `git revert`, trouxe os dois commits originais com `git cherry-pick`, na ordem, viu os testes falharem antes de trazer o código e resolveu o conflito no commit do código: o mapa mantém os botões de perfil, ranking e missões acima da lista de baús. O código antigo buscava o `/me` com chave própria; passou a usar o `meQuery` de `src/api/me.ts`, e o teste conta só os botões de baú | Nada |
| F08-T06 Nível e roupas no perfil e subiu de nível (S13, S15) | `1aa6327` (vermelho) → `7390df1` (verde) | Prompt: mostrar no perfil o nível, a barra de XP do nível e as 7 roupas, com a bloqueada em sombra, e o aviso "Subiu de nível" com a roupa nova e a coleção completa. O nível e as roupas liberadas vêm do `/me` (vale o servidor); o XP só desenha a barra, pelo `levelProgress` novo no domínio (o `levelFromXp` passou a usá-lo). A roupa bloqueada aparece em sombra, sem o nome, só com o nível que a libera. O aviso S13 fica por cima de qualquer tela, como o da conquista, e só aparece quando o nível do cache do `/me` sobe depois de aberto (o resgate de missão grava o nível novo no cache); o nível com que o app abre não anima. Erro da IA: no teste vermelho do aviso, a IA chamou o `act` do RNTL 14 sem `await` (o mesmo erro da F07-T04), e os casos falhariam mesmo com o código pronto; corrigido junto com o código, depois de ver pelo log que o nível subia mas a tela não atualizava. Fora do `touches`, mexeu em `src/domain/level.ts`, `pt-BR.ts` e `RootNavigator` (monta o aviso). Não foi visto num aparelho | Nada |
| F08-T06 (fix-forward) Contraste da roupa bloqueada | `2941cdb` (vermelho) → `c9900be` (verde) | Prompt: corrigir o bloqueio da revisão independente. A IA tinha usado `color.skeleton` (#D6DADD) como fundo da roupa bloqueada, com a legenda em `textSecondary`: 4,29:1, abaixo do 4,5 exigido, e com o token de "carregando" num conteúdo real. O gerador do design system só confere os pares que conhece, por isso o gate não pegou. Correção: fundo `background` (5,27 com `textSecondary`) e contorno tracejado em `border` (3,23, acima de 3 para contorno); a sombra fica no ícone cinza. O teste agora confere o estilo, não só o `testID` (nit da revisão). `touches` passou a listar `src/domain/level.ts`, `pt-BR.ts` e `RootNavigator`. Na retomada, o harness tinha juntado teste e código num `wip` e a revisão reprovou o histórico; o trabalho foi descartado e a IA trouxe os quatro commits originais com `git cherry-pick`, na ordem, vendo cada teste falhar antes do código (os hashes desta linha e da anterior são os deste branch) | Nada |
| F10-T02 Skeletons nas telas que carregam (R13) | `f1ad546` (vermelho) → `fc9008e` (verde) | Prompt: carregando mostra skeleton, não spinner. As seis telas que buscam dados já passavam pelo `ScreenState`, com três barras iguais; cada uma ganhou um skeleton com a forma do próprio conteúdo (baús, questão com timer e alternativas, cartões de missão, linhas do ranking, selos, cartões do plano), medido pelos tokens do theme. O teste segura os GETs no MSW (`holdApiReads`, em `test/utils.tsx`, fora do `touches`), confere o skeleton, o "Carregando" ocupado e a ausência de `ActivityIndicator`, e depois solta a resposta e vê o conteúdo no lugar. Erro da IA: o teste buscava o skeleton sem `includeHiddenElements`; como o `Skeleton` fica fora da árvore de acessibilidade, o RNTL 14 não o achava e o "sumiu" passaria sempre. Corrigido junto com o código, antes do verde. Uma execução do Jest ficou presa num pipe com `sed`/`head` e foi parada; as seguintes rodaram com `timeout` e `--forceExit`. Na retomada, o harness juntou teste e código num `wip` com conflito contra a F08-T06 (perfil e AI_LOG); a IA voltou o branch para a base e trouxe os dois commits originais com `git cherry-pick`, viu os 6 testes novos falharem antes do código e resolveu o conflito do perfil mantendo nível, roupas e o skeleton (os hashes desta linha são os deste branch). Não foi visto num aparelho | Nada |
| F10-T03 Labels, área de toque de 48 dp e reduzir movimento (R13) | `d9a9e00` e `514b387` (vermelho) → commit seguinte (verde) | Prompt: toda ação tem `accessibilityLabel`, área de toque de 48 dp e "reduzir movimento" troca animação por troca direta. A IA escreveu uma auditoria (`test/a11y.ts`) que percorre a árvore renderizada e acusa todo toque ou campo sem label ou menor que 48 dp (conta o `hitSlop`), e a rodou em cada tela: boas-vindas, entrar com erro, mapa, perfil, ranking, missões, questão com resposta errada e dica, resultado, plano e gamificação desligada. As telas já cumpriam a regra (os componentes de `src/ui` exigem label no tipo e têm 48 dp), então esse teste nasceu verde; para não ser um teste que passa sempre, um caso prova que a auditoria pega toque sem label, pequeno e campo sem label. O que faltava era a troca de tela: o `RootNavigator` animava sempre. Agora usa `useStackScreenOptions`, que põe `animation: 'none'` com "reduzir movimento" ligado. Erros da IA: a primeira versão da auditoria começava em `screen.root`, que é só o primeiro elemento, e ignorava irmãos e folhas por cima (trocado por `screen.container`); no teste do hook, chamou o `render` do RNTL 14 sem `await` (o mesmo erro da F07-T04 e da F08-T06) e corrigiu num commit de teste próprio, antes do código. Rodar um arquivo que monta o `AppRoot` sozinho deixa o Jest aberto (já acontecia no `gamificationGate`); localmente com `--forceExit`. Fora do `touches`: `src/app` e `test/`. Sem teste com leitor de tela de verdade nem num aparelho | Nada |
| F09-T02 (fila da VPS) Ligar o mapa do PR #2 no lugar da lista de baús | `17e9c2f` (vermelho) → commit seguinte (verde) | Prompt: ligar o mapa top-down do PR #2 com o `blocksCompleted` real, sem recriar o que o Mac fez. Como uma feature não importa outra, a ligação ficou no `src/app`, no mesmo padrão da dica no bloco: a tela do mapa (feature block) ganhou `renderMap`, que recebe `blocksCompleted` e o avatar do `/me` e o `openNext` do bloco; o `MapRoute` do `RootNavigator` encaixa o `DayMap`. Na feature map, a única mudança foi separar o corpo da tela (`DayMap`, sem `Screen` nem título) do `MapScreen`, que continua igual por fora e com os testes do PR #2 verdes. O baú liberado é sempre o seguinte ao último feito, então o índice que o mapa devolve não é usado: abre o próximo bloco do aluno, como a lista fazia. O teste novo monta o `AppRoot` com o mock e confere os baús aberto, liberado e trancado e a abertura do bloco depois de o personagem andar; a auditoria de acessibilidade (F10-T03) passou a entrar pelo baú do mapa. Sem a `renderMap`, a lista da versão P0 continua (testes da feature block). Fora do `touches`: `src/features/map`. Não foi visto num aparelho | Nada |
| F08-T02 Streak na tela e streak perdido (S16) | `27ca2e7` (vermelho) → `e91b9a2`, `6daf091` (ajustes do teste) → `849be14` (verde) | O protótipo 38 não está no repositório, então o streak perdido virou um estado do cartão de streak no perfil, com "Começar de novo" levando a um bloco. A regra é a função pura `streakView` (perdido = streak em zero depois de já ter respondido); a tela lê só o `/me` e não soma a fila nem o relógio. O teste do ×1,2 no otimista errou duas vezes: primeiro desligou só a porta de rede e o MSW confirmou a resposta (a fila esvaziou); depois esperou o cache do `/me` e não o novo render, e na suíte inteira o otimista saiu 15 em vez de 18. Corrigido buscando o `/me` antes de montar o hook. Ao retomar a tarefa, o harness juntou teste e código num `wip` com conflito no AI_LOG (a linha da F07-T04 entrou na integração); a IA trouxe os commits originais com `git cherry-pick` sobre a integração nova, viu os testes falharem antes de trazer o código e manteve as duas linhas. Na segunda vez, o conflito veio com a linha da QC-01; o mesmo caminho: cherry-pick dos originais, os testes vermelhos conferidos de novo antes do código, as duas linhas mantidas. Na terceira vez, o `wip` (`ed3d0e6`) veio com conflito em sete arquivos (nível, roupas, selos, ranking e missões já integrados no perfil, no mapa e nas rotas); a resolução ficou num commit próprio por cima do `wip`, sem reescrever a branch: o perfil junta o cartão de streak com nível, roupas e selos, o teste junta as duas suítes, e o label do botão do perfil no Mapa ficou o da integração, que outros testes já usam. Sem abas ainda, o perfil abre por um botão no Mapa e por `estudaquest://profile`. Não foi visto num aparelho | Nada |
| F10-T01 Error Boundary por rota, ligado ao reporter (R13) | `fe411bd` e `ad36688` (vermelho) → commit seguinte (verde) | Prompt: envolver cada rota com o `ErrorBoundary` do PR #4, sem recriá-lo, e mandar o erro para o reporter. A ligação é um `screenLayout` no navegador, que vale para toda rota, com e sem sessão, inclusive as que vierem depois. O teste monta o `AppRoot` com o ranking e as boas-vindas quebrando de propósito. Erro da IA: o teste voltava ao mapa com `BackHandler.mockPressBack`, que não existe neste Jest; passou a tocar no atalho do mapa que continua montado embaixo, num commit de teste próprio. O lint barrou a primeira versão da função (componente sem nome). Limite: o aviso só tem "Tentar de novo"; no iOS, a questão e o resultado abrem em tela cheia sem gesto de voltar. Na retomada, o harness juntou teste e código num `wip` com conflito neste arquivo (contra a linha da F08-T02); a IA o desfez com `git revert`, trouxe os três commits originais com `git cherry-pick`, na ordem, viu os 4 testes falharem antes de trazer o código e manteve as duas linhas (os hashes desta linha são os deste branch). Não foi visto num aparelho | Nada |
| F09-T01 Criar avatar ligado ao primeiro login (S05) | `af86e16` (vermelho) → commit seguinte (verde), só no remoto da primeira tentativa; na branch integrada, o `wip` `6311b1f` (teste e código juntos) → `19eec6e` (fix do conflito) | Prompt: ligar o `CreateAvatarScreen` do PR #2 sem recriá-lo; o primeiro login abre a tela e salvar vai por `PUT /me/avatar`. O contrato não tem campo de "primeiro login", então a IA decidiu guardar no aparelho os alunos que já salvaram o personagem (store persistida `avatarSetup`) e só perguntar depois do login digitado, não ao reabrir o app. O catálogo do domínio não diz o lugar da roupa no corpo, e o editor exige: a IA criou o mapa de lugares em `src/app/avatarCatalog.ts`, pelo nome de cada roupa. A primeira execução dos gates quebrou dois testes do `authFlow`, que esperavam o mapa logo depois do login; a IA desligou o Criar avatar nesses testes (e por padrão no `createTestServices`) em vez de mudar o que eles conferem, porque o fluxo novo tem teste próprio. Na retomada, o `wip` veio com conflito no `RootNavigator` (o mapa do PR #2 entrou como `MapRoute`) e neste arquivo; a resolução manteve o Criar avatar no primeiro login e o `MapRoute` no grupo do mapa. | Nada |
| F09-T03 Baú que vira questão na abertura do bloco (S07) | `06d0e95` (vermelho) → commit seguinte (verde) | Prompt: ligar o `ChestReveal` do PR #2 na abertura do bloco, sem recriá-lo. A tela do bloco ganhou o encaixe `renderOpening` (mesmo padrão da dica), e o `BlockRoute` no `src/app` passa o baú; a questão e o timer só montam depois do `onDone`, para o tempo não correr durante a animação. A primeira suíte completa passou, mas três testes antigos que abrem o bloco (`hint`, `a11y`, `map`) chegavam à questão em ~950 ms, perto do limite de 1000 ms do `findBy`: a IA deu a eles uma espera explícita pelo baú, em vez de deixar um teste no limite. | Nada |
| F11-T01 Criar conta e Recuperar senha ligados à entrada (S03, S04) | `19fd01d` (vermelho) → commit seguinte (verde) | Prompt: ligar as telas do PR #3 sem recriá-las, com a tela abrindo pela navegação real. O Entrar ganhou "Criar conta" e "Esqueci minha senha". O critério pede que a tela fale com o mock, mas o contrato não tem rota de cadastro nem de senha e a spec diz "só tela": a IA não inventou rota; o teste percorre o app real e termina no login pelo mock. Como o envio do Criar conta não teria efeito nenhum, a IA fez voltar ao Entrar com o aviso de que a conta não é criada nesta versão. | Nada |
| F10-T04 Painel de falhas ligado ao app (S24, R12) | `382c4ce` (vermelho) → commit seguinte (verde) | Prompt: ligar o `FaultPanelScreen` do PR #4 sem recriá-lo; o toque longo do logo abre e cada chave liga a falha no mock. Nenhum protótipo tem logo: a IA usou o título "Estuda Quest" das boas-vindas e, com a sessão aberta, o título "Mapa do dia", para o painel abrir também no meio da demonstração (modo avião, falha da dica). A rota `Faults` fica num lugar só da pilha, valendo para qualquer grupo. O painel fala com o mock por `src/app/faultBoard.ts`, que lê o `getMock()` a cada chamada, porque o `resetMock` troca o mock depois de o painel abrir; o teste prova isso. Fora do `touches`: uma linha em `WelcomeScreen` e uma em `MapScreen` (o `onLongPress` no título). Não foi visto num aparelho | Nada |
| F12-T01 README com "Como trabalhei" e plano do SonarQube | Não se aplica (documento) | Prompt: escrever no README o "Como trabalhei" e o plano do SonarQube, só com o que de fato aconteceu e sem dado pessoal. No rascunho, a IA citou `npm run screens` como se já existisse; ao conferir o `package.json`, viu que a F13-T00 ainda está pendente e tirou o comando. O SonarQube ficou descrito como plano, não como algo ligado. | Nada |
| F12-T02 ADR final em uma página, com os limites conhecidos, e AI_LOG | Não se aplica (documento) | Prompt: fechar o ADR em uma página, com os limites conhecidos, e o AI_LOG. O ADR antigo passava de uma página e dizia que a dica chega em streaming pelo `expo/fetch`; no app com o mock, ela vem direto do gerador (plano B do DATA-API), e o ADR não tinha sido atualizado. Cada limite foi conferido no código antes de entrar | Nada |
| F11-T02 Pesquisar, perfil de outro aluno e seguidores ligados às rotas sociais (S18 a S20) | `9515737` (vermelho) → commit seguinte (verde) | Prompt: ligar as telas do PR #3 às rotas sociais sem recriá-las. O Perfil ganhou "Pesquisar alunos" e "Seguidores e seguindo"; o seguir muda na hora e volta, com aviso, se o servidor recusar. As telas do Mac pediam o que o contrato não tinha: contadores de seguidores no perfil público e listas de seguidores. A IA acrescentou os dois campos e três rotas de lista no mock e no `docs/DATA-API.md` (a SDD, aprovada, não foi mudada e ainda fala em 4 rotas sociais): **decisão para o Tiago conferir**. Nas telas, só entraram props opcionais (voltar, estados da lista, aviso de erro e não seguir a si mesmo), porque sem o "Voltar" não havia como sair na web. Limite: as listas mostram só os 50 primeiros. Na retomada, o harness juntou teste e código num `wip` com conflito neste arquivo; a IA o desfez com `git revert`, trouxe os três commits originais com `git cherry-pick`, na ordem, viu os 5 testes da tela falharem antes de trazer o código e manteve todas as linhas (os hashes desta linha são os deste branch). Também tirou dos "Limites conhecidos" do `ADR.md` o trecho que dava pesquisa e seguidores como não ligados. Não foi visto num aparelho | Nada |
| F10-T06 App abre no Expo Go: polyfills antes do MSW | `fa06e82` (vermelho) → commit seguinte (verde) | Prompt: o app quebra no Expo Go 54 com "Property 'BroadcastChannel' doesn't exist"; definir, só onde faltam, BroadcastChannel, Event, EventTarget, MessageEvent e CloseEvent, importados antes de tudo no `index.ts`. O teste apaga os cinco globais e carrega `mock/polyfills`, `msw/native` e `mock/msw` em `jest.isolateModules`; com um `polyfills.ts` vazio (não commitado) ele falhou com `ReferenceError: BroadcastChannel is not defined`, o mesmo erro do aparelho. Erro da IA nas tentativas anteriores: duas foram descartadas na revisão porque, ao resolver conflito, o teste e o código acabaram num commit `wip` só, e o AI_LOG citava hashes que o branch não tinha; esta tentativa refez os dois commits do zero sobre a base. Na retomada seguinte, o harness juntou tudo num `wip` de novo, com conflito neste arquivo (contra a linha da F12-T01); a IA o desfez com `git revert`, trouxe os dois commits originais com `git cherry-pick`, na ordem, viu os 4 testes falharem antes de trazer o código e manteve as duas linhas (os hashes desta linha são os deste branch). Na retomada depois, o `wip` voltou com conflito contra a linha da F12-T02; o mesmo caminho: revert do `wip`, cherry-pick do teste, os 4 vermelhos conferidos de novo (com um `polyfills.ts` vazio, `ReferenceError: BroadcastChannel is not defined`) e só depois o código, com as duas linhas mantidas. Na retomada seguinte (a revisão tinha passado; só o merge deu conflito), o `wip` voltou de novo; o mesmo caminho, agora sem conflito no AI_LOG (que passou a usar merge union): revert do `wip`, cherry-pick do teste, os 4 vermelhos conferidos (`ReferenceError: BroadcastChannel is not defined` com um `polyfills.ts` vazio não commitado) e só depois o código; os hashes desta linha são os deste branch. A IA chegou a usar um campo `#privado` no evento e trocou por um `WeakSet` no módulo, para não depender de como o Hermes trata esse recurso. `npx expo export --platform android` terminou sem erro. Não foi visto num aparelho com o Expo Go | Nada |
| F11-T03 Configurações e Notificações ligadas ao perfil (S21, S22) | `680d7b8` (vermelho) → commit seguinte (verde) | Prompt: ligar as telas do PR #3 sem recriá-las. O Perfil ganhou "Configurações", e de lá se chega a Notificações, ao Plano e a "Sair da conta"; as três chaves ficam guardadas no aparelho. Como a spec diz "só tela", a IA não inventou rota: Notificações abre vazia. Nas telas entraram só props opcionais (voltar, ver notificações, aviso ao sair). Ao ligar o "Sair", que ainda não tinha botão, a IA viu que a fila, os totais e o cache passariam para o próximo aluno: sair agora limpa os três e, com resposta por enviar, não sai e avisa. Não foi visto num aparelho nem comparado com o protótipo (F13) | Nada |
| F11-T03 Configurações e Notificações ligadas ao perfil (S21, S22) | `3630a80` (vermelho) → commit seguinte (verde) | Prompt: ligar as telas do PR #3 sem recriá-las. O Perfil ganhou "Configurações", e de lá se chega a Notificações, ao Plano e a "Sair da conta"; as três chaves ficam guardadas no aparelho. Como a spec diz "só tela", a IA não inventou rota: Notificações abre vazia. Nas telas entraram só props opcionais (voltar, ver notificações, aviso ao sair). Ao ligar o "Sair", que ainda não tinha botão, a IA viu que a fila, os totais e o cache passariam para o próximo aluno: sair agora limpa os três e, com resposta por enviar, não sai e avisa. Não foi visto num aparelho nem comparado com o protótipo (F13) | Nada |
| QC-03 Limpeza dos 28 nits abertos da revisão | `110de11` (vermelho) → `d3ee264` (verde) | Prompt: resolver os nits abertos de `devloop/nits.jsonl`, do mais antigo ao mais novo. Resultado: 19 resolvidos, 7 wontfix com o motivo (4 são ajuste de `touches` ou notas de tarefa fechada, que cabem à sessão; o `accessibilityLabel` é obrigatório no `Button`; a comparação com o protótipo é da F13; 1 é recomendação de processo sobre histórico já publicado) e 2 viraram pergunta (ask): aviso de nível no meio do bloco (junto da N0063) e a frase do Recuperar senha, que promete um e-mail que não sai. O mapa de lugares das roupas foi para a feature avatar, e roupa sem lugar agora fica fora em vez de ir para a cabeça; o polyfill desfaz o parar no fim do despacho, como no DOM; o `:id` das rotas sociais do mock vem dos parâmetros do MSW. Erro da IA: a primeira tipagem do `screenLayout` com `ScreenLayoutArgs` e `NativeStackNavigationProp<RootStackParams>` não compilou (o navegador passa a união das props de cada rota); virou o tipo da própria prop do `Stack.Navigator`. A IA também escreveu de início um motivo inventado no comentário do `MISSIONS_KEY` ("resgate e progresso mudam com a mesma resposta") e o trocou, depois de conferir a chave, pelo que o código faz: a chave leva o dia. Na primeira tentativa, o harness juntou teste e código num `wip` e a revisão barrou; esta refez sobre a base nova com `git cherry-pick` dos dois commits originais, na ordem, viu os testes falharem antes do código (`Cannot find module './catalog'` e o evento parado que não chegava de novo) e juntou no ADR as duas intenções do conflito (substitutos do mock e Configurações/Notificações da F11-T03). Dos nits da revisão: o comentário do `avatarOnFirstLogin` não cita mais o arquivo; interceptar o barrel `@/ui` no `chestReveal.test.tsx` foi tentado e recusado pelo Jest (`Cannot redefine property: useReduceMotion`), então o teste continua no módulo próprio. Não foi visto num aparelho | Nada |
| F13-T00 Print das telas pelo navegador (`npm run screens`), com o lado a lado do protótipo | `278e63a` (vermelho) → `d2c6110` (verde) | Prompt: abrir o app no Chrome da VPS com react-native-web, entrar com a conta de demonstração do mock e salvar o print de cada tela e o lado a lado com o protótipo. O caminho já tinha sido provado numa cópia descartável; a IA o refez no repositório. O `babel.config.js` pedido com `babel-preset-expo` não carregava (`Cannot find module 'babel-preset-expo'`: o pacote só existia dentro do `expo`), então entrou `babel-preset-expo ~54.0.12` em devDependencies, a mesma versão que o `expo` traz. O Jest não lê `.mjs` sem transformar (`Unexpected token 'export'`): entrou um `transform` para `.mjs` no `jest` do `package.json` (o projeto não tem `jest.config.js`). Erro da IA: a primeira receita de "errou" e "dica" tocava na "Alternativa E", mas as questões do mock têm 4 alternativas; trocou pela A da primeira questão do mock ("Água com areia"), que é errada. O lado a lado é desenhado pelo próprio Chrome (as duas imagens numa página), sem biblioteca de imagem. Os 11 prints mostram que as telas ainda estão longe do protótipo (é o que as próximas tarefas da F13 corrigem). `npx expo export --platform android` sem erro. Não foi visto no Expo Go | Nada |
| F13-T01 Cabeçalho do jogo e barra de cinco abas | `29e86d3` e `9c6d835` (vermelhos) → commit seguinte (verde) | Prompt: fazer o cabeçalho e a barra de abas fiéis a `Trilha`, `Missoes`, `RankingNovo` e `PerfilNovo`, com os valores do servidor. Os ícones são os SVG do protótipo (`react-native-svg`, que roda no Expo Go). Erros da IA achados nela mesma: a primeira versão desenhou o botão do Mapa com 56 e a seta com 44, mas no HTML o contorno soma por fora (62 e 46); o lado a lado mostrou. Os pontos do cabeçalho ficariam em zero até a primeira resposta, porque nada punha o `GET /me` nos totais da fila; a correção virou função de domínio (`seedTotals`), com teste antes. O `seedTotals` é a segunda rodada de vermelho: a tela já estava escrita, sem commit, quando ele entrou. Onde o protótipo manda diferente do texto da tarefa, valeu o protótipo: o sino só no Mapa, o Ranking com a lupa e sem selos, o Perfil sem cabeçalho do jogo. Difere ainda: o ponto vermelho do sino (o contrato não tem avisos, então não há não lidos); o miolo do Mapa, das Missões, do Ranking e do Perfil (F13-T03, T07, T08 e T09), inclusive o título "Meu perfil" e os três botões do Perfil, que o herói azul substitui na T09; os números são os da conta de demonstração, nova. O toque de 48 dp dos botões de 40 e 44 vem por `hitSlop`, sem mudar o desenho. O contorno no botão do Mapa segue o protótipo e a tarefa, embora o `CLAUDE.md` só cite contorno em pontos, streak, missões, conquistas e ranking. Os testes de navegação que usavam os três botões ou "Mapa do dia" passaram a usar as abas e "Mapa de hoje" | Nada |
| F13-T07 Missões do dia iguais ao protótipo (S12) | `9a4182d` (vermelho) → commit seguinte (verde) | Prompt: deixar a tela fiel a `Missoes` com os dados reais, sem mudar a regra das missões padrão nem a do resgate. Erro da IA: o teste esperava um só "2 de 2", mas duas missões do dia têm a mesma meta; corrigido no commit do código. Ajuste no teste antigo de resgate: o "+XP" solto virou o aviso "+XP. Confirmado pelo servidor.", porque o selo "+XP" agora fica sempre no cartão. Diferenças do protótipo: (1) o prazo no cartão roxo é branco, porque o lilás #efe4ff dá 4,0 de contraste; (2) a explicação de cada missão é fixa por tipo, porque o contrato da IA não tem subtítulo ("Você errou 2 de Química ontem" não existe nos dados); (3) a faixa "Nível 5! Ver a roupa" ficou de fora: a tela de subir de nível (S13) já abre por cima; (4) o "+XP" que sobe no cartão (animação) não foi feito; (5) a caixa pontilhada "Só do protótipo" não é do app; (6) a silhueta da próxima roupa é sempre a do protótipo. O print usa a conta zerada (0/3, nível 1) e mostra só a primeira dobra; o estado de resgate foi conferido no navegador com o progresso do mock trocado só para isso, e a troca foi desfeita |
| F13-T11 Plano, carregando, erro e sem internet (S17 e estados) | `27ce72b` (vermelho) → commit seguinte (verde) | Prompt: deixar o Plano igual a `Plano`, o erro de tela igual ao cartão "Erro numa tela" de `Estados` e a faixa igual a `Offline`, com testes antes e o lado a lado de `npm run screens -- plan`. Entraram tokens novos com a origem no protótipo (marinho do topo, apoio `#B9D7EA`, lâmpada gasta, dez estilos de texto e as medidas do Plano), e o `generate_preview.py` confere os pares novos. Diferenças de propósito, por regra do CLAUDE.md ou por ser coisa do protótipo: o traço da lâmpada gasta foi de `#7FA1B5` (2,86) para `#86A8BC` (3,11), o mínimo de ícone; o título "Plano" aparece em branco (no HTML ele sai marinho sobre marinho, invisível); a nota "No protótipo o botão só mostra o estado Premium..." virou "O plano vem do servidor, e nada é cobrado aqui.", e "Quero o Premium" só avisa que o Premium não está à venda, porque o app não cobra; os pesos 800 do HTML viram 900, que é o que o navegador desenha com a Inter carregada. O contorno preto do cartão Premium e das lâmpadas segue o protótipo aprovado, embora o CLAUDE.md reserve o contorno a pontos, streak, missões, conquistas e ranking. O que o lado a lado ainda mostra: o app tem 3 dicas sobrando (o mock começa o dia sem dica usada; o protótipo mostra 2) e os blocos ficam uns 4 px mais altos. A faixa "Sem internet" perdeu o detalhe e o "Ver fila" da nota da tarefa não entrou: o app não tem tela de fila, e o protótipo `Offline` não mostra esse botão. Na mesclagem com as Missões do dia (F13-T07) os dois lados criaram `fonte.estilo.nota` e `typography.cardTitle` com valores diferentes: o das Missões ficou, e os do Plano viraram `notaRodape` e `planTitle`. Recusado: nada. |
| F13-T02 Personagem em pixel art, com 4 direções e passo | `e9ecd8c` e `978ca9a` (vermelhos) → commits seguintes (verdes) | Prompt: trocar o personagem de círculos pelo sprite 16 × 22 do protótipo, nas 4 direções e com o passo, a partir dos dados do avatar de hoje. O sprite não foi redesenhado: um script fora do repositório leu os `<rect>` de `Trilha.dc.html` (corpo parado e 4 quadros por direção, boné e bolsa), `Avatar.dc.html` (saia, jaleco, óculos, longo, coque, cacheado, de frente e de perfil) e `Entrar.dc.html` (mãos nos olhos) e gerou `src/ui/characterSprites.ts`; ele conferiu que, no passo, as camadas só sobem 1 pixel junto com a cabeça, e o código faz isso. Para a esquerda, o perfil espelhado, como no protótipo. Derivado (o protótipo não tem e está marcado no arquivo): de costas, saia, cabelos e jaleco iguais aos de frente; óculos de perfil; cachecol e coroa nas 3 direções; o tênis troca a cor do sapato. As roupas de nível seguem o guarda-roupa de `Perfil.dc.html` pelo nível (2 boné, 3 bolsa, 4 óculos, 5 tênis, 6 cachecol, 7 jaleco, 8 coroa), não os nomes de hoje do catálogo, que a tarefa do Perfil troca. Os penteados 0 a 4 são os 5 do protótipo; 5 a 7, que o schema ainda aceita, repetem a lista. As 5 primeiras cores de pele e de cabelo viraram as do protótipo; a cor da roupa e a parte de baixo existem no componente, mas o schema ainda não as tem (ficam no azul e na calça). Erro da IA: o teste de cor lia `fill` como texto, mas o `react-native-svg` entrega `{ payload }` ao nativo; o teste passou a converter, sem mudar o que confere. A tentativa anterior caiu porque `npm run screens` só procurava o Chrome do Linux; agora acha o do macOS. No lado a lado, o personagem bate com o do protótipo; o resto da tela Criar avatar (céu, chips, "Começar a trilha") é da F13-T10. Não foi visto no Expo Go | Nada |
| F13-T03 Mapa do dia em pixel art, com toque para andar (S06) | `2a4a134` (vermelho) → commit seguinte (verde) | Prompt: trocar a grade de blocos chapados e a lista "Baús" pelo mapa de `Trilha.dc.html`, com os blocos e o `blocksCompleted` reais, sem mudar a regra dos baús nem do caminho. A trilha, os 5 baús, as árvores, os lagos, as flores, o INÍCIO e os sprites (árvore 10 × 10, baú fechado e aberto 18 × 14, cadeado 7 × 8) foram lidos dos `<rect>` e das posições do HTML por um script fora do repositório; nada foi redesenhado. A trilha virou `TRAIL_MAP` (13 × 41 casas de 30) com os baús na ordem da caminhada, de baixo para cima; o `DAY_MAP` antigo e os testes dele ficaram como estavam. Regras novas, com teste antes: `restingPoint` (o personagem espera ao lado do último baú feito, ou no INÍCIO) e `nearestWithin` (toque a até 3 casas da trilha; mais longe, o aviso "Toque na trilha ou perto dela."). As labels dos baús passaram a ser as do protótipo ("Baú 1, feito", "Baú 3, o de agora", "Baú 4, trancado"), e o baú feito e o trancado agora andam até lá e avisam, como no HTML (antes ficavam desabilitados). O cartão "Missões de hoje · N de 3" vem das missões do dia, montado em `src/app` para a feature do mapa não importar a das missões. Tokens novos com a origem no protótipo: o chão em xadrez, a trilha, a árvore, o lago, a sombra, o baú cinza (o filtro `grayscale` do HTML calculado em cor), quatro estilos de texto, medidas e duas sombras. Diferenças de propósito: (1) o contorno da trilha é `#8a5a2b`, não o `#d9bf86` do HTML, que dá 1,2:1 na grama; o design system pede a trilha a 3:1 (3,64 e 3,34 nas duas casas do xadrez), e o `generate_preview.py` ganhou o par do xadrez; (2) o INÍCIO e os selos ficam na Inter, porque o app não carrega a Pixelify Sans; (3) o botão de cada baú tem 48 dp em volta do desenho de 36 × 28, e o "Ver missões e recompensas" tem 48 de altura (44 no HTML); (4) o seletor de ritmo e a nota técnica são só do protótipo (o passo é o Normal, 170 ms); (5) ao chegar no baú de agora, o app abre a cena do baú que já existe (F09-T03), não o pergaminho em cima do mapa. O que o lado a lado ainda mostra: a conta de demonstração está zerada (0 de 3 missões, nenhum baú feito, personagem no INÍCIO e câmera embaixo), enquanto o protótipo tem 2 baús feitos; o estado com 2 feitos (selos 5/5 com o visto) foi conferido no navegador com o mock trocado só para isso, e a troca foi desfeita; o ponto vermelho do sino é da F13-T01. Não foi visto no Expo Go | Nada |
| F13-T09a Perfil igual ao protótipo (S15) | `99e3e42` (vermelho) → commit seguinte (verde) | Prompt: deixar o Perfil fiel a `PerfilNovo` (e a `Perfil` onde o aluno já tem progresso), com os dados reais e o lado a lado de `npm run screens -- profile`. A tarefa F13-T09 foi dividida: esta parte é o Perfil; Subiu de nível, Coleção completa e Streak perdido em tela cheia (S13, S16) e a semana do streak ficaram na F13-T09b. A arte das 7 roupas, da gota e da estrela foi lida dos `<rect>` do HTML por um script fora do repositório (`src/ui/outfitSprites.ts`, `pixelSprites.ts`), nada redesenhado. Regra nova, com teste antes: `achievementProgress` (o quanto já foi até a marca da conquista). Os nomes das roupas passaram a ser os do protótipo (Boné azul, Bolsa de explorador...), porque os antigos não batiam com a arte de cada nível. Erros da IA corrigidos no commit do código: um teste procurava um "Nível 3" único, mas a etiqueta da roupa do nível 3 também diz isso; o texto `unlockedOn` recebia a data inteira e quebrava o teste que monta todos os textos com números. Diferenças de propósito: (1) a engrenagem de `Perfil` entra também no aluno novo (em `PerfilNovo` ela não aparece, mas as Configurações precisam de entrada), com 48 dp (44 no HTML), e por isso a linha do nível quebra como em `Perfil`; (2) "seguidores" e "seguindo" são botões de 48 dp (32 no HTML), o que deixa a faixa azul uns 13 px mais alta; (3) o tracejado da roupa escondida usa a borda de controle (3,42), não o `#9aa5b1` (2,3); (4) a pesquisa de alunos sai do perfil e fica só na lupa do Ranking, como nos protótipos; (5) "Editar avatar", "Ver todas", o recorde, a semana do streak, o detalhe da roupa tocada e o cartão do plano de `Perfil` não entraram (o contrato não tem recorde nem dias da semana; o resto fica para a T09b). O lado a lado mostra o nome "Você" e outro cabelo e pele: são os dados do aluno de demonstração do mock | Nada |
| F13-T04 Pergaminho da questão e folha de sair do baú (S07, parte a) | `7a45e8c` (vermelho) → commit seguinte (verde) | Prompt: deixar a questão fiel a `PerguntaAberta` e aos estados (escolhida, acertou, errou, tempo, última, folha de sair), sem mudar as regras. A tarefa era grande para uma tentativa e foi dividida: a abertura do baú e do pergaminho (`Carta`, `CartaContinuar`) ficou na F13-T04b. Entrou o passo de escolher e confirmar do protótipo: o toque marca SUA ESCOLHA e só "Confirmar resposta" grava; os testes de tela, da dica, de a11y e o fluxo do Maestro passaram a confirmar. Erro da IA: o teste da escolha conferia a fila online, onde o envio a esvazia na hora; corrigido no commit do código (o teste fica sem rede). O teste do Timer comparava a cor do anel como texto, mas o react-native-svg guarda a cor processada; ajustado. Diferenças do protótipo, de propósito: o contorno da alternativa é o aprovado de 3,62 (o `#DCDCDC` do protótipo dá 1,4); CERTA e SUA RESPOSTA ganharam um ícone pequeno (regra de ícone e texto); "PERGAMINHO N DE 5" usa a Inter, porque a Pixelify Sans não está no app; a folha de sair diz "Suas respostas ficam salvas" sem "o baú continua do próximo pergaminho", porque o app reabre o bloco do começo; o cronômetro não para com a folha aberta, para não mudar o tempo da resposta; o laranja do anel nos 10 s finais fica abaixo de 3, mas o tempo também vai em texto. No lado a lado ainda difere: o botão da dica no quadro de erro é o de hoje (a F13-T05 o refaz) e o protótipo do print traz a folha e a faixa sem internet abertas por cima. |
| F13-T04 (nova tentativa: conflito e revisão) | `865be5b` (vermelho) → commit seguinte (verde) | Prompt: resolver o conflito com o mapa (F13-T03) e o perfil (F13-T09a) mantendo os dois lados, e corrigir o bloqueio da revisão. Conflito: tokens.json juntado por um merge de três vias do JSON (base, integração e a tentativa), sem valor em choque; `mapa.campo` e `mapa.campoXadrez` ficaram ao lado do novo `mapa.grama`, com os mesmos valores. Erro da IA na tentativa anterior, apontado pela revisão: o aviso abaixo do acerto dizia "Confirmado pelo servidor." sempre que a resposta saía da fila, inclusive quando o servidor recusava (409 ou 422). Agora a store guarda o resultado de cada envio (só na sessão) e `deliveryOf`, no domínio, diz confirmado só com `confirmed`; recusada mostra "O servidor não aceitou esta resposta. Os pontos dela não contam." em vermelho (5,28 sobre o verde suave). O bônus do rótulo passou a usar `earnsSpeedBonus`, a mesma função de `calculatePoints`. Os prints `question` e `wrong` foram refeitos e seguem como na revisão. |
| QC-04 Limpeza dos 34 nits abertos da revisão | `aa025c7` (vermelho) → `27e6e4b` (verde) | Prompt: resolver os nits abertos de `devloop/nits.jsonl`, do mais antigo ao mais novo, com teste antes do que muda comportamento. Com código: sair cancela as consultas antes de limpar o cache e mostra um aviso se der erro; a faixa marinho do Plano só com dados; o quadro de acerto volta a ser lido junto; o voltar do Android pergunta antes de sair do baú (só com a tela em foco, porque a dica pode abrir o Plano por cima). Erro da IA, visto ao revisar o próprio diff: o primeiro handler do voltar agia mesmo com outra tela por cima. Também conferido: o `progress.md` dizia que o Jest não lê o `babel.config.js`, mas o `jest-expo` o lê; a correção ficou no progresso. 16 done, 9 wontfix, 9 ask (tokens novos, mudanças de comportamento e registros que a sessão decide) | Nada |
| F13-T04b Baú e pergaminho abrindo iguais ao protótipo (S07, parte b) | `31d4e2b` (vermelho) → commit seguinte (verde) | Prompt: trocar a abertura do baú (estrela num quadrado amarelo que fechava sozinha em 0,9 s) pelos estados de `Carta` e `CartaContinuar`: baú fechado no chão com a folha "Chegou no baú N", baú aberto com os pergaminhos e "Pegar o pergaminho N", e o pergaminho que sobe e desenrola com "Pular animação"; o timer só começa quando o pergaminho abre, também nos pergaminhos seguintes. Baú, pergaminhos dentro dele e árvores vieram dos `<rect>` do HTML (os do baú já eram os de `trailScenery.ts`); posições do HTML em `chestScene.ts`. Tokens novos com origem `Carta.dc.html`: papel, bastão, tinta, linha e campo do pergaminho, brilho do baú, selo "N PERGAMINHOS" (13/900 itálico), sombra da folha e as durações de 1,6 s, 1,5 s e 2,1 s. Diferenças do protótipo, anotadas: "Pular animação" com 48 dp (44 no HTML); a borda da trilha usa o `mapa.trilha` já aprovado (o `#d9bf86` do HTML não passa 3:1 na grama); o brilho do baú fica parado na opacidade do meio, sem pulsar; o botão "Testar sem internet" é controle do protótipo e não entrou. Erro da IA: o primeiro teste do baú não esperava o `render` assíncrono do RNTL 14 e falhou por isso, não pela falta do código; corrigido antes do verde. Limite: a volta ao baú no meio do bloco (CartaContinuar) existe no componente (`taken` > 0) e tem teste, mas o app ainda recomeça o bloco do 1 ao reabrir, porque retomar o bloco é regra do servidor e fica fora desta tarefa. |
