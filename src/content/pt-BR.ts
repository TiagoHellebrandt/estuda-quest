import type { AchievementCode, Mission, Subject } from '@/domain/schemas';
import type { WeekDayState } from '@/domain/streakWeek';

/** Nome de cada disciplina do contrato, em caixa alta como no topo do resultado do bloco. */
const subjectCaps: Record<Subject, string> = {
  quimica: 'QUÍMICA',
  fisica: 'FÍSICA',
  matematica: 'MATEMÁTICA',
  biologia: 'BIOLOGIA',
  portugues: 'PORTUGUÊS',
};

// Todo texto mostrado ao aluno fica aqui (ARCHITECTURE.md, seção 8).

export const texts = {
  appName: 'Estuda Quest',
  loading: 'Carregando',
  welcome: {
    // os três passos da apresentação (BoasVindas.dc.html)
    steps: [
      {
        title: 'Cada pergunta vem num pergaminho',
        text: 'Ande pelo mapa, abra os baús e responda. Acertou, ganhou pontos.',
      },
      {
        title: 'Um bloco por dia mantém o streak',
        text: 'A sequência diária conta de segunda a sábado. Domingo é folga e não quebra nada.',
      },
      {
        title: 'O personagem é seu',
        text: 'Escolha cabelo, cores e roupa. Cada nível novo libera uma roupa.',
      },
    ],
    stepsA11y: 'Apresentação',
    step: (n: number, total: number) => `Tela ${n} de ${total}`,
    skip: 'Pular',
    next: 'Continuar',
    signUp: 'Criar minha conta',
    haveAccount: 'Já tenho conta',
    // de segunda a sábado, no passo 2
    days: ['S', 'T', 'Q', 'Q', 'S', 'S'],
    streakDays: '5',
  },
  login: {
    title: 'Que bom te ver de novo',
    brand: 'Estuda\nQuest',
    back: 'Voltar',
    email: 'E-mail',
    emailA11y: 'Seu e-mail',
    emailPlaceholder: 'voce@email.com',
    password: 'Senha',
    passwordA11y: 'Sua senha',
    passwordPlaceholder: 'Sua senha',
    showPassword: 'Mostrar senha',
    hidePassword: 'Esconder senha',
    submit: 'Entrar',
    submitA11y: 'Entrar na conta',
    sending: 'Entrando…',
    expired: 'Sua sessão expirou. Entre de novo.',
    emptyEmail: 'Digite seu e-mail.',
    invalidEmail: 'Esse e-mail parece incompleto.',
    emptyPassword: 'Digite sua senha.',
    shortPassword: 'A senha tem pelo menos 8 caracteres.',
    wrongCredentials: 'E-mail ou senha não conferem. Confira e tente de novo.',
    noAccount: 'Ainda não tem conta?',
    signUp: 'Criar conta',
    recover: 'Esqueci minha senha',
    exampleLogin: 'Exemplo: entrar',
    exampleWrongPassword: 'Exemplo: senha errada',
    renewNote:
      'Depois de entrar, o app renova o acesso sozinho. Só pede a senha de novo se a sessão acabar.',
    signUpUnavailable:
      'Nesta versão de demonstração a conta não é criada. Entre com a conta de demonstração.',
  },
  tabs: {
    missions: 'Missões',
    ranking: 'Ranking',
    map: 'Mapa',
    achievements: 'Conquistas',
    profile: 'Perfil',
  },
  header: {
    notifications: 'Notificações',
    streakA11y: (days: number) => `Streak de ${days} ${days === 1 ? 'dia' : 'dias'}`,
    backToProfile: 'Voltar para o perfil',
  },
  map: {
    title: 'Mapa de hoje',
    chest: (n: number) => `Baú ${n}`,
    opened: 'Aberto',
    tapToOpen: 'Toque para abrir',
    openA11y: (n: number) => `Abrir o baú ${n}`,
    loadError: 'Não deu para abrir o mapa',
    retry: 'Tentar de novo',
  },
  ranking: {
    title: 'Ranking da semana',
    week: 'Fecha domingo às 23h59, horário de Brasília',
    position: (position: number) => `${position}º`,
    rowA11y: (position: number, name: string, points: string) =>
      `${position}º lugar, ${name}, ${points} pontos`,
    you: 'Você',
    mineA11y: (position: number, points: string) =>
      `Sua posição: ${position}º lugar, ${points} pontos`,
    myCharacterA11y: 'Seu personagem',
    inviteTitle: 'Você ainda não está no ranking',
    inviteText:
      'Responda seu primeiro baú para entrar. Cada acerto vale 10 pontos, e a semana fecha domingo às 23h59 de Brasília.',
    inviteButton: 'Abrir o primeiro baú',
    topA11y: 'Topo da semana',
    topTitle: 'Quem está no topo agora',
    closes: 'Fecha dom 23h59 · Brasília',
    tieIcon: 'i',
    tieLead: 'Desempate:',
    tieShort:
      'com pontos iguais, fica na frente quem tem mais acertos na semana. Se empatar de novo, quem chegou primeiro aos pontos.',
    podiumA11y: 'Pódio',
    tieTitle: 'Como funciona o desempate',
    tieClose: 'Fechar a explicação do desempate',
    tieSteps: [
      ['Ganha quem fez ', 'mais pontos', ' na semana.'],
      ['Pontos iguais: fica na frente quem tem ', 'mais acertos', ' na semana.'],
      [
        'Acertos iguais também: fica na frente quem ',
        'chegou primeiro',
        ' àquela pontuação, pelo horário do servidor.',
      ],
    ] as const,
    tieNoRepeat:
      'Se alguém mudar de posição enquanto você troca de página, a lista não repete nem pula ninguém.',
    tieNoShare: 'Assim ninguém divide posição.',
    tieOk: 'Entendi',
    emptyTitle: 'Ninguém pontuou nesta semana ainda',
    emptyMessage: 'Responda um bloco e apareça no topo.',
    listA11y: 'Lista do ranking da semana',
    refreshA11y: 'Atualizar o ranking',
    loadError: 'Não deu para abrir o ranking',
    retry: 'Tentar de novo',
  },
  missions: {
    title: 'Missões do dia',
    loadError: 'Não deu para abrir as missões',
    retry: 'Tentar de novo',
    backA11y: 'Voltar para o mapa',
    progress: (value: number, target: number) => `${value} de ${target}`,
    progressA11y: (title: string, value: number, target: number) =>
      `Progresso de ${title}: ${value} de ${target}`,
    reward: (xp: number) => `+${xp} XP`,
    claim: (xp: number) => `Resgatar +${xp} XP`,
    claimA11y: (xp: number, title: string) => `Resgatar ${xp} XP de ${title}`,
    done: 'Concluída',
    doneA11y: (title: string) => `${title}: concluída`,
    claimed: 'Resgatada',
    claimedA11y: (title: string) => `${title}: resgatada`,
    summaryTitle: (done: number, total: number) =>
      done === total
        ? 'Todas feitas hoje'
        : `${done} ${done === 1 ? 'missão feita' : 'missões feitas'}`,
    summaryCount: (done: number, total: number) => `${done}/${total}`,
    summaryA11y: (done: number, total: number) => `${done} de ${total} missões feitas`,
    renews: (minutes: number) => {
      const hours = Math.floor(minutes / 60);
      const rest = `${minutes % 60} min`;
      return `Renovam à meia-noite de Brasília · faltam ${hours ? `${hours} h ${rest}` : rest}`;
    },
    level: (level: number) => `Nível ${level}`,
    xp: (current: number, needed: number) => `${current}/${needed} XP`,
    xpA11y: (level: number, current: number, needed: number) =>
      `XP do nível ${level}: ${current} de ${needed}`,
    missingForOutfit: (xp: number, level: number) =>
      `Faltam ${xp} XP para a roupa do nível ${level}.`,
    missingForLevel: (xp: number, level: number) => `Faltam ${xp} XP para o nível ${level}.`,
    fromAnswers: 'Feitas para você a partir das suas últimas respostas',
    usual: 'Missões de sempre para hoje',
    hints: {
      ANSWER_QUESTIONS: 'Qualquer matéria vale',
      CORRECT_ANSWERS: 'Em qualquer baú',
      FAST_CORRECT: 'Rapidez com acerto conta',
      COMPLETE_BLOCKS: 'Cada baú do mapa é um bloco',
    },
    howTitle: 'Como funciona',
    steps: [
      'Todo dia saem 3 missões novas, pensadas a partir das suas últimas respostas.',
      'O progresso conta sozinho enquanto você abre baús no mapa.',
      'Terminou uma missão? Toque em Resgatar e o XP entra na hora.',
      'XP sobe o seu nível, e cada nível novo libera uma roupa. Missão não dá pontos no ranking: lá contam só as questões da semana.',
    ],
    goToMap: 'Ir para o mapa',
    goToMapA11y: 'Ir para o mapa',
    confirmed: (xp: number) => `+${xp} XP. Confirmado pelo servidor.`,
    levelUp: (level: number, outfit: string) =>
      `Nível ${level}! ${outfit} foi para o seu guarda-roupa.`,
    claimFailure: {
      notDone:
        'O servidor ainda não conta esta missão como concluída. Tente de novo daqui a pouco.',
      other: 'Não deu para resgatar agora. Tente de novo.',
    },
  },
  profile: {
    settingsA11y: 'Abrir as configurações',
    loadError: 'Não deu para abrir o seu perfil',
    retry: 'Tentar de novo',
    characterA11y: 'Seu personagem',
    level: (level: number) => `Nível ${level}`,
    weekPoints: (points: number, formatted: string) =>
      `· ${formatted} ${points === 1 ? 'ponto' : 'pontos'} na semana`,
    xp: (current: number, needed: number) => `${current}/${needed} XP`,
    xpA11y: (next: number, current: number, needed: number) =>
      `Experiência até o nível ${next}: ${current} de ${needed}`,
    followers: (n: number) => (n === 1 ? ' seguidor' : ' seguidores'),
    following: ' seguindo',
    followSeparator: ' · ',
    followersA11y: (n: number) => (n === 1 ? 'Ver o seu seguidor' : `Ver os seus ${n} seguidores`),
    followingA11y: (n: number) =>
      n === 1 ? 'Ver o aluno que você segue' : `Ver os ${n} alunos que você segue`,
    firstChest: 'Abrir o primeiro baú',
    count: (n: number, total: number) => `· ${n} de ${total}`,
    achievementsTitle: 'Conquistas',
    achievementTodo: {
      FIRST_PERFECT_BLOCK: 'Falta acertar as 5 questões de um baú.',
      STREAK_7: 'Falta responder 7 dias seguidos.',
      QUESTIONS_100: 'Faltam 100 questões.',
    },
    achievementCount: (code: AchievementCode, current: number, target: number) =>
      code === 'STREAK_7' ? `${current} de ${target} dias` : `${current} de ${target}`,
    unlockedToday: 'Liberado hoje',
    unlockedOn: (day: string, month: string) => `Liberado em ${day}/${month}`,
    wardrobeTitle: 'Guarda-roupa',
    wardrobeEmpty:
      'As sombras são as roupas que você ganha subindo de nível. A primeira chega no nível 2.',
    wardrobeSome: 'Cada nível novo libera uma roupa. As sombras são as que ainda faltam.',
    outfitTag: (level: number) => `Nível ${level}`,
    outfitOwnedA11y: (name: string, level: number) => `${name}, liberada no nível ${level}`,
    outfitHiddenA11y: (level: number) => `Roupa escondida, libera no nível ${level}`,
  },
  levelUp: {
    // Protótipos SubiuNivel e SubiuNivelMax (docs/prototype/source/SubiuNivel*.dc.html)
    kicker: 'VOCÊ SUBIU DE NÍVEL',
    level: (level: number) => `Nível ${level}`,
    character: 'Seu personagem',
    characterWith: (outfits: string) => `Seu personagem com ${outfits}`,
    gained: (outfits: string) => `Você ganhou: ${outfits}`,
    // "boné azul, bolsa de explorador e óculos de proteção", quando pula mais de um nível
    listSeparator: ', ',
    listLast: ' e ',
    collectionComplete: 'Coleção completa',
    collection: (owned: number, total: number) => `Coleção: ${owned} de ${total} roupas`,
    nextOutfit: (level: number) => `Próxima roupa no nível ${level}`,
    xpLeft: (xp: number) => `Faltam ${xp} XP. Até lá, só a sombra.`,
    outfitA11y: (name: string) => `${name}, na sua coleção`,
    nextOutfitA11y: (level: number) => `Roupa escondida, libera no nível ${level}`,
    allOutfits: 'Você tem todas as roupas. O nível continua subindo e mostra até onde você chegou.',
    wear: 'Vestir agora',
    wearA11y: 'Vestir agora',
    wearFailed: 'Não deu para vestir agora. Tente de novo.',
    missions: 'Voltar às missões',
    missionsA11y: 'Voltar às missões',
  },
  achievements: {
    title: 'Conquistas',
    loadError: 'Não deu para abrir as conquistas',
    retry: 'Tentar de novo',
    names: {
      FIRST_PERFECT_BLOCK: 'Primeiro bloco perfeito',
      STREAK_7: '7 dias de streak',
      QUESTIONS_100: '100 questões',
    },
    descriptions: {
      FIRST_PERFECT_BLOCK: 'Você acertou as 5 questões de um bloco.',
      STREAK_7: 'Você respondeu 7 dias seguidos.',
      QUESTIONS_100: 'Você já respondeu 100 questões.',
    },
    unlockedA11y: (name: string) => `Conquista liberada: ${name}`,
    lockedA11y: (name: string) => `Conquista bloqueada: ${name}`,
    // Aba Conquistas (Conquistas.dc.html e ConquistasNovo.dc.html)
    total: (total: number) => `/${total}`,
    countA11y: (n: number, total: number) => `${n} de ${total} conquistas liberadas`,
    noneYet: 'Todas bloqueadas por enquanto. O primeiro baú já conta para as três.',
    someYet: 'Cada conquista vale uma vez só e vira um selo no seu perfil. Roupas vêm dos níveis.',
    goals: {
      FIRST_PERFECT_BLOCK: 'Acerte as 5 questões de um baú.',
      STREAK_7: 'Responda pelo menos um baú por 7 dias seguidos. Domingo não quebra.',
      QUESTIONS_100: 'Responda 100 questões no total.',
    },
    rewards: {
      FIRST_PERFECT_BLOCK: 'Selo dourado no perfil',
      STREAK_7: 'Selo de fogo no perfil',
      QUESTIONS_100: 'Selo de livro no perfil',
    },
    // o ponto de partida de cada meta; a do bloco perfeito são as 5 questões de um baú
    zeroOf: {
      FIRST_PERFECT_BLOCK: '0 de 5',
      STREAK_7: '0 de 7 dias',
      QUESTIONS_100: '0 de 100',
    },
    unlockedOn: (day: string, month: string) => `Desbloqueada em ${day}/${month}`,
    progress: (code: AchievementCode, current: number, target: number, left: number) =>
      code === 'STREAK_7'
        ? `${current} de ${target} dias.${left <= 0 ? '' : left === 1 ? ' Falta 1.' : ` Faltam ${left}.`}`
        : `${current} de ${target}`,
    cardA11y: (state: string, detail: string) => `${state}. ${detail}`,
    lockedCardA11y: (state: string, goal: string, count: string | null) =>
      count ? `${state}. ${goal} ${count}.` : `${state}. ${goal}`,
    sheetUnlocked: (day: string, month: string) =>
      `Desbloqueada em ${day}/${month}. Ela não se repete.`,
    sheetProgress: (current: number, target: number) => `Progresso: ${current} de ${target}.`,
    rewardLabel: 'Libera:',
    sheetClose: 'Fechar',
    sheetCloseA11y: 'Fechar os detalhes da conquista',
    celebrationTitle: 'Conquista desbloqueada!',
    badgeHint: 'O selo já está no seu perfil.',
    close: 'Fechar a conquista',
    continue: 'Continuar',
    continueA11y: 'Continuar jogando',
  },
  streak: {
    days: (n: number) => (n === 1 ? '1 dia de streak' : `${n} dias de streak`),
    short: (n: number) => (n === 1 ? '1 dia' : `${n} dias`),
    label: (multiplier: boolean) =>
      multiplier ? 'SEQUÊNCIA DIÁRIA (STREAK) · VALE ×1,2 NOS PONTOS' : 'SEQUÊNCIA DIÁRIA (STREAK)',
    counted: 'Hoje já contou.',
    pending: 'Responda hoje para manter o streak.',
    none: 'Responda um baú hoje para acender o fogo.',
    offline: 'Atualiza quando a internet voltar.',
    lostTitle: 'Streak perdido',
    lostMessage: 'Sua sequência voltou para zero. Responda um bloco hoje para começar de novo.',
    restart: 'Começar de novo',
    restartA11y: 'Responder um bloco para começar um novo streak',
    // A semana do streak (Perfil.dc.html): segunda a domingo
    week: {
      a11y: 'Semana atual',
      letters: ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'],
      names: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
      states: {
        done: 'feito',
        doneToday: 'feito hoje',
        today: 'hoje, ainda não',
        later: 'ainda não',
        missed: 'sem bloco',
        sunday: 'domingo não quebra o streak',
      } satisfies Record<WeekDayState, string>,
      day: (name: string, date: number, state: string) => `${name} ${date}, ${state}`,
      rule: 'O streak conta de segunda a sábado. Domingo não quebra. O dia vira à meia-noite de Brasília, pelo relógio do servidor.',
    },
    // S16 Streak perdido (StreakPerdido.dc.html). O contrato não manda o recorde nem o tamanho do
    // streak que acabou: o título e o texto não citam número.
    lostScene: {
      title: 'Seu streak acabou',
      message:
        'Um dia ficou sem nenhum bloco respondido. O streak conta de segunda a sábado e o domingo não quebra.',
      fireBadge: 'Para o selo de fogo',
      clock:
        'A conta é feita pelo servidor no horário de Brasília. Mudar o relógio do celular não cria nem salva streak.',
      start: 'Começar um novo streak hoje',
    },
  },
  block: {
    // Protótipo PerguntaAberta e estados (docs/prototype/source/Pergunta*.dc.html)
    chest: (index: number) => `Baú ${index}`,
    chestLoading: 'Baú',
    backA11y: 'Voltar para o mapa',
    progress: (n: number, total: number) => `PERGAMINHO ${n} DE ${total}`,
    subjects: {
      quimica: 'Química',
      fisica: 'Física',
      matematica: 'Matemática',
      biologia: 'Biologia',
      portugues: 'Português',
    } satisfies Record<Subject, string>,
    timeLeftA11y: (seconds: number) => `Faltam ${seconds} segundos`,
    bonusOn: 'Bônus rápido ativo',
    bonusOff: 'Sem bônus rápido',
    bonusLost: 'Sem bônus nesta questão',
    alternativeA11y: (label: string, text: string) => `Alternativa ${label}: ${text}`,
    chosenA11y: ', escolhida',
    rightA11y: ', resposta certa',
    wrongA11y: ', sua resposta, errada',
    chosenTag: 'SUA ESCOLHA',
    rightTag: 'CERTA',
    wrongTag: 'SUA RESPOSTA',
    pickNone: 'Escolha uma alternativa. A dica da IA aparece se você errar.',
    confirm: 'Confirmar resposta',
    right: (points: number) => `Acertou! +${points} pontos`,
    wrong: (label: string) => `Não foi dessa vez. A certa é a ${label}.`,
    timeUp: (label: string) => `O tempo acabou. A certa é a ${label}.`,
    pointsBase: (points: number) => `+${points} acerto`,
    pointsSpeed: (points: number) => `+${points} rápido`,
    pointsStreak: (multiplier: number) => `×${String(multiplier).replace('.', ',')} streak`,
    saving: 'Pontos na tela já. Salvando no servidor…',
    saved: 'Confirmado pelo servidor.',
    rejected: 'O servidor não aceitou esta resposta. Os pontos dela não contam.',
    queued: 'Sem internet: a resposta ficou na fila. Os pontos valem quando o servidor confirmar.',
    // PerguntaSaiuDoApp: o aviso neutro, com os segundos fora do app
    leftApp: (seconds: number) =>
      `Você saiu do app por ${seconds} s. O tempo continuou correndo, e o bônus de rapidez não vale nesta questão.`,
    closeAway: 'Fechar aviso',
    next: 'Pegar o próximo pergaminho',
    toResult: 'Ver resultado do bloco',
    leaveTitle: 'Sair do baú agora?',
    leaveNone: (index: number) =>
      `Você ainda não respondeu nenhum pergaminho. O baú ${index} fica esperando no mapa.`,
    leaveSome: (answered: number, total: number) =>
      `Você respondeu ${answered} de ${total}. Suas respostas ficam salvas.`,
    stay: 'Continuar respondendo',
    leave: 'Voltar ao mapa',
    finished: 'Bloco concluído',
    // pergaminho que sobe e desenrola antes da questão (Carta.dc.html)
    unrolling: 'Abrindo o pergaminho',
    skipAnimation: 'Pular animação',
    loadError: 'Não deu para abrir o bloco',
    retry: 'Tentar de novo',
  },
  // O baú no chão do mapa antes do bloco (Carta.dc.html e CartaContinuar.dc.html)
  chest: {
    arrived: (index: number) => `Chegou no baú ${index}`,
    inside: (total: number, subject: string) =>
      `Tem ${total} pergaminhos aqui dentro. Cada um é uma questão de ${subject}.`,
    open: 'Abrir o baú',
    left: (count: number) => (count === 1 ? '1 pergaminho no baú' : `${count} pergaminhos no baú`),
    leftTag: (count: number) => (count === 1 ? '1 PERGAMINHO' : `${count} PERGAMINHOS`),
    takeHint: 'Pegue um pergaminho para ver a questão. O tempo começa quando ele abre.',
    take: (n: number) => `Pegar o pergaminho ${n}`,
  },
  hint: {
    // Protótipos PerguntaErrou, PerguntaDica, PerguntaDicaPadrao e PerguntaSemDicas
    ask: 'Entender o erro com a IA',
    askLeft: (left: number, limit: number) =>
      `Entender o erro com a IA · restam ${left} de ${limit} hoje`,
    title: 'DICA DA IA',
    cursor: '▌',
    writing: 'Escrevendo…',
    waiting: 'Esperando a sua resposta chegar…',
    stop: 'Parar',
    stopA11y: 'Parar a dica',
    // o pedido já chegou ao servidor, que conta a dica no começo
    stopped: 'Dica parada. Ela conta no limite de hoje.',
    // parou antes de pedir (a resposta ainda estava na fila): não conta
    stoppedEarly: 'Você parou a dica.',
    left: (left: number, limit: number) => `Restam ${left} de ${limit} dicas hoje`,
    // dica padrão: entra quando a da IA falha, atrasa ou chega quebrada, ou sem internet
    fallbackTitle: {
      failed: 'DICA PADRÃO · A IA NÃO RESPONDEU',
      offline: 'DICA PADRÃO · SEM INTERNET',
    },
    fallback: {
      failed:
        'Releia o enunciado e corte as alternativas que você tem certeza que estão erradas. Esta dica não gasta o seu limite de hoje.',
      offline:
        'Releia o enunciado e corte as alternativas que você tem certeza que estão erradas. A dica da IA volta quando a internet voltar e não gasta o seu limite.',
    },
    // sem o /me (429 antes de a cota chegar), sem o número
    outTitle: (limit: number | null) =>
      limit === null ? 'Acabaram as dicas de hoje' : `Acabaram as ${limit} dicas de hoje`,
    outBody: 'Elas voltam à meia-noite, horário de Brasília. No Premium as dicas não têm limite.',
    plan: 'Ver o Premium',
  },
  plan: {
    // Protótipo Plano (docs/prototype/source/Plano.dc.html)
    title: 'Plano',
    closeA11y: 'Fechar a tela do Plano',
    close: 'Fechar',
    today: 'Dicas da IA hoje',
    unlimitedSymbol: '∞',
    left: (limit: number) => `de ${limit} dicas sobrando`,
    leftA11y: (left: number, limit: number) => `${left} de ${limit} dicas sobrando hoje`,
    unlimited: 'dicas, sem limite',
    unlimitedA11y: 'Dicas sem limite hoje',
    resets: 'Voltam à meia-noite, horário de Brasília.',
    resetsUnlimited: 'Peça quantas dicas quiser.',
    yourPlan: 'SEU PLANO',
    current: { freemium: 'Seu plano: Freemium', premium: 'Seu plano: Premium' },
    freemium: {
      name: 'Freemium',
      price: 'Grátis',
      items: ['3 dicas por dia', 'Mapa, streak e ranking', 'Todas as conquistas'],
    },
    premium: {
      name: 'Premium',
      price: 'Preço a definir',
      highlight: 'Dicas sem limite',
      items: ['Tudo do Freemium'],
    },
    same: 'Questões, pontos e streak são iguais nos dois planos. O Premium só tira o limite das dicas.',
    wantPremium: 'Quero o Premium',
    notForSale: 'O Premium ainda não está à venda. Nada foi cobrado.',
    note: 'O plano vem do servidor, e nada é cobrado aqui.',
    loadError: 'Algo deu errado nesta tela',
    loadErrorMessage: 'O plano não abriu. O resto do app continua funcionando.',
    retry: 'Tentar de novo',
  },
  result: {
    chest: (chest: number, subject: Subject) => `BAÚ ${chest} · ${subjectCaps[subject]}`,
    perfect: 'Bloco perfeito!',
    done: 'Bloco concluído!',
    stamp: (correct: number, total: number) => `${correct}/${total}`,
    pointsTitle: 'Seus pontos',
    points: (points: number) => `+${points}`,
    pointsA11y: (points: number) => `${points} pontos no bloco`,
    correctLabel: 'Acertos',
    correct: (correct: number, total: number) => `${correct} de ${total}`,
    perCorrectLabel: 'Pontos por acerto',
    fastLabel: 'Bônus rápido (até 0:30)',
    times: (count: number, each: number, product: number) => `${count} × ${each} = ${product}`,
    streakLabel: 'Streak ativo',
    multiplier: (m: number) => (m > 1 ? `× ${String(m).replace('.', ',')}` : 'sem streak'),
    totalLabel: 'Total do bloco',
    total: (points: number) => (points === 1 ? '1 ponto' : `${points} pontos`),
    rowA11y: (label: string, value: string) => `${label}: ${value}`,
    confirmed: (week: string) => `Confirmado pelo servidor. Total da semana: ${week}`,
    sending: 'Enviando ao servidor…',
    rejected: (count: number) =>
      count === 1
        ? 'O servidor não aceitou 1 resposta deste bloco. Os pontos dela não contam.'
        : `O servidor não aceitou ${count} respostas deste bloco. Os pontos delas não contam.`,
    level: (level: number) => `Nível ${level}`,
    xp: (current: number, needed: number, nextOutfit: boolean) =>
      `${current} de ${needed} XP. Faltam ${needed - current} para ${
        nextOutfit ? 'a próxima roupa' : 'o próximo nível'
      }.`,
    newAchievement: 'CONQUISTA NOVA',
    newAchievementA11y: (name: string) => `Conquista nova: ${name}`,
    badgeHint: 'Virou um selo no seu perfil.',
    nextReady: 'O próximo bloco já está carregado.',
    backToMap: (nextChest: number | null) =>
      nextChest === null ? 'Voltar ao mapa' : `Voltar ao mapa: baú ${nextChest} liberado`,
    backToTrail: 'Voltar à trilha',
    seeRanking: 'Ver ranking',
  },
  screenError: {
    title: 'Algo deu errado nesta tela',
    message: 'Esta tela não abriu. O resto do app continua funcionando.',
    retry: 'Tentar de novo',
  },
  gamificationUnavailable: {
    title: 'Gamificação indisponível',
    message: 'Pontos, streak, missões e ranking estão desligados agora. Volte daqui a pouco.',
    retry: 'Tentar de novo',
    retryA11y: 'Buscar a gamificação de novo',
  },
  offline: {
    message: 'Sem internet. Suas respostas ficam guardadas aqui.',
  },
  points: {
    a11y: (formatted: string) => `${formatted} pontos`,
  },
  errors: {
    INVALID_CREDENTIALS: 'E-mail ou senha incorretos',
    NETWORK_ERROR: 'Sem internet. Confira a conexão e tente de novo.',
    default: 'Algo deu errado. Tente de novo.',
  },
} as const;

