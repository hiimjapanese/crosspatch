/* Only in the app copy (the one with its own web address): full screen, installing, playing without internet, and one quilt on several devices by a code.
   The claude.ai copy doesn't load this file. game.js hands over its sheet() and opt() in start(). */
self.App = (() => {
  const CODES = !document.documentElement.classList.contains('nocodes');   // GitHub only serves files, so there are no quilt codes there
  const KEY = 'crosspatch-app', ABC = 'BCDFGHJKLMNPQRSTVWXZ', de = document.documentElement, mm = q => matchMedia(q).matches;
  let P = { code: null, full: null, asked: false }, ui = null, installer = null; try { Object.assign(P, JSON.parse(localStorage.getItem(KEY))); } catch { }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch { } }, good = c => typeof c === 'string' && c.length === 8 && [...c].every(l => ABC.includes(l)), nice = c => c.slice(0, 4) + ' ' + c.slice(4);
  const apple = 'standalone' in navigator && navigator.maxTouchPoints > 1, installed = navigator.standalone === true || mm('(display-mode: standalone)') || mm('(display-mode: fullscreen)'), canFull = !installed && !apple && !!document.fullscreenEnabled, HELP = CODES || !apple;   // an iPhone's Home Screen icon starts with an empty quilt and asks for the microphone more often, so without codes the game stays in the browser there
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e; }); addEventListener('appinstalled', () => { installer = null; });

  // ---- one quilt on several devices ----
  const net = (how, code = '', d) => fetch('api/quilt/' + code, { method: how, cache: 'no-store', ...(d ? { body: JSON.stringify(d), headers: { 'Content-Type': 'application/json' }, keepalive: true } : {}) }).then(async r => { if (!r.ok) throw Object.assign(Error('online ' + r.status), { status: r.status }); return r.json(); });
  function doc() {   // looks like a document of the claude.ai database, so save.js can use either
    const code = P.code; if (!good(code)) return null; let f = null, at = 0; const tell = (d, own) => { if (f && P.code === code) f({ exists: true, data: () => d, metadata: { own } }); };
    const look = () => { if (document.hidden || P.code !== code || Date.now() - at < 15000) return; at = Date.now(); net('GET', code).then(d => tell(d, false), () => { at = 0; }); };
    return { set: d => net('PUT', code, d).then(r => tell(r, true)), onSnapshot(g) { f = g; look(); addEventListener('visibilitychange', look); addEventListener('online', look); } };
  }
  async function make() { if (P.code) return P.code; const r = await net('POST', '', Save.cloud()); P.code = r.code; keep(); Save.connect(); return P.code; }
  async function join(code) { const d = await net('GET', code); P.code = code; keep(); Save.take(d); Save.connect(); return Object.keys(d.done).length; }

  // ---- the sheets ----
  const line = (s, t, c) => { const p = ui.el('p', c); p.textContent = t; s.append(p); return p; }, I = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`, SHARE = I('<path d="M12 3v12M8 7l4-4 4 4M7 11H5v10h14V11h-2"/>'), DEL = I('<path d="M8.500 5H21v14H8.500L2.500 12Z"/><path d="m12 9.500 5 5M17 9.500l-5 5"/>');
  function steps(s, list) { const o = ui.el('ol', 'steps'); for (const h of list) o.append(ui.el('li', '', h)); s.append(o); }
  async function get() {
    if (installer) { const e = installer; installer = null; try { await e.prompt(); if ((await e.userChoice).outcome !== 'accepted') installer = e; } catch { installer = e; } return; }
    if (CODES && apple && !P.code && Object.keys(Save.s.done).length + Object.keys(Save.s.prog).length) try { await make(); } catch { }
    if (apple && P.code) history.replaceState(null, '', '?q=' + P.code);   // the Home Screen icon opens this address, so the patches come along
    ui.sheet('Play it like an app', s => {
      line(s, 'Put Crosspatch on your home screen. It fills the whole screen, holds still, and works without internet.');
      steps(s, apple ? [`Tap Share ${SHARE}. If you don\u2019t see it, tap the three dots first.`, 'Choose \u201CAdd to Home Screen\u201D, then \u201CAdd\u201D.', 'Open Crosspatch from its new bear icon.'] : ['Open your browser\u2019s menu (three dots or lines).', 'Choose \u201CInstall\u201D or \u201CAdd to home screen\u201D.', 'Open Crosspatch from its new bear icon.']);
      if (apple && P.code) line(s, 'Your patches come along by themselves.');
    }, () => { if (location.search) history.replaceState(null, '', location.pathname); });
  }
  function share() {
    ui.sheet('One quilt, all your devices', s => {
      if (P.code) { line(s, 'This is your quilt code. Your phone, tablet and computer can all sew the same quilt.'); ui.el('div'); const c = ui.el('div', 'code'); c.textContent = nice(P.code); s.append(c); line(s, 'On the other device, open Crosspatch, press Settings, then this same button, and type the code. Only give it to people who should share your quilt.'); }
      else { line(s, 'A code lets your phone, tablet and computer sew the same quilt.'); const b = ui.opt(s, 'Make a code for this quilt', 'Do this on the device with the most patches', async () => { b.disabled = true; try { await make(); share(); } catch { oops(s); b.disabled = false; } }); }
      ui.opt(s, 'I have a code', P.code ? 'Join a different quilt' : 'From another device', () => type());
    });
  }
  const oops = s => { s.querySelector('.oops')?.remove(); line(s, 'That didn\u2019t work. Check the internet and try again.', 'oops'); };
  let tap = null;
  function type() {
    let v = '', busy = false; ui.sheet('Type your quilt code', s => {
      const c = ui.el('div', 'code'), m = line(s, 'Eight letters, from the other device.'), pad = ui.el('div', 'pad'); s.insertBefore(c, m); const draw = () => { c.textContent = nice(v.padEnd(8, '\u00B7')); };
      tap = async l => { if (busy) return; if (l === '<') v = v.slice(0, -1); else if (ABC.includes(l) && v.length < 8) v += l; else return; draw(); m.textContent = 'Eight letters, from the other device.'; if (v.length < 8) return; busy = true; m.textContent = 'Looking for your quilt\u2026'; try { const n = await join(v); ui.close(); ui.say(n ? `Found it! ${n} ${n === 1 ? 'patch' : 'patches'} on this quilt.` : 'Found it! One quilt for both now.'); } catch (e) { m.textContent = e.status === 404 ? 'No quilt has that code. Check the letters.' : 'That didn\u2019t work. Check the internet and try again.'; } busy = false; };
      for (const l of ABC + '<') { const b = ui.el('button', l === '<' ? 'w' : '', l === '<' ? DEL : l); b.setAttribute('aria-label', l === '<' ? 'Delete' : l); b.onclick = () => tap?.(l); pad.append(b); } s.append(pad); draw();
    }, () => { tap = null; });
  }
  addEventListener('keydown', e => { if (!tap || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Backspace') { e.preventDefault(); tap('<'); } else if (/^[a-z]$/i.test(e.key)) tap(e.key.toUpperCase()); });
  function ask(code) { ui.sheet('Bring your quilt here?', s => { line(s, 'This link belongs to a quilt that is already started. Say yes only if it is yours.'); const b = ui.opt(s, 'Yes, it\u2019s mine', 'Sew the same quilt on this device too', async () => { b.disabled = true; try { await join(code); ui.close(); } catch { oops(s); b.disabled = false; } }); ui.opt(s, 'No, start my own', '', () => ui.close()); }); }

  // ---- filling the whole screen ----
  const wants = () => P.full ?? mm('(pointer:coarse)'), fill = () => de.requestFullscreen({ navigationUI: 'hide' }).catch(() => { });
  if (canFull) addEventListener('click', e => { if (wants() && !document.fullscreenElement && document.body.dataset.view !== 'play' && !e.target.closest?.('#bApp,#sheet')) fill(); }, true);   // browsers only allow it right after a tap

  function start(u) {
    ui = u; const m = /^#take=([\w-]+)$/.exec(location.hash), q = new URLSearchParams(location.search).get('q'); let came = false;
    if (m) { try { came = Save.take(JSON.parse(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')))); } catch { } history.replaceState(null, '', location.pathname + location.search); }
    if (good(q) && q !== P.code) { if (installed && !P.code) join(q).catch(() => { P.code = q; keep(); Save.connect(); }); else if (!installed) ask(q); } if (q && !installed) history.replaceState(null, '', location.pathname + location.hash);
    if (came) ui.say('Your patches came along!'); else if (HELP && apple && !installed && !P.asked && !good(q)) get(); if (HELP && apple && !installed) { P.asked = true; keep(); }
    if (installed) navigator.storage?.persist?.().catch(() => { });
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => { if (installed) setTimeout(() => r.active?.postMessage({ all: 1 }), 6000); }).catch(() => { });   // an installed game keeps every picture, a visit only what it used
  }
  return {
    start, doc, installed, pill(b) { b.hidden = installed || !HELP; b.textContent = 'Get the app'; b.onclick = e => { e.preventDefault(); get(); }; },
    settings(s) {
      if (canFull) ui.opt(s, 'Full screen', 'Hides the browser around the game', () => { P.full = !document.fullscreenElement; keep(); P.full ? fill().then(ui.again) : document.exitFullscreen().then(ui.again, ui.again); }, !!document.fullscreenElement);
      if (CODES) ui.opt(s, 'One quilt, all your devices', P.code ? `Your code: ${nice(P.code)}` : 'Share it between phone, tablet and computer', share); if (!installed && HELP) ui.opt(s, 'Get the app', 'Put Crosspatch on your home screen', get);
    }
  };
})();
