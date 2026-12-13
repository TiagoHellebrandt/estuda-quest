import { useMemo } from 'react';
import Svg, { Rect } from 'react-native-svg';

import { useTheme } from '@/theme/useTheme';

import type { Sprite } from './trailScenery';

type Run = { x: number; y: number; width: number; char: string };

// Cada linha vira retângulos de 1 pixel de altura, um por trecho da mesma letra.
function runsOf(rows: readonly string[]): Run[] {
  const runs: Run[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const char = row[x]!;
      let end = x + 1;
      while (end < row.length && row[end] === char) end += 1;
      if (char !== '.') runs.push({ x, y, width: end - x, char });
      x = end;
    }
  });
  return runs;
}

type Props = { sprite: Sprite; width: number; height: number };

/** Um sprite do mapa em pixel art (árvore, baú, cadeado), nas cores map.* do theme. */
export function PixelSprite({ sprite, width, height }: Props) {
  const theme = useTheme();
  const runs = useMemo(() => runsOf(sprite.rows), [sprite.rows]);
  const columns = sprite.rows[0]?.length ?? 0;
  return (
    <Svg
      width={width}
      height={height}
      viewBox={`0 0 ${columns} ${sprite.rows.length}`}
      accessible={false}
    >
      {runs.map((run) => {
        const role = sprite.colors[run.char];
        return (
          <Rect
            key={`${run.x}-${run.y}`}
            x={run.x}
            y={run.y}
            width={run.width}
            height={1}
            fill={role ? theme.map[role] : theme.map.outline}
          />
        );
      })}
    </Svg>
  );
}
