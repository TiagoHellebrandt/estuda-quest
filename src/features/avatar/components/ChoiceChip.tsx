import { Pressable } from 'react-native';

import { makeStyles } from '../../../theme/makeStyles';
import { Text } from '../../../ui/Text';

type Props = {
  label: string;
  selected: boolean;
  /** Bloqueada: cinza com borda tracejada; o toque só avisa em que nível chega. */
  locked?: boolean;
  /** Sem label própria, o leitor de tela lê o texto do botão. */
  accessibilityLabel?: string;
  onPress: () => void;
};

/**
 * Botão de texto de Avatar.dc.html (Curto, Calça, Explorador, Jaleco · nível 7): marinho quando
 * escolhido, lavanda quando livre e tracejado quando bloqueado. Com 48 dp de altura (44 no
 * protótipo).
 */
export function ChoiceChip({
  label,
  selected,
  locked = false,
  accessibilityLabel,
  onPress,
}: Props) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={[styles.chip, selected ? styles.on : locked ? styles.locked : styles.idle]}
    >
      <Text
        variant="label"
        style={selected ? styles.onText : locked ? styles.lockedText : styles.idleText}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  chip: {
    minHeight: t.touchTarget,
    paddingHorizontal: t.size.avatarChipPadding,
    borderRadius: t.radius.chip,
    borderWidth: t.size.avatarChipBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  idle: { backgroundColor: t.avatarEditor.chip, borderColor: t.avatarEditor.chip },
  on: { backgroundColor: t.avatarEditor.chipOn, borderColor: t.avatarEditor.chipOn },
  locked: {
    backgroundColor: t.avatarEditor.chipLocked,
    borderColor: t.avatarEditor.onChipLocked,
    borderStyle: 'dashed',
  },
  idleText: { color: t.avatarEditor.onChip },
  onText: { color: t.avatarEditor.onChipOn },
  lockedText: { color: t.avatarEditor.onChipLocked },
}));
