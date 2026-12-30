/* The closet: clothes for the nine bears, paid for with yarn. What a bear has on shows everywhere in the game; a bear with nothing on wears the clothes of the place.
   Pictures: shop.webp has one square per piece in the order of ITEMS (then the ten faces); items.js and c_*.webp have the moving pieces. All made by art3d/closet.py. */
const Closet = (() => {
  const $ = id => document.getElementById(id), P = () => Save.s.plus, SLOTS = { head: 'Hats', face: 'Faces', neck: 'Necks', back: 'Backs' }, WHO = ['patch', 'honey', 'cinna', 'luna', 'blue', 'flurry', 'domino', 'specs', 'rosie'];
  const patches = () => WKEYS.reduce((n, w) => n + WORLDS[w].props.filter((_, i) => Save.s.done[w + i]).length, 0);
  /* id, name, where it goes, price (or how it is earned), what Crosspatch thinks of it */
  const EARN = { crown: ['Sew all forty patches', () => patches() === 40], halo: ['Sew a whole place in gold stitches', () => WKEYS.some(w => WORLDS[w].props.every((_, i) => Save.s.done[w + i]?.gold))], rainbow: ['Solve the daily puzzle 7 days in a row', () => Reward.streak().best >= 7, 7], angel: ['Solve the daily puzzle 30 days in a row', () => Reward.streak().best >= 30, 30], medal: ['Get 10 words right in a row', () => P().row >= 10], shawl: ['Read the story to its end', () => !!P().seen.end] };
  const ITEMS = [
    ['party', 'Party hat', 'head', 100, 'Whose party? Mine? No.'], ['beret', 'Beret', 'head', 150, 'I feel like painting something gray.'], ['propeller', 'Propeller cap', 'head', 250, 'If I take off, tell Honey I tried.'], ['pirate', 'Pirate hat', 'head', 450, 'Arr. That\u2019s all I have.'],
    ['wizard', 'Wizard hat', 'head', 750, 'I cast: nap.'], ['frog', 'Frog hat', 'head', 400, 'I\u2019m not a frog. I just have one.'], ['strawberry', 'Strawberry hat', 'head', 400, 'I\u2019m a snack now. Wonderful.'], ['mushroom', 'Mushroom cap', 'head', 500, 'Good. Nobody bothers a mushroom.'],
    ['viking', 'Viking helmet', 'head', 650, 'I came. I saw. I sat down.'], ['bunny', 'Bunny ears', 'head', 300, 'I already had ears.'], ['unicorn', 'Unicorn horn', 'head', 1000, 'Don\u2019t hug me. I\u2019m pointy. Fine, hug me.'], ['sunflower', 'Sunflower', 'head', 500, 'A bee has moved in. We don\u2019t talk.'],
    ['nightcap', 'Nightcap', 'head', 200, 'Finally. Clothes for my hobby.'], ['crown', 'Golden crown', 'head', 0, 'King of the quilt. Bow. Or don\u2019t.'], ['halo', 'Halo', 'head', 0, 'I didn\u2019t do it. Whatever it was.'],
    ['round', 'Round glasses', 'face', 150, 'I can see everyone now. Hm.'], ['hearts', 'Heart glasses', 'face', 250, 'Everything looks lovely. Take them off.'], ['mustache', 'Mustache', 'face', 180, 'You\u2019ve never met me before. Good day.'], ['clown', 'Clown nose', 'face', 80, 'Honk it once and we\u2019re done here.'], ['eyepatch', 'Eyepatch', 'face', 200, 'I lost it in a pie fight.'],
    ['bowtie', 'Bow tie', 'neck', 120, 'I\u2019m not dressed up. I\u2019m gift-wrapped.'], ['bandana', 'Bandana', 'neck', 150, 'This campfire isn\u2019t big enough for two bears.'], ['rainbow', 'Rainbow scarf', 'neck', 0, 'It\u2019s loud. It\u2019s warm. It stays.'], ['lei', 'Flower necklace', 'neck', 300, 'Aloha. That means leave me alone, I hope.'], ['medal', 'Gold medal', 'neck', 0, 'First place in being right.'], ['shawl', 'Grandma\u2019s shawl', 'neck', 0, 'It smells like her kitchen.'],
    ['cape', 'Hero cape', 'back', 600, 'I can fly. Downward.'], ['butterfly', 'Butterfly wings', 'back', 900, 'I was a very grumpy caterpillar.'], ['angel', 'Angel wings', 'back', 0, 'Somebody up there made a mistake.']
  ].map(([id, name, slot, price, line], i) => ({ id, name, slot, price, line, i })), BY = Object.fromEntries(ITEMS.map(t => [t.id, t]));
  const has = id => BY[id].price ? !!P().own[id] : EARN[id][1](), gifts = () => Object.keys(EARN).filter(id => EARN[id][1]()), spent = () => ITEMS.reduce((n, t) => n + (t.price && P().own[t.id] ? t.price : 0), 0);
  const on = who => Object.fromEntries(Object.keys(SLOTS).map(s => [s, P().wear[who]?.[s]]).filter(([s, id]) => BY[id]?.slot === s && has(id)));
  const order = o => ['back', 'neck', 'face', 'head'].map(s => o[s]).filter(Boolean);
  Bears.look = who => order(on(who));
  const nextDays = best => Object.entries(EARN).filter(([, e]) => e[2] > best).map(([id, e]) => ({ n: e[2], name: BY[id].name })).sort((a, b) => a.n - b.n)[0];
  const pic = i => `background-position:${i % 8 / 7 * 100}% ${Math.floor(i / 8) / 4 * 100}%`;   // shop.webp is 8 by 5 squares

  // ---- the page ----
  let ui = null, who = 'patch', tab = 'head', pickd = null, last = null, bear = null;
  const face = w => ITEMS.length + WHO.indexOf(w);
  function open(w) {
    ui.stop(); if (w) who = w; ui.show('closet'); ui.place('home'); Sound.play('home'); Sound.level(1); pickd = last = null;
    $('kFaces').innerHTML = ''; for (const w of WHO) { const b = ui.el('button', '', `<i style="${pic(face(w))}"></i>`); b.setAttribute('aria-label', BEARS[w]); b.dataset.w = w; b.onclick = () => { if (who === w) return; who = w; pickd = last = null; Sound.fx('squeak', WHO.indexOf(w)); draw(true); }; $('kFaces').append(b); }
    $('kTabs').innerHTML = ''; for (const [s, n] of Object.entries(SLOTS)) { const b = ui.el('button'); b.textContent = n; b.dataset.s = s; b.onclick = () => { tab = s; pickd = null; Sound.fx('tap'); draw(); $('kGrid').scrollTop = 0; }; $('kTabs').append(b); }
    draw(true);
  }
  function draw(fresh) {
    const w = on(who); if (fresh || !bear) { bear?.end(); bear = Bears.solo(Bears.plain(who), $('kStage')); if (!Bears.calm) bear.c.animate([{ transform: 'scale(.8) translateY(8%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,1.5,.4,1)' }); }
    const t = BY[pickd], all = t ? { ...w, [t.slot]: t.id } : w; bear.dress(order(all), true); bear.mood('idle'); $('kName').textContent = BEARS[who]; $('kYarn').textContent = Reward.left();
    for (const b of $('kFaces').children) b.setAttribute('aria-pressed', b.dataset.w === who); for (const b of $('kTabs').children) b.setAttribute('aria-pressed', b.dataset.s === tab);
    const G = $('kGrid'), y = G.scrollTop; G.innerHTML = ''; for (const t of ITEMS.filter(t => t.slot === tab)) {
      const own = has(t.id), b = ui.el('button', `it${own ? ' own' : ''}${w[t.slot] === t.id ? ' on' : ''}${!own && !t.price ? ' lock' : ''}`, `<i style="${pic(t.i)}"></i><b></b><small></small>`); b.querySelector('b').textContent = t.name; b.querySelector('small').innerHTML = w[t.slot] === t.id ? 'Wearing it' : own ? 'Yours' : t.price ? `<i class="yarn"></i>${t.price}` : 'To earn'; b.setAttribute('aria-pressed', pickd === t.id);
      b.onclick = () => { if (own) { const o = w[t.slot] === t.id; wear(who, t.slot, o ? null : t.id); pickd = null; last = t; Sound.fx(o ? 'del' : 'yarn'); draw(); if (!o) bear.cheer(); } else { pickd = pickd === t.id ? null : t.id; last = t; Sound.fx('pick'); draw(); } }; G.append(b);
    } G.scrollTop = y; info();
  }
  function info() {
    const t = BY[pickd] || (last && last.slot === tab && has(last.id) ? last : null), B = $('kBuy'), n = Reward.left(), any = order(on(who)).length; $('kWhat').textContent = t ? t.name : any ? `${BEARS[who]} is all dressed up.` : `${BEARS[who]} is wearing nothing but wool.`; $('kLine').textContent = t ? has(t.id) || t.price ? `Crosspatch: \u201C${t.line}\u201D` : `${EARN[t.id][0]}.` : any ? 'These clothes show in every puzzle and in the story.' : 'Then the clothes of each place are used.';
    B.className = 'big'; B.disabled = false; if (pickd && t.price) { B.disabled = n < t.price; B.innerHTML = n < t.price ? `<i class="yarn"></i>${t.price - n} more` : `Get it <i class="yarn"></i>${t.price}`; B.onclick = () => buy(t); } else if (pickd) { B.disabled = true; B.textContent = 'Not yet'; } else if (any) { B.classList.add('alt'); B.textContent = 'Take it all off'; B.onclick = () => { P().wear[who] = { t: Date.now() }; Save.put(); Bears.redress(); Sound.fx('del'); last = null; draw(); }; } else { B.disabled = true; B.textContent = 'Pick something'; }
  }
  function wear(w, slot, id) { const o = { ...on(w), t: Date.now() }; if (id) o[slot] = id; else delete o[slot]; P().wear[w] = o; Save.put(); Bears.redress(); }
  function buy(t) {
    if (Reward.left() < t.price || has(t.id)) return; P().own[t.id] = 1; wear(who, t.slot, t.id); pickd = null; last = t; Sound.fx('buy'); draw(); bear.dance(2600); const r = bear.c.getBoundingClientRect(); Fx.burst(r.left + r.width / 2, r.top + r.height * .4, 46, { v: 1.2 }); Fx.ring(r.left + r.width / 2, r.top + r.height * .45, '#ffe59a', 160);
  }
  return { start: u => ui = u, open, spent, has, gifts, on, wear, buy, nextDays, ITEMS, BY, EARN, pic, face, get who() { return who; }, try(id) { tab = BY[id].slot; pickd = has(id) ? null : id; last = BY[id]; draw(); } };
})();
