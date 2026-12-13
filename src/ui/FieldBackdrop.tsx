import { StyleSheet, View } from 'react-native';
import Svg, { Pattern, Rect } from 'react-native-svg';

import { makeStyles } from '../theme/makeStyles';
import { useTheme } from '../theme/useTheme';

/** Lado de cada quadrado do xadrez do chão (o padrão de 52 do protótipo, em quadrados de 26). */
const SQUARE = 26;

export type FieldBackdropProps = {
  /** Escurece o chão abaixo do cabeçalho, como atrás do pergaminho. */
  dimFrom?: number;
};

// O chão claro em xadrez atrás do pergaminho (.mapbg do PerguntaAberta). Só enfeite: fica fora do
// leitor de tela.
export function FieldBackdrop({ dimFrom }: FieldBackdropProps) {
  const styles = useStyles();
  const theme = useTheme();
  return (
    <View
      testID="field-backdrop"
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={StyleSheet.absoluteFill}
    >
      <Svg width="100%" height="100%" accessible={false}>
        <Pattern
          id="field-check"
          width={SQUARE * 2}
          height={SQUARE * 2}
          patternUnits="userSpaceOnUse"
        >
          <Rect width={SQUARE * 2} height={SQUARE * 2} fill={theme.map.field} />
          <Rect width={SQUARE} height={SQUARE} fill={theme.map.fieldCheck} />
          <Rect x={SQUARE} y={SQUARE} width={SQUARE} height={SQUARE} fill={theme.map.fieldCheck} />
        </Pattern>
        <Rect width="100%" height="100%" fill="url(#field-check)" />
      </Svg>
      {dimFrom !== undefined ? <View style={[styles.dim, { top: dimFrom }]} /> : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  // rgba(2, 41, 64, .45) do protótipo: o marinho do texto a 45 %
  dim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: t.color.text,
    opacity: 0.45,
  },
}));
