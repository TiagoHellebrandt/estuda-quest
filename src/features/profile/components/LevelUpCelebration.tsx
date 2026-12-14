import { View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { OUTFIT_NAMES, texts } from '@/content/pt-BR';
import { OUTFITS, withEquipped } from '@/domain/level';
import { makeStyles, useTheme } from '@/theme';
import {
  Button,
  LevelUpBackdrop,
  OutfitArt,
  PixelCharacter,
  Takeover,
  Text,
  useReduceMotion,
} from '@/ui';

import { useLevelUp, type LevelUpView } from '../hooks/useLevelUp';

export type LevelUpCelebrationProps = {
  /** "Voltar às missões": fecha e abre a aba Missões. */
  onMissions: () => void;
};

const t = texts.levelUp;

const outfitName = (id: string) => (OUTFIT_NAMES[id] ?? id).toLocaleLowerCase('pt-BR');

/** "boné azul", "boné azul e bolsa", "boné azul, bolsa e óculos". */
function listOf(names: string[]): string {
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(t.listSeparator)}${t.listLast}${names[names.length - 1]}`;
}

/** O cartão de baixo: a próxima roupa em sombra ou, com a coleção completa, as 7 roupas. */
function CollectionCard({ view }: { view: LevelUpView }) {
  const styles = useStyles();
  if (view.next) {
    return (
      <View style={[styles.card, styles.nextCard]}>
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={t.nextOutfitA11y(view.next.level)}
          style={styles.nextTile}
        >
          <OutfitArt level={view.next.level} locked />
        </View>
        <View style={styles.nextText}>
          <Text variant="captionStrong" color="onDark">
            {t.nextOutfit(view.next.level)}
          </Text>
          <Text variant="caption" color="onDark">
            {t.xpLeft(view.next.xpLeft)}
          </Text>
        </View>
      </View>
    );
  }
  return (
    <View style={[styles.card, styles.fullCard]}>
      <View style={styles.grid}>
        {OUTFITS.map((item) => (
          <View
            key={item.id}
            accessible
            accessibilityRole="image"
            accessibilityLabel={t.outfitA11y(OUTFIT_NAMES[item.id] ?? item.id)}
            style={styles.gridTile}
          >
            <OutfitArt level={item.level} locked={false} compact />
          </View>
        ))}
      </View>
      <Text variant="step" color="onDark" style={styles.center}>
        {t.allOutfits}
      </Text>
    </View>
  );
}

/**
 * S13 Subiu de nível em tela cheia, por cima de qualquer tela (SubiuNivel.dc.html): o nível, o
 * personagem com a roupa ganha, a coleção e a próxima roupa em sombra. Depois da última roupa,
 * "Coleção completa" com as 7 roupas (SubiuNivelMax.dc.html). Com "reduzir movimento", sem zoom,
 * sem confete e com os raios parados.
 */
export function LevelUpCelebration({ onMissions }: LevelUpCelebrationProps) {
  const { levelUp, dismiss, wear, wearing, wearFailed } = useLevelUp();
  const styles = useStyles();
  const theme = useTheme();
  const reduceMotion = useReduceMotion();
  if (levelUp === null) return null;
  const worn = levelUp.toWear.map(outfitName);
  const title =
    levelUp.gained.length > 0
      ? t.gained(listOf(levelUp.gained.map(outfitName)))
      : t.collectionComplete;
  const look = {
    ...levelUp.avatar,
    equippedItemIds: withEquipped(levelUp.avatar.equippedItemIds, levelUp.toWear),
  };
  return (
    <Takeover visible onRequestClose={dismiss}>
      <LevelUpBackdrop />
      <View style={styles.main}>
        <Text variant="levelUpKicker" color="onDarkAccent">
          {t.kicker}
        </Text>
        <Animated.View
          key={levelUp.level}
          entering={reduceMotion ? undefined : ZoomIn.duration(theme.motion.celebration)}
          style={styles.levelTag}
        >
          <Text variant="score">{t.level(levelUp.level)}</Text>
        </Animated.View>
        <View style={styles.stage}>
          <PixelCharacter
            look={look}
            width={theme.size.levelUpCharacter}
            accessibilityLabel={worn.length > 0 ? t.characterWith(listOf(worn)) : t.character}
          />
        </View>
        <Text
          variant="levelUpTitle"
          color="onDark"
          accessibilityRole="header"
          style={styles.center}
        >
          {title}
        </Text>
        <Text variant="caption" color="onDarkSecondary">
          {t.collection(levelUp.owned, levelUp.total)}
        </Text>
        <CollectionCard view={levelUp} />
        <View style={styles.spacer} />
        {wearFailed ? (
          <Text variant="fineBold" color="onDark" accessibilityRole="alert">
            {t.wearFailed}
          </Text>
        ) : null}
        <View style={styles.buttons}>
          <Button
            variant="levelUp"
            label={t.wear}
            accessibilityLabel={t.wearA11y}
            disabled={wearing || levelUp.toWear.length === 0}
            onPress={wear}
          />
          <Button
            variant="outlineOnDark"
            label={t.missions}
            accessibilityLabel={t.missionsA11y}
            onPress={() => {
              dismiss();
              onMissions();
            }}
          />
        </View>
      </View>
    </Takeover>
  );
}

const useStyles = makeStyles((t) => ({
  main: {
    flex: 1,
    alignItems: 'center',
    gap: t.size.levelUpGap,
    paddingTop: t.size.levelUpTop,
    paddingHorizontal: t.size.screenMargin,
    paddingBottom: t.space[24],
  },
  levelTag: {
    backgroundColor: t.color.points,
    borderColor: t.color.gameOutline,
    borderWidth: t.size.gameBorder,
    boxShadow: t.shadow.game,
    borderRadius: t.radius.shortcut,
    paddingVertical: t.size.levelTagPaddingV,
    paddingHorizontal: t.size.levelTagPaddingH,
  },
  stage: {
    marginTop: t.space[8],
    height: t.size.levelUpStage,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  center: { textAlign: 'center' },
  card: {
    alignSelf: 'stretch',
    backgroundColor: t.color.glass,
    borderColor: t.color.glassBorder,
    borderWidth: t.size.alternativeBorder,
    borderRadius: t.radius.shortcut,
  },
  nextCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[12],
    paddingVertical: t.size.levelUpCardPaddingV,
    paddingHorizontal: t.space[12],
  },
  nextTile: {
    width: t.size.nextOutfitWidth,
    height: t.size.nextOutfitHeight,
    borderRadius: t.radius.tile,
    backgroundColor: t.color.nextOutfit,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextText: { flex: 1 },
  fullCard: { padding: t.space[12], gap: t.size.levelUpGap },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: t.size.collectionGap,
  },
  gridTile: {
    width: t.size.collectionWidth,
    height: t.size.collectionHeight,
    borderRadius: t.radius.button,
    backgroundColor: t.color.selected,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spacer: { flex: 1 },
  buttons: { alignSelf: 'stretch', gap: t.size.levelUpGap },
}));
