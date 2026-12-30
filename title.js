/* The title screen: ten crocheted patches on a clothesline spell the name, Crosspatch waits in front of the patchwork hills, and two friends come hopping in. */
const Title = (() => {
  const $ = id => document.getElementById(id), body = document.body, el = (t, c) => { const e = document.createElement(t); if (c) e.className = c; return e; }, pick = a => a[Math.floor(Math.random() * a.length)];
  const SAY = ['Oh. It\u2019s you. Come in, then.', 'I wasn\u2019t waiting for you. I was just standing here.', 'Mind the yarn.', 'Good. Somebody who can spell.', 'My quilt went gray. Do you happen to know any words?'], DONE = ['There you are! Come in, come in!', 'The quilt is finished. The door stays open anyway.'];
  let on = false, go = null, bears = [], timers = [], done = false; const later = (f, ms) => timers.push(setTimeout(() => on && f(), ms));
  /* The ropes hang in a curve, and every patch hangs where the rope is. One line on a wide screen, two on a tall one. */
  function lines() {
    const H = $('tName'), tall = body.classList.contains('tall'), W = innerWidth, h = innerHeight, L = tall ? ['CROSS', 'PATCH'] : ['CROSSPATCH'], size = tall ? Math.min(W * .186, h * .125) : Math.min(W * .095, h * .24), sag = tall ? h * .022 : h * .055, span = Math.min(1, size * 1.03 * L[0].length / W + .02); H.innerHTML = ''; H.style.setProperty('--z', size + 'px');
    L.forEach((w, r) => {
      const d = el('span', 'tline'), at = x => 6 + 4 * sag * (x / W) * (1 - x / W), T = Math.max(6, size * .062); let ply = ''; for (let x = -4; x < W + 8; x += T * .82) ply += `M${x.toFixed(1)} ${(at(x) + T * .36).toFixed(1)}l${(T * .7).toFixed(1)} ${(-T * .72).toFixed(1)}`;   // a twisted rope: its curve, and a short slanting stroke for every turn
      d.style.cssText = `height:${size * 1.06 + sag}px;--r:${r}`; d.innerHTML = `<svg width="${W}" height="${sag + 24}" aria-hidden="true">${[['#8a5a2e', T * 1.28], ['#f2d9a8', T]].map(([c, s]) => `<path d="M0 6Q${W / 2} ${6 + 2 * sag} ${W} 6" stroke="${c}" stroke-width="${s}" fill="none"/>`).join('')}<path d="${ply}" stroke="#c08a4c" stroke-width="${T * .2}" stroke-linecap="round" fill="none"/></svg>`;
      [...w].forEach((c, i) => { const n = r * 5 + i, u = .5 + ((i + .5) / w.length - .5) * span, b = el('b'); b.style.cssText = `left:${u * W - size / 2}px;top:${6 + 4 * sag * u * (1 - u) - size * .09}px;background-position:${n % 5 * 25}% ${n > 4 ? 100 : 0}%;--n:${n}`; b.onclick = () => { Sound.start(); Sound.fx('word', n); hop(b); }; d.append(b); }); H.append(d);
    });
  }
  const hop = b => { const r = b.getBoundingClientRect(); Fx.burst(r.left + r.width / 2, r.top + r.height / 2, 12, { up: 1 }); Bears.calm || b.animate([{ transform: 'none' }, { transform: 'rotate(-16deg) scale(1.12)' }, { transform: 'rotate(13deg) scale(1.08)' }, { transform: 'rotate(-7deg)' }, { transform: 'none' }], { duration: 760, easing: 'ease-in-out' }); };
  const wave = () => { [...$('tName').querySelectorAll('b')].forEach((b, i) => setTimeout(() => on && !Bears.calm && b.animate([{ transform: 'none' }, { transform: 'translateY(-14%) rotate(-5deg) scale(1.06)' }, { transform: 'none' }], { duration: 460, easing: 'ease-in-out' }), i * 75)); };
  function friend(name, side) { const d = el('div', 'tfriend ' + side); $('tStage').append(d); const b = Bears.solo(name, d); b.dance(2600); bears.push(b); return b; }
  function open(all, then) {
    on = true; done = false; go = then; timers.forEach(clearTimeout); timers = []; bears.forEach(b => b.end()); bears = []; $('tStage').innerHTML = '<div class="tbear"><p class="say" id="tSay"></p></div>'; $('title').classList.remove('off'); lines();
    const me = Bears.solo('home_0', $('tStage').lastChild); bears.push(me); me.mood(all ? 'idle' : 'grump'); $('tSay').textContent = pick(all ? DONE : SAY); me.c.parentNode.onclick = () => { Sound.start(); Sound.fx('squeak', 0); me.cheer(); $('tSay').textContent = pick(all ? DONE : SAY); };
    const w = pick(WKEYS); later(() => $('tSay').classList.add('on'), 1500); later(() => friend(w + '_1', 'l'), 2200); later(() => friend(w + '_2', 'r'), 3300); later(() => me.cheer(), 4300);
    (function loop() { later(() => { const b = pick(bears); Math.random() < .5 ? b.cheer() : b.name.endsWith('_0') ? b.cheer() : b.dance(2600); if (Math.random() < .6) wave(); loop(); }, 5200); })();
  }
  /* Play: everybody cheers, the line is pulled up and the camera goes into the picture. */
  function play() {
    if (!on || done) return; done = true; Sound.start(); Sound.fx('sewn'); bears.forEach(b => b.cheer()); const r = $('tPlay').getBoundingClientRect(); Fx.burst(r.left + r.width / 2, r.top + r.height / 2, 40, { v: 1.2, up: 1 }); $('title').classList.add('off'); Life.leave(); setTimeout(() => { if (on) go(); }, Bears.calm ? 0 : 620);
  }
  function close() { if (!on) return; on = false; timers.forEach(clearTimeout); bears.forEach(b => b.end()); bears = []; }
  $('tPlay').onclick = play; addEventListener('keydown', e => { if (on && e.key === 'Enter' && e.target !== $('tPlay')) { e.preventDefault(); play(); } });
  return { open, close, play, lines: () => on && lines(), get on() { return on; } };
})();
