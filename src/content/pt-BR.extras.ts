// Textos dos extras feitos no Mac (F09 e F11). Fica separado do pt-BR.ts da VPS para não
// colidir; na junção, o pt-BR.ts pode reexportar estes objetos.

type ChestState = 'opened' | 'next' | 'locked';

const CHEST_STATE: Record<ChestState, string> = {
  opened: 'feito',
  next: 'o de agora',
  locked: 'trancado',
};

export const mapText = {
  title: 'Mapa de hoje',
  chestsTitle: 'Baús',
  chest: (index: number, state: ChestState) => `Baú ${index}, ${CHEST_STATE[state]}`,
  you: 'Seu personagem',
  lockedChest: 'Este baú abre depois do anterior.',
  // S06 em pixel art (Trilha.dc.html)
  board: 'Mapa do dia. Toque na trilha para o personagem andar até lá.',
  coach: 'Toque no baú que brilha para ir até ele',
  start: 'INÍCIO',
  tagNow: 'AGORA',
  tagDone: '5/5',
  tagLocked: (index: number) => `BAÚ ${index}`,
  lockedChestAt: (index: number, current: number) =>
    `Baú ${index} está trancado. Termine o baú ${current} para abrir.`,
  doneChest: (index: number) => `Baú ${index} já foi feito: 5 de 5 pergaminhos.`,
  offTrail: 'Toque na trilha ou perto dela.',
  missionsTitle: 'Missões de hoje',
  missionsCount: (done: number, total: number) => `· ${done} de ${total}`,
  missionsLink: 'Ver missões e recompensas',
};

// S05 Criar avatar, com os textos de Avatar.dc.html.
export const avatarText = {
  title: 'Seu personagem',
  close: 'Fechar',
  randomize: 'Sortear visual',
  preview: 'Prévia do seu personagem',
  skinTitle: 'Pele',
  skins: ['Pele clara', 'Pele média clara', 'Pele média', 'Pele morena', 'Pele escura'],
  hairStyleTitle: 'Cabelo',
  hairStyles: ['Curto', 'Longo', 'Coque', 'Cacheado', 'Boné'],
  hairColorTitle: 'Cor do cabelo',
  hairColors: ['Preto', 'Castanho', 'Loiro escuro', 'Ruivo', 'Roxo'],
  shirtTitle: 'Cor da roupa',
  shirts: ['Azul', 'Roxo', 'Laranja', 'Lima', 'Rosa'],
  bottomTitle: 'Parte de baixo',
  bottoms: { calca: 'Calça', saia: 'Saia' },
  specialTitle: 'Roupa especial',
  noSpecial: 'Nenhuma',
  accessoryTitle: 'Acessório',
  noAccessory: 'Nenhum',
  /** O nome curto do botão de cada roupa. */
  shortNames: {
    'outfit-2': 'Explorador',
    'outfit-3': 'Óculos',
    'outfit-4': 'Tênis',
    'outfit-5': 'Cachecol',
    'outfit-6': 'Jaleco',
    'outfit-7': 'Coroa',
  } as Readonly<Record<string, string>>,
  lockedChip: (name: string, level: number) => `${name} · nível ${level}`,
  lockedItem: (name: string, level: number) => `${name}, bloqueada até o nível ${level}`,
  /** O aviso de quando chega a roupa bloqueada tocada. */
  arrives: {
    'outfit-2': (level: number) => `A bolsa de explorador chega no nível ${level}.`,
    'outfit-3': (level: number) => `Os óculos de proteção chegam no nível ${level}.`,
    'outfit-4': (level: number) => `O tênis laranja chega no nível ${level}.`,
    'outfit-5': (level: number) => `O cachecol listrado chega no nível ${level}.`,
    'outfit-6': (level: number) => `O jaleco de química chega no nível ${level}.`,
    'outfit-7': (level: number) =>
      `A coroa de papel chega no nível ${level}, a última roupa da coleção.`,
  } as Readonly<Record<string, (level: number) => string>>,
  missingXp: (xp: number) => `Faltam ${xp} XP.`,
  note: 'Cada nível novo libera uma roupa. As bloqueadas mostram em que nível chegam.',
  /** O selo sobre o céu, pela roupa especial vestida. */
  badges: {
    basic: 'VISUAL BÁSICO',
    'outfit-2': 'BOLSA DE EXPLORADOR',
    'outfit-6': 'JALECO',
  } as Readonly<Record<string, string>>,
  save: 'Começar a trilha',
  saveError: 'Não deu para salvar. Tente de novo.',
  loadError: 'Não deu para abrir o seu personagem',
  retry: 'Tentar de novo',
};

