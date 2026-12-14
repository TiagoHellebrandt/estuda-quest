import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import type { RootStackParams } from '@/lib/navigation';
import { texts } from '@/content/pt-BR';
import { makeStyles, useTheme } from '@/theme';
import {
  Button,
  DROP_ROWS,
  Flame,
  PixelArt,
  PixelCharacter,
  SkyScene,
  Text,
  useBob,
  useReduceMotion,
} from '@/ui';

type Props = NativeStackScreenProps<RootStackParams, 'Welcome'>;

const STEPS = texts.welcome.steps;
const LAST = STEPS.length - 1;

/** O personagem padrão dos protótipos: pele 1, cabelo curto, camisa azul. */
const HERO = { skinTone: 1, hairStyle: 0, hairColor: 0, shirtColor: 0 } as const;
/** Boné e bolsa (as roupas dos níveis 2 e 3), como o do meio no passo 3. */
const HERO_DRESSED = { ...HERO, equippedItemIds: ['outfit-1', 'outfit-2'] } as const;
/** A amiga de cabelo longo e camisa rosa, à esquerda no passo 3. */
const FRIEND = { skinTone: 1, hairStyle: 1, hairColor: 0, shirtColor: 4 } as const;
/** O amigo de coque e jaleco (nível 7), à direita no passo 3. */
const FRIEND_2 = {
  skinTone: 1,
  hairStyle: 2,
  hairColor: 0,
  equippedItemIds: ['outfit-6'],
} as const;

/**
 * S01 Boas-vindas (BoasVindas.dc.html): três passos sobre o céu com grama e nuvens. O personagem
 * entra andando, os seis dias com fogo e o 5 do streak, e os três personagens. Embaixo, a folha
 * branca com os pontos da apresentação, o texto do passo, Continuar (ou Criar minha conta, no
 * último) e Já tenho conta. Pular, sobre o céu, vai direto a Criar conta.
 */
export function WelcomeScreen({ navigation }: Props) {
  const styles = useStyles();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const last = step === LAST;
  const { size, welcome } = theme;
  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll} bounces={false}>
        <SkyScene
          testID="welcome"
          color={welcome.sky[step]!}
          height={size.welcomeSky}
          grass={size.welcomeGrass}
          grassEdge={size.welcomeGrassEdge}
          clouds={[
            { x: size.welcomeCloud1X, y: size.welcomeCloud1Y, pixel: size.welcomeCloud1Pixel },
            { x: size.welcomeCloud2X, y: size.welcomeCloud2Y, pixel: size.welcomeCloud2Pixel },
          ]}
        >
          {step === 0 ? <WalkingHero /> : null}
          {step === 1 ? <StreakDays /> : null}
          {step === 2 ? <Friends /> : null}
        </SkyScene>
        <View style={[styles.sheet, { paddingBottom: size.welcomeSheetTop + insets.bottom }]}>
          {/* sem accessible: no iOS ele juntaria as abas filhas num item só */}
          <View
            accessibilityRole="tablist"
            accessibilityLabel={texts.welcome.stepsA11y}
            style={styles.dots}
          >
            {STEPS.map((item, index) => (
              <View
                key={item.title}
                accessible
                accessibilityRole="tab"
                accessibilityLabel={texts.welcome.step(index + 1, STEPS.length)}
                accessibilityState={{ selected: index === step }}
                style={[styles.dot, index === step && styles.dotActive]}
              />
            ))}
          </View>
          {/* O título: o toque longo abre o painel de falhas do mock (S24), só para a demonstração. */}
          <Text
            variant="welcomeTitle"
            accessibilityRole="header"
            onLongPress={() => navigation.navigate('Faults')}
            style={styles.title}
          >
            {STEPS[step]!.title}
          </Text>
          <Text color="textSecondary">{STEPS[step]!.text}</Text>
          <View style={styles.spacer} />
          {last ? (
            <Button
              tall
              label={texts.welcome.signUp}
              accessibilityLabel={texts.welcome.signUp}
              onPress={() => navigation.navigate('SignUp')}
            />
          ) : (
            <Button
              tall
              label={texts.welcome.next}
              accessibilityLabel={texts.welcome.next}
              onPress={() => setStep((current) => Math.min(LAST, current + 1))}
            />
          )}
          <Button
            variant="outline"
            label={texts.welcome.haveAccount}
            accessibilityLabel={texts.welcome.haveAccount}
            onPress={() => navigation.navigate('Login')}
          />
        </View>
      </ScrollView>
      {last ? null : (
        <View style={[styles.skip, { top: insets.top + size.welcomeSkipInset }]}>
          <Button
            variant="onSky"
            label={texts.welcome.skip}
            accessibilityLabel={texts.welcome.skip}
            onPress={() => navigation.navigate('SignUp')}
          />
        </View>
      )}
    </View>
  );
}

