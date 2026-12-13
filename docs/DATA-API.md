# Estuda Quest: dados, API simulada e escopo

O app fala com 12 rotas simuladas, que rodam dentro do próprio app, sem servidor, e um núcleo único de regras puras, usado pelo app (pontos otimistas) e pelo mock (valor final). Só ficam de fora o backend real, a chamada a um provedor de IA e o pagamento. Entrega em 14/12/2026 às 11h.

## Arquitetura do mock

Decisão aprovada: as regras ficam num núcleo de funções puras, e o mock e o app chamam esse mesmo núcleo. Assim o app calcula os pontos otimistas com a mesma conta que o servidor usa para decidir o valor final.

| Peça | O que é | Quem usa |
| --- | --- | --- |
| `src/domain` | Regras puras (pontos, streak, conquistas, ranking, missões, nível, fila) e todos os schemas Zod | App, mock e testes |
| `mock/core` | Banco em memória, relógio do servidor e injetor de falhas com semente fixa | As duas portas abaixo |
| `mock/msw.ts` | Handlers MSW que chamam o `mock/core`, os mesmos no app e no Jest | App (msw/native) e Jest, que o PDF exige |
| `src/api/hintStream.ts` | Porta da dica: lê a resposta com `expo/fetch`; se o MSW não interceptar o `expo/fetch`, chama direto o gerador `hintLines` do `mock/core` | App, só na dica |
| `src/api` | Cliente HTTP: `fetch` injetável, valida toda resposta com Zod, renova o token uma vez só | App |

Decisão do Tiago (11 e 12/12): sem servidor nem back-end. O mock é o MSW rodando dentro do app (`msw/native`), com os mesmos handlers do Jest, como está na decisão 5 do ADR. Os handlers só repassam para o `mock/core`, que guarda o banco em memória, o relógio e as falhas.

A dica chega com `expo/fetch`, que lê a resposta em pedaços, e o MSW dentro do app responde com um `ReadableStream` de linhas NDJSON. O risco do ADR vale aqui: o `expo/fetch` é uma implementação própria do Expo, separada do `fetch` global que o MSW intercepta, então é provável que o MSW não o veja. Nesse caso, a porta da dica (`src/api/hintStream.ts`) chama direto o gerador `hintLines` do `mock/core`, na mesma camada de API, e o resto do app não muda.

**Por que Expo (decisão aprovada em 12/12):** o Tiago sempre trabalhou com o React Native CLI e sabe usá-lo (é a base do app da Estuda.com); escolher o Expo é decisão consciente. O `npx expo prebuild` (geração nativa contínua) cria as pastas `android/` e `ios/` com acesso total quando o projeto precisar, e dá para mexer nelas ou usar config plugins, então ele não fica preso ao Expo; o antigo `expo eject` saiu da ferramenta e foi trocado pelo prebuild. Além disso: atualização pelo EAS Update sem passar pela loja, teste no celular na hora pelo Expo Go com QR Code, sem compilar tudo, e a documentação oficial do React Native recomenda começar apps novos com um framework como o Expo. Custo aceito: o projeto depende do ecossistema e das versões do Expo, e alguns módulos nativos pedem um development build no lugar do Expo Go. Se o time preferir o CLI, ele trabalha com ele sem problema.

- **Um comando:** `npx expo start` abre o app com o MSW já ligado dentro dele, sem endereço nem rede para configurar.
- **Painel de falhas:** um menu de desenvolvedor escondido (toque longo no logo) liga e desliga cada falha do mock na hora, inclusive "Simular sem internet". Na defesa o Tiago mostra a falha quando quiser, sem esperar os 10%.
- **Offline de verdade sem servidor:** com o MSW dentro do app, a requisição não sai do aparelho, então o modo avião sozinho não derruba nada. Por isso um handler geral consulta o NetInfo e, sem rede, responde `HttpResponse.error()`, que o app recebe igual a uma rede caída. Assim a fila, a faixa "Sem internet" e o retry rodam como rodariam com um servidor.

### Como a dica aparece no mock dentro do app

As dicas continuam pré-escritas, uma por alternativa errada, como o Tiago decidiu. O PDF não avalia de onde vem o texto: ele avalia como o app lida com streaming, cancelamento, timeout e JSON quebrado. Tudo isso é comportamento do transporte, então o mock faz cada caso acontecer de verdade dentro do app.

