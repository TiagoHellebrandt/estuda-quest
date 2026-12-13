import { Ionicons } from '@expo/vector-icons';
import { Pressable } from 'react-native';

import { makeStyles } from '../../../theme/makeStyles';
import { useTheme } from '../../../theme/useTheme';
import { Text } from '../../../ui/Text';

type Props = {
  name: string;
  locked: boolean;
  lockedText: string;
  selected: boolean;
  accessibilityLabel: string;
  onPress: () => void;
};

// Roupa do catálogo. Bloqueada, aparece em sombra com cadeado e o nível, e não recebe toque.
export function OutfitButton({
  name,
  locked,
  lockedText,
  selected,
  accessibilityLabel,
  onPress,
}: Props) {
  const styles = useStyles();
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected, disabled: locked }}
      disabled={locked}
      onPress={onPress}
      style={[styles.base, selected && styles.selected, locked && styles.locked]}
    >
      <Ionicons
        name={locked ? 'lock-closed' : selected ? 'checkmark-circle' : 'shirt-outline'}
        size={20}
        color={locked ? theme.color.textSecondary : theme.color.text}
        accessible={false}
      />
      <Text variant="caption" color={locked ? 'textSecondary' : 'text'}>
        {locked ? lockedText : name}
      </Text>
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  base: {
    minHeight: t.touchTarget,
    minWidth: t.touchTarget * 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space[8],
    paddingHorizontal: t.space[12],
    borderRadius: t.radius.chip,
    borderWidth: t.size.cardBorder,
    borderColor: t.color.border,
    backgroundColor: t.color.surface,
  },
  selected: { backgroundColor: t.color.selected, borderColor: t.color.link },
  locked: { backgroundColor: t.color.background, borderColor: t.color.divider },
}));
