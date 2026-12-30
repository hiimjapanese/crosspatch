/* Progress. Always kept on this device, so nobody ever has to sign in. The app copy can also keep it under a quilt code (web/app.js, web/quilt.js). */
const Save = (() => {
  const KEY = 'crosspatch', fresh = () => ({ v: 2, done: {}, prog: {}, days: {}, plus: { y: {}, b: {}, own: {}, wear: {}, seen: {}, row: 0 }, opt: { clue: 'rise', wait: false, music: true, sfx: true, calm: false, mic: true, story: true }, last: null });
  let S = fresh(), doc = null, timer = 0, busy = false, again = false, seen = '', listeners = [], state = 'device';
  /* Yarn, clothes and the story (reward.js, closet.js, story.js): numbers only ever grow, and of what a bear is wearing the newest counts. The same function is in web/quilt.js. */
  function mergePlus(a, b) {
    let hit = false; if (!b || typeof b !== 'object') return hit; const id = k => /^[\w-]{1,24}$/.test(k), num = v => Number.isFinite(v) && v > 0 && v < 1e7, all = o => o && typeof o === 'object' ? Object.entries(o).filter(([k]) => id(k)).slice(0, 4000) : [];
    for (const f of ['y', 'b', 'own', 'seen']) for (const [k, v] of all(b[f])) if (num(v) && !(a[f][k] >= v)) { a[f][k] = v; hit = true; } if (num(b.row) && !(a.row >= b.row)) { a.row = b.row; hit = true; }
    for (const [k, v] of all(b.wear)) if (v && num(v.t / 1e6) && !(a.wear[k]?.t >= v.t)) { a.wear[k] = { t: v.t }; for (const s of ['head', 'face', 'neck', 'back']) if (typeof v[s] === 'string' && id(v[s])) a.wear[k][s] = v[s]; hit = true; } return hit;
  }
  const clean = d => { const o = fresh(); if (!d || typeof d !== 'object') return o; for (const k of ['done', 'prog', 'days']) if (d[k] && typeof d[k] === 'object') o[k] = { ...d[k] }; if (d.opt) Object.assign(o.opt, d.opt); if (!(d.v >= 2) && o.opt.clue === 'easy') o.opt.clue = 'rise';   /* until version 2 every clue was easy unless you asked for tricky ones */ if (typeof d.last === 'string') o.last = d.last; mergePlus(o.plus, d.plus); return o; };
  try { S = clean(JSON.parse(localStorage.getItem(KEY))); } catch { }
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
  function local() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } }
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
  addEventListener('visibilitychange', () => { if (document.hidden) { local(); clearTimeout(timer); push(); } });
  return { get s() { return S; }, get state() { return state; }, put, connect, cloud, take(d) { const hit = merge(d); if (hit) { put(); listeners.forEach(f => f()); } return hit; }, on: f => listeners.push(f), merge, wipe() { S = fresh(); local(); } };
})();
