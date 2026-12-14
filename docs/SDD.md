# Estuda Quest: SDD (spec, telas e tarefas)

Este SDD transforma o PDF do case e as 16 decisões aprovadas em 16 requisitos, 24 telas e 56 tarefas com teste primeiro, para o devloop implementar até a entrega de segunda, 14/12, às 11h. Aprovado pelo Tiago em 12/12/2026.

- **Fontes:** o PDF do case, o [DATA-API.md](DATA-API.md) ("Estuda Quest: dados, API simulada e escopo": contrato, schemas Zod, regras e decisões), o [ADR](../ADR.md) do repositório e os 40 protótipos de tela.
- **Regra de prioridade:** P0 é o que o PDF avalia, P1 é extra que o Tiago pediu e P2 sai se o prazo apertar. O mapa fica sem animação de caminhada e a parte social sai antes de qualquer P0.
- **Nomes de arquivo e de pasta:** em inglês (ex.: `docs/REQUIREMENTS.md`, `docs/DATA-API.md`); o conteúdo fica em português.

## Spec: requisitos e critérios de pronto

Cada requisito vem do PDF ou de uma decisão do Tiago, e só está pronto quando todos os critérios têm teste verde. As contas, schemas e códigos de erro estão no [DATA-API.md](DATA-API.md).

| Id | Requisito | Origem | Prioridade |
| --- | --- | --- | --- |
| R01 | Bloco de 5 questões com timer por dificuldade | PDF 3 + 12/12 | P0 |
| R02 | Pontos otimistas; o servidor prevalece sem piscar | PDF 3 | P0 |
| R03 | Streak de segunda a sábado no fuso de São Paulo | PDF 3 | P0 |
| R04 | Três conquistas com animação, sem repetir, como selos | PDF 3 + 11/12 | P0 |
| R05 | Ranking semanal paginado com desempate e minha posição | PDF 3 + 12/12 | P0 |
| R06 | Modo offline com fila e uuid v4 | PDF 3 | P0 |
| R07 | Feature flag da gamificação | PDF 3 | P0 |
| R08 | Plano: Freemium 3 dicas por dia, Premium sem limite | PDF 3 e 5 | P0 |
| R09 | Autenticação com renovação única | PDF 3 | P0 |
| R10 | Dica da IA ao errar, em streaming e com dica padrão | PDF 5 | P0 |
| R11 | Missões do dia validadas com Zod e missões padrão | PDF 5 | P0 |
| R12 | API mock com as falhas obrigatórias | PDF 4 | P0 |
| R13 | Qualidade: Error Boundary, skeleton, acessibilidade, 60 fps | PDF 2 e 7 | P0 |
| R14 | Entrega: um comando, CI verde, README, ADR, AI_LOG | PDF 6, 7 e 8 | P0 |
| R15 | Nível, roupas, personagem, mapa e anti-cola | Extras do Tiago | P1 |
| R16 | Social, configurações e notificações | Extras do Tiago | P2 |

### Critérios de pronto

**R01 Bloco.** O bloco tem 5 questões e cada questão mostra um timer regressivo pela dificuldade: fácil 45 s, média 60 s e difícil 90 s.

- Ao tocar numa alternativa, o app mostra certo ou errado na hora, com o gabarito do bloco, mesmo sem internet.
- Quando o timer zera, a questão conta como errada, o app mostra o gabarito e libera a dica.
- Ao abrir um baú, o próximo bloco já é buscado e salvo; o aluno termina o atual e faz o próximo offline.
- No fim, a tela de resultado mostra acertos, pontos e o que foi desbloqueado.

**R02 Pontos.** Acerto vale 10, acerto em menos de 30 s ganha 5 e streak ativo multiplica o total por 1,2 (15 vira 18).

- O número sobe na hora com o valor otimista calculado pelo mesmo núcleo puro do mock.
- Se o servidor decidir outro valor, o número anda até ele em até 300 ms, sem sumir nem passar por zero.
- O servidor aceita o tempo do celular só até o limite do timer da questão.

**R03 Streak.** Conta o dia com pelo menos 1 resposta de segunda a sábado; domingo não conta nem quebra.

- O dia é o de São Paulo (UTC−3 fixo), calculado com o horário do servidor.
- Mudar o relógio do aparelho não cria nem salva streak; a hora offline fica entre o último contato e a chegada.
- Offline, o app mostra o último valor do servidor e não soma dia localmente.

