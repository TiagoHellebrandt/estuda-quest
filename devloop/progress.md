# Progress

## Codebase Patterns

(General, reusable patterns found while building this feature. Agents read this section first.)

---

## F01-T01 (2026-12-12)

- Projeto Expo SDK 54 (expo ~54.0.38, RN 0.81.5, React 19.1.0), jest-expo, RNTL 14, ESLint 9 flat com eslint-config-expo ~10 e no-explicit-any, Prettier.
- Gates: typecheck, lint e unit verdes.
- Padrão: instalar pacotes do SDK com `npx expo install`; ele grava em `dependencies`, então mover ferramentas de teste e lint para `devDependencies`.
