/**
 * Saturated colors that stay readable on light and dark surfaces as accents.
 */
const PALETTE = [
  "#C62828",
  "#1565C0",
  "#2E7D32",
  "#EF6C00",
  "#6A1B9A",
  "#00838F",
  "#F9A825",
  "#4E342E",
  "#AD1457",
  "#283593",
  "#558B2F",
  "#00695C",
];

function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = out[i];
    const b = out[j];
    if (a !== undefined && b !== undefined) {
      out[i] = b;
      out[j] = a;
    }
  }
  return out;
}

function hslDistinct(index: number, total: number): string {
  const hue = Math.round((360 * index) / Math.max(total, 1));
  return `hsl(${hue} 72% 46%)`;
}

/** Returns `count` unique hex/HSL color strings for UI accents. */
export function assignDistinctColors(count: number): string[] {
  if (count <= 0) {
    return [];
  }
  if (count <= PALETTE.length) {
    return shuffle(PALETTE).slice(0, count);
  }
  return Array.from({ length: count }, (_, i) => hslDistinct(i, count));
}
