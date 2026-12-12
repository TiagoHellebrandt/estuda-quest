import { View } from 'react-native';

import type { ColorToken } from '../theme/tokens';
import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';

export type ProgressBarProps = {
  value: number;
  max: number;
  accessibilityLabel: string;
  tone?: ColorToken;
};

export function ProgressBar({
  value,
  max,
  accessibilityLabel,
  tone = 'primary',
}: ProgressBarProps) {
  const styles = useStyles();
  const theme = useTheme();
  const safeMax = Math.max(0, max);
  const now = Math.min(safeMax, Math.max(0, value));
  const percent = safeMax === 0 ? 0 : Math.round((now / safeMax) * 100);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: safeMax, now }}
      style={styles.track}
    >
      <View
        testID="progress-fill"
        style={[styles.fill, { width: `${percent}%`, backgroundColor: theme.color[tone] }]}
      />
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  track: {
    height: t.space[8],
    borderRadius: t.radius.pill,
    backgroundColor: t.color.skeleton,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: t.radius.pill },
}));