**R04 Conquistas.** Primeiro bloco perfeito, 7 dias de streak e 100 questões.

- Cada uma anima uma vez só, mesmo com resposta repetida pelo retry, e vira selo no perfil.
- A animação respeita "reduzir movimento".

**R05 Ranking.** Semana de segunda 00h a domingo 23h59 em São Paulo, com os pontos de domingo contando.

- Lista paginada com page, perPage e total; desempate por pontos, depois quem chegou primeiro, depois id do aluno.
- Aluno repetido entre páginas aparece uma vez; a linha do próprio aluno fica sempre visível.

**R06 Offline.** Toda resposta passa pela fila persistida, com uuid v4 como answerId.

- Sem rede, a resposta fica na fila e a faixa "Sem internet" aparece; quando a rede volta, a fila envia em ordem.
- Repetir o mesmo answerId não soma de novo; fechar o app não perde resposta.

**R07 Flag.** Com a flag desligada, o módulo inteiro some e aparece "indisponível"; sem valor salvo, começa desligada.

**R08 Plano.** Freemium tem 3 dicas por dia e Premium não tem limite, no app e no servidor.

- O contador "x de 3 dicas hoje" aparece; sem cota, o botão some e leva à tela do Plano.
- A cota conta no início da dica, volta se o servidor falhar e a dica padrão nunca conta.

**R09 Autenticação.** Access token de 1 h só em memória e refresh token no SecureStore.

- Um 401 no meio do bloco renova o token uma vez só, mesmo com várias chamadas falhando juntas, e repete as chamadas.
- Se a renovação falhar, o app vai para o login e a fila continua salva.

**R10 Dica.** A dica só aparece depois de errar ou de o tempo acabar, e nunca entrega a resposta antes.

- O texto chega em streaming e o botão Parar cancela sem deixar a dica pela metade.
- 5 s sem pedaço, 20 s no total ou JSON quebrado trocam o texto pela dica padrão.
- O app chama só o backend simulado; nenhuma chave de IA fica no app.

**R11 Missões.** Três missões do dia validadas com Zod, com limites de negócio.

- Campo fora do schema ou meta impossível viram as missões padrão, sem mensagem de erro para o aluno.
- O progresso sai das estatísticas do dia; resgatar dá XP, conferido de novo pelo servidor.

**R12 Mock.** As 12 rotas e as 4 sociais rodam com MSW dentro do app e no Jest, sobre o mesmo mock/core.

- As falhas do PDF acontecem por sorteio com semente fixa e podem ser forçadas no painel de falhas.
- Cada falha tem um teste que prova a reação do app.

**R13 Qualidade.** Error Boundary por tela pronto para o Sentry e skeleton no lugar de spinner.

- Toda ação tem label, a área de toque mínima é 48 dp e "reduzir movimento" troca animação por troca direta.
- As animações usam Reanimated na thread de UI.

**R14 Entrega.** `npx expo start` roda o app e o CI no GitHub Actions passa lint, typecheck e testes.

- O histórico mostra o commit do teste antes do commit da regra, com horários reais.
- README com "Como trabalhei" e plano do SonarQube, ADR de uma página e AI_LOG com prompts, erros da IA e recusas.

**R15 Extras P1.** Nível com (N + 1) × 100 XP e 7 roupas nos níveis 2 a 8, personagem editável, mapa top-down com toque para andar em 4 direções e anti-cola: sair do app na questão tira o bônus de rapidez, com aviso neutro, e o servidor registra.

**R16 Extras P2.** Buscar alunos, perfil de outro aluno, seguir e seguidores, configurações e notificações.

## Telas

Os 40 protótipos viram 24 telas do app; os estados de carregamento, erro, vazio e sem internet (protótipos 39 e 40) valem para todas elas.