export const accountText = {
  back: 'Voltar para entrar',
  character: 'Seu personagem',
  signUpTitle: 'Criar conta',
  steps: 'Etapas',
  stepNote: 'Etapa 1 de 2 · depois você monta o personagem',
  name: 'Nome',
  namePlaceholder: 'Como você se chama',
  nickname: 'Apelido no ranking',
  nicknamePlaceholder: 'ex.: tiago.h',
  nicknameHint: 'É o que os outros alunos veem. Seu nome completo e e-mail ficam só com você.',
  email: 'E-mail',
  emailPlaceholder: 'voce@email.com',
  password: 'Senha',
  passwordPlaceholder: 'Crie uma senha',
  showPassword: 'Mostrar senha',
  hidePassword: 'Esconder senha',
  rules: 'Regras da senha',
  ruleLength: 'Pelo menos 8 caracteres',
  ruleNumber: 'Pelo menos um número',
  ruleState: (rule: string, done: boolean) => `${rule}: ${done ? 'feito' : 'falta'}`,
  termsBefore: 'Li e aceito os ',
  termsLink: 'termos de uso e a política de privacidade',
  termsAfter: '.',
  termsCheckbox: 'Li e aceito os termos de uso e a política de privacidade',
  termsTitle: 'Termos e privacidade',
  termsBody:
    'Aqui entra o texto completo dos termos e da política de privacidade da Estuda.com. O protótipo mostra só o lugar dele.',
  close: 'Fechar',
  signUp: 'Criar conta',
  haveAccount: 'Já tem conta?',
  login: 'Entrar',
  loginA11y: 'Já tem conta? Entrar',
  recoverTitle: 'Recuperar senha',
  recoverLead: 'Digite o e-mail da sua conta. Mandamos um link para você criar uma senha nova.',
  sendLink: 'Enviar link',
  sentTitle: 'Confira seu e-mail',
  sentBefore: 'Se existir uma conta com ',
  sentAfter: ', o link chega em alguns minutos. Ele vale por 30 minutos.',
  resend: 'Reenviar link',
  resendIn: (seconds: number) => `Reenviar em ${seconds} s`,
  sameMessage: 'A mensagem é a mesma exista ou não a conta, para ninguém descobrir quem usa o app.',
  errors: {
    name: 'Digite seu nome.',
    nicknameShort: 'Use pelo menos 2 letras.',
    nicknameLong: 'Use até 30 letras.',
    email: 'Digite um e-mail válido.',
    password: 'A senha ainda não segue as regras abaixo.',
    terms: 'Para criar a conta, aceite os termos.',
    recoverEmpty: 'Digite seu e-mail.',
    recoverIncomplete: 'Esse e-mail parece incompleto.',
  },
};

const ACHIEVEMENT_NAME = {
  FIRST_PERFECT_BLOCK: 'Primeiro bloco perfeito',
  STREAK_7: '7 dias de streak',
  QUESTIONS_100: '100 questões',
} as const;

