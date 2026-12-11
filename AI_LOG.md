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
2. Esperar a minha aprovação do design system, dos protótipos e da spec antes de implementar.
3. Preparar as tarefas para o devloop, um ciclo de agentes guiado por spec, com o commit do teste antes do commit da
   regra.
4. Usar Expo com TypeScript strict e confirmar a versão exata do SDK que traz o React Native 0.81, exigido pelo case.

**Para quê:** só escrever código com escopo e critérios já aprovados, manter o teste primeiro visível no histórico e
poder testar o app no celular pelo Expo Go.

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
| 8 | A folha visual tinha os valores copiados à mão, sem ligação com os tokens. | Revisão do HTML. | `gerar_preview.py` monta a folha a partir dos tokens e confere os contrastes. |
| 9 | No protótipo, as telas de pergunta ficaram escondidas atrás do baú. | Tiago, ao revisar o protótipo. | Corrigido no protótipo, a pedido dele. |
| 10 | As trilhas do mapa eram diagonais e não combinavam com a caminhada em 4 direções. | Tiago, ao revisar o protótipo. | Trilhas retas em grade (decisão 5). |

Os erros 1 a 8 foram percebidos pela própria IA ao conferir o resultado. O 9 e o 10 foram percebidos pelo Tiago.

## O que foi recusado

O Tiago não recusou nenhuma sugestão inteira da IA. Ele pediu ajustes em várias:

- Roupas por missão viraram roupas por nível, com o nível no perfil e as roupas bloqueadas em sombra.
- As caixas de correio viraram baús com pergaminho.
- "Ofensiva" virou "streak".
- Correções e telas extras nos protótipos, entre elas os erros 9 e 10 acima.

## Decisões da IA para eu revisar

- Expo SDK 54 (React Native 0.81.5, React 19.1.0). O motivo do Expo vai no ADR.
- Texto marinho sobre o azul do app, e não branco como no app atual (contraste de 2,88 no original).
- Camada de jogo com contorno preto e sombra dura, vinda da página do banco de questões.
- Inter como fonte única, e não a Roboto do app atual nem a Montserrat do material do case.

## Decisões de produto e técnica (11/12/2026)

### 1. Dicas de IA pré-geradas em lote

**Decisão:** uma dica por alternativa errada de cada questão, gerada em lote e revisada antes de ir ao ar: uma segunda
IA confere que a dica não entrega a resposta. A API simulada serve a dica em streaming, com cancelamento, dica padrão
quando falha e limite Freemium de 3 por dia.

**Por quê:** troca a personalização em tempo real por custo menor e mais confiabilidade. A dica é conferida antes de
chegar ao aluno, e não no momento em que ele pede.

### 2. Onde o Zod valida o conteúdo

**Decisão:** nas missões do dia, o Zod confere a estrutura e os limites de negócio; se falhar, entram as missões padrão.
Na dica, valida só o envelope: texto, tamanho máximo e id da questão. Toda resposta da API simulada passa pelo Zod.

**Por quê:** as missões chegam da IA na hora e podem trazer campo fora do schema ou meta impossível, que o case manda
simular. A dica já foi revisada no lote, e o texto livre não tem limite de negócio para conferir.

### 3. Anti-cola

**Decisão:** se o aluno sai do app durante a questão, o cronômetro continua, a questão perde o bônus de rapidez, aparece
um aviso neutro, sem acusar, e o servidor registra o evento.

**Por quê:** sair do app não pausa o tempo nem rende bônus. O aviso não acusa porque sair pode ter motivo legítimo, como
uma ligação, e o registro no servidor permite conferir depois sem depender do aparelho.

### 4. Nível e roupas no perfil

**Decisão:** cada nível libera uma roupa no perfil, numa coleção finita do nível 2 ao 8. As roupas ainda bloqueadas
aparecem em sombra preta. As missões dão XP de nível, separado dos pontos do ranking.

**Por quê:** a coleção finita dá uma meta clara, e a sombra mostra o que vem a seguir. Com o XP separado, as missões não
mexem no ranking semanal, que continua medindo o desempenho nas questões.

### 5. Mapa top-down em grade

**Decisão:** mapa visto de cima, com trilhas retas em grade.

**Por quê:** a caminhada em 4 direções fica natural, sem diagonais nem curvas.
