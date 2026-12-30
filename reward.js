/* Yarn: what right words earn, what is left to spend, days in a row, and the calendar of daily puzzles.
   Nothing here can get lost when two devices sew the same quilt: every number only ever grows, and what is left to spend is always worked out from them.
   Save.s.plus = { y: yarn earned per puzzle, b: best score per puzzle, own: clothes bought, wear: what every bear has on, seen: story scenes told, row: most right words in a row } */
const Reward = (() => {
  const P = () => Save.s.plus, S = () => Save.s, WORD = 10, TRICKY = 5, GOLD = 50, OLD = 100, FIRST = '2026-12-01';   // OLD: for a patch that was sewn before there was yarn
  const run = n => Math.min(Math.max(0, n - 1), 5) * 2;   // the second right word in a row brings 2 more, the third 4, up to 10
  const isDay = k => k.startsWith('day'), was = k => isDay(k) ? S().days[k.slice(3)] : S().done[k];
  const yarnOf = k => P().y[k] ?? (was(k) ? OLD + ((isDay(k) ? was(k) === 2 : was(k).gold) ? GOLD : 0) : 0);
  const earned = () => { let n = 0; for (const w of WKEYS) for (let i = 0; i < 5; i++) n += yarnOf(w + i); for (const d of Object.keys(S().days)) n += yarnOf('day' + d); return n; };
  const left = () => Math.max(0, earned() - Closet.spent());

  // ---- while a puzzle is played: G.sc = [words, tricky clues, in a row] ----
  const sum = g => g.sc[0] + g.sc[1] + g.sc[2];
  function begin(g, p) { const s = p?.s; g.sc = Array.isArray(s) && s.length === 3 && s.every(Number.isFinite) ? s.slice() : [g.words.filter(o => o.ok).length * WORD, 0, 0]; }
  /* Called before the words are marked as right. Gives back what they brought. */
  function words(g, os) {
    let got = 0; os.forEach((o, i) => { const n = g.streak + i + 1, a = o.given ? 0 : o.help ? WORD / 2 : WORD, t = a === WORD && o.hard && !o.easy ? TRICKY : 0, r = a === WORD ? run(n) : 0; g.sc[0] += a; g.sc[1] += t; g.sc[2] += r; got += a + t + r; if (a === WORD && n > P().row) P().row = n; }); return got;
  }
  /* Called when the puzzle is finished, before it is written down as finished. */
  function finish(g, gold) {
    const k = g.k, again = !!was(k), had = Closet.gifts(), base = yarnOf(k), first = g.day && !again && g.day === today(), old = P().b[k] ?? 0, parts = [['Words', g.sc[0]], ['Tricky clues', g.sc[1]], ['In a row', g.sc[2]]]; if (gold) parts.push(['No letters given', GOLD]);
    let score = sum(g) + (gold ? GOLD : 0); if (first) { const n = Math.min(7, streak(g.day).now) * 10; parts.push(['Days in a row', n]); score += n; }
    const pay = again ? Math.ceil(score / 2) : score; P().y[k] = base + pay; if (score > old) P().b[k] = score;
    return { score, pay, again, best: old > 0 && score > old, parts: parts.filter(p => p[1]), gifts: () => Closet.gifts().filter(id => !had.includes(id)) };
  }

  // ---- days in a row ----
  const today = () => iso(new Date()), iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, date = s => new Date(...s.split('-').map((v, i) => i === 1 ? v - 1 : +v)), step = (s, n) => { const d = date(s); d.setDate(d.getDate() + n); return iso(d); };
  /* now: the row that reaches today (or yesterday, when today's puzzle is still waiting). best: the longest one ever. `plus` counts one more day as solved. */
  function streak(plus) {
    const D = new Set(Object.keys(S().days).filter(d => /^\d{4}-\d\d-\d\d$/.test(d))); if (plus) D.add(plus); const t = today(); let d = D.has(t) ? t : step(t, -1), now = 0; while (D.has(d)) { now++; d = step(d, -1); }
    let best = 0, n = 0, prev = ''; for (const x of [...D].sort()) { n = prev && step(prev, 1) === x ? n + 1 : 1; prev = x; best = Math.max(best, n); } return { now, best, today: D.has(t) };
  }
  const nice = (d, o = { month: 'long', day: 'numeric' }) => date(d).toLocaleDateString('en-US', o), days = n => `${n} ${n === 1 ? 'day' : 'days'} in a row`;

  // ---- the calendar ----
  let ui = null, month = '';
  function calendar(m = today().slice(0, 7)) {
    month = m; const t = today(), k = streak();
    ui.sheet('Puzzle of the day', s => {
      const el = ui.el, top = el('div', 'calrow'), a = el('button', 'ic', ui.IC.back), b = el('button', 'ic', ui.IC.next), h = el('b'); h.textContent = nice(m + '-01', { month: 'long', year: 'numeric' }); a.setAttribute('aria-label', 'Month before'); b.setAttribute('aria-label', 'Next month'); a.disabled = m <= FIRST.slice(0, 7); b.disabled = m >= t.slice(0, 7);
      const go = n => () => { const d = date(m + '-01'); d.setMonth(d.getMonth() + n); Sound.fx('tap'); calendar(iso(d).slice(0, 7)); }; a.onclick = go(-1); b.onclick = go(1); top.append(a, h, b); s.append(top);
      const g = el('div', 'cal'); for (const x of 'SMTWTFS') { const i = el('i'); i.textContent = x; g.append(i); } const f = date(m + '-01'), n = new Date(f.getFullYear(), f.getMonth() + 1, 0).getDate(); for (let i = 0; i < f.getDay(); i++) g.append(el('span'));
      for (let i = 1; i <= n; i++) {
        const d = `${m}-${String(i).padStart(2, '0')}`, v = S().days[d], c = el('button', v ? `did${v === 2 ? ' gold' : ''}` : d > t || d < FIRST ? 'no' : d === t ? '' : 'miss'); c.textContent = i; if (d === t) c.classList.add('now'); if (v) c.style.setProperty('--b', ui.BUTTONS[(date(d).getDate() + date(d).getMonth()) % 7]);
        c.disabled = d > t || d < FIRST; c.setAttribute('aria-label', `${nice(d)}${v ? ', solved' : c.disabled ? '' : ', not solved yet'}`); c.onclick = () => { Sound.fx('tap'); ui.close(); ui.day(d); }; g.append(c);
      } while (g.children.length < 49) g.append(el('span')); s.append(g);
      const p = el('p', 'calsay'), next = Closet.nextDays(k.best); p.innerHTML = '<b></b><span></span>'; p.firstChild.textContent = k.now ? `${days(k.now)}${k.today ? '!' : '. Today\u2019s is waiting.'}` : 'Solve today\u2019s puzzle to start a row.'; p.lastChild.textContent = `Missed a day? Tap it, solve it, and the row is mended.${next ? ` ${next.n} in a row brings the ${next.name.toLowerCase()}.` : ''}`; s.append(p);
    });
  }

  // ---- telling a friend ----
  const home = () => self.App ? location.origin + location.pathname : 'https://claude.ai/artifact/VszYZ2zggA5SgWn6T1RkPq';
  async function share(r, g) {
    const k = streak(), t = `Crosspatch, ${nice(g.day)}\n\u{1F9F6} ${r.score} yarn${g.hints ? '' : ', no letters given away'}${k.now > 1 ? `\n\u{1F9F8} ${days(k.now)}` : ''}\nSame puzzle for everyone today. Can you beat me?\n${home()}`;
    if (navigator.share && matchMedia('(pointer:coarse)').matches) try { await navigator.share({ text: t }); return; } catch (e) { if (e.name === 'AbortError') return; }
    let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch { } ui.sheet(ok ? 'Copied!' : 'Share your score', s => { const p = ui.el('p'); p.textContent = ok ? 'Paste it into a message to a friend.' : 'Copy this and send it to a friend.'; const a = ui.el('textarea', 'copy'); a.value = t; a.readOnly = true; a.rows = 6; a.onfocus = () => a.select(); s.append(p, a); });
  }

  /* Little balls of yarn fly from the word to the counter, which then counts up. */
  function fly(from, to, n, land) {
    const im = Fx.yarn ||= Object.assign(new Image(), { src: 'img/yarn.webp' }), c = Math.min(6, 1 + Math.round(n / 6)); if (Bears.calm) return land();
    for (let i = 0; i < c; i++) Fx.add({ t: -i * .07, life: .85, draw(g, dt) { this.t += dt; if (this.t < 0) return; const p = Math.min(1, this.t / this.life), e = p * p * (3 - 2 * p), [x0, y0] = from, x = x0 + (to[0] - x0) * e + Math.sin(p * Math.PI) * (i % 2 ? 46 : -30), y = y0 + (to[1] - y0) * e - Math.sin(p * Math.PI) * 60, s = 30 - 10 * e; if (im.naturalWidth && p < 1) { g.translate(x, y); g.rotate(p * 9); g.drawImage(im, -s / 2, -s / 2, s, s); } } });
    setTimeout(land, 760 + c * 40);
  }
  return { begin, words, finish, sum, left, earned, yarnOf, streak, days, calendar, share, fly, nice, today, FIRST, isDay, start: u => ui = u };
})();
