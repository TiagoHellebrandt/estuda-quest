# Estuda Quest: padrões de arquitetura do código

Estes padrões valem para todo código do Estuda Quest. O devloop só fecha uma tarefa se ela seguir este documento, e o lint barra o que der para barrar automaticamente.

- **Stack:** Expo SDK 54 (RN 0.81), TypeScript strict, React Navigation 7, TanStack Query v5, Zustand, Zod 4, Reanimated e MSW.
- **Ideia central:** regra de negócio pura no centro, telas finas por fora, e tudo que muda de fora (rede, relógio, armazenamento, erro) entra por interface injetada.

## 1. Camadas e direção das dependências

Cada camada só importa das camadas de dentro. O ESLint (`import/no-restricted-paths`) falha o CI se alguém importar no sentido errado.

| Camada | Pasta | Pode importar | Nunca importa |
| --- | --- | --- | --- |
| Domínio | `src/domain` | Só Zod e o próprio domínio | React, React Native, Expo, rede, armazenamento |
| Infraestrutura | `src/api`, `src/lib`, `src/store` | Domínio | Telas e componentes |
| Interface base | `src/ui`, `src/theme` | Theme e tipos do domínio | API, store, features |
| Funcionalidades | `src/features/<nome>` | Todas as anteriores | Outra feature diretamente |
| App | `src/app` | Tudo | Nada importa o app |

Uma feature que precisa de algo de outra usa o que estiver em `src/domain`, `src/api` ou `src/ui`, nunca o arquivo interno da outra feature.

## 2. Estrutura de pastas

```text
src/
  app/            App.tsx, providers, navegação (stacks, abas, modais)
  domain/         regras puras e schemas Zod, um arquivo por regra, teste ao lado
  api/            httpClient, hintStream, rotas e interfaces (ports)
  store/          Zustand: session, queue, celebrated, flags
  lib/            reportError, clock, uuid, storage, netInfo (adaptadores)
  theme/          tokens.ts, theme.ts, ThemeProvider, useTheme, makeStyles
  ui/             componentes base do design system
  content/        pt-BR.ts com todo texto mostrado ao aluno
  features/
    auth/ block/ hint/ ranking/ missions/ profile/ map/ social/ settings/
      screens/    telas da feature
      components/ componentes só dela
      hooks/      useX com a lógica de tela
mock/
  core/           banco em memória, relógio, falhas, hintLines
  msw.ts          handlers sobre o mock/core
```

## 3. SOLID na prática

- **S, uma responsabilidade:** a tela só monta a interface e chama hooks; a lógica de tela fica no hook; a regra de negócio fica no domínio; a chamada de rede fica na API. Arquivo passando de 200 linhas é sinal para dividir.
- **O, aberto para extensão:** conquistas, tipos de missão, falhas do mock e variantes de componente são listas ou mapas de configuração. Uma conquista nova é um item a mais na lista, sem mexer no `switch` de ninguém.
- **L, substituição:** o que tem duas implementações segue a mesma interface e troca sem o resto perceber: `HintSource` com `expo/fetch` ou com o `hintLines` do mock, `Clock` real ou falso nos testes, `Storage` com AsyncStorage ou em memória.
- **I, interfaces pequenas:** componente recebe só as props que usa, hook devolve só o que a tela precisa, e cada porta tem poucos métodos (`Clock.now()`, `Reporter.report()`).
- **D, depender de abstração:** features recebem `HttpClient`, `Clock`, `Storage`, `Reporter` e `HintSource` por um `ServicesProvider`, nunca importam o concreto. O teste troca tudo isso sem mock de módulo.

```ts
// src/app/ServicesProvider.tsx (forma, não código final)
export type Services = {
  http: HttpClient;
  clock: Clock;
  storage: Storage;
  reporter: Reporter;
  hints: HintSource;
};
export const useServices = () => useContext(ServicesContext);
```

## 4. Componentes

- **Componentes base (`src/ui`):** só recebem props e devolvem eventos. Não buscam dados, não leem store e não conhecem regra de negócio.
- **Componentes de feature:** combinam os componentes base para um caso da feature, como `QuestionCard`, `AlternativeButton`, `HintPanel`, `RankingRow` e `MissionCard`.
- **Telas:** chamam os hooks e tratam os quatro estados (carregando, erro, vazio, sem internet) com o mesmo componente `ScreenState`.
- **Variantes por prop:** `Button` com `variant: 'primary' | 'secondary' | 'ghost'`, e não três botões diferentes.
- **Acessibilidade embutida:** todo componente que recebe toque exige `accessibilityLabel` no tipo da prop, tem `accessibilityRole` e área mínima de 48 dp.

