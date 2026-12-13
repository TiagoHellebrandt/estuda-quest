import { View } from 'react-native';

import { texts } from '@/content/pt-BR';
import {
  ACHIEVEMENT_RULES,
  achievementProgress,
  type AchievementStats,
} from '@/domain/achievements';
import type { AchievementCode } from '@/domain/schemas';
import { makeStyles, useTheme } from '@/theme';
import type { ColorToken } from '@/theme';
import { Card, GameIcon, PixelArt, STAR_ROWS, Text } from '@/ui';

export type ProfileAchievementsProps = {
  /** Conquista liberada → o dia (São Paulo) em que saiu. */
  unlocked: ReadonlyMap<AchievementCode, string>;
  stats: AchievementStats;
  /** Hoje em São Paulo, pela hora do servidor. */
  today: string;
};

/**
 * As conquistas do perfil: "N de 3" e uma linha por conquista. Bloqueada e sem começar, o cadeado
 * e o que falta (PerfilNovo.dc.html); começada, a barra; liberada, a estrela (Perfil.dc.html).
 */
export function ProfileAchievements({ unlocked, stats, today }: ProfileAchievementsProps) {
  const styles = useStyles();
  const theme = useTheme();
  const t = texts.profile;
  return (
    <Card variant="panel">
      <View style={styles.title}>
        <Text variant="subtitle">{t.achievementsTitle}</Text>
        <Text variant="label" color="textSecondary">
          {t.count(unlocked.size, ACHIEVEMENT_RULES.length)}
        </Text>
      </View>
      {ACHIEVEMENT_RULES.map(({ code }) => {
        const name = texts.achievements.names[code];
        const day = unlocked.get(code);
        const { current, target } = achievementProgress(code, stats);
        const bar: { tone: ColorToken; percent: number; note: string } | null =
          day !== undefined
            ? {
                tone: 'success',
                percent: 100,
                // day é AAAA-MM-DD, no fuso de São Paulo
                note: day === today ? t.unlockedToday : t.unlockedOn(day.slice(8), day.slice(5, 7)),
              }
            : current > 0
              ? {
                  tone: 'primary',
                  percent: Math.round((current / target) * 100),
                  note: t.achievementCount(code, current, target),
                }
              : null;
        const detail = bar ? bar.note : t.achievementTodo[code];
        const label =
          day !== undefined
            ? texts.achievements.unlockedA11y(name)
            : texts.achievements.lockedA11y(name);
        return (
          <View
            key={code}
            accessible
            accessibilityLabel={`${label}. ${detail}`}
            style={styles.item}
          >
            {day !== undefined ? (
              <View style={[styles.tile, styles.star]}>
                <PixelArt
                  rows={STAR_ROWS}
                  pixel={theme.size.starPixel}
                  colors={{ o: theme.pixel.outline, Y: theme.pixel.core }}
                />
              </View>
            ) : (
              <View style={styles.tile}>
                <GameIcon name="lock" size={22} color="textSecondary" strokeWidth={2.1} />
              </View>
            )}
            <View style={styles.text}>
              <Text variant="rowTitle">{name}</Text>
              {bar ? (
                <View style={styles.barRow}>
                  <View style={styles.track}>
                    <View
                      style={[
                        styles.fill,
                        { width: `${bar.percent}%`, backgroundColor: theme.color[bar.tone] },
                      ]}
                    />
                  </View>
                  <Text variant="achievementNote" color="textSecondary">
                    {bar.note}
                  </Text>
                </View>
              ) : (
                <Text variant="fine" color="textSecondary">
                  {detail}
                </Text>
              )}
            </View>
          </View>
        );
      })}
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  title: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: t.space[4],
    marginBottom: t.space[4],
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[12],
    paddingVertical: t.space[8],
  },
  tile: {
    width: t.size.achievementTile,
    height: t.size.achievementTile,
    borderRadius: t.radius.alternative,
    backgroundColor: t.color.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  star: {
    backgroundColor: t.color.points,
    borderWidth: t.size.gameBorder,
    borderColor: t.color.gameOutline,
    boxShadow: t.shadow.game,
  },
  text: { flex: 1, minWidth: 0, gap: t.space[4] },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: t.space[8] },
  track: {
    flex: 1,
    height: t.size.achievementBar,
    borderRadius: t.radius.pill,
    backgroundColor: t.color.background,
    overflow: 'hidden',
  },
  fill: { height: '100%' },
}));
