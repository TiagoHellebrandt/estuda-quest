// Textos dos extras feitos no Mac (F09 e F11). Fica separado do pt-BR.ts da VPS para não
// colidir; na junção, o pt-BR.ts pode reexportar estes objetos.

type ChestState = 'opened' | 'next' | 'locked';

const CHEST_STATE: Record<ChestState, string> = {
  opened: 'aberto',
  next: 'liberado',
  locked: 'trancado',
};

export const mapText = {
  title: 'Mapa do dia',
  chestsTitle: 'Baús',
  chest: (index: number, state: ChestState) => `Baú ${index}, ${CHEST_STATE[state]}`,
  you: 'Seu personagem',
  lockedChest: 'Este baú abre depois do anterior.',
  opening: (index: number) => `Abrindo o baú ${index}`,
};

export const avatarText = {
  title: 'Crie seu personagem',
  preview: 'Prévia do seu personagem',
  skinTitle: 'Tom de pele',
  skin: (n: number) => `Tom de pele ${n}`,
  hairStyleTitle: 'Penteado',
  hairStyle: (n: number) => `Penteado ${n}`,
  hairColorTitle: 'Cor do cabelo',
  hairColor: (n: number) => `Cor do cabelo ${n}`,
  outfitsTitle: 'Roupas',
  outfitsHint: 'Uma roupa nova a cada nível. As bloqueadas aparecem em sombra.',
  item: (name: string) => name,
  lockedItem: (name: string, level: number) => `${name}, bloqueada até o nível ${level}`,
  level: (level: number) => `Nível ${level}`,
  save: 'Salvar personagem',
  saveError: 'Não deu para salvar. Tente de novo.',
};

export const accountText = {
  signUpTitle: 'Criar conta',
  signUpLead: 'Só o apelido e o personagem aparecem para os outros alunos.',
  displayName: 'Apelido',
  email: 'E-mail',
  password: 'Senha',
  confirm: 'Confirmar senha',
  signUp: 'Criar minha conta',
  haveAccount: 'Já tenho conta',
  recoverTitle: 'Recuperar senha',
  recoverLead: 'Mandamos um link para você criar uma senha nova.',
  sendLink: 'Enviar link',
  linkSent: 'Se esse e-mail tiver conta, você vai receber um link para criar uma senha nova.',
  back: 'Voltar para o Entrar',
  character: 'Seu personagem',
  errors: {
    required: 'Preencha este campo.',
    tooShortName: 'Use pelo menos 2 letras.',
    tooLongName: 'Use até 30 letras.',
    tooShortPassword: 'Use pelo menos 8 caracteres.',
    invalidEmail: 'Confira o e-mail: falta algo como nome@site.com.',
    mismatch: 'As senhas não são iguais.',
  },
};

const ACHIEVEMENT_NAME = {
  FIRST_PERFECT_BLOCK: 'Bloco perfeito',
  STREAK_7: '7 dias de streak',
  QUESTIONS_100: '100 questões',
} as const;

export const socialText = {
  searchTitle: 'Pesquisar alunos',
  searchLabel: 'Apelido do aluno',
  searchHint: 'Digite um apelido para achar outros alunos.',
  searching: 'Buscando alunos',
  noResults: 'Nenhum aluno com esse apelido',
  noResultsHint: 'Confira como se escreve ou tente outro apelido.',
  errorTitle: 'Não deu para buscar',
  errorHint: 'Tente de novo em instantes.',
  offlineTitle: 'Sem internet',
  offlineHint: 'A busca volta quando a conexão voltar.',
  retry: 'Tentar de novo',
  openProfile: (s: { displayName: string; level: number }) =>
    `${s.displayName}, nível ${s.level}. Abrir perfil`,
  characterOf: (name: string) => `Personagem de ${name}`,
  level: (level: number) => `Nível ${level}`,
  weekPoints: (formatted: string) => `${formatted} pontos na semana`,
  achievementName: (code: keyof typeof ACHIEVEMENT_NAME) => ACHIEVEMENT_NAME[code],
  achievement: (code: keyof typeof ACHIEVEMENT_NAME, unlocked: boolean) =>
    `${ACHIEVEMENT_NAME[code]}, ${unlocked ? 'conquistada' : 'ainda não conquistada'}`,
  achievementsTitle: 'Selos',
  followButton: 'Seguir',
  followingButton: 'Seguindo',
  follow: (name: string) => `Seguir ${name}`,
  unfollow: (name: string) => `Deixar de seguir ${name}`,
  followersCount: (n: number) => `${n} ${n === 1 ? 'seguidor' : 'seguidores'}`,
  followingCount: (n: number) => `Seguindo ${n}`,
  followersTab: 'Seguidores',
  followingTab: 'Seguindo',
  noFollowers: 'Ninguém segue ainda',
  noFollowing: 'Ainda não segue ninguém',
  noFollowsHint: 'Pesquise alunos pelo apelido para seguir.',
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
  notificationsTitle: 'Notificações',
  markAllRead: 'Marcar todas como lidas',
  noNotifications: 'Nada por aqui ainda',
  noNotificationsHint: 'Avisos de streak, missões e novos seguidores aparecem aqui.',
  notification: (n: { title: string; when: string; read: boolean }) =>
    `${n.title}. ${n.when}${n.read ? '' : '. Não lida'}`,
};