**Fidelidade ao protótipo (13/12/2026).** Cada tela tem de ser extremamente fiel ao seu protótipo: mesma estrutura,
ordem, textos, cores, contornos, sombras, raios, ícones e pixel art. Os protótipos estão inteiros em
[`docs/prototype/`](prototype/README.md), com o print (`screens/`) e a fonte (`source/`) de cada um e a tabela que liga
cada tela a eles. Diferença só onde o protótipo contradiz uma regra do `CLAUDE.md` (contraste, 48 dp, labels), e ela é
registrada no AI_LOG. Uma tarefa de tela só fica pronta com o print do app ao lado do protótipo
(`npm run screens -- <nome>`), conferido pelo revisor. Até 13/12 o critério de pronto só pedia testes de
funcionamento, e as telas saíram fora do protótipo; a F13 refaz o visual sem mexer nas regras.

**Navegação (React Navigation 7).**

- **Entrada:** pilha com Boas-vindas, Entrar, Criar conta e Recuperar senha. No primeiro login, Criar avatar.
- **Abas:** Missões, Ranking, Mapa (no centro, botão redondo maior), Conquistas e Perfil, como no protótipo, todas dentro da porta da feature flag. Cabeçalho do jogo com o sino e os selos de streak e de pontos.
- **Modais por cima das abas:** Bloco (baú, pergaminho e questão), Resultado, Conquista, Subiu de nível, Plano, Configurações, Notificações, Pesquisar, Perfil de outro aluno e Seguidores.
- **Em toda tela:** Error Boundary próprio, skeleton enquanto carrega e a faixa "Sem internet" quando a rede cai.

| Tela | Protótipos | Requisitos | Prioridade |
| --- | --- | --- | --- |
| S01 Boas-vindas | 02 | R09 | P1 |
| S02 Entrar | 03 | R09 | P0 |
| S03 Criar conta (só tela) | 04 | R16 | P2 |
| S04 Recuperar senha (só tela) | 05 | R16 | P2 |
| S05 Criar avatar | 01, 06 | R15 | P1 |
| S06 Mapa do dia com os baús | 07, 08 | R01, R15 | P0 (lista de baús), P1 (andar) |
| S07 Baú, pergaminho e questão com timer | 09, 15, 16, 17, 18, 22, 24 | R01, R02, R06 | P0 |
| S08 Dica dentro da questão | 19, 20, 21 | R08, R10 | P0 |
| S09 Aviso de saída do app | 23 | R15 | P1 |
| S10 Resultado do bloco | 10 | R01, R02 | P0 |
| S11 Conquista desbloqueada | 14 | R04 | P0 |
| S12 Missões do dia | 11 | R11 | P0 |
| S13 Subiu de nível e coleção completa | 12, 13 | R15 | P1 |
| S14 Ranking semanal | 26, 31 | R05 | P0 |
| S15 Perfil com selos, nível e roupas | 25, 30, 33 | R04, R15 | P0 (selos), P1 (roupas) |
| S16 Streak perdido | 38 | R03 | P1 |
| S17 Plano e dicas da IA | 37 | R08 | P0 |
| S18 Pesquisar alunos | 28, 34 | R16 | P2 |
| S19 Perfil de outro aluno | 27 | R16 | P2 |
| S20 Seguidores e seguindo | 29, 32 | R16 | P2 |
| S21 Configurações | 35 | R16 | P2 |
| S22 Notificações | 36 | R16 | P2 |
| S23 Gamificação indisponível (flag desligada) | nenhum | R07 | P0 |
| S24 Painel de falhas, escondido no toque longo do logo | nenhum | R12 | P0 |

S23 e S24 não têm protótipo: seguem o design system aprovado (marinho, Inter, contorno só no jogo).

## Tarefas

São 69 tarefas em 13 fases (a F13, de fidelidade ao protótipo, entrou em 13/12/2026), e cada uma começa pelo teste: um commit com o teste falhando, depois o commit que o faz passar, com os horários reais de cada um. Cada fase depende das anteriores, menos F09 e F11, que podem esperar. O AI_LOG é anotado ao fim de cada tarefa: o prompt principal, o que a IA errou ou inventou e o que foi recusado.

### F01 Base do projeto

| Tarefa | Teste primeiro | Prioridade |
| --- | --- | --- |
| F01-T01 Projeto Expo SDK 54 com TypeScript strict, ESLint sem any e Prettier | Teste que renderiza o App | P0 |
| F01-T02 Jest, RNTL e MSW configurados | Um handler MSW responde no teste | P0 |
| F01-T03 CI no GitHub Actions com lint, typecheck e testes | O workflow roda no push | P0 |

### F02 Núcleo puro (src/domain)

