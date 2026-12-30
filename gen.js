/* Crosspatch puzzle builder. Used by tools/bake.js for the forty quilt puzzles, and by the game itself for the puzzle of the day.
   Gen.make(words, {size, count, tries, rng}) returns {w, h, words: [{a, x, y, d}]}, d is 0 across and 1 down. */
const Gen = (() => {
  const seeded = n => () => { n |= 0; n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const shuffle = (a, rng) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const N = 40, MID = 20;
  function attempt(pool, size, count, rng) {
    const g = new Array(N * N).fill(''), dir = new Uint8Array(N * N), out = []; let x0 = N, y0 = N, x1 = -1, y1 = -1, cross = 0;
    const at = (x, y) => g[y * N + x];
    const put = (a, x, y, d) => { for (let i = 0; i < a.length; i++) { const k = d ? (y + i) * N + x : y * N + x + i; g[k] = a[i]; dir[k] |= d ? 2 : 1; } out.push({ a, x, y, d }); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, d ? x : x + a.length - 1); y1 = Math.max(y1, d ? y + a.length - 1 : y); };
    const fits = (a, x, y, d) => {   // crossings made, or 0 if it can't go here
      const L = a.length, ex = d ? x : x + L - 1, ey = d ? y + L - 1 : y;
      if (Math.max(x1, ex) - Math.min(x0, x) >= size || Math.max(y1, ey) - Math.min(y0, y) >= size) return 0;
      if (d ? at(x, y - 1) || at(x, y + L) : at(x - 1, y) || at(x + L, y)) return 0;
      let c = 0;
      for (let i = 0; i < L; i++) {
        const px = d ? x : x + i, py = d ? y + i : y, v = at(px, py);
        if (v) { if (v !== a[i] || dir[py * N + px] & (d ? 2 : 1)) return 0; c++; }
        else if (d ? at(px - 1, py) || at(px + 1, py) : at(px, py - 1) || at(px, py + 1)) return 0;
      }
      return c;
    };
    const first = pool.find(a => a.length <= size && a.length >= Math.min(size - 3, 6)) || pool[0]; put(first, MID, MID, 0); let left = pool.filter(a => a !== first);
    while (out.length < count) {
      let best = null, bs = -1e9;
      for (const a of left) {
        if (a.length > size) continue;
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const v = at(x, y); if (!v) continue; const dd = dir[y * N + x]; if (dd === 3) continue; const d = dd === 1 ? 1 : 0;
          for (let i = a.indexOf(v); i >= 0; i = a.indexOf(v, i + 1)) {
            const px = d ? x : x - i, py = d ? y - i : y, c = fits(a, px, py, d); if (!c) continue;
            const w = Math.max(x1, d ? px : px + a.length - 1) - Math.min(x0, px) + 1, h = Math.max(y1, d ? py + a.length - 1 : py) - Math.min(y0, py) + 1;
            const s = c * 9 - (w * h - (x1 - x0 + 1) * (y1 - y0 + 1)) * .35 + a.length * .5 - Math.abs(w - h) * .6 + rng() * 5;
            if (s > bs) { bs = s; best = { a, x: px, y: py, d, c }; }
          }
        }
      }
      if (!best) return null;
      put(best.a, best.x, best.y, best.d); cross += best.c; left = left.filter(a => a !== best.a);
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1; let n = 0; for (const c of g) if (c) n++;
    return { w, h, cross, score: cross * 3 + n / (w * h) * 60 - Math.abs(w - h) * 2 - (w > h ? 0 : 0), words: out.map(o => ({ a: o.a, x: o.x - x0, y: o.y - y0, d: o.d })) };
  }
  function make(words, { size, count, tries, rng }) {
    let best = null; for (let i = 0; i < tries; i++) { const r = attempt(shuffle(words, rng).slice(0, Math.max(count * 2, 24)), size, count, rng); if (r && (!best || r.score > best.score)) best = r; } return best;
  }
  return { make, seeded, shuffle };
})();
if (typeof module !== 'undefined') module.exports = Gen;
