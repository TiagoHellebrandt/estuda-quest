# AI_LOG

Ferramenta: Claude Code (modelo Claude Opus 5.5), com acesso ao Chrome. Registro feito durante o trabalho.

Os prompts abaixo foram editados para ficarem claros e curtos: não são transcrições literais, mas o pedido é o mesmo.

## Prompts principais

### 1. Extrair o design system (11/12/2026)

**Pedido:**

1. Ler o PDF do case e levantar todos os requisitos.
2. Abrir no Chrome o site da Estuda.com e a página do app na Play Store e extrair fontes, cores, espaçamentos, raios,
   sombras e componentes. Salvar em um arquivo de design tokens em JSON, com um resumo em Markdown.
3. Criar o repositório do case e subir o design system como primeiro commit.
4. Registrar desde o início, no `AI_LOG.md`, os prompts, os erros da IA e o que foi recusado.

**Para quê:** ter uma base visual fiel à Estuda.com e revisá-la antes de qualquer protótipo de tela ou código.

## Erros e invenções da IA

| # | O que aconteceu | Como foi percebido | Correção |
|---|---|---|---|
| 1 | A IA chutou nomes de pacote para achar o app na Play Store (`com.estuda.app`, `com.estuda`, `br.com.estuda`, `com.estudacom`). Nenhum existe. | A loja devolveu 404 nos quatro. | O pacote certo, `br.com.estudavest`, foi confirmado pelo link no próprio site. |
| 2 | O filtro que a IA usou para baixar os prints da loja deixou de fora o da tela de questão, o mais importante para o case. As medidas iam sair sem ele. | Ao abrir a página no Chrome, apareceu um print que não estava entre os baixados. | Print incluído; alternativa, letra e botão foram medidos nele. |

Os dois foram percebidos pela própria IA ao conferir o resultado.

## O que foi recusado

Nada ainda. O design system aguarda revisão.

## Decisões da IA para eu revisar

- Texto marinho sobre o azul do app, e não branco como no app atual (contraste de 2,88 no original).
- Camada de jogo com contorno preto e sombra dura, vinda da página do banco de questões.
- Inter como fonte única, e não a Montserrat do material do case.
