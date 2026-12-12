import { Pressable, View } from 'react-native';

import { makeStyles } from '../../../theme/makeStyles';

type Props = {
  color: string;
  selected: boolean;
  accessibilityLabel: string;
  onPress: () => void;
  shape?: 'circle' | 'square';
};

// Bolinha de cor (pele, cabelo) ou quadradinho de penteado, com 48 dp e estado selecionado.
export function OptionSwatch({
  color,
  selected,
  accessibilityLabel,
  onPress,
  shape = 'circle',
}: Props) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.target, selected && styles.selected]}
    >
      <View style={[styles.dot, shape === 'square' && styles.square, { backgroundColor: color }]} />
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  target: {
    width: t.touchTarget,
    height: t.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: t.radius.pill,
    borderWidth: t.size.gameBorder,
    borderColor: 'transparent',
  },
  selected: { borderColor: t.color.link },
  dot: { width: t.space[32], height: t.space[32], borderRadius: t.radius.pill },
  square: { borderRadius: t.radius.chip },
}));
