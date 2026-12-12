import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

export type TimerProps = {
  remainingMs: number;
  totalMs: number;
  accessibilityLabel: string;
};

const URGENT_MS = 10_000;

// Só desenha o tempo que recebe; a contagem é do hook da feature (useCountdown).
export function Timer({ remainingMs, totalMs, accessibilityLabel }: TimerProps) {
  const styles = useStyles();
  const theme = useTheme();
  const remaining = Math.max(0, remainingMs);
  const seconds = Math.ceil(remaining / 1000);
  const percent = totalMs > 0 ? Math.round((Math.min(remaining, totalMs) / totalMs) * 100) : 0;
  const urgent = remaining <= URGENT_MS;
  return (
    <View
      accessible
      accessibilityRole="timer"
      accessibilityLabel={accessibilityLabel}
      style={styles.row}
    >
      <Ionicons
        testID={urgent ? 'timer-urgent' : undefined}
        name={urgent ? 'alarm' : 'time-outline'}
        size={20}
        color={theme.color.text}
        accessible={false}
      />
      <View style={styles.track}>
        <View
          testID="timer-fill"
          style={[
            styles.fill,
            {
              width: `${percent}%`,
              backgroundColor: urgent ? theme.color.warning : theme.color.primary,
            },
          ]}
        />
      </View>
      <Text variant="bodyStrong" style={styles.seconds}>
        {`${seconds} s`}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: t.space[8] },
  track: {
    flex: 1,
    height: t.space[8],
    borderRadius: t.radius.pill,
    backgroundColor: t.color.skeleton,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: t.radius.pill },
  seconds: {
    minWidth: t.space[32] + t.space[16],
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
}));
