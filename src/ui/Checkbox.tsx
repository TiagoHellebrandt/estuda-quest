import { Pressable } from 'react-native';

import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';
import { GameIcon } from './GameIcon';

export type CheckboxProps = {
  checked: boolean;
  onToggle: () => void;
  accessibilityLabel: string;
  /** O erro ligado à caixa (ex.: os termos sem marcar), lido depois do nome. */
  accessibilityHint?: string;
};

/** Caixa de marcar dos protótipos (os termos do Criar conta): 28 no desenho, 48 dp no toque. */
export function Checkbox({
  checked,
  onToggle,
  accessibilityLabel,
  accessibilityHint,
}: CheckboxProps) {
  const styles = useStyles();
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ checked }}
      onPress={onToggle}
      hitSlop={(theme.touchTarget - theme.size.checkbox) / 2}
      style={[styles.box, checked && styles.checked]}
    >
      {checked ? <GameIcon name="check" size={18} color="onCelebration" strokeWidth={3} /> : null}
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  box: {
    width: t.size.checkbox,
    height: t.size.checkbox,
    borderRadius: t.radius.checkbox,
    borderWidth: t.size.fieldBorder,
    borderColor: t.color.text,
    backgroundColor: t.color.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: { backgroundColor: t.color.text },
}));