| Tarefa | Teste primeiro | Prioridade |
| --- | --- | --- |
| F02-T01 Schemas Zod do Doc, com difficulty na Question | Payload válido passa e inválido falha, por schema | P0 |
| F02-T02 calculatePoints e clampElapsedMs | 10, 15, 12 e 18 pontos; timer zerou; saída do app; 29.999 ms ganha e 30.000 não | P0 |
| F02-T03 toSpDay, computeStreak e resolveAnswerInstant | Domingo não quebra; primeiro dia sem ×1,2; relógio adiantado não cria dia | P0 |
| F02-T04 newAchievements | Cada conquista sai uma vez só | P0 |
| F02-T05 compareRanking, mergeRankingPages e weekStart | Empates; aluno repetido entre páginas; domingo na mesma semana | P0 |
| F02-T06 pickMissions e missionProgress | Campo extra, meta impossível e outro dia viram as padrão | P0 |
| F02-T07 xpToNext, levelFromXp e roupas liberadas | 7 roupas nos níveis 2 a 8; depois, nível sem roupa | P1 |
| F02-T08 canRequestHint | Freemium para na 3ª; Premium não tem limite | P0 |
| F02-T09 queueReducer e nextRetryDelayMs | Ordem mantida; sai ao confirmar; espera 1, 2, 4 até 30 s | P0 |
| F02-T10 Total exibido e isNewerTotals | Servidor abaixo do otimista troca sem passar por zero | P0 |

### F03 Mock dentro do app

| Tarefa | Teste primeiro | Prioridade |
| --- | --- | --- |
| F03-T01 mock/core com banco em memória, relógio do servidor e falhas com semente fixa | Mesma semente dá a mesma sequência | P0 |
| F03-T02 Handlers MSW das 12 rotas e das 4 sociais | Toda resposta passa no schema do contrato | P0 |
| F03-T03 Falhas do PDF: 500 depois de gravar, empates e troca entre páginas, 401 na 3ª resposta, missões inválidas | Um teste por falha | P0 |
| F03-T04 Gerador hintLines em NDJSON: atraso, parada, JSON quebrado, 429 e devolução de cota | Um teste por caso | P0 |
| F03-T05 MSW no app (msw/native, com os polyfills de URL e TextEncoder) e handler de offline pelo NetInfo | Sem rede, a chamada falha como rede caída | P0 |
| F03-T06 Dados do mock: blocos com dificuldade e gabarito, uma dica por alternativa errada revisada para não entregar a resposta, missões padrão e catálogo de roupas | Toda questão passa no schema e toda alternativa errada tem dica | P0 |

### F04 Cliente e autenticação

| Tarefa | Teste primeiro | Prioridade |
| --- | --- | --- |
| F04-T01 Cliente HTTP com fetch injetável, Zod em toda resposta e erro code, message e fields | Resposta fora do schema vira erro tratado | P0 |
| F04-T02 Access token em memória, refresh no SecureStore e refreshOnce | Duas chamadas com 401 renovam uma vez | P0 |
| F04-T03 Telas Entrar (S02) e Boas-vindas (S01) | Login certo entra; refresh falho volta ao login com a fila salva | P0 |

### F05 Fila offline

| Tarefa | Teste primeiro | Prioridade |
| --- | --- | --- |
| F05-T01 Fila em Zustand salva no AsyncStorage | Reabrir o app mantém as respostas | P0 |
| F05-T02 Envio em ordem por NetInfo, AppState e retry; 401, 422 e 409 | 500 seguido de retry soma uma vez só | P0 |
| F05-T03 Totais confirmados mais pendentes, com número animado | O número nunca passa por zero na troca | P0 |
| F05-T04 Faixa "Sem internet" e streak "atualiza quando voltar" | Sem rede, a faixa aparece e some ao voltar | P0 |

### F06 Bloco de questões

| Tarefa | Teste primeiro | Prioridade |
| --- | --- | --- |
| F06-T01 Busca do bloco e pré-carga do próximo, salvos para offline | Após abrir o baú, o próximo bloco está no cache | P0 |
| F06-T02 Questão com timer por dificuldade e resposta na hora (S07) | Toque mostra certo ou errado sem rede | P0 |
| F06-T03 Timer zerado: errada, gabarito e dica liberada | Com o relógio falso, zera e marca errada | P0 |
| F06-T04 Resultado do bloco (S10) | Mostra acertos e pontos do bloco | P0 |
| F06-T05 Lista de baús do Mapa (S06, versão P0) | Baú aberto conforme blocksCompleted | P0 |
| F06-T06 Anti-cola com aviso neutro (S09) | Sair do app tira o bônus e registra | P1 |

