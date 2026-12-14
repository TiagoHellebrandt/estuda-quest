import { Pressable, View } from 'react-native';

import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';

export type ToggleSwitchProps = {
  value: boolean;
  onChange: (value: boolean) => void;
  accessibilityLabel: string;
  accessibilityHint?: string;
};

// A chave do protótipo (.sw de Configuracoes.dc.html), igual no iOS e no Android. 52 × 32; o
// toque chega a 48 dp pela folga.
export function ToggleSwitch({
  value,
  onChange,
  accessibilityLabel,
  accessibilityHint,
}: ToggleSwitchProps) {
  const styles = useStyles();
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ checked: value }}
      aria-checked={value}
      onPress={() => onChange(!value)}
      hitSlop={(theme.touchTarget - theme.size.switchHeight) / 2}
      style={[styles.track, value && styles.on]}
    >
      <View style={styles.knob} />
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  track: {
    width: t.size.switchWidth,
    height: t.size.switchHeight,
    borderRadius: t.radius.pill,
    padding: t.size.switchInset,
    alignItems: 'flex-start',
    // o cinza do protótipo (#b8c2cc) não chega a 3 de contraste no branco
    backgroundColor: t.color.inactive,
  },
  on: { alignItems: 'flex-end', backgroundColor: t.color.primary },
  knob: {
    width: t.size.switchKnob,
    height: t.size.switchKnob,
    borderRadius: t.radius.pill,
    backgroundColor: t.color.surface,
    boxShadow: t.shadow.card,
  },
}));
