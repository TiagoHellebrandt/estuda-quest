import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

export type ProgressRingProps = {
  value: number;
  max: number;
  label: string;
  accessibilityLabel: string;
};

/** O anel do resumo, sobre o fundo de festa: quanto já foi feito, com a contagem no meio. */
export function ProgressRing({ value, max, label, accessibilityLabel }: ProgressRingProps) {
  const styles = useStyles();
  const theme = useTheme();
  const { ring, ringRadius, ringStroke } = theme.size;
  const center = ring / 2;
  const length = 2 * Math.PI * ringRadius;
  const fraction = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const circle = { cx: center, cy: center, r: ringRadius, strokeWidth: ringStroke, fill: 'none' };
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max, now: value }}
      style={styles.box}
    >
      <Svg width={ring} height={ring}>
        <Circle {...circle} stroke={theme.color.ringTrack} />
        {fraction > 0 ? (
          <Circle
            {...circle}
            stroke={theme.color.ranking}
            strokeLinecap="round"
            strokeDasharray={`${length} ${length}`}
            strokeDashoffset={length * (1 - fraction)}
            transform={`rotate(-90 ${center} ${center})`}
          />
        ) : null}
      </Svg>
      <View style={styles.center}>
        <Text variant="ringCount" color="onCelebration">
          {label}
        </Text>
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  box: { width: t.size.ring, height: t.size.ring },
  center: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
