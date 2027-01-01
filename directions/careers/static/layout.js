// Packs the careers into piles. Used at build time (page.mjs) and in the browser (main.js),
// so the drawn dots and the hover targets can't disagree.
export const SPEC = {
  wide: { W: 1440, pitch: 10.6, dot: 9, ratio: 1.85, start: 32, minSlot: 22, gap: 8.2, base: 492, H: 526 },
  tall: { W: 390, pitch: 6, dot: 5, ratio: 3, start: 6, minSlot: 17, gap: 4.5, base: 46, H: 0 },
};
// Within a pile: writers first, then committee, then not inducted.
const order = { 1: 0, 2: 1, 0: 2 };

export function layout(players, kind) {
  const s = SPEC[kind], wide = kind === "wide";
  const groups = Array.from({ length: 22 }, () => []);
  for (const p of players) groups[p[1]].push(p);
  const piles = [], dots = [];
  let at = s.start;
  const seq = [...groups.keys()];
  if (!wide) seq.reverse();
  for (const n of seq) {
    const g = groups[n].sort((a, b) => order[a[2]] - order[b[2]]);
    const across = Math.max(1, Math.round(Math.sqrt(g.length / s.ratio)));
    const thick = across * s.pitch, slot = Math.max(thick, s.minSlot);
    const off = at + (slot - thick) / 2 + s.pitch / 2;
    g.forEach((p, i) => {
      const a = off + (i % across) * s.pitch, b = (Math.floor(i / across) + 0.5) * s.pitch;
      dots.push({ x: wide ? a : s.base + b, y: wide ? s.base - b : a, p });
    });
    piles.push({ n, count: g.length, start: at, end: at + slot, mid: at + slot / 2, len: Math.ceil(g.length / across) * s.pitch });
    at += slot + s.gap;
  }
  piles.sort((a, b) => a.n - b.n);
  // Where the line sits for "n or more": the gap on the low side of pile n.
  const lines = piles.map((q) => (wide ? q.start - s.gap / 2 : q.end + s.gap / 2));
  return { ...s, kind, H: wide ? s.H : Math.ceil(at), piles, dots, lines };
}

export function tally(players, n) {
  let all = 0, got = 0;
  for (const p of players) if (p[1] >= n) { all++; if (p[2]) got++; }
  return { all, got };
}
