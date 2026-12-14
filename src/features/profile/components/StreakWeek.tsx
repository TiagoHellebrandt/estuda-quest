import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import type { WeekDay, WeekDayState } from '@/domain/streakWeek';
import { makeStyles, useTheme } from '@/theme';
import { Flame, GameIcon, Text } from '@/ui';

const DONE: ReadonlySet<WeekDayState> = new Set(['done', 'doneToday']);

/**
 * A semana atual do streak (Perfil.dc.html): segunda a domingo, o fogo nos dias que contaram, o
 * anel amarelo em hoje já feito, o círculo vazio no que não contou e o escudo no domingo.
 */
export function StreakWeek({ week }: { week: WeekDay[] }) {
  const styles = useStyles();
  const theme = useTheme();
  return (
    <View accessibilityRole="list" accessibilityLabel={texts.streak.week.a11y} style={styles.row}>
      {week.map(({ day, state }, i) => {
        const label = texts.streak.week.day(
          texts.streak.week.names[i]!,
          Number(day.slice(8)),
          texts.streak.week.states[state],
        );
        return (
          <View key={day} accessible accessibilityLabel={label} style={styles.item}>
            {DONE.has(state) ? (
              <View
                testID="week-flame"
                style={[styles.circle, styles.done, state === 'doneToday' && styles.ring]}
              >
                <Flame pixel={theme.size.weekFlamePixel} />
              </View>
            ) : state === 'sunday' ? (
              <View style={[styles.circle, styles.sunday]}>
                <GameIcon name="shield" size={18} color="link" strokeWidth={2.2} />
              </View>
            ) : (
              <View style={[styles.circle, styles.empty]} />
            )}
            <Text variant="miniBold" color="textSecondary" accessibilityElementsHidden>
              {texts.streak.week.letters[i]}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: t.size.weekTop - t.space[8],
  },
  item: { alignItems: 'center', gap: t.space[4] },
  circle: {
    width: t.size.weekDay,
    height: t.size.weekDay,
    borderRadius: t.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  done: {
    backgroundColor: t.color.streak,
    borderWidth: t.size.gameBorder,
    borderColor: t.color.gameOutline,
    boxShadow: t.shadow.game,
  },
  ring: {
    outlineWidth: t.size.weekRing,
    outlineColor: t.color.accent,
    outlineOffset: t.size.weekRingOffset,
    outlineStyle: 'solid',
  },
  empty: {
    backgroundColor: t.color.background,
    borderWidth: t.size.weekBorder,
    borderColor: t.color.divider,
  },
  sunday: {
    backgroundColor: t.color.selected,
    borderWidth: t.size.weekBorder,
    borderColor: t.color.link,
    borderStyle: 'dashed',
  },
}));