```ts
// mock/core/hint.ts: gera as linhas NDJSON que o app lê
export async function* hintLines(req: HintRequest, ctx: MockCtx, signal: AbortSignal) {
  const fault = ctx.faults.roll('POST /ai/hint');        // 'ok' | 'stall' | 'brokenJson', semente fixa
  if (!canRequestHint(ctx.db.quota(ctx.userId))) throw new MockHttpError(429, 'HINT_LIMIT_REACHED');
  if (fault === 'stall') await sleep(60_000, signal);    // nada chega: o app desiste em 5 s
  const quota = ctx.db.takeHint(ctx.userId);             // a cota conta no start
  yield JSON.stringify({ type: 'start', hintId: uuid(), quota });
  const pieces = chunk(ctx.db.hintFor(req.questionId, req.alternativeId), 24);
  for (const [i, text] of pieces.entries()) {
    await sleep(ctx.rng.between(60, 180), signal);       // o botão Parar aborta aqui
    if (fault === 'brokenJson' && i === 2) {
      ctx.db.refundHint(ctx.userId);                     // falhou depois do start: devolve a dica
      yield '{"type":"delta","text":"faltou fechar';
      return;
    }
    yield JSON.stringify({ type: 'delta', text });
  }
  yield JSON.stringify({ type: 'end' });
}
```

- Streaming: o cliente (src/api/hintStream.ts) lê linha por linha, valida cada uma com HintChunk e vai mostrando o texto. É o mesmo código que leria um backend real.
- Cancelar: o botão Parar chama abort(), o gerador para no próximo sleep e a dica não fica pela metade na tela.
- Timeout: o relógio é do cliente, 5 s sem nenhuma linha ou 20 s no total. No caso stall nada chega, o cliente aborta e mostra a dica padrão.
- JSON quebrado: a linha não passa no JSON.parse ou no HintChunk. O cliente corta a leitura, descarta o pedaço parcial, mostra a dica padrão e chama reportError.
- Limite: sem cota, o mock devolve 429 HINT_LIMIT_REACHED. O app já esconde o botão antes, então o 429 só aparece se o contador for burlado.
- Testes e defesa: os mesmos casos rodam no Jest com o MSW devolvendo um ReadableStream das mesmas linhas, e na defesa o Tiago força cada um pelo painel de falhas.

## Convenções da API

Todo payload é camelCase, toda data é UTC com `Z`, e todo erro tem `code`, `message` e `fields`. Os nomes no código ficam em inglês (decisão aprovada); o texto para o aluno fica em português.

- **Erro:** `{ code: 'HINT_LIMIT_REACHED', message: 'Você usou as 3 dicas de hoje', fields: {} }`. `fields` leva os campos inválidos em erros 422.
- **Datas:** o servidor manda instantes em UTC (`2026-12-11T22:30:00Z`) e `serverTime` nas respostas que mexem com dia. Dia de streak, cota de dicas e missões é o dia de America/Sao_Paulo, calculado sempre a partir do horário do servidor, nunca do relógio do aparelho.
- **Autenticação:** `Authorization: Bearer <accessToken>`. Access token de 1 h só em memória (Zustand sem persistência). Refresh token no `expo-secure-store`. Refresh rotativo: cada renovação devolve um par novo.
- **Validação:** o cliente passa toda resposta por `schema.parse`. Falhou: a tela mostra o estado de erro com "Tentar de novo" e o erro vai para o `reportError` (pronto para o Sentry). Nas missões e na dica a falha não vira erro na tela: vira o conteúdo padrão.
- **Idempotência:** `POST /answers` leva `answerId` (uuid v4 gerado no aparelho). Repetir o mesmo `answerId` devolve o resultado já gravado com `replayed: true`, sem somar de novo.

```ts
import { z } from 'zod'; // Zod 4

export const IsoUtc = z.iso.datetime();      // só aceita UTC com Z
export const LocalDay = z.iso.date();         // '2026-12-11', dia em São Paulo
export const Id = z.uuid();

export const ApiError = z.object({
  code: z.string().regex(/^[A-Z_]+$/),
  message: z.string().max(200),
  fields: z.record(z.string(), z.array(z.string())).default({}),
});
```

## Entidades e schemas Zod

O servidor é a fonte da verdade de tudo que vale ponto; o aparelho só cria a resposta e guarda o que precisa para funcionar offline.

| Entidade | Para quê | No app fica em |
| --- | --- | --- |
| User e Avatar | Nome, personagem e plano | TanStack (`GET /me`) |
| Tokens | Sessão | Access em memória; refresh no SecureStore |
| Block e Question | 5 questões com gabarito e tempo | TanStack; bloco atual e próximo salvos para offline |
| Answer | Resposta com `answerId` | Fila Zustand persistida até o servidor confirmar |
| Points e Totals | Pontos da resposta e totais | TanStack mais deltas pendentes |
| Streak | Sequência diária | TanStack, só exibe o que o servidor mandou |
| Achievement | 3 conquistas | TanStack mais lista "já celebradas" persistida |
| RankingItem | Posição na semana | TanStack (`useInfiniteQuery`) |
| Mission | 3 missões do dia, saída de IA não confiável | TanStack; missões padrão fixas no app |
| XP, nível e roupas | Nível no perfil, uma roupa por nível | `GET /me`; catálogo de roupas fixo no app |
| HintQuota | Dicas usadas hoje e limite | `GET /me` e o início de cada dica |
| Flags | Gamificação ligada ou desligada | Persistida, vale o último valor |

Decisão aprovada: o bloco já vem com `correctAlternativeId`, porque sem o gabarito no aparelho o aluno offline não vê a resposta na hora. Quem decide os pontos continua sendo o servidor, que confere a alternativa de novo.

