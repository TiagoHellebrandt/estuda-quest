# Protótipos das telas

Os protótipos aprovados pelo Tiago (artefato "Estuda Quest: protótipos das telas", feito no Claude Design em 11/12/2026)
estão aqui inteiros desde 13/12/2026. **O app tem de ser fiel a eles:** mesma estrutura, ordem, textos, cores,
contornos, sombras, raios, ícones e pixel art. Diferença só onde o protótipo contradiz uma regra do `CLAUDE.md`
(contraste, toque de 48 dp, labels), e ela é registrada no AI_LOG.

- `screens/<Nome>.png`: o primeiro quadro de cada protótipo, em 390 × 844.
- `source/<Nome>.dc.html`: a fonte de cada protótipo, com medidas, cores, textos e o pixel art (personagem, baús,
  árvores, chão) em SVG. Onde o PNG e o HTML divergirem, vale o HTML. O `support.js` que eles carregam é o runtime do
  Claude Design e não faz parte do repositório; para ver o protótipo animado, abra o artefato.
- `source/canvas.json`: o título de cada protótipo no quadro.
- `app/<nome>.png` e `app/<nome>-compare.png`: o print da tela do app e o lado a lado com o protótipo, gerados por
  `npm run screens -- <nome>` (F13-T00 em diante).
- `divergences-2026-12-13/`: os prints do app em 13/12, quando o Tiago o testou no Expo Go e achou as telas fora do
  protótipo (AI_LOG, prompt 14).
- `01-welcome.png` a `09-offline.png`: os nove prints mostrados no README.

| Tela do app (SDD) | Protótipos |
| --- | --- |
| Personagem, em toda tela que o mostra | `Main` (personagem e movimento) |
| S01 Boas-vindas | `BoasVindas` |
| S02 Entrar | `Entrar` |
| S03 Criar conta | `CriarConta` |
| S04 Recuperar senha | `RecuperarSenha` |
| S05 Criar avatar | `Avatar` |
| S06 Mapa do dia | `Trilha`, `TrilhaDepois`, `Mapa` (o seletor de ritmo e a nota técnica são do protótipo, não do app: o app usa o ritmo Normal) |
| S07 Baú, pergaminho e questão | `Carta`, `CartaContinuar`, `PerguntaAberta`, `PerguntaEscolhida`, `PerguntaAcertou`, `PerguntaErrou`, `PerguntaTempo`, `PerguntaUltima` |
| S08 Dica dentro da questão | `PerguntaDica`, `PerguntaDicaPadrao`, `PerguntaSemDicas` |
| S09 Aviso de saída do app | `PerguntaSaiuDoApp` |
| S10 Resultado do bloco | `Resultado` |
| S11 Conquistas (aba) e conquista nova | `Conquistas`, `ConquistasNovo` |
| S12 Missões do dia | `Missoes` |
| S13 Subiu de nível e coleção completa | `SubiuNivel`, `SubiuNivelMax` |
| S14 Ranking semanal | `Ranking`, `RankingNovo` |
| S15 Perfil | `Perfil`, `PerfilNovo` |
| S16 Streak perdido | `StreakPerdido` |
| S17 Plano e dicas da IA | `Plano` |
| S18 Pesquisar alunos | `Pesquisar`, `PesquisarVazio` |
| S19 Perfil de outro aluno | `PerfilAluno` |
| S20 Seguidores e seguindo | `Seguindo`, `SeguindoVazio` |
| S21 Configurações | `Configuracoes` |
| S22 Notificações | `Notificacoes` |
| Estados de toda tela | `Estados` (carregando, erro e limite), `Offline` (sem internet) |

**Partes comuns a todas as telas do jogo**, vistas em `Trilha`, `Missoes`, `Ranking` e `Perfil`:

- barra de abas embaixo: Missões, Ranking, Mapa (no centro, botão redondo maior, com contorno), Conquistas e Perfil;
- cabeçalho: título à esquerda e, à direita, o sino e os selos de streak (laranja, com fogo) e de pontos (amarelo, com
  losango), com contorno preto e sombra dura;
- telas abertas por cima das abas têm a seta de voltar no cabeçalho, não um botão "Voltar" no fim da tela.
