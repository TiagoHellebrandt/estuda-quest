import Svg, { Rect } from 'react-native-svg';

import { useTheme } from '../theme/useTheme';

// A estrela da conquista nova, 9 × 9 pixels, como no protótipo Resultado. o = contorno, Y = estrela.
const ROWS = [
  '....o....',
  '...oYo...',
  'oooYYYooo',
  'oYYYYYYYo',
  '.oYYYYYo.',
  '..oYYYo..',
  '.oYYoYYo.',
  '.oYo.oYo.',
  '.oo...oo.',
] as const;

export type PixelStarProps = { size: number };

/** Decorativa: quem a mostra carrega o label da conquista. */
export function PixelStar({ size }: PixelStarProps) {
  const { pixel } = useTheme();
  const colors: Record<string, string> = { o: pixel.outline, Y: pixel.core };
  return (
    <Svg width={size} height={size} viewBox="0 0 9 9" accessible={false}>
      {ROWS.flatMap((row, y) =>
        [...row].map((char, x) =>
          colors[char] ? (
            <Rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={colors[char]} />
          ) : null,
        ),
      )}
    </Svg>
  );
}