```ts
export const Plan = z.enum(['freemium', 'premium']);
export const Subject = z.enum(['quimica', 'fisica', 'matematica', 'biologia', 'portugues']);

export const Avatar = z.object({
  skinTone: z.int().min(0).max(5),
  hairStyle: z.int().min(0).max(7),
  hairColor: z.int().min(0).max(5),
  equippedItemIds: z.array(z.string()).max(4),
});

export const User = z.object({
  id: Id,
  displayName: z.string().min(2).max(30),
  avatar: Avatar,
  plan: Plan,
});

export const Tokens = z.object({
  accessToken: z.string().min(20),
  accessTokenExpiresAt: IsoUtc, // emitido com 1 h
  refreshToken: z.string().min(20),
});

export const Alternative = z.object({
  id: z.string(),
  label: z.enum(['A', 'B', 'C', 'D', 'E']),
  text: z.string().min(1).max(500),
});

export const Question = z.object({
  id: Id,
  subject: Subject,
  statement: z.string().min(1).max(1500),
  alternatives: z.array(Alternative).min(4).max(5),
  correctAlternativeId: z.string(),
  difficulty: z.enum(['easy', 'medium', 'hard']), // aprovado em 12/12
  timeLimitSec: z.int().min(15).max(300), // 45, 60 ou 90 s pela dificuldade
}).refine(q => q.alternatives.some(a => a.id === q.correctAlternativeId),
  { message: 'gabarito fora das alternativas' });

export const Block = z.object({
  id: Id,
  index: z.int().min(1), // número do baú no mapa
  subject: Subject,
  questions: z.array(Question).length(5),
});

export const Points = z.object({
  base: z.int(),            // 0 ou 10
  speedBonus: z.int(),      // 0 ou 5
  multiplier: z.number(),   // 1 ou 1.2
  total: z.int().min(0),
});

export const Streak = z.object({
  current: z.int().min(0),
  todayCounted: z.boolean(),
  activeForMultiplier: z.boolean(),
});

export const AchievementCode = z.enum(['FIRST_PERFECT_BLOCK', 'STREAK_7', 'QUESTIONS_100']);
export const Achievement = z.object({ code: AchievementCode, unlockedAt: IsoUtc });

export const HintQuota = z.object({
  used: z.int().min(0),
  limit: z.int().positive().nullable(), // null = Premium, sem limite
  resetsAt: IsoUtc,                     // meia-noite de São Paulo, em UTC
});

export const TodayStats = z.object({
  day: LocalDay,
  answered: z.int().min(0),
  correct: z.int().min(0),
  fastCorrect: z.int().min(0),
  blocksCompleted: z.int().min(0),
});

export const Progress = z.object({
  totalPoints: z.int().min(0),
  weekPoints: z.int().min(0),
  questionsAnswered: z.int().min(0),
  blocksCompleted: z.int().min(0), // define quais baús do mapa estão abertos
  streak: Streak,
  achievements: z.array(Achievement),
  xp: z.int().min(0),
  level: z.int().min(1),
  unlockedItemIds: z.array(z.string()),
  today: TodayStats,
});

export const Flags = z.object({ gamification: z.boolean() });
```

## Endpoints

São 12 rotas principais e 7 extras para a parte social; as 5 que o PDF nomeia estão marcadas com ★.

| Rota | Request | Response | Erros |
| --- | --- | --- | --- |
| `POST /auth/login` | `LoginRequest` | `LoginResponse` | 401 `INVALID_CREDENTIALS`, 422 |
| ★ `POST /auth/refresh` | `RefreshRequest` | `Tokens` (par novo) | 401 `REFRESH_INVALID` |
| `POST /auth/logout` | `RefreshRequest` | 204 | nenhum |
| `GET /me` | nada | `MeResponse` | 401 `TOKEN_EXPIRED` |
| `GET /flags` | nada | `Flags` | 401 |
| `GET /blocks/next?afterBlockId=` | query | `Block` | 404 `NO_MORE_BLOCKS` |
| ★ `POST /answers` | `AnswerRequest` | `AnswerResponse` | 500 `INTERNAL_ERROR`, 401, 409 `ANSWER_CONFLICT`, 422 |
| ★ `GET /ranking?page=&perPage=` | query | `RankingResponse` | 422 se `perPage` passar de 50 |
| ★ `POST /ai/hint` | `HintRequest` | NDJSON com `HintChunk` | 429 `HINT_LIMIT_REACHED`, 409 `HINT_NOT_ALLOWED`, timeout, JSON quebrado |
| ★ `GET /missions/today` | nada | `MissionsToday` | campo fora do schema, meta impossível |
| `POST /missions/claim` | `ClaimRequest` | `ClaimResponse` | 409 `MISSION_NOT_DONE` |
| `PUT /me/avatar` | `Avatar` | `User` | 422 se a roupa ainda está bloqueada |
| Extra: `GET /users?query=&page=&perPage=` | query | lista paginada de alunos | 422 |
| Extra: `GET /users/:id` | nada | perfil público, com `followers` e `followingCount` | 404 |
| Extra: `PUT` e `DELETE /users/:id/follow` | nada | `{ following: boolean }` | 404 |
| Extra: `GET /me/following` | query | lista paginada | nenhum |
| Extra: `GET /me/followers` | query | lista paginada | nenhum |
| Extra: `GET /users/:id/followers` e `GET /users/:id/following` | query | lista paginada | 404 |

