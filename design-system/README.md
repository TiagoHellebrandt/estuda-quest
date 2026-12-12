# Design system do Estuda Quest

Levantado e revisado em 11/12/2026 para o case de Desenvolvedor(a) Mobile da Estuda.com. Os valores estão em
[`tokens.json`](tokens.json), no formato Design Tokens (DTCG 2025.10). A folha visual é
[`preview.html`](preview.html) ([imagem](preview.png)), gerada dos tokens por `python3 design-system/generate_preview.py`,
que também falha se um texto ficar abaixo de 4,5 (3 no texto grande) ou um contorno ou ícone de interface abaixo de 3.

Aprovado pelo Tiago em 11/12/2026: texto marinho no botão azul, fonte Inter e contorno preto só na camada de jogo.

## De onde veio

| Fonte | O que saiu dela | Como foi medido |
|---|---|---|
| estuda.com | cores da marca, fonte, tamanhos de título, sombra suave, transições | CSS global e estilo computado no Chrome |
| estuda.com/banco-de-questoes | camada de jogo e cores das 13 disciplinas | estilo computado no Chrome |
| Play Store, `br.com.estudavest` | cores e medidas do app atual | pixels de 8 prints da loja |
| app.estuda.com (login) | fonte do app web (Open Sans) | estilo computado, só na primeira passada; ver Limites |
| PDF do case | confirma azul e lima; usa Montserrat | fontes e pixels do PDF |

Cada token diz a origem em `$extensions`:

- **observado:** valor lido direto da fonte.
- **aproximado:** medido em pixel de print, com erro de 1 a 2 dp.
- **derivado:** decisão nossa, porque a fonte não mostra ou não passa em acessibilidade. Inclui medidas arredondadas,
  como os raios de 8,4 a 8,9 que viraram 10.

## Como as peças se juntam

São duas camadas. A **base** segue o app atual, para o módulo parecer parte dele. A **camada de jogo** segue a
página do banco de questões e aparece só em pontos, streak, missões, conquistas e ranking.

| | Base | Jogo |
|---|---|---|
| Cor principal | azul `#00A3DE` sobre `#EFEFF7` | roxo `#8C3FFF`, amarelo `#FFE140`, laranja `#FF7240`, lima `#C5FF40` |
| Fundo | `#EFEFF7` nas listas, branco na questão | cor cheia no cartão |
| Borda | 1 dp cinza `#858585` nos controles, ou nenhuma | 3 dp preta |
| Sombra | suave, `0 2 16` a 6% | dura, `3 3 0` ou `5 6 0` preta |
| Raio | 10 chip, botão e cartão; 14 alternativa; 16 atalho | 10 selo, 20 cartão, 100 pílula |

## Tipografia

Inter, a fonte atual do site: 40/900 itálico no placar, 28/900 itálico maiúsculo no destaque, 24/700, 18/700, 16/400 no corpo, 14/400 no apoio e 12/900
itálico nos selos. O app dos prints usa Roboto, o login usa Open Sans, o CSS global do site ainda declara Open Sans,
Rubik e Anonymous Pro, e o case usa Montserrat. Ficou a Inter porque é a que o site mostra de fato e a da página de onde
vem a camada de jogo.

## Disciplinas

O site dá uma cor e um fundo a cada uma das 13 disciplinas (`cor.disciplina`). A cor vai na faixa ou no ícone, e o texto
fica em marinho: nove das 13 cores não chegam a 4,5 sobre o próprio fundo. Elas não entram nas alternativas, porque
Português (vermelho) e Biologia (verde) se confundem com errado e certo.

## Componentes medidos

| Componente | Medidas |
|---|---|
| Alternativa | altura mínima 70, raio 14, intervalo 16, letra em quadro de 40 com raio 10 |
| Botão | altura 50, raio 10 |
| Chip de disciplina | altura 48 (medido 44, elevado pela área de toque), raio 10, intervalo 6; ativo em azul, inativo em `#EFEFF7` |
| Cartão de lista | raio 10, intervalo 16, margem lateral 12 |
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

O amarelo do destaque sobre o roxo dá 3,77: passa só porque o destaque é texto grande (28/900), com mínimo 3.

Contornos e ícones de interface precisam de 3 (WCAG 1.4.11):

| Par | Contraste |
|---|---|
| contorno da alternativa `#858585` sobre branco | 3,69 |
| aba inativa `#8F8F90` sobre a barra branca | 3,23 |

O cinza observado no app, `#DCDCDC`, dá 1,37 e ficou só para divisórias decorativas.

Certo e errado também levam ícone e texto, nunca só a cor. Área de toque mínima de 48 dp.

O destaque usa uma sombra de texto dura (`sombra.textoDestaque`), sem contorno de texto, porque é o que o React Native
desenha (`textShadow`).

## Limites

- Os prints da loja mostram datas de 2021; a loja indica atualização em 14/10/2026. O app de hoje pode estar diferente. O app não foi instalado.
- A home estava com campanha de desconto (fundo preto, rosa e ciano). Essas cores ficaram de fora.
- A transição de 300 ms (`ease`) vem do CSS do site. As durações de toque e de festa são decisão nossa, e a animação do
  app não foi medida.
- app.estuda.com responde com desafio antirrobô (AWS WAF). Não foi contornado, e a Open Sans do login ficou sem
  reconferência.
- Os raios e alturas do app saem de prints e supõem tela de 412 dp de largura.
- Tema escuro não aparece nas fontes e não foi definido.
- Logotipo, prints e PDF da Estuda.com não estão no repositório.
