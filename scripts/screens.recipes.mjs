// Receitas do `npm run screens`: como chegar a cada tela do app no navegador e com qual protótipo de
// docs/prototype/screens/ ela é comparada. Os passos entram pelas labels de acessibilidade (aria-label no web),
// as mesmas que o leitor de tela lê. Quando a navegação mudar, ajuste os passos aqui.
//
// Cada passo é um objeto com uma chave só:
// - { login: true }           entra com a conta de demonstração do mock (Boas-vindas → Já tenho conta → Entrar);
// - { tap: 'label' }          toca no primeiro elemento visível cuja label começa com o texto;
// - { fill: ['label', 'x'] }  escreve no campo da label;
// - { wait: 'label' }         espera o elemento aparecer;
// - { gone: 'label' }         espera o elemento sumir;
// - { pause: 500 }            espera um tempo fixo, em ms (animação);
// - { xp: 1400 }              muda o XP do aluno de demonstração no mock (só em desenvolvimento);
// - { streak: 'lit' }         põe o aluno no streak do Perfil ('lit') ou no streak perdido ('lost').

/** Tipos de passo que o scripts/screens.mjs sabe rodar. */
export const STEP_KINDS = ['login', 'tap', 'fill', 'wait', 'gone', 'pause', 'xp', 'streak'];

const login = { login: true };

/** Do login ao Mapa: o primeiro login abre o Criar avatar, que é salvo como veio. */
const toMap = [login, { tap: 'Começar a trilha' }, { wait: 'Baú 1' }];

/** Do Mapa ao baú 1, com o personagem já parado na frente dele (Carta, F13-T04b). */
const toChest = [...toMap, { tap: 'Baú 1' }, { wait: 'Abrir o baú' }, { pause: 2500 }];

/** Do baú à primeira questão: abre, pega o pergaminho 1 e pula a animação. */
const toQuestion = [
  ...toChest,
  { tap: 'Abrir o baú' },
  { tap: 'Pegar o pergaminho 1' },
  { tap: 'Pular animação' },
  { wait: 'Alternativa A' },
];

/** Responde como no pergaminho (F13-T04): o toque escolhe e o Confirmar responde. */
const confirm = { tap: 'Confirmar resposta' };

/** Na primeira questão do mock (química, mistura homogênea), a A está errada. */
const wrongFirst = [{ tap: 'Alternativa A: Água com areia' }, confirm];