/** Texto para o aluno a partir do code do erro da API. */
export const errorText = (code: string | undefined): string =>
  (code && (texts.errors as Record<string, string>)[code]) || texts.errors.default;

/** Missões do dia quando as da IA vêm fora do schema, com meta impossível ou de outro dia. */
export const DEFAULT_MISSIONS: readonly Mission[] = [
  {
    id: 'default-answer',
    kind: 'ANSWER_QUESTIONS',
    title: 'Responda 10 questões',
    target: 10,
    rewardXp: 50,
  },
  {
    id: 'default-correct',
    kind: 'CORRECT_ANSWERS',
    title: 'Acerte 5 questões',
    target: 5,
    rewardXp: 50,
  },
  {
    id: 'default-block',
    kind: 'COMPLETE_BLOCKS',
    title: 'Complete 1 bloco',
    target: 1,
    rewardXp: 40,
  },
];

/** Nome de cada roupa do catálogo (src/domain/level.ts), uma por nível do 2 ao 8. */
export const OUTFIT_NAMES: Readonly<Record<string, string>> = {
  'outfit-1': 'Boné azul',
  'outfit-2': 'Bolsa de explorador',
  'outfit-3': 'Óculos de proteção',
  'outfit-4': 'Tênis laranja',
  'outfit-5': 'Cachecol listrado',
  'outfit-6': 'Jaleco de química',
  'outfit-7': 'Coroa de papel',
};