Só no mock: o painel de desenvolvedor liga e desliga cada falha chamando `faults.set()` do `mock/core`, dentro do app; não existe rota para isso.

`409 ANSWER_CONFLICT` aparece quando o mesmo `answerId` volta com outra alternativa; isso indica bug no app, então a resposta sai da fila e vai para o `reportError`.

```ts
// auth
export const LoginRequest = z.object({ email: z.email(), password: z.string().min(8) });
export const LoginResponse = Tokens.extend({ user: User });
export const RefreshRequest = z.object({ refreshToken: z.string() });

// perfil e progresso
export const MeResponse = z.object({
  user: User,
  progress: Progress,
  hintQuota: HintQuota,
  serverTime: IsoUtc,
});

// respostas
export const AnswerRequest = z.object({
  answerId: z.uuidv4(),            // chave de idempotência, gerada no aparelho
  blockId: Id,
  questionId: Id,
  alternativeId: z.string(),
  elapsedMs: z.int().min(0).max(300_000), // relógio monótono do app
  answeredAtClient: IsoUtc,        // só uma pista: o servidor limita (ver regras)
  leftAppDuringQuestion: z.boolean().default(false),
});

export const AnswerResponse = z.object({
  answerId: z.uuidv4(),
  replayed: z.boolean(),           // true = já estava gravada, nada somou de novo
  correct: z.boolean(),
  correctAlternativeId: z.string(),
  points: Points,
  totals: z.object({
    totalPoints: z.int().min(0),
    weekPoints: z.int().min(0),
    questionsAnswered: z.int().min(0), // também serve de versão dos totais
  }),
  streak: Streak,
  newAchievements: z.array(Achievement),
  serverTime: IsoUtc,
});

// ranking
export const RankingQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(5).max(50).default(20),
});

export const RankingItem = z.object({
  position: z.int().min(1),        // sem posição dividida
  userId: Id,
  displayName: z.string(),
  avatar: Avatar,
  weekPoints: z.int().min(0),
  reachedAt: IsoUtc,               // quando chegou nesses pontos (horário do servidor)
});

export const RankingResponse = z.object({
  week: z.object({ startsAt: IsoUtc, endsAt: IsoUtc }), // segunda 00h de SP = 03:00Z
  page: z.int().min(1),
  perPage: z.int(),
  total: z.int().min(0),
  items: z.array(RankingItem).max(50),
  me: RankingItem.nullable(),      // null = ainda sem pontos na semana
});

// dica da IA: application/x-ndjson, uma linha JSON por pedaço
export const HintRequest = z.object({
  questionId: Id,
  alternativeId: z.string(),       // a alternativa errada que o aluno marcou
  answerId: z.uuidv4(),            // a dica só existe depois da resposta
});

export const HINT_MAX_CHARS = 600;
export const HintChunk = z.discriminatedUnion('type', [
  z.object({ type: z.literal('start'), hintId: z.string(), quota: HintQuota }),
  z.object({ type: z.literal('delta'), text: z.string().min(1).max(200) }),
  z.object({ type: z.literal('end') }),
]);

// missões: saída de IA, schema estrito com limites de negócio
export const MissionKind = z.enum(['ANSWER_QUESTIONS', 'CORRECT_ANSWERS', 'FAST_CORRECT', 'COMPLETE_BLOCKS']);
export const TARGET_LIMITS = {
  ANSWER_QUESTIONS: [5, 40],
  CORRECT_ANSWERS: [3, 30],
  FAST_CORRECT: [1, 15],
  COMPLETE_BLOCKS: [1, 4],
} as const;

export const Mission = z.strictObject({
  id: z.string().min(1).max(40),
  kind: MissionKind,
  title: z.string().min(3).max(60),
  target: z.int(),
  rewardXp: z.int().min(10).max(100),
}).refine(m => m.target >= TARGET_LIMITS[m.kind][0] && m.target <= TARGET_LIMITS[m.kind][1],
  { message: 'meta impossível', path: ['target'] });

export const MissionsToday = z.strictObject({
  day: LocalDay,
  missions: z.array(Mission).length(3),
}).refine(r => new Set(r.missions.map(m => m.id)).size === 3, { message: 'missões repetidas' });

export const ClaimRequest = z.object({ day: LocalDay, missionId: z.string() });
export const ClaimResponse = z.object({
  xpGained: z.int().min(0),
  xp: z.int().min(0),
  level: z.int().min(1),
  newItemId: z.string().nullable(), // roupa liberada ao subir de nível
  alreadyClaimed: z.boolean(),
});
```