### F07 Dica da IA

| Tarefa | Teste primeiro | Prioridade |
| --- | --- | --- |
| F07-T01 hintStream com expo/fetch, Parar, tempo limite de 5 e 20 s, JSON quebrado e plano B pelo hintLines | Cada falha termina na dica padrão | P0 |
| F07-T02 Dica só depois de errar, com botão Parar (S08) | Antes de responder, o botão não existe | P0 |
| F07-T03 Contador, limite, 429 e caminho para o Plano (S17) | Na 4ª dica do Freemium, botão some e contador mostra 3 de 3 | P0 |
| F07-T04 Dica offline padrão e espera da resposta confirmada | Offline, a dica padrão não gasta cota | P0 |

### F08 Gamificação

| Tarefa | Teste primeiro | Prioridade |
| --- | --- | --- |
| F08-T01 Feature flag e porta do módulo (S23) | Flag desligada mostra "indisponível" | P0 |
| F08-T02 Streak na tela e streak perdido (S16) | Mostra só o valor do servidor | P0 |
| F08-T03 Conquista animada uma vez (S11) e selos no perfil (S15) | Resposta repetida não anima de novo | P0 |
| F08-T04 Ranking com useInfiniteQuery, minha linha fixa e vazio (S14) | Aluno repetido aparece uma vez | P0 |
| F08-T05 Missões do dia com padrão silencioso e resgate de XP (S12) | Missão inválida mostra as padrão sem erro | P0 |
| F08-T06 Nível e roupas no perfil e subiu de nível (S13, S15) | Roupa bloqueada aparece em sombra | P1 |

### F09 Personagem e mapa

| Tarefa | Teste primeiro | Prioridade |
| --- | --- | --- |
| F09-T01 Criar avatar (S05) com PUT /me/avatar | Roupa bloqueada não pode ser vestida | P1 |
| F09-T02 Mapa top-down com toque para andar em 4 direções | O caminho até o baú é calculado sem renderizar | P1 |
| F09-T03 Baú abre e o pergaminho vira a questão | Com "reduzir movimento", troca direta | P1 |

### F10 Qualidade

| Tarefa | Teste primeiro | Prioridade |
| --- | --- | --- |
| F10-T01 Error Boundary por rota e reportError pronto para o Sentry | Erro numa tela não derruba as outras | P0 |
| F10-T02 Skeletons nas telas que carregam | Carregando mostra skeleton, não spinner | P0 |
| F10-T03 Labels, área de toque de 48 dp e reduzir movimento | Toda ação tem accessibilityLabel | P0 |
| F10-T04 Painel de falhas (S24) | Cada chave liga a falha no mock | P0 |
| F10-T05 E2E com Maestro de um fluxo | O fluxo do bloco passa no Maestro | P2 |

### F11 Extras de menor prioridade

| Tarefa | Teste primeiro | Prioridade |
| --- | --- | --- |
| F11-T01 Criar conta e recuperar senha, só tela (S03, S04) | Validação dos campos | P2 |
| F11-T02 Pesquisar, perfil de outro aluno, seguir e seguidores (S18 a S20) | Busca vazia mostra o estado vazio | P2 |
| F11-T03 Configurações e notificações, só tela (S21, S22) | Renderiza com labels | P2 |

### F13 Fidelidade ao protótipo (13/12/2026)

Entrou depois que o Tiago abriu o app no Expo Go e viu as telas fora do protótipo. Cada tarefa cita os protótipos de
[`docs/prototype/`](prototype/README.md), começa por um teste que confere o que o protótipo mostra e só fica pronta com
o print do app ao lado do protótipo, conferido pelo revisor. As regras e os dados não mudam: muda o visual.

