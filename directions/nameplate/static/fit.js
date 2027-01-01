// Widths of Anybody 900 on its wdth axis. Every table is [at 50, at 100, at 150] in em,
// and the font interpolates in straight lines between those three, so no measuring is needed.
export const MIN = 50, MAX = 150;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export const width = ([a, b, c], axis) =>
  axis < 100 ? a + (b - a) * (axis - 50) / 50 : b + (c - b) * (axis - 100) / 50;

export const axisFor = ([a, b, c], w) =>
  clamp(w < b ? 50 + 50 * (w - a) / (b - a) : 100 + 50 * (w - b) / (c - b), MIN, MAX);

// Shift every letter's axis by the same amount (scaled by `give`) until the line is exactly `total` wide.
export function solve(tables, axes, total, give = axes.map(() => 1), min = MIN, max = axes.map(() => MAX)) {
  const at = d => axes.map((a, i) => clamp(a + d * give[i], min, max[i]));
  const sum = d => at(d).reduce((s, a, i) => s + width(tables[i], a), 0);
  let lo = -2000, hi = 2000;
  for (let k = 0; k < 32; k++) { const m = (lo + hi) / 2; if (sum(m) < total) lo = m; else hi = m; }
  return at((lo + hi) / 2);
}
