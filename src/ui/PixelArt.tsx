import Svg, { Rect } from 'react-native-svg';

export type PixelArtProps = {
  /** Uma string por linha; cada letra é uma cor de `colors`, e '.' é transparente. */
  rows: readonly string[];
  colors: Readonly<Record<string, string>>;
  /** Tamanho do pixel em dp. */
  pixel: number;
  /** Letras pintadas com transparência (a silhueta do corpo atrás da roupa). */
  opacity?: Readonly<Record<string, number>>;
  testID?: string;
};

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

/** Desenho em pixel art dos protótipos (gota, estrela, roupas), decorativo. */
export function PixelArt({ rows, colors, pixel, opacity, testID }: PixelArtProps) {
  const columns = Math.max(...rows.map((row) => row.length));
  return (
    <Svg
      testID={testID}
      width={columns * pixel}
      height={rows.length * pixel}
      viewBox={`0 0 ${columns} ${rows.length}`}
      accessible={false}
    >
      {runsOf(rows).map((run) =>
        colors[run.char] ? (
          <Rect
            key={`${run.x}-${run.y}`}
            x={run.x}
            y={run.y}
            width={run.width}
            height={1}
            fill={colors[run.char]}
            opacity={opacity?.[run.char]}
          />
        ) : null,
      )}
    </Svg>
  );
}