As missões não trazem progresso: o app calcula o progresso a partir de `progress.today`, e o servidor confere de novo no `POST /missions/claim`. Assim a IA só define a meta e nunca decide quanto XP alguém ganhou.

## Falhas simuladas e reação do app

Cada falha do PDF tem um sorteio com semente fixa no mock e uma chave no painel de falhas, e cada reação do app tem um teste com MSW.

| Falha do PDF | Como o mock faz | Como o app reage | Teste que prova |
| --- | --- | --- | --- |
| `POST /answers` responde 500 em 10% depois de gravar | Grava a resposta, sorteia, devolve 500 `INTERNAL_ERROR` | A resposta fica na fila e volta com o mesmo `answerId` (espera 1 s, 2 s, 4 s, até 30 s). O servidor devolve o resultado guardado com `replayed: true` | 500 seguido de retry: o total sobe uma vez só |
| `GET /ranking` devolve empates | Alunos com os mesmos pontos | Ordem por pontos, depois quem chegou primeiro (`reachedAt`), depois `userId`. Sem posição dividida | Função de comparação com casos de empate |
| `GET /ranking` muda de posição entre páginas | Entre a página 1 e a 2 um aluno ganha pontos | Junta as páginas sem repetir aluno (vale a versão mais nova). Sua linha vem fixa do campo `me`. Puxar para atualizar recomeça da página 1 | Aluno repetido entre páginas aparece uma vez |
| `POST /ai/hint` estoura o tempo | Para de mandar pedaços | `AbortController`: 5 s sem nenhum pedaço ou 20 s no total cancelam e mostram a dica padrão | Stream parado vira dica padrão |
| `POST /ai/hint` devolve JSON quebrado | Uma linha do NDJSON sai inválida | `JSON.parse` ou o Zod falha, o stream é cortado e o texto parcial é trocado pela dica padrão | Linha inválida vira dica padrão |
| `GET /missions/today` traz campo fora do schema | Acrescenta um campo, por exemplo `bonusCoins` | `strictObject` reprova e o app mostra as missões padrão, sem mensagem de erro para o aluno; vai um aviso para o `reportError` | Campo extra vira missões padrão |
| `GET /missions/today` traz meta impossível | `target` 500 ou negativo | O `refine` dos limites reprova e entram as missões padrão | Meta fora do limite vira missões padrão |
| Token expirado devolve 401 no meio do bloco | Na 3ª resposta do bloco o token passa a valer como vencido | As chamadas que falham juntas (resposta e pré-carga do próximo bloco) esperam a mesma renovação e repetem uma vez. Se o refresh falhar, vai para o login e a fila continua salva | Duas chamadas com 401: o refresh roda uma vez |

Duas falhas que o PDF não lista, mas que aparecem na defesa: a rede caindo (o app enfileira e mostra a faixa "Sem internet") e o limite de dicas (o botão some e aparece o contador "3 de 3 dicas hoje" com o link para o Plano, sem chamar o servidor).

## Regras de negócio como funções puras

Toda regra que dá ponto, streak, conquista ou posição é uma função pura em `src/domain`, testada sem renderizar nada; cada uma ganha o commit do teste antes do commit da regra.

Decisões aprovadas nesta parte:

- **Dia que conta para a streak:** pelo menos 1 resposta num dia de segunda a sábado. Domingo não conta nem quebra.
- **Streak ativo para o ×1,2:** o aluno já vinha de pelo menos 1 dia válido antes de hoje. No primeiro dia não multiplica.
- **Multiplicador:** vale sobre o total, bônus incluso: 10 vira 12 e 15 vira 18. "Menos de 30 s" é estrito (29.999 ms ganha, 30.000 não).
- **Fuso:** São Paulo como UTC−3 fixo, porque o Brasil está sem horário de verão desde 2019. Evita depender do suporte de fuso do `Intl` no Hermes (vale conferir). Se voltar o horário de verão, troca uma função só.
- **Hora da resposta offline:** o servidor aceita a hora do aparelho só entre o último contato que ele teve com o aluno e o momento em que a resposta chegou. Adiantar ou atrasar o relógio não cria nem salva streak fora dessa janela.
- **Cota de dicas:** conta quando o servidor manda o `start`, junto com a checagem do limite. Se o servidor falhar depois disso, ele devolve a dica. A dica padrão nunca conta.
- **Sair do app na questão (anti-cola, aprovado pelo Tiago em 11/12):** o tempo continua correndo, a questão perde o bônus de rapidez e o servidor guarda `leftAppDuringQuestion`.
- **Timer por dificuldade (aprovado em 12/12):** cada questão traz difficulty e o timeLimitSec que vem dela: fácil 45 s, média 60 s e difícil 90 s (ajustáveis). Quando o timer zera, a questão conta como errada, o app mostra o gabarito e libera a dica. O bônus de rapidez continua em menos de 30 s, como o PDF pede.
- **Tempo que vale para o bônus (aprovado em 12/12):** o servidor aceita o tempo medido no celular só até o limite do timer da questão (clampElapsedMs). Um celular adulterado ainda pode mentir dentro desse limite, e o ADR registra isso como limite conhecido.
- **Semana do ranking (aprovado em 12/12):** de segunda 00h a domingo 23h59, no horário de São Paulo (weekStart). Os pontos de domingo contam no ranking, mesmo que domingo não conte para a streak.