| Tarefa | Teste primeiro | Prioridade |
| --- | --- | --- |
| F13-T00 Print das telas pelo navegador (`npm run screens`), com o lado a lado do protótipo | Toda receita de print aponta para um protótipo que existe | P0 |
| F13-T01 Cabeçalho do jogo e barra de cinco abas | As cinco abas e os selos de streak e pontos aparecem | P0 |
| F13-T02 Personagem em pixel art, com 4 direções e passo | O sprite muda com pele, cabelo e roupa | P0 |
| F13-T03 Mapa do dia em pixel art, com toque para andar (S06) | Baú atual, aberto e trancado com o selo do protótipo | P0 |
| F13-T04 Baú, pergaminho e questão (S07) | Letra, "Certa" e "Sua resposta" como no protótipo | P0 |
| F13-T05 Dica e saída do app dentro da questão (S08, S09) | Cada estado da dica com o texto do protótipo | P0 |
| F13-T06 Resultado do bloco e conquistas (S10, S11) | Linhas de pontos do protótipo | P0 |
| F13-T07 Missões do dia (S12) | Resumo, nível e resgate como no protótipo | P0 |
| F13-T08 Ranking (S14) | Vazio com personagem e topo da semana | P0 |
| F13-T09 Perfil, subiu de nível e streak perdido (S13, S15, S16) | Cabeçalho azul, streak e guarda-roupa | P0 |
| F13-T10 Boas-vindas, Entrar e Criar avatar (S01, S02, S05) | Três passos com Pular; personagem tapa os olhos na senha | P0 |
| F13-T11 Plano, carregando, erro e sem internet (S17 e estados) | Cada estado com o texto do protótipo | P0 |
| F13-T12 Telas P2: criar conta, recuperar senha, pesquisa, seguidores, configurações e notificações (S03, S04, S18 a S22) | Vazio e preenchido como no protótipo | P2 |

### F14 Acabamento da entrega (14/12/2026)

Entrou depois de uma revisão isolada do case na manhã da entrega (nota 7,5): o código está pronto, mas o README e o
ADR ainda falam do estado de antes, o CI não mostra a cobertura e o avaliador não vê a fidelidade ao protótipo sem
rodar o app. Nada muda nas regras nem nas telas.

| Tarefa | Teste primeiro | Prioridade |
| --- | --- | --- |
| F14-T00 CI verde: o `npm test` do GitHub Actions estoura a memória | O CI limita os workers e a memória do Jest | P0 |
| F14-T01 README de entrega: etapa atual, tabela requisito → código → teste e "Como demonstrar" | Todo caminho citado na tabela existe | P0 |
| F14-T02 ADR em dia, em até uma página | Não se aplica | P0 |
| F14-T03 Cobertura no CI, com limite em `src/domain` | O CI roda com `--coverage` e o limite existe | P0 |
| F14-T04 Galeria protótipo × app no README | Toda imagem da galeria existe | P1 |
| F14-T05 AI_LOG com os hashes do ramo de entrega e o registro das 5 tarefas com teste e código num commit `wip:` | O par de cada hash sai pela mensagem e pela data | P0 |
| F14-T06 AI_LOG legível e verdadeiro: hashes pelo assunto, resumo no topo, 1ª pessoa e o 6º commit `wip:` | Hash com assunto único no ramo é trocado mesmo com outra data | P0 |
| F14-T07 AI_LOG: tabela do devloop enxuta, com o detalhe em `docs/ai-log-details.md` | Nenhuma célula da tabela passa de 300 caracteres | P1 |
| F14-T08 AI_LOG conferido de ponta a ponta: hashes, contagem dos `wip:`, números do resumo, tabela do Mac e voz do ADR | Todo hash citado está no ramo ou numa tag `evidence/*` | P0 |
| F14-T09 README com a cobertura real dos testes, medida numa execução de verdade | O limite de `src/domain` no README é o do `jest.config.js` | P1 |

### F12 Entrega

| Tarefa | Teste primeiro | Prioridade |
| --- | --- | --- |
| F12-T01 README com "Como trabalhei" e plano do SonarQube | Não se aplica | P0 |
| F12-T02 ADR final em uma página, com os limites conhecidos, e AI_LOG | Não se aplica | P0 |
| F12-T03 Roteiro da defesa: modo avião e falha da IA pelo painel (fora da entrega desde 14/12: a entrega é o link do repositório, sem apresentação) | Ensaio completo no celular, com modo avião e painel de falhas | P0 |