Lista inicial de `src/ui`: `Screen`, `Text`, `Button`, `IconButton`, `Card`, `Chip`, `Badge`, `Avatar`, `ProgressBar`, `Timer`, `AnimatedNumber`, `Skeleton`, `ScreenState`, `OfflineBanner`, `Toast`, `Sheet` e `EmptyState`.

## 5. Design system centralizado no theme

Toda cor, fonte, espaço, raio, sombra e duração de animação sai de um arquivo só, `src/theme/tokens.ts`. Nenhum componente escreve cor em hex ou número solto de espaçamento.

- **Tokens base:** paleta marinho, Inter (pesos 400, 500, 600 e 700), escala de espaço de 4 em 4, raios, sombras, durações e `touchTarget: 48`.
- **Tokens com significado:** `color.primary`, `color.surface`, `color.text`, `color.success`, `color.danger`, `color.warning` e `color.gameOutline` (o contorno que só aparece no jogo). Os componentes usam só estes.
- **Acesso:** `useTheme()` e `makeStyles(theme => ...)` para gerar o `StyleSheet`.
- **Lint:** `react-native/no-color-literals` e `react-native/no-inline-styles` ligados, com exceção só dentro de `src/theme`.
- **Modo escuro:** fora do escopo do case, mas os nomes com significado deixam trocar a paleta sem mexer nos componentes.

```ts
// src/theme/tokens.ts (forma, não valores finais)
export const tokens = {
  color: { primary: palette.navy700, surface: palette.white, text: palette.navy900 },
  space: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 },
  radius: { sm: 8, md: 12, lg: 20 },
  font: { family: 'Inter', size: { body: 16, title: 22 } },
  motion: { fast: 150, number: 300 },
  touchTarget: 48,
} as const;
```

Os valores finais vêm do design system já aprovado no repositório.

## 6. Estado e dados

- **Dado do servidor:** só TanStack Query (me, bloco, ranking, missões, flags).
- **Dado do aparelho:** Zustand em fatias pequenas: `session` (token em memória), `queue` (fila de respostas), `celebrated` (conquistas já animadas) e `flags` (último valor salvo).
- **Persistência:** só `queue`, `celebrated` e `flags` vão para o AsyncStorage; o refresh token vai para o SecureStore.
- **Regra:** nenhuma tela copia dado do TanStack para o Zustand nem o contrário.

## 7. Erros e efeitos

- **API:** toda resposta passa no schema Zod e todo erro vira `ApiError` com `code`, `message` e `fields`.
- **Sem try/catch espalhado:** o tratamento fica no cliente HTTP, nos hooks e no Error Boundary de cada rota.
- **Relatório:** tudo passa por `reporter.report()`, pronto para trocar pelo Sentry.
- **Efeitos:** animação e timer ficam em hooks próprios (`useCountdown`, `useAnimatedNumber`), não dentro das telas.

## 8. Nomes e estilo

- **Idioma:** código, nomes de arquivo e pastas em inglês; texto para o aluno em português, todo em `src/content/pt-BR.ts`.
- **Arquivos:** componente em `PascalCase.tsx`, hook em `useCamelCase.ts`, o resto em `camelCase.ts`, e o teste ao lado com `.test.ts` ou `.test.tsx`.
- **Exports:** só exports nomeados, menos o `App`.
- **Imports:** alias `@/` para `src/`.
- **Tipos:** `strict` ligado, sem `any`, sem `as` para calar erro, e tipos de API sempre vindos do `z.infer` dos schemas.
- **Commits:** Conventional Commits, mensagem em português, como no histórico atual.

## 9. Testes

- **Domínio:** teste unitário de função pura, sem renderizar nada.
- **Hooks:** `renderHook` do RNTL com MSW e relógio falso.
- **Telas:** RNTL buscando por papel e por label de acessibilidade, nunca por `testID` quando houver label.
- **Sem snapshot:** snapshot não prova comportamento e quebra a cada ajuste visual.
- **Ordem:** commit do teste falhando antes do commit do código, como o SDD já define.

## 10. Como o devloop confere

Antes de fechar cada tarefa, o devloop roda lint, typecheck e testes e confere esta lista:

1. A regra nova está no domínio, sem React.
2. A tela usa só componentes de `src/ui` e tokens do theme.
3. Nenhuma feature importa o interior de outra.
4. Todo toque tem label e 48 dp.
5. Todo texto do aluno está em `pt-BR.ts`.
