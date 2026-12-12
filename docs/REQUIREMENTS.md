# Requisitos do case

Resumo do PDF, para conferência. Entrega: segunda, 14/12/2026, às 11h (Brasília), respondendo a todos no e-mail.

## Stack
- [ ] React Native 0.81 (CLI), React 19, TypeScript strict sem `any`. Expo só com motivo no ADR (decidido: Expo SDK 54)
- [ ] React Navigation 7, TanStack Query v5 (servidor), Zustand (local)
- [ ] Zod em todas as respostas da API, inclusive as da IA
- [ ] Jest, React Native Testing Library, MSW. E2E com Maestro ou Detox é diferencial
- [ ] Reanimated a 60 fps
- [ ] GitHub Actions com lint, typecheck e testes

## Funcionalidades
- [ ] Bloco: 5 questões, timer regressivo, resposta na hora, próximo bloco pré-carregado
- [ ] Pontos: acerto 10; menos de 30 s, +5; streak ativo, ×1,2. Otimista, mas vale o servidor, sem a tela piscar
- [ ] Streak: segunda a sábado, domingo não quebra; dia em America/Sao_Paulo, datas do servidor em UTC; relógio do aparelho não cria nem salva streak
- [ ] Conquistas: primeiro bloco perfeito, 7 dias de streak, 100 questões; com animação, sem disparar duas vezes
- [ ] Ranking semanal: `page`, `perPage`, `total`; desempate explícito; posição do aluno sempre visível
- [ ] Offline: responde sem internet, fila local, sincroniza na volta, uuid v4 como chave de idempotência
- [ ] Gamificação inteira atrás de feature flag
- [ ] Freemium: 3 dicas de IA por dia. Premium: sem limite
- [ ] Access token de 1 h só em memória; refresh token no Keychain/Keystore; renovação silenciosa e única

## API mock, com falhas obrigatórias
- [ ] Payload em camelCase; erro com `code`, `message`, `fields`
- [ ] `POST /answers`: 500 em 10% das chamadas, depois de gravar
- [ ] `GET /ranking`: empates e mudança de posição entre páginas
- [ ] `POST /ai/hint`: streaming, às vezes timeout, às vezes JSON quebrado
- [ ] `GET /missions/today`: às vezes campo fora do schema ou meta impossível
- [ ] Token expirado: 401 no meio de um bloco

## IA no produto
- [ ] O app chama o backend, nunca o provedor; nenhuma chave no app
- [ ] Dica ao errar: só aparece depois de uma resposta errada e não entrega a resposta antes de o aluno responder;
  streaming cancelável; dica padrão se falhar
- [ ] Missões: saída da IA não confiável, Zod com limites de negócio, missões padrão se não passar
- [ ] Limite diário por plano no app e no servidor, com contador visível

## O que será observado
- [ ] TDD no histórico: commit do teste antes do commit da regra
- [ ] Regras em funções puras, testáveis sem renderizar
- [ ] Error Boundary por tela, pronto para o Sentry
- [ ] Skeleton em vez de spinner
- [ ] Labels, área de toque mínima, reduzir movimento
- [ ] Um comando para rodar; testes verdes no CI

## Entregáveis
- [ ] Repositório público com histórico real
- [ ] README.md, ADR.md (até uma página), AI_LOG.md com prompts, 3 ou mais erros da IA e o que foi recusado

## Defesa
- [ ] Demonstração ao vivo com modo offline e uma falha da IA; perguntas com o código aberto
