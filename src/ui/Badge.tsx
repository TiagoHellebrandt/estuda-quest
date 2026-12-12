import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { ColorToken } from '../theme/tokens';
import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';
import type { IconName } from './icons';
import { Text } from './Text';

export type BadgeTone = 'points' | 'streak' | 'achievement' | 'ranking';

export type BadgeProps = {
  label: string;
  tone: BadgeTone;
  icon?: IconName;
  locked?: boolean;
  accessibilityLabel?: string;
  testID?: string;
};

const ON_TONE: Record<BadgeTone, ColorToken> = {
  points: 'text',
  streak: 'text',
  achievement: 'onCelebration',
  ranking: 'text',
};

// Selo de jogo: aparece só em pontos, streak, missões, conquistas e ranking.
export function Badge({
  label,
  tone,
  icon,
  locked = false,
  accessibilityLabel,
  testID,
}: BadgeProps) {
  const styles = useStyles();
  const theme = useTheme();
  const textColor: ColorToken = locked ? 'textSecondary' : ON_TONE[tone];
  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={accessibilityLabel ?? label}
      style={[
        styles.base,
        { backgroundColor: locked ? theme.color.background : theme.color[tone] },
      ]}
    >
      {locked || icon ? (
        <Ionicons
          name={locked ? 'lock-closed' : (icon ?? 'star')}
          size={14}
          color={theme.color[textColor]}
          accessible={false}
        />
      ) : null}
      <Text variant="badge" color={textColor}>
        {label}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: t.space[4],
    paddingHorizontal: t.space[8],
    paddingVertical: t.space[4],
    borderColor: t.color.gameOutline,
    borderWidth: t.size.gameBorder,
    borderRadius: t.radius.chip,
    boxShadow: t.shadow.gameStrong,
  },
}));
