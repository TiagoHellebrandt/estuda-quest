import { View } from 'react-native';

import { makeStyles } from '../theme/makeStyles';
import type { CharacterLook, Facing } from './characterLook';
import { PixelCharacter } from './PixelCharacter';

export type { Facing } from './characterLook';

export type AvatarProps = CharacterLook & {
  accessibilityLabel: string;
  /** Lado da caixa quadrada; o personagem (16 × 22) ocupa a altura toda, centralizado. */
  size?: number;
  facing?: Facing;
  walking?: boolean;
  coverEyes?: boolean;
};

// O personagem em pixel art do protótipo numa caixa quadrada, para as telas que já reservam
// um quadrado para ele (mapa, ranking, perfil). Cada tela pode usar o PixelCharacter direto.
export function Avatar({
  accessibilityLabel,
  size = 64,
  facing = 'down',
  walking = false,
  coverEyes = false,
  ...look
}: AvatarProps) {
  const styles = useStyles();
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      style={[styles.frame, { width: size, height: size }]}
    >
      <PixelCharacter
        look={look}
        facing={facing}
        walking={walking}
        coverEyes={coverEyes}
        width={(size * 16) / 22}
      />
    </View>
  );
}

const useStyles = makeStyles(() => ({
  frame: { alignItems: 'center', justifyContent: 'center' },
}));
