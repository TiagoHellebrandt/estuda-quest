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
