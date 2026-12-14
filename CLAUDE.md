# Estuda Quest

Módulo de gamificação para o case de Desenvolvedor(a) Mobile da Estuda.com.
Entrega: **segunda, 14/12/2026, às 11h (Brasília)**. Requisitos completos em `docs/REQUIREMENTS.md`; se algo aqui
divergir de lá, vale lá.

## Ordem do trabalho

Cada etapa espera a aprovação do autor:

1. Design system (`design-system/`)
2. Protótipos das telas
3. Spec em `docs/SDD.md`, com dados e API em `docs/DATA-API.md` (aprovada em 12/12): funcional, técnica, arquitetura, telas, critérios de aceite testáveis, tarefas pequenas
4. Implementação pelo devloop (ciclo de agentes guiado por spec, com teste primeiro)

Toda tarefa do app passa pela fila (`devloop/queue.json`) e pelo loop do devloop, em qualquer máquina. Nenhuma sessão
implementa tarefa à mão fora do loop; na sessão, só ajuste de fila, spec, aprovação e configuração do loop.

Nada de código do app antes de aprovadas as etapas 1 a 3. As tarefas já saem no formato do devloop: `covers`,
`dependsOn`, `touches`, `areas`, testes primeiro, `done when`.

## Stack

- Expo SDK 54 (`expo@~54.0.38`), que traz React Native 0.81.5 e React 19.1.0. Não subir: o case exige RN 0.81
- TypeScript strict, sem `any`
- React Navigation 7, TanStack Query v5 (servidor), Zustand (local), Zod, Reanimated
- Jest, React Native Testing Library, MSW. GitHub Actions com lint, typecheck e testes
- Instalar com `npx expo install`, para respeitar as versões do SDK. De preferência bibliotecas que rodam no Expo
  Go; o que pedir build próprio (como o Sentry nativo) fica registrado no ADR

## Regras

- Teste primeiro: o commit do teste vem antes do commit da regra. Histórico real, sem squash
- Commits em português, um por passo real. O histórico publicado não é reescrito
- Regra de negócio em função pura, testável sem renderizar
- Toda resposta da API passa por Zod, inclusive as da IA. Missões do dia: estrutura e limites de negócio; se falhar,
  missões padrão. Dica: só o envelope (texto, tamanho máximo, id da questão), porque o conteúdo é revisado no lote
- Vale o servidor: otimista na tela, sem piscar na correção
- Dia do streak em America/Sao_Paulo, com data do servidor em UTC. O relógio do aparelho não conta
- `POST /answers` pode falhar depois de gravar: sempre com uuid v4 de idempotência
- Access token só em memória; refresh token no Keychain/Keystore (`expo-secure-store`); uma renovação por vez
- Nenhuma chave de IA no app. A dica só aparece depois de o aluno errar, como o PDF pede ("Dica ao errar")
- Gamificação inteira atrás de feature flag
- Error Boundary por tela, skeleton em vez de spinner, labels, toque de 48 dp, respeitar reduzir movimento

## Arquitetura do código

Os padrões aprovados estão em [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): camadas, pastas, SOLID, componentes,
theme, estado, erros, nomes e testes. O lint barra imports no sentido errado (`import/no-restricted-paths`) e cor ou
estilo solto fora de `src/theme`. Imports pelo alias `@/` (= `src/`).

Antes de fechar cada tarefa, além de lint, typecheck e testes, conferir (seção 10):

1. A regra nova está no domínio, sem React.
2. A tela usa só componentes de `src/ui` e tokens do theme.
3. Nenhuma feature importa o interior de outra.
4. Todo toque tem label e 48 dp.
5. Todo texto do aluno está em `pt-BR.ts`.

## Design

- Toda tela é extremamente fiel ao seu protótipo em `docs/prototype/` (print em `screens/`, fonte em `source/`,
  tabela no `README.md` de lá): estrutura, textos, cores, contornos, ícones e pixel art. Tarefa de tela só fica pronta
  com o lado a lado de `npm run screens` conferido; teste de funcionamento sozinho não basta
- Cores, medidas e fontes só pelos tokens de `design-system/tokens.json`, de preferência os `semantico.*`
- Todo token novo diz a origem: observado, aproximado ou derivado. Não inventar valor e chamar de observado
- Depois de mudar um token: `python3 design-system/generate_preview.py`
- Contorno preto e sombra dura só em pontos, streak, missões, conquistas e ranking
- Certo e errado sempre com ícone e texto. Cor de disciplina nunca nas alternativas
- Contraste mínimo: 4,5 no texto, 3 no texto grande e em contornos e ícones de interface. O gerador confere

## Registro e limites

- `AI_LOG.md` durante o trabalho: prompts principais, erros da IA e o que foi recusado. Só o que de fato aconteceu
- O `AI_LOG.md` não usa merge union: conflito nele se resolve à mão, guardando a estrutura da base;
  `scripts/ailog-merge.test.ts` confere
- `ADR.md` com até uma página, incluindo o motivo do Expo. Decisões de produto vão no ADR, não no AI_LOG
- Escopo: primeiro o MVP do `docs/REQUIREMENTS.md`. Extras (social, mapa, roupas, animações) ficam separados do núcleo
  e fora da entrega obrigatória; ver o README
- app.estuda.com tem bloqueio antirrobô: não contornar
- Fora do repo: logotipo, prints e PDF da Estuda.com, questões copiadas do site, dados pessoais, segredos
- Nomes de arquivo e de pasta em inglês (ex.: `docs/REQUIREMENTS.md`); o conteúdo fica em português
- Textos, documentação e respostas em português simples