**Defesa no Expo Go:** com o modo avião, o Expo Go perde a conexão com o Metro, mas o app já carregado continua rodando. O ensaio confere isso antes de segunda; se algo travar, a chave "Simular sem internet" do painel mostra a mesma fila sem depender do Metro.

## Ordem de execução e corte

O devloop segue esta ordem, e o corte acontece de baixo para cima: nada de P1 ou P2 começa antes de todo P0 da fase estar verde.

1. **Sábado, 12/12:** F01, F02 e F03. Base, núcleo puro e mock com as falhas, que são o coração do que o PDF avalia.
2. **Domingo, 13/12:** F04 a F08 e F10-T01 a T04. Cliente, fila offline, bloco, dica, gamificação e qualidade.
3. **Segunda, 14/12, antes das 11h:** F12 e o ensaio da defesa no celular, com modo avião e falha da IA.
4. **Se sobrar tempo, nesta ordem:** F06-T06 e F08-T06 (anti-cola e roupas), F09 (personagem e mapa) e F10-T05 (Maestro).

**Domingo à noite, 13/12, e madrugada de segunda:** a F13 vem antes de tudo o que falta, com o mapa primeiro, e a
F12 vem logo depois. Pedido do Tiago: o app tem de ser extremamente fiel ao protótipo, e o loop não para.

**Se o prazo apertar:** o mapa fica como lista de baús, sem andar e sem animação de caminhada, e a F11 inteira sai. A F12 nunca sai, porque README, ADR e AI_LOG são entregáveis do PDF.

## Revisão contra os critérios do PDF

Com o SDD executado inteiro, a nota estimada é 9,0 de 10 (era 8,8 antes de registrar a escolha do Expo em 12/12); o que mais pesa contra é o ADR caber em uma página, o prazo para 56 tarefas e um pouco do CLI para quem seguir o PDF à risca.

| Critério do PDF | Como o SDD cobre | Nota | O que tira do 10 |
| --- | --- | --- | --- |
| Stack obrigatória | Expo SDK 54 com RN 0.81 como decisão consciente no ADR: sempre usou o CLI, prebuild gera android/ e ios/, EAS Update, Expo Go com QR Code e a doc oficial do RN recomenda um framework | 9,5 | Um avaliador que siga o PDF ao pé da letra ainda pode tirar um pouco por não ser o CLI |
| TDD visível no histórico | Teste antes da regra em toda tarefa, horários reais | 9 | Commits em sequência muito rápida ainda parecem gerados |
| Regras em funções puras | 10 tarefas da F02 em src/domain | 10 | Nada |
| Error Boundary por tela, pronto para Sentry | F10-T01 | 9 | Só a interface, sem conta Sentry real |
| Skeleton em vez de spinner | F10-T02 | 9 | Nada relevante |
| Acessibilidade | F10-T03 | 8,5 | Sem teste com leitor de tela de verdade |
| Um comando e CI verde | npx expo start e F01-T03 | 9 | Precisa de npm install antes |
| README | F12-T01 | 9 | Nada relevante |
| ADR de uma página | F12-T02 | 8 | Muitas decisões para caber em uma página |
| AI_LOG com prompts, 3 erros e recusas | Anotado a cada tarefa; já há 5 erros reais registrados no caminho | 9,5 | Nada relevante |
| Defesa com offline e falha da IA | Painel de falhas, modo avião e ensaio no celular | 8,5 | Expo Go sem Metro; a dica pode depender do plano B do expo/fetch |
| Funcionalidades e falhas do contrato | R01 a R12 | 9 | Prazo curto deixa o P1 menos polido |

**Brechas achadas e já corrigidas:** faltava a tarefa dos dados do mock (questões, dicas por alternativa errada, missões padrão e roupas), agora F03-T06; o "sem any" entrou no lint; os polyfills do MSW no app entraram na F03-T05; o AI_LOG passou a ser anotado a cada tarefa; o ADR ficou limitado a uma página; e o ensaio da defesa cobre o Expo Go sem o Metro.

**Trabalho em paralelo no Mac:** depois que a F01 estiver no GitHub, o Mac pode pegar a F09 (personagem e mapa) e a F11 (telas extras), cada uma num branch próprio. Elas ficam em pastas separadas do núcleo e só tocam a navegação e o package.json em comum, que entram por pull request.
