import Svg, { Rect } from 'react-native-svg';

import { useTheme } from '../theme/useTheme';

// O fogo do streak, 8 × 10 pixels, como no protótipo. o = contorno, F = chama, Y = miolo, W = brilho.
const ROWS = [
  '...o....',
  '..oFo...',
  '..oFFo..',
  '.oFFFo..',
  '.oFYFFo.',
  'oFFYYFFo',
  'oFYYYYFo',
  'oFYWWYFo',
  '.oFYYFo.',
  '..oooo..',
] as const;

export function Flame() {
  const { pixel, size } = useTheme();
  const colors: Record<string, string> = {
    o: pixel.outline,
    F: pixel.flame,
    Y: pixel.core,
    W: pixel.light,
  };
  return (
    <Svg
      width={8 * size.flamePixel}
      height={ROWS.length * size.flamePixel}
      viewBox="0 0 8 10"
      accessible={false}
    >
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
