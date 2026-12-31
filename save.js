/* Progress. Always kept on this device, so nobody ever has to sign in. The app copy can also keep it under a quilt code (web/app.js, web/quilt.js).
   iPhones, iPads and Macs: inside claude.ai's page Safari throws localStorage away as soon as it is closed (webkit.org/tracking-prevention). So there a cookie holds everything a second time, squeezed very small by Pack. The save code in the settings is the same text. */
const Pack = (() => {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+.', NAME = 'CROSSPATCH-', T0 = Date.UTC(2026, 11, 1), OPT = ['wait', 'music', 'sfx', 'calm', 'mic', 'story', 'spoke'], CLUE = ['rise', 'easy', 'tricky'], SLOT = ['head', 'face', 'neck', 'back', 'body'];   // new places only at the end; codes that begin with 1 know only the first four
 
  const id = s => typeof s === 'string' && /^[A-Za-z0-9][\w-]{0,23}$/.test(s), dayNo = d => /^\d{4}-\d\d-\d\d$/.test(d) ? Math.round((Date.parse(d) - T0) / 864e5) : -1, dayOf = n => new Date(T0 + n * 864e5).toISOString().slice(0, 10), whole = v => Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
  const LET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-', check = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return A[h & 63] + A[h >>> 6 & 63] + A[h >>> 12 & 63]; };
  /* Bits. num: five at a time, the first says whether more follow. */
  const pen = () => { const b = [], bits = (v, n) => { while (n--) b.push(v >>> n & 1); }, num = v => { v = whole(v); do { const q = v % 16; v = Math.floor(v / 16); bits(v ? 1 : 0, 1); bits(q, 4); } while (v); }; return { b, bits, num, bit: v => b.push(v ? 1 : 0), time: t => num((t - T0) / 1e3) }; };
  /* boards: how many half-done puzzles go along (the newest). less 1: without the best scores of the daily puzzles, 2: without their yarn either. */
  function write(d, boards, less) {
    const w = pen(), names = [], P = d.plus, name = s => { let i = names.indexOf(s); if (i < 0) i = names.push(s) - 1; w.num(i); }, key = k => { const m = /^(.*\D)(0|[1-9]\d{0,2})$/.exec(k); w.bit(m); name(m ? m[1] : k); if (m) w.num(+m[2]); }, list = (a, f) => { w.num(a.length); a.forEach(f); }, plain = o => Object.keys(o).filter(k => id(k) && dayNo(k.slice(3)) < 0);
    list(plain(d.done), k => { const v = d.done[k]; key(k); w.bit(v.gold); w.bit(v.easy); w.bit(v.tricky); w.time(v.t); });
    const score = k => { const y = whole(P.y[k]), b = less ? 0 : whole(P.b[k]); w.bit(y && less < 2); if (y && less < 2) w.num(y); w.bit(b); if (b) { w.bit(b === y); if (b !== y) w.num(b); } };
    list([...new Set([...plain(P.y), ...plain(P.b)])], k => { const l = less; less = 0; key(k); score(k); less = l; });
    let was = 0; list([...new Set([...Object.keys(d.days), ...Object.keys(P.y).concat(Object.keys(P.b)).filter(k => k.startsWith('day')).map(k => k.slice(3))])].map(dayNo).filter(n => n >= 0).sort((a, b) => a - b), n => { const k = dayOf(n), v = d.days[k]; w.num(n - was); was = n; w.bit(v); if (v) w.bit(v === 2); score('day' + k); });
    list(plain(P.own).filter(k => P.own[k]), key); list(plain(P.seen).filter(k => P.seen[k]), key); w.num(P.row);
    list(plain(P.wear), k => { const v = P.wear[k]; key(k); w.time(v.t); for (const s of SLOT) { const on = id(v[s]); w.bit(on); if (on) key(v[s]); } });
    list(boardsOf(d).slice(0, boards), ([k, v]) => { const n = k.startsWith('day') ? dayNo(k.slice(3)) : -1; w.bit(n >= 0); n >= 0 ? w.num(n) : key(k); w.time(v.t); w.num(v.h); const s = Array.isArray(v.s) && v.s.length === 3; w.bit(s); if (s) v.s.forEach(w.num); w.bit(id(v.b)); if (id(v.b)) name(v.b); w.num(v.f.length); for (const c of v.f) { const q = c.charCodeAt(0) - 65; w.bit(q >= 0 && q < 26); if (q >= 0 && q < 26) w.bits(q, 5); } });
    w.num(Math.max(0, CLUE.indexOf(d.opt.clue))); for (const o of OPT) w.bits(typeof d.opt[o] !== 'boolean' ? 0 : d.opt[o] ? 3 : 2, 2); w.bit(id(d.last)); if (id(d.last)) key(d.last);
    const h = pen(); h.num(names.length); for (const s of names) { h.num(s.length); for (const c of s) h.bits(LET.indexOf(c), 6); }
    const b = h.b.concat(w.b); let out = '2'; for (let i = 0; i < b.length; i += 6) { let v = 0; for (let j = 0; j < 6; j++) v = v * 2 + (b[i + j] || 0); out += A[v]; } return out + check(out);
  }
  const boardsOf = d => Object.entries(d.prog).filter(([k, v]) => id(k) && v && typeof v.f === 'string').sort((a, b) => (b[1].t || 0) - (a[1].t || 0));
  /* When it doesn't fit, the oldest half-done puzzles stay behind first. What is finished always comes along. */
  function pack(d, max = Infinity) { const n = boardsOf(d).length; let s = ''; for (let i = 0; i < n + 3; i++) { s = write(d, Math.max(0, n - i), Math.max(0, i - n)); if (s.length <= max) return s; } return ''; }
  function unpack(s) {
    try {
      s = String(s).replace(/\s+/g, ''); const at = s.toUpperCase().indexOf(NAME); if (at >= 0) s = s.slice(at + NAME.length); if (!/^[12]/.test(s) || s.length < 5 || check(s.slice(0, -3)) !== s.slice(-3)) return null;
      const b = []; for (const c of s.slice(1, -3)) { const v = A.indexOf(c); if (v < 0) return null; for (let j = 5; j >= 0; j--) b.push(v >> j & 1); } let p = 0;
      const bit = () => { if (p >= b.length) throw 0; return b[p++]; }, bits = n => { let v = 0; while (n--) v = v * 2 + bit(); return v; }, num = () => { let v = 0, m = 1, more; do { more = bit(); v += bits(4) * m; m *= 16; } while (more); return v; }, time = () => { const v = num(); return v ? T0 + v * 1e3 : 1; }, list = f => { for (let n = num(); n > 0; n--) f(); };
      const names = []; list(() => { let t = ''; for (let n = num(); n > 0; n--) t += LET[bits(6)]; names.push(t); }); const name = () => { const t = names[num()]; if (!id(t)) throw 0; return t; }, key = () => bit() ? name() + num() : name();
      const d = { v: 2, done: {}, prog: {}, days: {}, plus: { y: {}, b: {}, own: {}, wear: {}, seen: {}, row: 0 }, opt: {}, last: null }, P = d.plus, score = k => { let y = 0; if (bit()) y = P.y[k] = num(); if (bit()) P.b[k] = bit() ? y : num(); };
      list(() => { const k = key(), gold = !!bit(), easy = !!bit(), tricky = !!bit(); d.done[k] = { t: time(), gold, easy, tricky }; }); list(() => score(key())); let day = 0; list(() => { day += num(); const k = dayOf(day); if (bit()) d.days[k] = bit() ? 2 : 1; score('day' + k); });
      list(() => { P.own[key()] = 1; }); list(() => { P.seen[key()] = 1; }); P.row = num(); list(() => { const k = key(), v = P.wear[k] = { t: time() }; for (const q of s[0] === '1' ? SLOT.slice(0, 4) : SLOT) if (bit()) v[q] = key(); });
      list(() => { const k = bit() ? 'day' + dayOf(num()) : key(), v = d.prog[k] = { t: time(), h: num() }; if (bit()) v.s = [num(), num(), num()]; if (bit()) v.b = name(); v.f = ''; for (let n = num(); n > 0; n--) v.f += bit() ? String.fromCharCode(65 + bits(5)) : ' '; });
      d.opt.clue = CLUE[num()] || 'rise'; for (const o of OPT) { const v = bits(2); if (v) d.opt[o] = v === 3; } if (bit()) d.last = key(); return d;
    } catch { return null; }
  }
  return { pack, unpack, code: d => NAME + pack(d) };
})();