/** @type {Record<string, { prototype: string, steps: Record<string, unknown>[] }>} */
export const RECIPES = {
  welcome: {
    prototype: 'BoasVindas',
    // o personagem entra andando (2 s) e para de frente, como no primeiro quadro do protótipo
    steps: [{ wait: 'Já tenho conta' }, { pause: 2600 }],
  },
  login: {
    prototype: 'Entrar',
    steps: [{ tap: 'Já tenho conta' }, { wait: 'Entrar na conta' }],
  },
  signup: {
    prototype: 'CriarConta',
    steps: [{ tap: 'Já tenho conta' }, { tap: 'Criar conta' }, { wait: 'Nome' }],
  },
  recover: {
    prototype: 'RecuperarSenha',
    steps: [
      { tap: 'Já tenho conta' },
      { tap: 'Esqueci minha senha' },
      { wait: 'Voltar para entrar' },
    ],
  },
  avatar: {
    prototype: 'Avatar',
    // o aluno de demonstração tem pele e cabelo sorteados; escolhe o estado do Avatar.dc.html
    steps: [
      login,
      { wait: 'Começar a trilha' },
      { tap: 'Pele média clara' },
      { tap: 'Curto' },
      { tap: 'Castanho' },
      { pause: 800 },
    ],
  },
  map: {
    prototype: 'Trilha',
    steps: toMap,
  },
  chest: {
    prototype: 'Carta',
    steps: toChest,
  },
  // o baú aberto com os pergaminhos; o CartaContinuar é o mesmo estado no meio do bloco (3 de 5)
  'chest-open': {
    prototype: 'CartaContinuar',
    steps: [...toChest, { tap: 'Abrir o baú' }, { wait: 'Pegar o pergaminho 1' }, { pause: 500 }],
  },
  question: {
    prototype: 'PerguntaAberta',
    steps: toQuestion,
  },
  wrong: {
    prototype: 'PerguntaErrou',
    steps: [...toQuestion, ...wrongFirst, { wait: 'Pegar o próximo pergaminho' }],
  },
  hint: {
    prototype: 'PerguntaDica',
    // Como no protótipo: pergaminho 3 de 5, errado, com a IA ainda escrevendo (Parar na tela).
    // Acerta as duas primeiras (C e D no mock) e erra a terceira (pH 1).
    steps: [
      ...toQuestion,
      { tap: 'Alternativa C' },
      confirm,
      { tap: 'Pegar o próximo pergaminho' },
      { wait: 'Alternativa D' },
      { tap: 'Alternativa D' },
      confirm,
      { tap: 'Pegar o próximo pergaminho' },
      { wait: 'Alternativa A: pH 1' },
      { tap: 'Alternativa A: pH 1' },
      confirm,
      { wait: 'Entender o erro com a IA' },
      { tap: 'Entender o erro com a IA' },
      // O mock manda uma palavra a cada 60 a 180 ms: o print sai com a dica pela metade, com o cursor
      // e o Parar, antes de a IA terminar (1000 ms aqui já pegava a dica inteira).
      { wait: 'Parar a dica' },
      { pause: 600 },
    ],
  },
  result: {
    prototype: 'Resultado',
    // Acerta as cinco do baú 1 do mock (mock/core/questions.ts), para o "Bloco perfeito!" do
    // protótipo. A quinta certa traz a conquista do servidor, que anima (S11) por cima da questão:
    // fecha antes de seguir. Se o mock mudar o gabarito ou o tamanho do bloco, ajustar as letras.
    steps: [
      ...toQuestion,
      ...['C', 'D', 'B', 'B'].flatMap((letter) => [
        { tap: `Alternativa ${letter}` },
        confirm,
        { tap: 'Pegar o próximo pergaminho' },
        { wait: 'Alternativa A' },
      ]),
      { tap: 'Alternativa D' },
      confirm,
      { wait: 'Continuar jogando' },
      { tap: 'Continuar jogando' },
      { gone: 'Continuar jogando' },
      { tap: 'Ver resultado do bloco' },
      { wait: 'Voltar ao mapa' },
    ],
  },
  missions: {
    prototype: 'Missoes',
    steps: [...toMap, { tap: 'Missões' }, { wait: 'Voltar para o mapa' }],
  },
  ranking: {
    prototype: 'RankingNovo',
    steps: [...toMap, { tap: 'Ranking' }, { wait: 'Topo da semana' }],
  },
  'ranking-points': {
    prototype: 'Ranking',
    // acerta a primeira questão (C: água com sal), fecha o bloco e abre o ranking já com pontos
    steps: [
      ...toQuestion,
      { tap: 'Alternativa C' },
      confirm,
      { tap: 'Pegar o próximo pergaminho' },
      { wait: 'Alternativa A' },
      ...[1, 2, 3].flatMap(() => [
        { tap: 'Alternativa A' },
        confirm,
        { tap: 'Pegar o próximo pergaminho' },
        { wait: 'Alternativa A' },
      ]),
      { tap: 'Alternativa A' },
      confirm,
      { tap: 'Ver resultado do bloco' },
      { tap: 'Voltar ao mapa' },
      { tap: 'Ranking' },
      { wait: 'Pódio' },
    ],
  },
  profile: {
    prototype: 'PerfilNovo',
    steps: [...toMap, { tap: 'Perfil' }, { wait: 'Abrir as configurações' }],
  },
  // S15 com o streak aceso e a semana (sexta, 6 dias, hoje contado), como no Perfil.dc.html
  'profile-streak': {
    prototype: 'Perfil',
    steps: [{ streak: 'lit' }, ...toMap, { tap: 'Perfil' }, { wait: 'Semana atual' }],
  },
  // S16: o streak voltou a zero depois de o aluno já ter respondido; a cena abre com o Perfil
  'streak-lost': {
    prototype: 'StreakPerdido',
    steps: [
      { streak: 'lost' },
      ...toMap,
      { tap: 'Perfil' },
      { wait: 'Começar um novo streak hoje' },
      { pause: 500 },
    ],
  },
  // S13: o aluno entra num nível e o servidor confirma o seguinte; abrir o Perfil busca o /me de novo.
  // XP total: nível 4 = 900, 5 = 1400 (faltam 600 para o 6, como no protótipo), 8 = 3500, 9 = 4400.
  'level-up': {
    prototype: 'SubiuNivel',
    steps: [{ xp: 900 }, ...toMap, { xp: 1400 }, { tap: 'Perfil' }, { wait: 'Vestir agora' }],
  },
  'level-up-max': {
    prototype: 'SubiuNivelMax',
    steps: [{ xp: 3500 }, ...toMap, { xp: 4400 }, { tap: 'Perfil' }, { wait: 'Vestir agora' }],
  },
  // S11 do aluno novo: as três bloqueadas, 0/3 e o Abrir o primeiro baú (ConquistasNovo.dc.html)
  achievements: {
    prototype: 'ConquistasNovo',
    steps: [...toMap, { tap: 'Conquistas' }, { wait: 'Abrir o primeiro baú' }],
  },
  // S11 com progresso, como em Conquistas.dc.html: o streak aceso (6 dias, 78 questões) e o baú 1
  // perfeito, que libera o Primeiro bloco perfeito (as mesmas letras da receita result).
  'achievements-some': {
    prototype: 'Conquistas',
    steps: [
      { streak: 'lit' },
      // XP zerado: o bloco não sobe de nível, e o Subiu de nível não cobre a aba
      { xp: 0 },
      ...toQuestion,
      ...['C', 'D', 'B', 'B'].flatMap((letter) => [
        { tap: `Alternativa ${letter}` },
        confirm,
        { tap: 'Pegar o próximo pergaminho' },
        { wait: 'Alternativa A' },
      ]),
      { tap: 'Alternativa D' },
      confirm,
      { wait: 'Continuar jogando' },
      { tap: 'Continuar jogando' },
      { gone: 'Continuar jogando' },
      { tap: 'Ver resultado do bloco' },
      { tap: 'Voltar à trilha' },
      { tap: 'Conquistas' },
      { wait: 'Conquista liberada: Primeiro bloco perfeito' },
    ],
  },
  plan: {
    prototype: 'Plano',
    steps: [
      ...toMap,
      { tap: 'Perfil' },
      { tap: 'Abrir as configurações' },
      { tap: 'Freemium' },
      { wait: 'Seu plano: Freemium' },
    ],
  },
  search: {
    prototype: 'PesquisarVazio',
    // a lupa do Ranking abre a busca; o apelido do protótipo não existe no mock: "0 alunos"
    steps: [
      ...toMap,
      { tap: 'Ranking' },
      { wait: 'Topo da semana' },
      { tap: 'Pesquisar alunos' },
      { fill: ['Nome ou apelido', 'joaozinho.ifmt'] },
      { pause: 1500 },
    ],
  },
  // a busca com resultados; o protótipo mostra sugestões sem texto, que a API não tem
  'search-list': {
    prototype: 'Pesquisar',
    steps: [
      ...toMap,
      { tap: 'Ranking' },
      { wait: 'Topo da semana' },
      { tap: 'Pesquisar alunos' },
      { fill: ['Nome ou apelido', 'a'] },
      { wait: 'Seguir ' },
      { pause: 800 },
    ],
  },
  // o perfil de outro aluno, aberto pela busca (o mock não tem a Bia do protótipo)
  student: {
    prototype: 'PerfilAluno',
    steps: [
      ...toMap,
      { tap: 'Ranking' },
      { wait: 'Topo da semana' },
      { tap: 'Pesquisar alunos' },
      { fill: ['Nome ou apelido', 'ana'] },
      { tap: 'Ana ' },
      { wait: 'Primeiro bloco perfeito' },
      { pause: 800 },
    ],
  },
  // as minhas listas, ainda vazias, abertas pelo Seguindo do Perfil
  friends: {
    prototype: 'SeguindoVazio',
    steps: [
      ...toMap,
      { tap: 'Perfil' },
      { tap: 'Ver os 0 alunos que você segue' },
      { pause: 1500 },
    ],
  },
  settings: {
    prototype: 'Configuracoes',
    steps: [
      ...toMap,
      { tap: 'Perfil' },
      { tap: 'Abrir as configurações' },
      { wait: 'Freemium' },
      { pause: 800 },
    ],
  },
  // o contrato não tem avisos: o app mostra o "Tudo em dia" do mesmo protótipo
  notifications: {
    prototype: 'Notificacoes',
    steps: [...toMap, { tap: 'Notificações' }, { pause: 1200 }],
  },
};
