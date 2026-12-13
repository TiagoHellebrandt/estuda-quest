import Svg, { Rect } from 'react-native-svg';

import { useTheme } from '../theme/useTheme';

// A silhueta da roupa que ainda não veio, como no protótipo: 12 × 3 pixels, com as pernas
// apagadas em cima e o tênis escuro embaixo.
export function LockedItemArt() {
  const { color, pixel, size } = useTheme();
  return (
    <Svg
      width={12 * size.outfitPixel}
      height={3 * size.outfitPixel}
      viewBox="0 0 12 3"
      accessible={false}
    >
      <Rect x={1} y={0} width={10} height={1} fill={color.text} opacity={0.13} />
      <Rect x={1} y={1} width={10} height={2} fill={pixel.shadow} />
    </Svg>
  );
}