```ts
// tempo e dias
const SP_OFFSET_MS = -3 * 60 * 60 * 1000;
export const localDay = (utc: string): string =>
  new Date(Date.parse(utc) + SP_OFFSET_MS).toISOString().slice(0, 10);
const isSunday = (day: string) => new Date(`${day}T12:00:00Z`).getUTCDay() === 0;
const prevDay = (day: string) => {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
};

// pontos
export function calculatePoints(i: {
  correct: boolean; elapsedMs: number; timeLimitMs: number; streakActive: boolean; leftApp: boolean;
}): Points {
  const timedOut = i.elapsedMs >= i.timeLimitMs; // timer zerou: conta como errada
  if (!i.correct || timedOut) return { base: 0, speedBonus: 0, multiplier: 1, total: 0 };
  const speedBonus = i.elapsedMs < 30_000 && !i.leftApp ? 5 : 0;
  const multiplier = i.streakActive ? 1.2 : 1;
  return { base: 10, speedBonus, multiplier, total: Math.round((10 + speedBonus) * multiplier) };
}

// streak: activeDays são dias de São Paulo com resposta, vindos do servidor
export function computeStreak(activeDays: ReadonlySet<string>, today: string): Streak {
  const todayCounted = !isSunday(today) && activeDays.has(today);
  let day = todayCounted ? today : prevDay(today); // hoje ainda pode contar até 23h59
  let current = 0;
  for (;;) {
    if (isSunday(day)) { day = prevDay(day); continue; }
    if (!activeDays.has(day)) break;
    current += 1;
    day = prevDay(day);
  }
  const before = todayCounted ? current - 1 : current;
  return { current, todayCounted, activeForMultiplier: before >= 1 };
}

// tempo da questão: o servidor aceita o tempo do celular só até o limite do timer
export const clampElapsedMs = (clientMs: number, timeLimitMs: number) =>
  Math.min(Math.max(clientMs, 0), timeLimitMs);

// semana do ranking: segunda 00h a domingo 23h59 em São Paulo (dia local AAAA-MM-DD)
export function weekStart(day: string): string {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

// hora da resposta: o relógio do aparelho só posiciona dentro da janela conhecida
export function resolveAnswerInstant(clientAt: string, lastContactAt: string, receivedAt: string): string {
  const t = Math.min(Math.max(Date.parse(clientAt), Date.parse(lastContactAt)), Date.parse(receivedAt));
  return new Date(t).toISOString();
}

// conquistas: devolve só as novas, nunca repete
export function newAchievements(
  s: { perfectBlocks: number; streakCurrent: number; questionsAnswered: number },
  unlocked: ReadonlySet<AchievementCode>,
): AchievementCode[] {
  const earned: AchievementCode[] = [];
  if (s.perfectBlocks >= 1) earned.push('FIRST_PERFECT_BLOCK');
  if (s.streakCurrent >= 7) earned.push('STREAK_7');
  if (s.questionsAnswered >= 100) earned.push('QUESTIONS_100');
  return earned.filter(c => !unlocked.has(c));
}

// ranking
export function compareRanking(a: RankingItem, b: RankingItem): number {
  return b.weekPoints - a.weekPoints
    || Date.parse(a.reachedAt) - Date.parse(b.reachedAt)
    || a.userId.localeCompare(b.userId);
}
export function mergeRankingPages(pages: readonly (readonly RankingItem[])[]): RankingItem[] {
  const byUser = new Map<string, RankingItem>();
  for (const page of pages) for (const item of page) byUser.set(item.userId, item); // a mais nova vence
  return [...byUser.values()].sort(compareRanking);
}

// missões
export function pickMissions(raw: unknown, today: string): { missions: Mission[]; source: 'server' | 'default' } {
  const r = MissionsToday.safeParse(raw);
  return r.success && r.data.day === today
    ? { missions: r.data.missions, source: 'server' }
    : { missions: DEFAULT_MISSIONS, source: 'default' };
}
export function missionProgress(m: Mission, t: TodayStats): { value: number; done: boolean } {
  const v = { ANSWER_QUESTIONS: t.answered, CORRECT_ANSWERS: t.correct,
    FAST_CORRECT: t.fastCorrect, COMPLETE_BLOCKS: t.blocksCompleted }[m.kind];
  return { value: Math.min(v, m.target), done: v >= m.target };
}

// nível e roupas: uma roupa por nível até acabar a coleção
// do nível N para o N + 1: (N + 1) × 100 XP (aprovado em 11/12)
export const xpToNext = (level: number) => (level + 1) * 100;
export function levelFromXp(xp: number): number {
  let level = 1;
  while (xp >= xpToNext(level)) { xp -= xpToNext(level); level++; }
  return level;
}
export const unlockedItems = (level: number, catalog: readonly { id: string; level: number }[]) =>
  catalog.filter(i => i.level <= level).map(i => i.id);

// dicas
export const canRequestHint = (q: HintQuota) => q.limit === null || q.used < q.limit;

// pontos na tela
export const displayedTotal = (confirmed: number, pending: Readonly<Record<string, number>>) =>
  confirmed + Object.values(pending).reduce((a, b) => a + b, 0);
export const isNewerTotals = (incoming: { questionsAnswered: number }, current: { questionsAnswered: number }) =>
  incoming.questionsAnswered >= current.questionsAnswered;

// fila
export const nextRetryDelayMs = (attempt: number) => Math.min(30_000, 1_000 * 2 ** attempt);
```

