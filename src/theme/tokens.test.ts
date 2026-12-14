import { readFileSync } from 'fs';
import { join } from 'path';

import { fontFamily, palette, pixelFontFamily, tokens, type PixelWeight } from './tokens';

// O tokens.ts precisa bater com o design system aprovado (design-system/tokens.json).
type Json = { [key: string]: unknown };

const source = JSON.parse(
  readFileSync(join(__dirname, '../../design-system/tokens.json'), 'utf8'),
) as Json;

function node(path: string): Json {
  return path.split('.').reduce<Json>((acc, key) => {
    const next = acc[key];
    if (typeof next !== 'object' || next === null) throw new Error(`token ausente: ${path}`);
    return next as Json;
  }, source);
}

function value(path: string): unknown {
  const raw = node(path)['$value'];
  if (typeof raw === 'string' && raw.startsWith('{') && raw.endsWith('}')) {
    return value(raw.slice(1, -1));
  }
  return raw;
}

function hex(path: string): string {
  const v = value(path) as { hex: string };
  return v.hex.toLowerCase();
}

function dimension(path: string): number {
  return (value(path) as { value: number }).value;
}

describe('tokens', () => {
  it('a paleta traz todas as cores de cor.* com o hex do design system', () => {
    const groups = [
      'marca',
      'app',
      'jogo',
      'suave',
      'neutro',
      'acessivel',
      'avatar',
      'mapa',
      'pixel',
    ] as const;
    for (const group of groups) {
      const names = Object.keys(node(`cor.${group}`)).filter((k) => !k.startsWith('$'));
      for (const name of names) {
        const key = `${group}.${name}` as keyof typeof palette;
        expect({ key, hex: palette[key]?.toLowerCase() }).toEqual({
          key,
          hex: hex(`cor.${group}.${name}`),
        });
      }
    }
  });

  it('as cores com significado saem dos tokens semantico.*', () => {
    const map: Record<string, string> = {
      background: 'semantico.fundo.tela',
      surface: 'semantico.fundo.cartao',
      header: 'semantico.fundo.cabecalho',
      celebration: 'semantico.fundo.festa',
      question: 'semantico.fundo.questao',
      text: 'semantico.texto.principal',
      textSecondary: 'semantico.texto.secundario',
      link: 'semantico.texto.link',
      onPrimary: 'semantico.texto.sobreAzul',
      onCelebration: 'semantico.texto.sobreRoxo',
      primary: 'semantico.acao.primaria',
      accent: 'semantico.acao.destaque',
      success: 'semantico.resposta.certaTexto',
      successSurface: 'semantico.resposta.certaFundo',
      danger: 'semantico.resposta.erradaTexto',
      dangerSurface: 'semantico.resposta.erradaFundo',
      selected: 'semantico.resposta.selecionada',
      points: 'semantico.quest.pontos',
      streak: 'semantico.quest.streak',
      achievement: 'semantico.quest.conquista',
      ranking: 'semantico.quest.ranking',
      hint: 'semantico.quest.dicaIa',
      hintUsed: 'semantico.quest.dicaGasta',
      hintUsedStroke: 'semantico.quest.dicaGastaTraco',
      dark: 'semantico.fundo.escuro',
      offline: 'semantico.fundo.escuro',
      onDark: 'semantico.texto.sobreEscuro',
      onOffline: 'semantico.texto.sobreEscuro',
      onDarkSecondary: 'semantico.texto.sobreEscuroApoio',
      border: 'semantico.borda.controle',
      gameOutline: 'semantico.borda.jogo',
      inactive: 'semantico.icone.inativo',
      accentText: 'semantico.texto.destaqueRoxo',
      step: 'semantico.fundo.passo',
      locked: 'semantico.fundo.bloqueado',
      reading: 'semantico.quest.missaoLeitura',
      xp: 'semantico.quest.xp',
      lockedTag: 'semantico.fundo.etiquetaBloqueada',
      onLockedTag: 'semantico.texto.etiquetaBloqueada',
      ownedBorder: 'semantico.borda.roupaLiberada',
      parchment: 'semantico.fundo.pergaminho',
      field: 'semantico.fundo.campo',
      onAnswer: 'semantico.texto.sobreResposta',
      pipPending: 'semantico.icone.tracoPendente',
      away: 'semantico.fundo.aviso',
      awayBorder: 'semantico.borda.aviso',
      hintCursor: 'semantico.quest.cursorDica',
      onDarkAccent: 'semantico.texto.sobreEscuroDestaque',
      darkBorder: 'semantico.borda.sobreEscuro',
      nextOutfit: 'semantico.fundo.roupaProxima',
      rowDivider: 'semantico.borda.linha',
      levelBadge: 'semantico.quest.seloNivel',
      resultAccent: 'semantico.quest.resultado',
      questionsBadge: 'semantico.quest.seloQuestoes',
      achievementLockedIcon: 'semantico.icone.conquistaBloqueada',
      achievementIdleBadge: 'semantico.fundo.seloInativo',
      achievementIdleIcon: 'semantico.icone.seloInativo',
      streakText: 'semantico.texto.streak',
      emptyIcon: 'semantico.icone.vazio',
      follower: 'semantico.quest.seguidor',
      noticeRead: 'semantico.fundo.avisoLido',
    };
    for (const [key, path] of Object.entries(map)) {
      const actual = (tokens.color as Record<string, string>)[key];
      expect({ key, hex: actual?.toLowerCase() }).toEqual({ key, hex: hex(path) });
    }
  });

  it('as 13 disciplinas têm cor e fundo do design system', () => {
    const names = Object.keys(node('cor.disciplina')).filter((k) => !k.startsWith('$'));
    expect(names).toHaveLength(13);
    for (const name of names) {
      const subject = (tokens.subject as Record<string, { color: string; surface: string }>)[name];
      expect(subject?.color.toLowerCase()).toBe(hex(`cor.disciplina.${name}.cor`));
      expect(subject?.surface.toLowerCase()).toBe(hex(`cor.disciplina.${name}.fundo`));
    }
  });

  it('o personagem tem 6 tons de pele e 6 cores de cabelo, na ordem do schema Avatar', () => {
    expect(tokens.avatar.skin).toHaveLength(6);
    expect(tokens.avatar.hair).toHaveLength(6);
    tokens.avatar.skin.forEach((c, i) => expect(c.toLowerCase()).toBe(hex(`cor.avatar.pele${i}`)));
    tokens.avatar.hair.forEach((c, i) =>
      expect(c.toLowerCase()).toBe(hex(`cor.avatar.cabelo${i}`)),
    );
  });

  it('o mapa tem grama, trilha, árvore e água vindas de cor.mapa', () => {
    expect(tokens.map.grass.toLowerCase()).toBe(hex('cor.mapa.grama'));
    expect(tokens.map.path.toLowerCase()).toBe(hex('cor.mapa.trilha'));
    expect(tokens.map.tree.toLowerCase()).toBe(hex('cor.mapa.arvore'));
    expect(tokens.map.water.toLowerCase()).toBe(hex('cor.mapa.agua'));
    expect(tokens.map.field.toLowerCase()).toBe(hex('cor.mapa.campo'));
    expect(tokens.map.fieldCheck.toLowerCase()).toBe(hex('cor.mapa.campoXadrez'));
  });

  it('a trilha se destaca da grama com contraste de pelo menos 3, porque mostra por onde andar', () => {
    const luminance = (h: string) => {
      const [r, g, b] = [1, 3, 5].map((i) => {
        const c = parseInt(h.slice(i, i + 2), 16) / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const [a, b] = [luminance(tokens.map.path), luminance(tokens.map.grass)].sort((x, y) => y - x);
    expect((a + 0.05) / (b + 0.05)).toBeGreaterThanOrEqual(3);
  });

  it('todo token de cor diz a origem: observado, aproximado ou derivado', () => {
    const tipos = new Set(['observado', 'aproximado', 'derivado']);
    for (const group of ['avatar', 'mapa']) {
      const names = Object.keys(node(`cor.${group}`)).filter((k) => !k.startsWith('$'));
      for (const name of names) {
        const ext = node(`cor.${group}.${name}`)['$extensions'] as Json;
        const origem = ext['br.estudaquest.origem'] as { tipo: string };
        expect(tipos.has(origem.tipo)).toBe(true);
      }
    }
  });

  it('espaço, raio e medidas são os números do design system', () => {
    for (const n of [4, 8, 12, 16, 20, 24, 32] as const) {
      expect(tokens.space[n]).toBe(dimension(`espaco.${n}`));
    }
    const radius = {
      chip: 'raio.chip',
      button: 'raio.botao',
      alternative: 'raio.alternativa',
      card: 'raio.cartaoApp',
      shortcut: 'raio.atalho',
      gameCard: 'raio.cartaoJogo',
      pill: 'raio.pilula',
      tile: 'raio.icone',
      tag: 'raio.etiqueta',
      sheet: 'raio.folha',
      rankRow: 'raio.linhaRanking',
      formCard: 'raio.cartaoForm',
      gameIcon: 'raio.iconeJogo',
      checkbox: 'raio.caixaMarcar',
    } as const;
    for (const [key, path] of Object.entries(radius)) {
      expect(tokens.radius[key as keyof typeof radius]).toBe(dimension(path));
    }
    const size = {
      settingAvatar: 'medida.configAvatar',
      settingCharacter: 'medida.configPersonagem',
      settingCharacterLeft: 'medida.configPersonagemRecuo',
      settingCharacterTop: 'medida.configPersonagemTopo',
      rowIcon: 'medida.linhaIcone',
      rowHeight: 'medida.linhaAltura',
      rowBlockHeight: 'medida.linhaBlocoAltura',
      switchWidth: 'medida.chaveLargura',
      switchHeight: 'medida.chaveAltura',
      switchKnob: 'medida.chaveBolinha',
      switchInset: 'medida.chaveFolga',
      segmentHeight: 'medida.filtroAltura',
      noticeIcon: 'medida.avisoIcone',
      noticeDot: 'medida.avisoPonto',
      noticeDotTop: 'medida.avisoPontoTopo',
      noticeEmptyTop: 'medida.avisoVazioTopo',
      noticeCharacter: 'medida.avisoPersonagem',
      screenMargin: 'medida.margemTela',
      alternativeHeight: 'medida.alternativaAltura',
      alternativeGap: 'medida.alternativaGap',
      letter: 'medida.letra',
      buttonHeight: 'medida.botaoAltura',
      chipHeight: 'medida.chipAltura',
      gameBorder: 'medida.bordaJogo',
      cardBorder: 'medida.bordaCartao',
      cardGap: 'medida.cartaoGap',
      headerHeight: 'medida.cabecalhoAltura',
      headerMargin: 'medida.cabecalhoMargem',
      headerButton: 'medida.botaoCabecalho',
      bellButton: 'medida.sino',
      tabBarHeight: 'medida.barraAbasAltura',
      tabCenter: 'medida.abaCentral',
      headerGap: 'medida.cabecalhoGap',
      sealGap: 'medida.seloGap',
      pointsGap: 'medida.pontosGap',
      sealInset: 'medida.seloRecuo',
      sealPadding: 'medida.seloMargem',
      pointsPaddingV: 'medida.pontosVertical',
      pointsPaddingH: 'medida.pontosHorizontal',
      diamond: 'medida.losango',
      flamePixel: 'medida.pixelFogo',
      tabBarPadding: 'medida.abaRecuo',
      tabGap: 'medida.abaGap',
      tabCenterGap: 'medida.abaCentralGap',
      tabCenterRise: 'medida.abaCentralSobe',
      ring: 'medida.anel',
      ringRadius: 'medida.anelRaio',
      ringStroke: 'medida.anelTraco',
      missionIcon: 'medida.missaoIcone',
      sealBorder: 'medida.bordaSelo',
      missionBar: 'medida.barraMissao',
      outfitBoxWidth: 'medida.roupaLargura',
      outfitBoxHeight: 'medida.roupaAltura',
      outfitPixel: 'medida.pixelRoupa',
      tallButton: 'medida.botaoAlto',
      narrowText: 'medida.textoEstreito',
      followHeight: 'medida.seguirAltura',
      followMinWidth: 'medida.seguirLargura',
      exampleHeight: 'medida.exemploAltura',
      searchIconInset: 'medida.buscaIconeRecuo',
      searchIndent: 'medida.buscaTextoRecuo',
      studentRowPaddingV: 'medida.linhaAlunoVertical',
      emptySearchIcon: 'medida.buscaVaziaIcone',
      profileStageWidth: 'medida.palcoPerfilLargura',
      profileStageHeight: 'medida.palcoPerfilAltura',
      profileShadowHeight: 'medida.sombraPerfilAltura',
      profileShadowInset: 'medida.sombraPerfilRecuo',
      profileCountsGap: 'medida.contadoresGap',
      noteIcon: 'medida.notaIcone',
      emptyCircle: 'medida.vazioCirculo',
      emptyCircleIcon: 'medida.vazioCirculoIcone',
      stepDot: 'medida.passo',
      countWidth: 'medida.contagemLargura',
      panelPaddingV: 'medida.cartaoRecuo',
      listGap: 'medida.listaGap',
      claimOutline: 'medida.contornoResgate',
      bulb: 'medida.lampada',
      planBand: 'medida.faixaPlano',
      planGap: 'medida.planoGap',
      planCardPaddingV: 'medida.cartaoPlanoVertical',
      tagPaddingV: 'medida.etiquetaVertical',
      tagPaddingH: 'medida.etiquetaHorizontal',
      planButton: 'medida.botaoPlano',
      profileFrameWidth: 'medida.perfilMolduraLargura',
      profileFrameHeight: 'medida.perfilMolduraAltura',
      profileCharacter: 'medida.perfilPersonagem',
      profileHeaderTop: 'medida.perfilTopo',
      profileGap: 'medida.perfilGap',
      xpBar: 'medida.barraXp',
      xpBorder: 'medida.bordaXp',
      streakTile: 'medida.streakIcone',
      achievementTile: 'medida.conquistaIcone',
      achievementBar: 'medida.barraConquista',
      achievementBadge: 'medida.conquistaSelo',
      achievementBadgeIcon: 'medida.conquistaSeloIcone',
      achievementLock: 'medida.conquistaCadeado',
      achievementLockIcon: 'medida.conquistaCadeadoIcone',
      achievementChevron: 'medida.conquistaSeta',
      achievementSheetBadge: 'medida.conquistaDetalhe',
      achievementSheetIcon: 'medida.conquistaDetalheIcone',
      achievementRewardIcon: 'medida.conquistaRecompensaIcone',
      outfitArt: 'medida.roupaArte',
      outfitBorder: 'medida.bordaRoupa',
      dropPixel: 'medida.pixelGota',
      starPixel: 'medida.pixelEstrela',
      timer: 'medida.cronometro',
      timerRadius: 'medida.cronometroRaio',
      timerStroke: 'medida.cronometroTraco',
      pipWidth: 'medida.tracoLargura',
      pipHeight: 'medida.tracoAltura',
      parchmentRoll: 'medida.faixaPergaminho',
      alternativeMin: 'medida.alternativaMinima',
      alternativeBorder: 'medida.bordaAlternativa',
      chosenBorder: 'medida.bordaEscolhida',
      stopPaddingH: 'medida.pararMargem',
      levelUpTop: 'medida.subiuTopo',
      levelUpGap: 'medida.subiuGap',
      levelTagPaddingV: 'medida.subiuSeloVertical',
      levelTagPaddingH: 'medida.subiuSeloHorizontal',
      levelUpCharacter: 'medida.subiuPersonagem',
      levelUpStage: 'medida.subiuPalco',
      levelUpRays: 'medida.subiuRaios',
      levelUpRaysTop: 'medida.subiuRaiosTopo',
      levelUpButton: 'medida.subiuBotao',
      levelUpCardPaddingV: 'medida.subiuCartaoVertical',
      nextOutfitWidth: 'medida.subiuRoupaLargura',
      nextOutfitHeight: 'medida.subiuRoupaAltura',
      collectionWidth: 'medida.colecaoLargura',
      collectionHeight: 'medida.colecaoAltura',
      collectionGap: 'medida.colecaoGap',
      confetti: 'medida.confete',
      confettiFall: 'medida.confeteQueda',
      weekDay: 'medida.semanaDia',
      weekBorder: 'medida.semanaBorda',
      weekFlamePixel: 'medida.semanaFogoPixel',
      weekRing: 'medida.semanaAnel',
      weekRingOffset: 'medida.semanaAnelRecuo',
      weekTop: 'medida.semanaTopo',
      lostStage: 'medida.perdidoPalco',
      lostGround: 'medida.perdidoChao',
      lostGroundEdge: 'medida.perdidoChaoBorda',
      lostCloudX: 'medida.perdidoNuvemX',
      lostCloudY: 'medida.perdidoNuvemY',
      lostCloudPixel: 'medida.perdidoNuvemPixel',
      lostRainX: 'medida.perdidoGotaX',
      lostRainY: 'medida.perdidoGotaY',
      lostRainStep: 'medida.perdidoGotaPasso',
      lostRainWidth: 'medida.perdidoGotaLargura',
      lostRainHeight: 'medida.perdidoGotaAltura',
      lostRainFall: 'medida.perdidoGotaQueda',
      lostCharacterX: 'medida.perdidoPersonagemX',
      lostCharacterY: 'medida.perdidoPersonagemY',
      lostCharacter: 'medida.perdidoPersonagem',
      lostDropX: 'medida.perdidoFogoX',
      lostDropY: 'medida.perdidoFogoY',
      lostDropGap: 'medida.perdidoFogoRecuo',
      lostSmokeStep: 'medida.perdidoFumacaPasso',
      lostDropPixel: 'medida.perdidoFogoPixel',
      lostSmoke: 'medida.perdidoFumaca',
      lostSmokeRise: 'medida.perdidoFumacaSobe',
      lostSheetTop: 'medida.perdidoFolhaTopo',
      lostSheetBottom: 'medida.perdidoFolhaBaixo',
      lostTileGap: 'medida.perdidoQuadroGap',
      lostTilePaddingV: 'medida.perdidoQuadroVertical',
      welcomeSky: 'medida.boasVindasCeu',
      welcomeGrass: 'medida.boasVindasGrama',
      welcomeGrassEdge: 'medida.boasVindasGramaBorda',
      welcomeSheet: 'medida.boasVindasFolha',
      welcomeSheetTop: 'medida.boasVindasFolhaTopo',
      welcomeSheetSide: 'medida.boasVindasFolhaLado',
      welcomeCloud1X: 'medida.boasVindasNuvem1X',
      welcomeCloud1Y: 'medida.boasVindasNuvem1Y',
      welcomeCloud1Pixel: 'medida.boasVindasNuvem1Pixel',
      welcomeCloud2X: 'medida.boasVindasNuvem2X',
      welcomeCloud2Y: 'medida.boasVindasNuvem2Y',
      welcomeCloud2Pixel: 'medida.boasVindasNuvem2Pixel',
      welcomeCharacter: 'medida.boasVindasPersonagem',
      welcomeStageWidth: 'medida.boasVindasPalcoLargura',
      welcomeStageHeight: 'medida.boasVindasPalcoAltura',
      welcomeFriend: 'medida.boasVindasAmigo',
      welcomeFloor: 'medida.boasVindasChao',
      welcomeEnter: 'medida.boasVindasEntrada',
      welcomeDayWidth: 'medida.boasVindasDiaLargura',
      welcomeDayHeight: 'medida.boasVindasDiaAltura',
      welcomeDays: 'medida.boasVindasDias',
      welcomeNumber: 'medida.boasVindasNumero',
      welcomeDot: 'medida.boasVindasPonto',
      welcomeDotActive: 'medida.boasVindasPontoAtivo',
      welcomeSkipInset: 'medida.boasVindasPularRecuo',
      loginSky: 'medida.entrarCeu',
      loginGrass: 'medida.entrarGrama',
      loginGrassEdge: 'medida.entrarGramaBorda',
      loginSheet: 'medida.entrarFolha',
      loginCloudX: 'medida.entrarNuvemX',
      loginCloudY: 'medida.entrarNuvemY',
      loginCloudPixel: 'medida.entrarNuvemPixel',
      loginCharacter: 'medida.entrarPersonagem',
      loginCharacterX: 'medida.entrarPersonagemX',
      loginCharacterY: 'medida.entrarPersonagemY',
      loginTitleX: 'medida.entrarTituloX',
      loginTitleY: 'medida.entrarTituloY',
      loginField: 'medida.entrarCampo',
      loginFieldEye: 'medida.entrarCampoOlho',
      bob: 'medida.pulo',
      resultTop: 'medida.resultadoTopo',
      resultSide: 'medida.resultadoLado',
      resultBottom: 'medida.resultadoBase',
      resultGap: 'medida.resultadoGap',
      resultCharacter: 'medida.resultadoPersonagem',
      resultPeek: 'medida.resultadoEspiada',
      resultRise: 'medida.resultadoSobe',
      resultRow: 'medida.resultadoLinha',
      resultChipV: 'medida.resultadoChipVertical',
      stampTop: 'medida.resultadoCarimboTopo',
      stampSide: 'medida.resultadoCarimboLado',
      stampPaddingH: 'medida.resultadoCarimboHorizontal',
      medal: 'medida.resultadoMedalha',
      medalStar: 'medida.resultadoEstrela',
      readyDot: 'medida.resultadoPonto',
      resultButton: 'medida.resultadoBotao',
      achievementCardV: 'medida.resultadoConquistaVertical',
      achievementCardH: 'medida.resultadoConquistaHorizontal',
      inviteCharacter: 'medida.personagemConvite',
      topAvatar: 'medida.avatarTopo',
      topPosition: 'medida.posicaoTopo',
      topRow: 'medida.linhaTopo',
      rankRow: 'medida.linhaRanking',
      rankPosition: 'medida.posicaoLinha',
      rankAvatar: 'medida.avatarLinha',
      rankPoints: 'medida.pontosLinha',
      myRankRow: 'medida.minhaLinha',
      podiumFirst: 'medida.podio1',
      podiumSecond: 'medida.podio2',
      podiumThird: 'medida.podio3',
      infoDot: 'medida.bolinhaInfo',
      tieStep: 'medida.passoDesempate',
      podiumOverlap: 'medida.podioSobreposto',
      awayIconTop: 'medida.avisoSaidaIconeTopo',
      avatarSky: 'medida.avatarCeu',
      avatarGrass: 'medida.avatarGrama',
      avatarGrassEdge: 'medida.avatarGramaBorda',
      avatarSheetTop: 'medida.avatarFolhaTopo',
      avatarCharacter: 'medida.avatarPersonagem',
      avatarWalker: 'medida.avatarAndando',
      avatarWalkerRight: 'medida.avatarAndandoDireita',
      avatarFloor: 'medida.avatarChao',
      avatarCloud1X: 'medida.avatarNuvem1X',
      avatarCloud1Y: 'medida.avatarNuvem1Y',
      avatarCloud1Pixel: 'medida.avatarNuvem1Pixel',
      avatarCloud2Right: 'medida.avatarNuvem2Direita',
      avatarCloud2Y: 'medida.avatarNuvem2Y',
      avatarCloud2Pixel: 'medida.avatarNuvem2Pixel',
      avatarCloud2Width: 'medida.avatarNuvem2Largura',
      avatarBadgeBottom: 'medida.avatarSeloBaixo',
      avatarBadgePaddingH: 'medida.avatarSeloLado',
      avatarSwatchGap: 'medida.avatarBolinhaGap',
      avatarSwatchBorder: 'medida.avatarBolinhaBorda',
      avatarRingIdle: 'medida.avatarAnel',
      avatarChipPadding: 'medida.avatarBotaoLado',
      avatarChipBorder: 'medida.avatarBotaoBorda',
      avatarFooter: 'medida.avatarRodape',
      avatarLockPaddingV: 'medida.avatarAvisoVertical',
      fieldBorder: 'medida.bordaCampo',
      formGap: 'medida.formGap',
      formCardPaddingV: 'medida.cartaoFormVertical',
      stepHeight: 'medida.etapaAltura',
      shortGap: 'medida.gapCurto',
      checkbox: 'medida.caixaMarcar',
      ruleIcon: 'medida.regraIcone',
      rulesTop: 'medida.regrasTopo',
      gameIcon: 'medida.iconeJogo',
    } as const;
    for (const [key, path] of Object.entries(size)) {
      expect(tokens.size[key as keyof typeof size]).toBe(dimension(path));
    }
    expect(tokens.touchTarget).toBe(dimension('medida.toqueMinimo'));
    expect(tokens.size.stampTilt).toBe(value('medida.resultadoCarimboGiro'));
  });

  it('os estilos de texto usam a Inter no peso, tamanho, altura e itálico do design system', () => {
    const styles = {
      score: 'placar',
      highlight: 'destaque',
      title: 'titulo',
      subtitle: 'subtitulo',
      body: 'corpo',
      bodyStrong: 'corpoForte',
      caption: 'apoio',
      badge: 'selo',
      headerTitle: 'tituloCabecalho',
      headerLabel: 'rotuloCabecalho',
      counter: 'contador',
      tab: 'aba',
      tabActive: 'abaAtiva',
      summaryTitle: 'resumoTitulo',
      ringCount: 'anelContagem',
      cardTitle: 'cartaoTitulo',
      itemTitle: 'itemTitulo',
      note: 'nota',
      noteBold: 'notaForte',
      step: 'passoTexto',
      reward: 'selinho',
      fine: 'miudo',
      fineSemi: 'miudoSemi',
      fineBold: 'miudoForte',
      fineBlack: 'miudoNegrito',
      bigNumber: 'numeroGrande',
      planTitle: 'tituloCartao',
      price: 'preco',
      priceNote: 'precoApoio',
      label: 'rotulo',
      bodyMedium: 'corpoMedio',
      small: 'pequeno',
      smallStrong: 'pequenoForte',
      tag: 'etiqueta',
      bodyLong: 'apoioLongo',
      footnote: 'notaRodape',
      mapTag: 'seloMapa',
      mapCardTitle: 'tituloCartaoMapa',
      mapCardCount: 'contagemCartaoMapa',
      mapCardItem: 'missaoCartaoMapa',
      profileLevel: 'perfilNivel',
      profileWeek: 'perfilSemana',
      profileXp: 'perfilXp',
      streakZero: 'streakZerado',
      streakLabel: 'rotuloStreak',
      rowTitle: 'linhaPerfil',
      outfitName: 'roupaNome',
      achievementNote: 'notaConquista',
      wardrobeNote: 'apoioRoupa',
      statement: 'enunciado',
      miniSemi: 'miniSemi',
      miniBold: 'miniForte',
      miniBlack: 'miniNegrito',
      sheetText: 'apoioFolha',
      chestTag: 'seloBau',
      hintBody: 'textoDica',
      levelUpKicker: 'subiuChamada',
      levelUpTitle: 'subiuTitulo',
      captionStrong: 'apoioForte',
      levelUpButton: 'botaoSubiu',
      lostNumber: 'perdidoNumero',
      welcomeTitle: 'boasVindasTitulo',
      welcomeNumber: 'boasVindasNumero',
      loginTitle: 'entrarTitulo',
      chestLabel: 'resultadoBau',
      resultTitle: 'resultadoTitulo',
      resultRow: 'linhaResultado',
      resultTotal: 'linhaTotal',
      achievementName: 'conquistaNome',
      resultButton: 'botaoResultado',
      achievementCount: 'conquistaContagem',
      achievementTotal: 'conquistaTotal',
      achievementGoal: 'conquistaMeta',
      inviteTitle: 'tituloConvite',
      invite: 'convite',
      overline: 'sobretitulo',
      topPoints: 'pontosTopo',
      rowName: 'nomeLinha',
      rowNameStrong: 'nomeLinhaForte',
      podiumFirst: 'podio1',
      podiumSecond: 'podio2',
      fieldNote: 'notaCampo',
      fieldNoteStrong: 'notaCampoForte',
      fieldNoteBold: 'notaCampoNegrito',
      lead: 'chamada',
      leadStrong: 'chamadaForte',
      profileName: 'nomePerfil',
      noticeNew: 'avisoNovo',
      noticeRead: 'avisoLido',
    } as const;
    for (const [key, name] of Object.entries(styles)) {
      const spec = value(`fonte.estilo.${name}`) as {
        fontFamily: string;
        fontSize: { value: number };
        fontWeight: number;
        lineHeight: number;
      };
      const italic =
        (node(`fonte.estilo.${name}`)['$extensions'] as Json)['br.estudaquest.italico'] === true;
      const style = tokens.typography[key as keyof typeof styles];
      expect(style.fontSize).toBe(spec.fontSize.value);
      expect(style.lineHeight).toBe(Math.round(spec.fontSize.value * spec.lineHeight));
      const pixel = spec.fontFamily === '{fonte.familia.pixel}';
      expect(style.fontFamily).toBe(
        pixel
          ? pixelFontFamily(spec.fontWeight as PixelWeight)
          : fontFamily(spec.fontWeight, italic),
      );
    }
    expect(tokens.typography.highlight.textTransform).toBe('uppercase');
    expect(tokens.typography.overline.textTransform).toBe('uppercase');
    expect(tokens.typography.overline.letterSpacing).toBe(
      (value('fonte.estilo.sobretitulo') as { letterSpacing: { value: number } }).letterSpacing
        .value,
    );
  });

  it('o baú do resultado usa a Pixelify Sans 500 do protótipo (.pxf), com .04em de espaço', () => {
    expect(value('fonte.familia.pixel')).toEqual(['Pixelify Sans', 'sans-serif']);
    expect(
      (node('fonte.familia.pixel')['$extensions'] as Json)['br.estudaquest.origem'],
    ).toMatchObject({ tipo: 'observado' });
    expect(node('fonte.estilo.resultadoBau')['$value']).toMatchObject({
      fontFamily: '{fonte.familia.pixel}',
      fontWeight: 500,
    });
    expect(pixelFontFamily(500)).toBe('PixelifySans_500Medium');
    expect(tokens.typography.chestLabel).toMatchObject({
      fontFamily: 'PixelifySans_500Medium',
      fontSize: 16,
      letterSpacing: 0.64,
    });
  });

  it('a família muda com o peso e o itálico, porque o Android não sintetiza peso de fonte própria', () => {
    expect(fontFamily(400, false)).toBe('Inter_400Regular');
    expect(fontFamily(700, false)).toBe('Inter_700Bold');
    expect(fontFamily(900, false)).toBe('Inter_900Black');
    expect(fontFamily(900, true)).toBe('Inter_900Black_Italic');
  });

  it('as sombras viram boxShadow do RN com os deslocamentos do design system', () => {
    expect(tokens.shadow.card).toBe('0px 2px 16px 0px rgba(0, 0, 0, 0.06)');
    expect(tokens.shadow.game).toBe('3px 3px 0px 0px #000000');
    expect(tokens.shadow.gameStrong).toBe('5px 6px 0px 0px #000000');
    expect(tokens.textShadow.highlight).toEqual({
      textShadowColor: '#000000',
      textShadowOffset: { width: 3, height: 3 },
      textShadowRadius: 0,
    });
  });

  it('as durações e a curva vêm de movimento.*', () => {
    expect(tokens.motion.fast).toBe(dimension('movimento.duracao.rapida'));
    expect(tokens.motion.medium).toBe(dimension('movimento.duracao.media'));
    expect(tokens.motion.celebration).toBe(dimension('movimento.duracao.festa'));
    expect(tokens.motion.scrollUnroll).toBe(dimension('movimento.duracao.pergaminho'));
    expect(tokens.motion.scrollSwap).toBe(dimension('movimento.duracao.pergaminhoTroca'));
    expect(tokens.motion.heroArrive).toBe(dimension('movimento.duracao.chegada'));
    expect(tokens.motion.rays).toBe(dimension('movimento.duracao.raios'));
    expect(tokens.motion.confetti).toBe(dimension('movimento.duracao.confete'));
    expect(tokens.motion.rain).toBe(dimension('movimento.duracao.chuva'));
    expect(tokens.motion.smoke).toBe(dimension('movimento.duracao.fumaca'));
    expect(tokens.motion.walkIn).toBe(dimension('movimento.duracao.entrada'));
    expect(tokens.motion.bob).toBe(dimension('movimento.duracao.pulo'));
    expect(tokens.motion.easing).toEqual(value('movimento.curva.padrao'));
  });
});