// S18 a S20, com os textos de Pesquisar, PesquisarVazio, PerfilAluno, Seguindo e SeguindoVazio.
export const socialText = {
  searchTitle: 'Pesquisar alunos',
  profileTitle: 'Perfil',
  followsTitle: 'Seguidores e seguindo',
  myFollowsTitle: 'Seus amigos',
  searchLabel: 'Nome ou apelido',
  searchPlaceholder: 'Nome ou @apelido',
  searchHint: 'Digite um nome ou @apelido para achar outros alunos.',
  examplesLabel: 'Exemplos:',
  examples: ['bia', '@enzo', 'xyz'],
  searchExample: (example: string) => `Buscar ${example}`,
  resultsCount: (n: number) => (n === 1 ? '1 aluno' : `${n} alunos`),
  searching: 'Buscando alunos',
  noResults: (query: string) => `Ninguém com “${query}”`,
  noResultsHint: 'Confira o apelido ou procure pelo nome.',
  visibleNote: 'Só aparece aqui quem deixou o perfil visível nas configurações.',
  errorTitle: 'Não deu para buscar',
  errorHint: 'Tente de novo em instantes.',
  offlineTitle: 'Sem internet',
  offlineHint: 'A busca volta quando a conexão voltar.',
  retry: 'Tentar de novo',
  back: 'Voltar',
  loadingProfile: 'Abrindo o perfil',
  profileError: 'Não deu para abrir esse perfil',
  loadingList: 'Carregando a lista',
  listError: 'Não deu para abrir a lista',
  offlineLoadHint: 'Volte a tentar quando a conexão voltar.',
  followError: 'Não deu para salvar. Tente de novo.',
  openProfile: (s: { displayName: string; level: number }) =>
    `${s.displayName}, nível ${s.level}. Abrir perfil`,
  characterOf: (name: string) => `Personagem de ${name}`,
  level: (level: number) => `Nível ${level}`,
  followsYou: 'segue você',
  rowDetail: (level: number, followsYou: boolean) =>
    followsYou ? `Nível ${level} · segue você` : `Nível ${level}`,
  streakDays: (n: number) => (n === 1 ? '1 dia' : `${n} dias`),
  streakLabel: 'Streak',
  rankPosition: (position: number) => `${position}º`,
  noRank: '—',
  noRankA11y: 'Fora do ranking da semana',
  rankA11y: (position: number) => `${position}º lugar no ranking da semana`,
  rankLabel: 'No ranking',
  weekPointsLabel: 'Pontos na semana',
  weekPoints: (formatted: string) => `${formatted} pontos na semana`,
  achievementName: (code: keyof typeof ACHIEVEMENT_NAME) => ACHIEVEMENT_NAME[code],
  achievement: (code: keyof typeof ACHIEVEMENT_NAME, unlocked: boolean) =>
    `${ACHIEVEMENT_NAME[code]}, ${unlocked ? 'conquistada' : 'ainda não conquistada'}`,
  achievementsTitle: 'Conquistas',
  privacyNote:
    'Aqui aparecem só o personagem, o nível, o streak, as conquistas e a posição. Respostas, erros, e-mail e escola ficam privados.',
  followButton: 'Seguir',
  followingButton: 'Seguindo',
  followBackButton: 'Seguir de volta',
  follow: (name: string) => `Seguir ${name}`,
  unfollow: (name: string) => `Deixar de seguir ${name}`,
  followersCount: (n: number) => `${n} ${n === 1 ? 'seguidor' : 'seguidores'}`,
  followingCount: (n: number) => `Seguindo ${n}`,
  followersWord: (n: number) => (n === 1 ? 'seguidor' : 'seguidores'),
  followingWord: 'seguindo',
  followersTab: 'Seguidores',
  followingTab: 'Seguindo',
  tabWithCount: (label: string, n?: number) => (n === undefined ? label : `${label} · ${n}`),
  followersIntro: 'Quem segue você. Toque em Seguir de volta para seguir também.',
  noFollowers: 'Ninguém segue ainda',
  noFollowing: 'Ainda não segue ninguém',
  noFollowsHint: 'Pesquise alunos pelo apelido para seguir.',
  myNoFollowing: 'Você ainda não segue ninguém',
  myNoFollowingHint:
    'Busque seus colegas pelo nome ou @apelido. Quem você segue aparece aqui com o nível e o streak.',
  myNoFollowers: 'Ninguém segue você ainda',
  myNoFollowersHint: 'Quando alguém seguir você, aparece aqui. Siga seus colegas para começar.',
  myNoFollowersNote: 'Ninguém segue você ainda. Quando seguirem, aparece em Seguidores.',
  findClassmates: 'Buscar colegas',
};

