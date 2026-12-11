# Design system do Estuda Quest

Levantado em 11/12/2026 para o case de Desenvolvedor(a) Mobile da Estuda.com. Os valores estão em
[`tokens.json`](tokens.json), no formato Design Tokens (DTCG 2025.10). A folha visual é
[`preview.html`](preview.html) ([imagem](preview.png)).

## De onde veio

| Fonte | O que saiu dela | Como foi medido |
|---|---|---|
| estuda.com | cores da marca, fonte, sombra suave | CSS global e estilo computado no Chrome |
| estuda.com/banco-de-questoes | camada de jogo: roxo, amarelo, contorno de 3 px, sombra dura | estilo computado no Chrome |
| Play Store, `br.com.estudavest` | cores e medidas do app atual | pixels de 8 prints da loja |
| app.estuda.com (login) | fonte do app web | estilo computado no Chrome |
| PDF do case | confirma azul e lima; usa Montserrat | fontes e pixels do PDF |

Cada token diz a origem em `$extensions`:

- **observado:** valor lido direto da fonte.
- **aproximado:** medido em pixel de print, com erro de 1 a 2 dp.
- **derivado:** decisão nossa, porque a fonte não mostra ou não passa em acessibilidade.

## Como as peças se juntam

São duas camadas. A **base** segue o app atual, para o módulo parecer parte dele. A **camada de jogo** segue a
página do banco de questões e aparece só em pontos, streak, missões, conquistas e ranking.

| | Base | Jogo |
|---|---|---|
| Cor principal | azul `#00A3DE` sobre `#EFEFF7` | roxo `#8C3FFF`, amarelo `#FFE140`, laranja `#FF7240`, lima `#C5FF40` |
| Borda | 1 dp cinza, ou nenhuma | 3 dp preta |
| Sombra | suave, `0 2 16` a 6% | dura, `3 3 0` ou `5 6 0` preta |
| Raio | 6 chip, 10 botão, 14 alternativa | 10 selo, 20 cartão, 100 pílula |

## Tipografia

Inter, a fonte atual do site: 40/900 itálico no placar, 24/700, 18/700, 16/400 no corpo, 14/400 no apoio e 12/900
itálico nos selos. O site também usa Open Sans (login) e tem Rubik no CSS global; o case usa Montserrat. Ficou a Inter
porque é a da página de onde vem a camada de jogo.

## Componentes medidos

| Componente | Medidas |
|---|---|
| Alternativa | altura mínima 70, raio 14, intervalo 16, letra em quadro de 40 com raio 10 |
| Botão | altura 50, raio 10 |
| Chip de disciplina | raio 6; ativo em azul, inativo em `#EFEFF7` |
| Cabeçalho da questão | azul, com título, prova, disciplina e dificuldade |
| Barra de abas | 5 itens, início destacado no centro |
| Selo de jogo | borda 3, raio 10, sombra `5 6 0` |

## Acessibilidade

O texto branco sobre o azul do app dá contraste de 2,88, abaixo do mínimo de 4,5 (WCAG AA). Mudanças:

| Par | Contraste |
|---|---|
| marinho `#022940` sobre azul `#00A3DE` (botões e cabeçalho) | 5,23 |
| link `#005C99` sobre branco | 7,02 |
| certo `#00800F` sobre `#EAFFF2` | 4,91 |
| errado `#C9281C` sobre `#FFEAEA` | 4,79 |
| branco sobre roxo `#8C3FFF` | 4,92 |
| marinho sobre laranja `#FF7240` | 5,55 |

Certo e errado também levam ícone e texto, nunca só a cor. Área de toque mínima de 48 dp.

## Limites

- Os prints da loja mostram datas de 2021, e o app de hoje pode estar diferente. O app não foi instalado.
- A home estava com campanha de desconto (fundo preto, rosa e ciano). Essas cores ficaram de fora.
- Não deu para medir animação. Durações e curva são decisão nossa.
- Tema escuro não aparece nas fontes e não foi definido.
- Logotipo, prints e PDF da Estuda.com não estão no repositório.
