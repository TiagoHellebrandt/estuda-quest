# ADR: decisões do Estuda Quest

Decisões de 11 e 12/12/2026. As de 1 a 7 são o núcleo pedido pelo case; as extras ficam no fim, fora da entrega
obrigatória ([README](README.md)). Design system aprovado à parte, em [design-system/](design-system/README.md).

## 1. Expo SDK 54 em vez do React Native CLI

**Decisão:** Expo SDK 54 (`expo@~54.0.38`), que traz o React Native 0.81.5 exigido pelo case, com React 19.1.0.
**Motivo (do Tiago):** testar mais fácil no celular e lançar atualização sem passar pela loja (EAS Update).
**Custo:** o Expo Go só roda os módulos nativos que já traz; fora deles, e para erros nativos no Sentry, é preciso
build próprio. O EAS Update não entrega mudança nativa. O teste é no Android pelo Expo Go; no iPhone, o Expo Go da loja
só abre o SDK mais recente, então lá vale um build de desenvolvimento.

## 2. Fórmula de pontos

Acerto vale 10; menos de 30 s, +5; com streak ativo, o total vezes 1,2 (decisão aprovada): `(10 + 5) × 1,2 = 18`. O multiplicador vem
por último, então os valores possíveis são 10, 12, 15 e 18. Função pura, igual no app (pontos otimistas) e no mock
(pontos que valem); se divergir, a tela troca para o valor do servidor sem piscar.

## 3. Desempate do ranking

Mesma pontuação na semana: fica na frente quem chegou nela primeiro (horário do servidor da última resposta que
somou pontos); se ainda empatar, o id do aluno. A ordem é estável entre páginas, e a linha do próprio aluno vem num
campo à parte da resposta, para ficar visível em qualquer página.

## 4. Fila offline

Sem internet, a resposta entra numa fila salva no aparelho (AsyncStorage, que roda no Expo Go), com um uuid v4 criado
na hora de responder. Na volta da conexão, a fila sai em ordem. Se o `POST /answers` der 500 depois de gravar, o
reenvio usa o mesmo uuid e o servidor ignora a duplicata. Até o servidor confirmar, os pontos aparecem como pendentes.

## 5. API mock

MSW dentro do app, com os mesmos handlers no Jest: um comando só para rodar (`npx expo start`), sem servidor à parte.
As falhas do PDF (500 em 10% depois de gravar, 401 no meio do bloco, empates, timeout e JSON quebrado na dica, missão
fora do schema) ficam nos handlers. **Risco:** confirmar na spec que o MSW intercepta o `expo/fetch`; se não
interceptar, a dica em streaming ganha um mock próprio na mesma camada de API.

## 6. Dica de IA: pré-gerada em lote, servida em streaming

**Decisão:** uma dica por alternativa errada de cada questão, gerada em lote e revisada antes de ir ao ar: uma segunda
IA confere que a dica não entrega a resposta. **Motivo:** custo menor e mais confiabilidade que a dica em tempo real.
Só aparece depois de o aluno errar ("Dica ao errar"), com a dica da alternativa marcada. Chega em streaming pelo
`expo/fetch`, com cancelamento por `AbortController`; timeout ou JSON quebrado mostram a dica padrão. Freemium: 3 por
dia, com contador visível e conferido no servidor; Premium sem limite.

## 7. Onde o Zod valida

Toda resposta da API passa pelo Zod. Missões do dia, que chegam da IA na hora: estrutura e limites de negócio; se
falhar, missões padrão. Dica: só o envelope (texto, tamanho máximo, id da questão), porque o conteúdo foi revisado no
lote.

## Extras, fora da entrega obrigatória

- **Anti-cola:** se o aluno sai do app durante a questão, o cronômetro continua, a questão perde o bônus de rapidez,
  aparece um aviso neutro, sem acusar, e o servidor registra o evento.
- **Nível e roupas:** 7 roupas, uma por nível do 2 ao 8, as bloqueadas em sombra. Para passar do nível N ao seguinte,
  (N + 1) × 100 de XP; acerto dá +10 XP e missão de +40 a +60. O XP é separado dos pontos do ranking. Novas roupas
  podem vir em versões futuras do app ou pelo back-end.
- **Mapa em grade:** visto de cima, com trilhas retas, para a caminhada em 4 direções ficar natural.
- **Privacidade no social:** com alunos menores, o social esbarra no ECA Digital (Lei 15.211/2025). Verificar a idade
  por API (por exemplo, Didit) foi descartado: cortaria o público jovem e tem custo. Fica seguro pelo desenho: só
  apelido e personagem, sem foto, e reações prontas em vez de chat. Próximos passos, não implementados: grupos por
  turma, controle dos pais, denunciar e bloquear, filtro de apelidos.
