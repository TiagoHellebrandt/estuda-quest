import { Pressable, View } from 'react-native';

import type { SubjectName } from '../theme/tokens';
import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';
import { Text } from './Text';

export type ChipProps = {
  label: string;
  accessibilityLabel: string;
  onPress: () => void;
  selected?: boolean;
  subject?: SubjectName;
};

// Cor de disciplina só no marcador; o texto fica marinho (9 das 13 cores não passam em 4,5).
export function Chip({ label, accessibilityLabel, onPress, selected = false, subject }: ChipProps) {
  const styles = useStyles();
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        selected ? styles.selected : styles.idle,
        pressed && styles.pressed,
      ]}
    >
      {subject ? (
        <View
          testID="chip-subject-mark"
          style={[styles.mark, { backgroundColor: theme.subject[subject].color }]}
        />
      ) : null}
      <Text variant="caption" color={selected ? 'onPrimary' : 'text'}>
        {label}
      </Text>
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  base: {
    minHeight: t.size.chipHeight,
    minWidth: t.touchTarget,
    borderRadius: t.radius.chip,
    paddingHorizontal: t.space[12],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space[8],
  },
  selected: { backgroundColor: t.color.primary },
  idle: { backgroundColor: t.color.background },
  mark: { width: t.space[8], height: t.space[8], borderRadius: t.radius.pill },
  pressed: { opacity: 0.85 },
}));