export const settingsText = {
  title: 'Configurações',
  notificationsSection: 'Notificações',
  streakReminder: 'Lembrete de streak',
  streakReminderHint: 'Um aviso no fim do dia, se você ainda não respondeu.',
  dailyMissions: 'Missões do dia',
  dailyMissionsHint: 'Um aviso quando as missões novas chegam.',
  appSection: 'App',
  sounds: 'Sons',
  soundsHint: 'Som ao acertar e ao abrir um baú.',
  reduceMotionNote:
    'As animações seguem o "reduzir movimento" do seu celular, nos ajustes de acessibilidade.',
  accountSection: 'Conta',
  plan: 'Plano e dicas da IA',
  logout: 'Sair da conta',
  logoutFailed: 'Não deu para sair agora. Tente de novo.',
  logoutPending: 'Há respostas ainda não enviadas. Conecte-se à internet para sair sem perdê-las.',
  openNotifications: 'Ver notificações',
  back: 'Voltar',
  notificationsTitle: 'Notificações',
  markAllRead: 'Marcar todas como lidas',
  noNotifications: 'Nada por aqui ainda',
  noNotificationsHint: 'Avisos de streak, missões e novos seguidores aparecem aqui.',
  notification: (n: { title: string; when: string; read: boolean }) =>
    `${n.title}. ${n.when}${n.read ? '' : '. Não lida'}`,
};

const FAULT_INFO: Record<string, { name: string; effect: string }> = {
  answers500: {
    name: 'Erro 500 depois de gravar',
    effect: 'POST /answers grava e responde 500; o retry com o mesmo answerId não soma de novo.',
  },
  rankingShift: {
    name: 'Troca de posição no ranking',
    effect: 'Um aluno muda de página entre uma busca e outra; ele aparece uma vez só.',
  },
  token401: {
    name: 'Token vence na 3ª resposta',
    effect: 'Um 401 no meio do bloco renova o token uma vez só e repete as chamadas.',
  },
  missionsInvalid: {
    name: 'Missões inválidas da IA',
    effect: 'Campo a mais ou meta impossível; entram as missões padrão, sem erro na tela.',
  },
  hintStall: {
    name: 'Dica para no meio',
    effect: '5 s sem pedaço trocam o texto pela dica padrão.',
  },
  hintBrokenJson: {
    name: 'Dica com JSON quebrado',
    effect: 'Uma linha quebrada troca o texto pela dica padrão.',
  },
  offline: {
    name: 'Simular sem internet',
    effect: 'Toda chamada falha como rede caída; a fila guarda as respostas até voltar.',
  },
};

const FAULT_MODE = { auto: 'Automático', on: 'Ligada', off: 'Desligada' } as const;

export const faultsText = {
  title: 'Painel de falhas',
  lead: 'Só para a demonstração: liga e desliga as falhas do contrato no mock dentro do app.',
  name: (key: string) => FAULT_INFO[key]?.name ?? key,
  effect: (key: string) => FAULT_INFO[key]?.effect ?? '',
  mode: (mode: keyof typeof FAULT_MODE) => FAULT_MODE[mode],
  option: (key: string, mode: keyof typeof FAULT_MODE) =>
    `${FAULT_INFO[key]?.name ?? key}: ${FAULT_MODE[mode]}`,
  resetAll: 'Tudo no automático',
  close: 'Fechar o painel',
};