/** Passo 1: o personagem entra andando da esquerda e fica no passo parado (.wi e .bob). */
function WalkingHero() {
  const styles = useStyles();
  const { size, motion, welcome } = useTheme();
  const reduceMotion = useReduceMotion();
  const [walking, setWalking] = useState(!reduceMotion);
  const x = useSharedValue(reduceMotion ? 0 : -size.welcomeEnter);
  const bob = useBob(!walking);
  useEffect(() => {
    if (reduceMotion) {
      cancelAnimation(x);
      x.value = 0;
      setWalking(false);
      return undefined;
    }
    // chega andando e, no fim, para de frente
    x.value = withTiming(0, { duration: motion.walkIn, easing: Easing.linear }, (finished) => {
      if (finished) scheduleOnRN(setWalking, false);
    });
    return () => cancelAnimation(x);
  }, [reduceMotion, motion.walkIn, x]);
  const walk = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return (
    <View style={styles.stage}>
      <Animated.View testID="welcome-character" style={[styles.heroBox, walk]}>
        <Animated.View style={bob}>
          <PixelCharacter
            look={HERO}
            colors={{ hair: welcome.hair }}
            width={size.welcomeCharacter}
            facing={walking ? 'right' : 'down'}
            walking={walking}
          />
        </Animated.View>
      </Animated.View>
    </View>
  );
}

/** Passo 2: segunda a sábado com fogo, o sábado apagado, e o 5 do streak por cima. */
function StreakDays() {
  const styles = useStyles();
  const theme = useTheme();
  const days = texts.welcome.days;
  return (
    <>
      <View style={[styles.row, { bottom: theme.size.welcomeDays }]}>
        {days.map((day, index) => {
          const off = index === days.length - 1;
          return (
            <View key={`${day}-${index}`} testID="welcome-day" style={styles.day}>
              <View style={[styles.dayTile, off && styles.dayOff]}>
                {off ? (
                  <PixelArt
                    rows={DROP_ROWS}
                    pixel={theme.size.flamePixel}
                    colors={{
                      o: theme.pixel.outline,
                      Z: theme.pixel.dropLight,
                      g: theme.pixel.dropDark,
                    }}
                  />
                ) : (
                  <Flame />
                )}
              </View>
              <Text variant="miniBold">{day}</Text>
            </View>
          );
        })}
      </View>
      <Text variant="welcomeNumber" style={[styles.number, { bottom: theme.size.welcomeNumber }]}>
        {texts.welcome.streakDays}
      </Text>
    </>
  );
}

/** Passo 3: a amiga de cabelo longo, o personagem de boné e bolsa e o amigo de jaleco. */
function Friends() {
  const styles = useStyles();
  const { size, welcome } = useTheme();
  const bob = useBob();
  return (
    <View style={[styles.row, styles.friends, { bottom: size.welcomeFloor }]}>
      <View testID="welcome-friend">
        <PixelCharacter
          look={FRIEND}
          colors={{ hair: welcome.friendHair, skin: welcome.friendSkin }}
          width={size.welcomeFriend}
        />
      </View>
      <Animated.View testID="welcome-friend" style={bob}>
        <PixelCharacter
          look={HERO_DRESSED}
          colors={{ hair: welcome.hair }}
          width={size.welcomeCharacter}
        />
      </Animated.View>
      <View testID="welcome-friend">
        <PixelCharacter
          look={FRIEND_2}
          colors={{
            shirt: welcome.yellowShirt,
            hair: welcome.friend2Hair,
            skin: welcome.friend2Skin,
          }}
          width={size.welcomeFriend}
        />
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.color.surface },
  scroll: { flexGrow: 1 },
  sheet: {
    flexGrow: 1,
    marginTop: t.size.welcomeSheet - t.size.welcomeSky,
    backgroundColor: t.color.surface,
    borderTopLeftRadius: t.radius.sheet,
    borderTopRightRadius: t.radius.sheet,
    paddingTop: t.size.welcomeSheetTop,
    paddingHorizontal: t.size.welcomeSheetSide,
    gap: t.space[12],
  },
  dots: { flexDirection: 'row', gap: t.space[4] + t.space[4] / 2 },
  dot: {
    width: t.size.welcomeDot,
    height: t.size.welcomeDot,
    borderRadius: t.radius.pill,
    backgroundColor: t.welcome.dot,
  },
  dotActive: { width: t.size.welcomeDotActive, backgroundColor: t.welcome.dotActive },
  title: { marginTop: t.space[4] + t.space[4] / 2 },
  spacer: { flex: 1 },
  skip: { position: 'absolute', right: t.size.welcomeSkipInset },
  // camada do tamanho do céu, com o filho centrado: no web, absolute sem left/right fica com altura 0
  stage: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: t.size.welcomeFloor,
  },
  heroBox: { width: t.size.welcomeStageWidth, height: t.size.welcomeStageHeight },
  row: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: t.space[8] + t.space[4] / 2,
  },
  friends: { alignItems: 'flex-end', gap: t.space[4] + t.space[4] / 2 },
  day: { alignItems: 'center', gap: t.space[4] + t.space[4] / 2 },
  dayTile: {
    width: t.size.welcomeDayWidth,
    height: t.size.welcomeDayHeight,
    borderRadius: t.radius.button,
    borderWidth: t.size.gameBorder,
    borderColor: t.color.gameOutline,
    boxShadow: t.shadow.game,
    backgroundColor: t.color.streak,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayOff: { backgroundColor: t.welcome.dayOff },
  number: { position: 'absolute', left: 0, right: 0, textAlign: 'center' },
}));
