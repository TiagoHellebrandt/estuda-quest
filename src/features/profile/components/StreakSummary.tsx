import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import type { StreakView } from '@/domain/streakView';
import type { WeekDay } from '@/domain/streakWeek';
import { makeStyles, useTheme } from '@/theme';
import { Button, Card, DROP_ROWS, Flame, PixelArt, Text } from '@/ui';

import { StreakWeek } from './StreakWeek';

export type StreakSummaryProps = {
  current: number;
  view: StreakView;
  /** A semana atual (S T Q Q S S D), só com o streak aceso. */
  week: WeekDay[];
  /** O streak vale o ×1,2 nos pontos agora (activeForMultiplier do servidor). */
  multiplier: boolean;
  online: boolean;
  onRestart: () => void;
};

const STATUS: Record<'counted' | 'pending', string> = {
  counted: texts.streak.counted,
  pending: texts.streak.pending,
};

/**
 * O streak no perfil. Zerado: a gota apagada e "0 dias de streak" (PerfilNovo.dc.html). Aceso:
 * o fogo, os dias em número grande e a semana (Perfil.dc.html). Perdido (S16): avisa e leva a um bloco.
 */
export function StreakSummary({
  current,
  view,
  week,
  multiplier,
  online,
  onRestart,
}: StreakSummaryProps) {
  const styles = useStyles();
  const theme = useTheme();
  const offline = online ? null : (
    <Text variant="fine" color="textSecondary">
      {texts.streak.offline}
    </Text>
  );
  if (view === 'counted' || view === 'pending') {
    return (
      <Card variant="panel" style={styles.lit}>
        <Text variant="streakLabel" color="textSecondary">
          {texts.streak.label(multiplier)}
        </Text>
        <View style={styles.row}>
          <View style={[styles.tile, styles.flame]}>
            <Flame pixel={theme.size.dropPixel} />
          </View>
          <View style={styles.text}>
            <Text variant="score">{texts.streak.short(current)}</Text>
            <Text variant="fine" color="textSecondary">
              {STATUS[view]}
            </Text>
          </View>
        </View>
        <StreakWeek week={week} />
        <Text variant="wardrobeNote" color="textSecondary" style={styles.rule}>
          {texts.streak.week.rule}
        </Text>
        {offline}
      </Card>
    );
  }
  return (
    <Card variant="panel" style={styles.lit}>
      <View style={styles.row}>
        <View style={[styles.tile, styles.drop]}>
          <PixelArt
            testID="streak-drop"
            rows={DROP_ROWS}
            pixel={theme.size.dropPixel}
            colors={{ o: theme.pixel.outline, Z: theme.pixel.dropLight, g: theme.pixel.dropDark }}
          />
        </View>
        <View style={styles.text}>
          {view === 'lost' ? <Text variant="subtitle">{texts.streak.lostTitle}</Text> : null}
          <Text variant="streakZero">{texts.streak.days(current)}</Text>
          <Text variant="fine" color="textSecondary">
            {view === 'lost' ? texts.streak.lostMessage : texts.streak.none}
          </Text>
        </View>
      </View>
      {offline}
      {view === 'lost' ? (
        <Button
          variant="primaryGame"
          tall
          label={texts.streak.restart}
          accessibilityLabel={texts.streak.restartA11y}
          onPress={onRestart}
        />
      ) : null}
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  lit: { gap: t.space[8] },
  row: { flexDirection: 'row', alignItems: 'center', gap: t.space[12] },
  text: { flex: 1, gap: t.space[4] },
  rule: { marginTop: t.space[4] },
  tile: {
    width: t.size.streakTile,
    height: t.size.streakTile,
    borderRadius: t.radius.alternative,
    alignItems: 'center',
    justifyContent: 'center',
  },
  drop: { backgroundColor: t.color.background },
  flame: {
    backgroundColor: t.color.streak,
    borderWidth: t.size.gameBorder,
    borderColor: t.color.gameOutline,
    boxShadow: t.shadow.game,
  },
}));