A renovação única do token não é pura, mas cabe em quatro linhas e tem teste próprio:

```ts
let refreshing: Promise<Tokens> | null = null;
export function refreshOnce(doRefresh: () => Promise<Tokens>): Promise<Tokens> {
  refreshing ??= doRefresh().finally(() => { refreshing = null; });
  return refreshing;
}
```

## Fila offline e reconciliação

Toda resposta passa pela fila, com ou sem internet: é um caminho só, e é o mesmo que o Tiago mostra no modo avião durante a defesa.

1. O aluno toca na alternativa. O app gera o `answerId` (uuid v4 com `expo-crypto`), mostra certo ou errado na hora com o gabarito do bloco e calcula os pontos otimistas com `calculatePoints` e a última streak que o servidor mandou.
2. A resposta entra na fila persistida (Zustand com AsyncStorage) antes de qualquer envio, e os pontos otimistas vão para `pending[answerId]`. Fechar o app nesse instante não perde nada.
3. O envio roda em ordem, um por vez, quando a resposta entra na fila, quando a conexão volta (NetInfo), quando o app volta para a frente ou quando acaba a espera do retry.
4. Sem rede ou 500: a resposta fica e o próximo envio espera `nextRetryDelayMs`. 401: espera a renovação única e repete. 422 ou 409: sai da fila e vai para o `reportError`.
5. Confirmada: numa única atualização do store, `confirmed` recebe os totais do servidor (se `isNewerTotals`) e `pending[answerId]` sai. O número anda do valor antigo para o novo com Reanimated em até 300 ms, sem desmontar o componente e sem passar por zero. Com "reduzir movimento" ligado, troca direto.
6. Fila vazia: o app invalida `me`, `ranking` e `missions/today` de uma vez, não a cada resposta.

Por que não pisca: a tela sempre mostra `confirmed + soma(pending)`, e a troca do otimista pelo valor do servidor acontece no mesmo `set`. Se o app previu 18 e o servidor decidiu 12, o número desce de 18 para 12 numa transição curta, sem sumir e voltar.

- **Conquistas:** o servidor libera cada conquista uma vez por aluno. O app guarda `celebrated` persistido e só anima o código que ainda não está lá, marcando antes de animar. Uma resposta repetida (`replayed: true`) não anima de novo.
- **Streak offline:** o app não soma dia localmente. Mostra o último valor do servidor com "atualiza quando voltar a internet".
- **Blocos offline:** ao abrir um baú o app já busca o próximo (`prefetchQuery`) e salva os dois, então o aluno termina o atual e faz o próximo sem internet.
- **Dica offline:** entra a dica padrão, que não gasta cota. Online, se a resposta ainda está na fila, o app espera ela ser confirmada antes de pedir a dica.

Decisão aprovada: fila própria em Zustand com um redutor puro (`queueReducer`), e TanStack Query só para leitura. As mutações pausadas do TanStack também persistem, mas exigem registrar as mutações de novo ao abrir o app e são mais difíceis de testar e de explicar na defesa.

## Escopo: real, simulado e fora

Tudo que o PDF lista é real no app; o que fica simulado é só o servidor, que roda como mock dentro do app, e o que fica fora não é avaliado.

