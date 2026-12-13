import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

export type TimerProps = {
  remainingMs: number;
  totalMs: number;
  /** O bônus de rapidez ainda vale: o anel fica roxo, como no protótipo. */
  bonus: boolean;
  accessibilityLabel: string;
};

const URGENT_MS = 10_000;

/** m:ss, como o cronômetro do pergaminho (0:45, 1:30). */
function clock(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

// O cronômetro redondo do pergaminho (PerguntaAberta). Só desenha o tempo que recebe; a contagem é
// do hook da feature (useCountdown). O tempo também vai em texto, no meio e no label.
export function Timer({ remainingMs, totalMs, bonus, accessibilityLabel }: TimerProps) {
  const styles = useStyles();
  const theme = useTheme();
  const { timer, timerRadius, timerStroke } = theme.size;
  const remaining = Math.max(0, remainingMs);
  const seconds = Math.ceil(remaining / 1000);
  const fraction = totalMs > 0 ? Math.min(remaining, totalMs) / totalMs : 0;
  const length = 2 * Math.PI * timerRadius;
  const center = timer / 2;
  const stroke =
    remaining <= URGENT_MS
      ? theme.color.warning
      : bonus
        ? theme.color.celebration
        : theme.color.textSecondary;
  const circle = { cx: center, cy: center, r: timerRadius, strokeWidth: timerStroke, fill: 'none' };
  return (
    <View
      accessible
      accessibilityRole="timer"
      accessibilityLabel={accessibilityLabel}
      style={styles.box}
    >
      <Svg width={timer} height={timer} accessible={false}>
        <Circle {...circle} stroke={theme.color.background} />
        <Circle
          {...circle}
          testID="timer-arc"
          stroke={stroke}
          strokeDasharray={`${length} ${length}`}
          strokeDashoffset={length * (1 - fraction)}
          transform={`rotate(-90 ${center} ${center})`}
        />
      </Svg>
      <View style={styles.center}>
        <Text variant="fineBlack" style={styles.digits}>
          {clock(seconds)}
        </Text>
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  box: { width: t.size.timer, height: t.size.timer },
  center: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digits: { fontVariant: ['tabular-nums'] },
}));
