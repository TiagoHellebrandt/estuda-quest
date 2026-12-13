// Mistura duas cores hex no sRGB, como o color-mix(in srgb, a p%, b) do protótipo.
export function mixHex(a: string, b: string, weightOfA: number): string {
  const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const mixed = [0, 1, 2].map((i) =>
    Math.round(channel(a, i) * weightOfA + channel(b, i) * (1 - weightOfA))
      .toString(16)
      .padStart(2, '0'),
  );
  return `#${mixed.join('')}`.toUpperCase();
}