| Item | Real no app | Simulado no mock | Fora ou opcional | Defesa ao vivo |
| --- | --- | --- | --- | --- |
| Bloco: 5 questões, timer por dificuldade, resposta na hora, próximo pré-carregado | Tela do baú e pergaminho, timer, feedback, `prefetchQuery` | Banco de questões fixo | Banco grande de questões | Sim, é o fluxo principal |
| Pontos otimistas, servidor prevalece sem piscar | `calculatePoints`, deltas pendentes, número animado | Servidor recalcula com a mesma regra | Nada | Sim, junto com a falha 500 |
| Streak seg a sáb, fuso de São Paulo, relógio do aparelho | Exibe o que o servidor manda; não soma offline | `computeStreak` e `resolveAnswerInstant` no servidor | Lembrete de streak por notificação | Pergunta provável com o código aberto |
| Conquistas (3) com animação, sem repetir, como selos no perfil | Animação Reanimated, selo no perfil e lista `celebrated` | Libera uma vez por aluno | Mais conquistas | Sim, se der tempo de mostrar |
| Ranking paginado, desempate, minha posição | `useInfiniteQuery`, `mergeRankingPages`, linha fixa | Empates e troca de posição entre páginas | Ranking congelado por versão (cursor) | Pergunta provável |
| Modo offline com fila e uuid v4 | Fila persistida, NetInfo, retry, faixa "Sem internet" | Idempotência por `answerId` e 500 depois de gravar | Nada | Sim, obrigatório |
| Dica da IA em streaming, cancelável, com fallback | Leitura linha a linha, botão Parar, timeout, dica padrão | Dicas pré-escritas por alternativa, com atraso, timeout e JSON quebrado | Chamada a um provedor de IA e a geração em lote (só no ADR); o app nunca guarda chave de IA | Sim, obrigatório |
| Missões do dia com Zod e padrão | `pickMissions`, tela de missões, `missionProgress` | Missões às vezes inválidas | Geração real por IA | Sim, pelo painel de falhas |
| Freemium 3 dicas, Premium sem limite, contador | Contador e bloqueio no app | Contagem e 429 no servidor | Pagamento e assinatura (tela Plano só mostra) | Sim, rapidinho |
| Feature flag da gamificação | Porta que esconde o módulo e mostra "indisponível" | `GET /flags` | Painel de flags de verdade | Não |
| Autenticação com refresh único | Token em memória, SecureStore, `refreshOnce` | Login, refresh e 401 no meio do bloco | Criar conta e recuperar senha só como tela, sem e-mail | Sim, pelo painel de falhas |
| Error Boundary por tela, pronto para Sentry | Boundary por rota e `reportError` com interface | Nada | Conta Sentry real (DSN por variável, opcional) | Não |
| Skeleton, acessibilidade, 60 fps | Skeletons, labels, área de toque de 48 dp, reduzir movimento | Nada | Nada | Pergunta provável |
| Testes e CI | Jest, RNTL, MSW; Actions com lint, typecheck e testes | Handlers MSW sobre o `mock/core` | E2E com Maestro (1 fluxo se sobrar tempo) | Mostrar o CI verde |
| Entregáveis | README, ADR de uma página, AI_LOG, TDD no histórico | Nada | Nada | Repositório público na entrega |
| Extras | Personagem editável, mapa com toque para andar, nível e roupas, missões com XP, anti-cola com aviso neutro | Rotas `/me/avatar` e `/missions/claim` | Nada | Sim, abre a demo |
| Social (perfil de outro aluno, busca, seguir) | Telas com dados do mock | 4 rotas extras | Feed e notificações | Não; só depois do obrigatório |
| Configurações e notificações | Só a tela | Nada | Push de verdade | Não |

Ordem aprovada em 12/12: núcleo puro com testes, cliente e fila offline, bloco com dica e falhas, ranking e missões, depois mapa e personagem, e por último a parte social. Se o prazo apertar, tudo que o PDF avalia vem primeiro, o mapa fica sem a animação de caminhada e a parte social sai.

## Decisões aprovadas (16, em 11 e 12/12)

- Mock: MSW dentro do app e no Jest, sem servidor, os dois sobre o mesmo `mock/core`, com painel de falhas.
- Multiplicador ×1,2: a partir do 2º dia seguido, sobre o total com bônus (15 vira 18).
- Anti-cola: sair do app na questão tira o bônus de rapidez e o servidor registra, com aviso neutro.
- Gabarito no bloco: para mostrar a resposta na hora offline; o servidor confere de novo.
- Dia de streak: 1 resposta num dia de segunda a sábado; domingo não conta nem quebra.
- Fuso: São Paulo como UTC−3 fixo, numa função só.
- Hora da resposta offline: limitada entre o último contato com o servidor e a chegada da resposta.
- Cota de dicas: conta no início da dica, com devolução se o servidor falhar; a dica padrão não conta.
- Tempo limite da dica: 5 s sem nenhum pedaço ou 20 s no total.
- Fila: própria, em Zustand com redutor puro, salva no AsyncStorage; TanStack só para leitura.
- Flag: desligada esconde o módulo; sem valor salvo, começa desligada.
- Nível: (N + 1) × 100 XP para subir e 7 roupas nos níveis 2 a 8; roupas novas podem vir depois. Idioma: código em inglês e texto para o aluno em português.
- Timer por dificuldade: fácil 45 s, média 60 s e difícil 90 s; ao zerar, conta como errada, mostra o gabarito e libera a dica.
- Semana do ranking: segunda 00h a domingo 23h59 em São Paulo; domingo conta para o ranking.
- Tempo do bônus: o servidor aceita o tempo do celular só até o limite do timer; o ADR registra o limite conhecido.
- Corte se o prazo apertar: o que o PDF avalia vem primeiro, o mapa fica sem animação de caminhada e a parte social sai.
