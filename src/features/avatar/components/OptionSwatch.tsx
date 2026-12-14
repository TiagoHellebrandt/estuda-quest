import { Pressable } from 'react-native';

import { makeStyles } from '../../../theme/makeStyles';
import { useTheme } from '../../../theme/useTheme';

type Props = {
  color: string;
  selected: boolean;
  accessibilityLabel: string;
  onPress: () => void;
};

/**
 * Bolinha de cor de Avatar.dc.html (pele, cor do cabelo, cor da roupa): 48 dp, borda branca e o
 * anel marinho na escolhida. É um radio: o leitor de tela diz o nome da cor e se está marcada.
 */
export function OptionSwatch({ color, selected, accessibilityLabel, onPress }: Props) {
  const styles = useStyles();
  const { avatarEditor, size } = useTheme();
  const ring = selected
    ? `0px 0px 0px ${size.avatarSwatchBorder}px ${avatarEditor.ring}`
    : `0px 0px 0px ${size.avatarRingIdle}px ${avatarEditor.ringIdle}`;
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={[styles.swatch, { backgroundColor: color, boxShadow: ring }]}
    />
  );
}

const useStyles = makeStyles((t) => ({
  swatch: {
    width: t.touchTarget,
    height: t.touchTarget,
    borderRadius: t.radius.pill,
    borderWidth: t.size.avatarSwatchBorder,
    borderColor: t.avatarEditor.swatchBorder,
  },
}));
