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
  /**
   * No círculo do ranking: fundo azul-claro e o personagem maior (1,2 × o lado), cortado no
   * círculo, como em RankingNovo.dc.html (48 dentro de 40, 4 para a esquerda e 3 para baixo).
   */
  round?: boolean;
  /** Contorno preto de 2 no círculo, como na minha linha do ranking. */
  outlined?: boolean;
  /**
   * Com `round`, o personagem da largura do círculo, 4 abaixo do topo, como nas linhas de aluno
   * de Pesquisar.dc.html (48 dentro de 48), no lugar do corte maior do ranking.
   */
  fill?: boolean;
};

// O personagem em pixel art do protótipo numa caixa quadrada, para as telas que já reservam
// um quadrado para ele (mapa, ranking, perfil). Cada tela pode usar o PixelCharacter direto.
export function Avatar({
  accessibilityLabel,
  size = 64,
  facing = 'down',
  walking = false,
  coverEyes = false,
  round = false,
  outlined = false,
  fill = false,
  ...look
}: AvatarProps) {
  const styles = useStyles();
  if (round) {
    const crop = fill ? FILL : ROUND;
    const width = size * crop.scale;
    return (
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={accessibilityLabel}
        style={[styles.round, outlined && styles.outlined, { width: size, height: size }]}
      >
        <View style={{ marginLeft: -size * crop.left, marginTop: size * crop.top }}>
          <PixelCharacter look={look} facing={facing} coverEyes={coverEyes} width={width} />
        </View>
      </View>
    );
  }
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

// 48 / 40, 4 / 40 e 3 / 40 do protótipo do ranking
const ROUND = { scale: 1.2, left: 0.1, top: 0.075 };
// 48 / 48, 0 e 4 / 48 das linhas de aluno
const FILL = { scale: 1, left: 0, top: 4 / 48 };

const useStyles = makeStyles((t) => ({
  frame: { alignItems: 'center', justifyContent: 'center' },
  round: {
    borderRadius: t.radius.pill,
    backgroundColor: t.color.selected,
    overflow: 'hidden',
  },
  outlined: { borderWidth: t.size.sealBorder, borderColor: t.color.gameOutline },
}));