const Save = (() => {
  const KEY = 'crosspatch', fresh = () => ({ v: 2, done: {}, prog: {}, days: {}, plus: { y: {}, b: {}, own: {}, wear: {}, seen: {}, row: 0 }, opt: { clue: 'rise', wait: false, music: true, sfx: true, calm: false, mic: true, story: true }, last: null });
  let S = fresh(), doc = null, timer = 0, busy = false, again = false, seen = '', listeners = [], state = 'device';
  /* Yarn, clothes and the story (reward.js, closet.js, story.js): numbers only ever grow, and of what a bear is wearing the newest counts. The same function is in web/quilt.js. */
  function mergePlus(a, b) {
    let hit = false; if (!b || typeof b !== 'object') return hit; const id = k => /^[\w-]{1,24}$/.test(k), num = v => Number.isFinite(v) && v > 0 && v < 1e7, all = o => o && typeof o === 'object' ? Object.entries(o).filter(([k]) => id(k)).slice(0, 4000) : [];
    for (const f of ['y', 'b', 'own', 'seen']) for (const [k, v] of all(b[f])) if (num(v) && !(a[f][k] >= v)) { a[f][k] = v; hit = true; } if (num(b.row) && !(a.row >= b.row)) { a.row = b.row; hit = true; }
    for (const [k, v] of all(b.wear)) if (v && num(v.t / 1e6) && !(a.wear[k]?.t >= v.t)) { a.wear[k] = { t: v.t }; for (const s of ['head', 'face', 'neck', 'back', 'body']) if (typeof v[s] === 'string' && id(v[s])) a.wear[k][s] = v[s]; hit = true; } return hit;
  }
  const clean = d => { const o = fresh(); if (!d || typeof d !== 'object') return o; for (const k of ['done', 'prog', 'days']) if (d[k] && typeof d[k] === 'object') o[k] = { ...d[k] }; if (d.opt) Object.assign(o.opt, d.opt); if (!(d.v >= 2) && o.opt.clue === 'easy') o.opt.clue = 'rise';   /* until version 2 every clue was easy unless you asked for tricky ones */ if (typeof d.last === 'string') o.last = d.last; mergePlus(o.plus, d.plus); return o; };
  let kept = null; try { kept = JSON.parse(localStorage.getItem(KEY)); } catch { } S = clean(kept);
  /* Leaves out half-done boards that were finished since, on any device. web/quilt.js has the same rules as trim() and merge(): change both together. */
  const trim = d => { const p = {}, days = Object.entries(d.prog).filter(([k]) => k.startsWith('day') && !d.days[k.slice(3)]).sort((a, b) => (b[1].t || 0) - (a[1].t || 0) || (a[0] < b[0] ? 1 : -1)).slice(0, 3).map(e => e[0]); for (const [k, v] of Object.entries(d.prog)) if (k.startsWith('day') ? days.includes(k) : !(d.done[k]?.t >= v.t)) p[k] = v; return { ...d, prog: p }; };
  const cloud = () => trim({ v: 1, done: S.done, prog: S.prog, days: S.days, plus: S.plus, last: S.last });
  const stable = o => JSON.stringify(o, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(q => [q, v[q]])) : v), sig = o => stable({ ...o, last: null });
  function merge(d) {   // nothing finished is ever lost; for a half-done puzzle the newer letters win
    d = clean(d); let hit = false;
    for (const [k, v] of Object.entries(d.done)) { const m = S.done[k]; if (!m) { S.done[k] = { ...v }; hit = true; } else for (const f of ['gold', 'easy', 'tricky']) if (v[f] && !m[f]) { m[f] = v[f]; hit = true; } if (S.done[k].t < v.t) S.done[k].t = v.t; if (S.prog[k] && v.t >= S.prog[k].t) { delete S.prog[k]; hit = true; } }
    for (const [k, v] of Object.entries(d.days)) if (!(S.days[k] >= v)) { S.days[k] = v; hit = true; }
    for (const [k, v] of Object.entries(trim({ done: S.done, days: S.days, prog: d.prog }).prog)) if (!S.prog[k] || (v.t || 0) > (S.prog[k].t || 0)) { S.prog[k] = { ...v }; hit = true; }
    if (mergePlus(S.plus, d.plus)) hit = true;
    if (!S.last && d.last) { S.last = d.last; hit = true; } return hit;
  }
  /* The second place, only on Apple devices inside claude.ai's page. Safari keeps such a cookie ("Partitioned", since iOS 26.2) when it is closed, for 7 days after the last visit. A cookie holds 4096 letters at most. */
  const JAR = self !== top && /Apple/.test(navigator.vendor); let stays = !JAR, jt = 0;
  const jar = () => { try { return document.cookie.split('; ').find(c => c.startsWith(KEY + '='))?.slice(KEY.length + 1) || ''; } catch { return ''; } };
  function stash() { clearTimeout(jt); if (!JAR) return; const s = Pack.pack({ ...cloud(), opt: S.opt }, 3700); try { document.cookie = `${KEY}=${s}; Path=/; Max-Age=34560000; SameSite=None; Secure; Partitioned`; } catch { } stays = !!s && jar() === s; }
  function local() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { if (!JAR) stays = false; } if (JAR) { clearTimeout(jt); jt = setTimeout(stash, 300); } }
  /* When the game opens: whatever the cookie knows and this device forgot comes back. Writing it again starts its seven days anew. */
  if (JAR) { const d = Pack.unpack(jar()); if (d) { merge(d); if (!kept) Object.assign(S.opt, d.opt); local(); } stash(); }
  async function push() {
    if (!doc) return; if (busy) { again = true; return; } const now = cloud(), s = sig(now), to = doc; if (s === seen) return; busy = true;
    try { await to.set(JSON.parse(JSON.stringify(now))); seen = s; state = 'synced'; } catch { state = 'device'; } busy = false; if (again) { again = false; push(); }
  }
  function put() { local(); clearTimeout(timer); timer = setTimeout(push, self.App ? 4000 : 1200); }
  async function connect() {
    try {
      doc = null; seen = ''; const d = self.App?.doc(); if (!d) return;   // no claude.ai database here: it makes the page ask people to sign in
      d.onSnapshot(s => { const first = !doc; if (s.metadata?.fromCache && first && !s.exists) return; if (s.exists) { const raw = s.data(); if (merge(raw)) { local(); listeners.forEach(f => f()); } seen = sig({ v: 1, done: raw.done || {}, prog: raw.prog || {}, days: raw.days || {}, plus: raw.plus || {} }); } doc = d; state = 'synced'; if (!s.metadata?.own && (first || sig(cloud()) !== seen)) { clearTimeout(timer); timer = setTimeout(push, 600); } }, () => { });
    } catch { }
  }
  addEventListener('visibilitychange', () => { if (document.hidden) { local(); stash(); clearTimeout(timer); push(); } }); addEventListener('pagehide', stash);
  return { get s() { return S; }, get state() { return state; }, put, connect, cloud, take(d) { const hit = merge(d); if (hit) { put(); listeners.forEach(f => f()); } return hit; }, on: f => listeners.push(f), merge, wipe() { S = fresh(); local(); stash(); },
    /* stays: false when this device forgets everything as soon as the browser is closed. code: the save code from the settings; enter(code) adds one to this quilt and gives back false when it isn't a whole one. */
    get stays() { return stays; }, code: () => Pack.code({ ...cloud(), opt: S.opt }), enter(c) { const d = Pack.unpack(c); if (!d) return false; if (merge(d)) listeners.forEach(f => f()); put(); return true; } };
})();
