/* A picture that asks again when it did not arrive. On a shaky connection a bear, a creature or a card would otherwise stay invisible until the page is loaded again. */
const Pic = (src, more) => { const im = Object.assign(new Image(), more); im.addEventListener('error', () => Pic.again(im)); im.src = src; return im; };
Pic.again = im => { const n = im._no = (im._no || 0) + 1; if (n < 20) setTimeout(() => { const s = im.getAttribute('src'); if (s && im.complete && !im.naturalWidth) im.src = s; }, 1000 * Math.min(30, 2 ** (n - 1))); };
addEventListener('error', e => { if (e.target instanceof HTMLImageElement && e.target.getAttribute('src')) Pic.again(e.target); }, true);   // the ones that are part of the page
/* The bears. Every bear is one sheet of frames; Bear draws the right one into its own little canvas. */
const Bears = (() => {
  const W = 256, H = 354, COLS = 8, A = { idle: [0, 16, 8], cheer: [16, 18, 21], dance: [34, 16, 14], grump: [50, 16, 7] }, SAD = { sad: 0, worry: 1, gasp: 2 }, imgs = {}, all = new Set(), bits = {}; let raf = 0;
  /* Clothes from the closet are drawn on top of a plain bear, frame by frame. items.js says where every frame goes. */
  const PLAIN = who => `${who}_${who === 'patch' ? 0 : 1}`, whoIs = n => { const [a, i] = n.split('_'); return a === 'home' ? 'patch' : WORLDS[a] ? WORLDS[a].bears[+i] : a; }, bit = i => bits[i] ||= Pic(`img/c_${i}.webp`, { decoding: 'async' }), ready = im => im.complete && im.naturalWidth;
  /* Clothes for the body are large pictures: those that no bear has on any more are let go, or trying on the whole closet fills the memory of a phone. */
  const tidy = me => { const on = new Set([...all, me].flatMap(b => b.on.map(o => o.w[0]))); for (const k in bits) if (/\D/.test(k) && !on.has(k)) delete bits[k]; };
  const img = n => imgs[n] ||= Pic(`img/s_${n}.webp`, { decoding: 'async' });
  class Bear {
    constructor(name, box) {
      this.name = name; this.c = document.createElement('canvas'); this.c.width = W; this.c.height = H; this.c.className = 'bear'; this.g = this.c.getContext('2d'); this.base = name; this.who = whoIs(name); this.dress(api.look(this.who)); this.rest = name.endsWith('_0') ? 'grump' : 'idle'; this.a = this.rest; this.t0 = performance.now() - Math.random() * 1500; this.last = -1; this.until = 0; box.append(this.c); all.add(this); wake();
    }
    /* A bear with something on is drawn plain, without the clothes of the place. plain: also when there is nothing on. The friends' own loose pieces (a quiff, a star, glasses) stay on until something else is worn there. Clothes for the body are made to measure (sweater@honey) and go on first, under scarves and Luna's ruff. */
    dress(list = [], plain) { const cut = n => WEARS[n] || WEARS[n + '@' + this.who]; list = list.filter(cut); const name = list.length || plain ? PLAIN(this.who) : this.base, own = name === PLAIN(this.who) ? Object.entries(OWNS[this.who] || {}).filter(([, off]) => !off.some(n => list.includes(n))).map(o => o[0]) : []; if (list.includes('cape')) list = [...list, 'clasp']; this.on = [...list.filter(n => !WEARS[n]), ...own, ...list.filter(n => WEARS[n])].map(n => ({ n, w: cut(n), fit: n in KIND && FITS[this.who]?.[KIND[n]] || [1, 1], under: KIND[n] === 'back' || KIND[n] === 'round', inside: n === 'eyepatch' })); this.img = img(name); tidy(this); for (const im of [this.img, ...this.on.map(o => bit(o.w[0]))]) if (!ready(im)) im.addEventListener('load', () => { this.last = -1; wake(); }); this.last = -1; }
    /* grump is only for Crosspatch. The story's faces (SAD) are the last rows of a sheet, eight frames each, and move like every second frame of idle. */
    mood(m) { if (m === 'grump' && !this.name.endsWith('_0')) m = 'idle'; const was = this.rest; this.rest = m; if (this.a === was) this.set(m); }
    set(a, ms = 0) { this.a = a; this.t0 = performance.now(); this.until = ms ? this.t0 + ms : 0; this.last = -1; wake(); }
    cheer() { this.set('cheer', 1000 * A.cheer[1] / A.cheer[2]); }
    dance(ms = 3000) { this.set('dance', ms); }
    draw(now) {
      if (this.until && now >= this.until) { this.a = this.rest; this.t0 = now; this.until = 0; }
      const row = SAD[this.a], own = row != null, from = (this.name.endsWith('_0') ? 72 : 56) + row * 8, can = own && this.img.naturalHeight >= (from / COLS + 1) * H, [s, n, fps] = own ? can ? [from, 8, 4] : A.idle : A[this.a]; let f = Math.floor((now - this.t0) / 1000 * fps) % n; if (Bears.calm && this.a !== 'cheer') f = 0; f += s; if (f === this.last || !this.img.complete || !this.img.naturalWidth) return; this.last = f;
      const k = can ? (f - from) * 2 : f >= A.grump[0] ? f - A.grump[0] : f, g = this.g; g.clearRect(0, 0, W, H);
      const put = (o, dx = 0) => { const [file, y, w, h, at] = o.w, [sx, sy, to] = o.fit, im = bit(file); if (!ready(im)) return this.last = -1; g.drawImage(im, k % 10 * w, y + Math.floor(k / 10) * h, w, h, at[k * 2] * sx + (to ? to[k * 2] : 0) + dx, at[k * 2 + 1] * sy + (to ? to[k * 2 + 1] : 0), w * sx, h * sy); };
      for (const o of this.on) if (o.under) put(o);   // wings, the cape and petals are behind the bear
      g.drawImage(this.img, f % COLS * W, Math.floor(f / COLS) * H, W, H, 0, 0, W, H);
      for (const o of this.on) if (!o.under) { g.save(); g.globalCompositeOperation = 'source-atop'; g.shadowColor = 'rgba(24,6,20,.55)'; g.shadowBlur = 9; g.shadowOffsetX = 2000 + 1; g.shadowOffsetY = 5; put(o, -2000); g.shadowColor = 'transparent'; if (o.inside) put(o); g.restore(); if (!o.inside) put(o); }   // first only its shadow, and only on the bear; the string of the eyepatch ends where the head does
    }
    end() { all.delete(this); this.c.remove(); }
  }
  function loop(now) { raf = 0; for (const b of all) if (b.c.offsetParent || b.c.isConnected && b.c.getClientRects().length) b.draw(now); if (all.size && !document.hidden) wake(); }
  function wake() { if (!raf) raf = requestAnimationFrame(loop); }
  addEventListener('visibilitychange', () => document.hidden || wake());
  const troupe = (w, box) => { for (const b of [...all]) if (b.box === box) b.end(); return [1, 0, 2].map(i => { const b = new Bear(w + '_' + i, box); b.box = box; b.i = i; b.c.classList.add('b' + i); return b; }).sort((a, b) => a.i - b.i); };
  const solo = (name, box) => { for (const b of [...all]) if (b.box === box) b.end(); const b = new Bear(name, box); b.box = box; return b; };
  const api = { look: () => [], plain: PLAIN, redress() { for (const b of all) b.dress(api.look(b.who)); wake(); }, troupe, solo, preload: w => [0, 1, 2].forEach(i => img(w + '_' + i)), calm: matchMedia('(prefers-reduced-motion: reduce)').matches, img, held: () => Object.keys(bits) };
  return api;
})();
