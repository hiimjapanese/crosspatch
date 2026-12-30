/* The story. One short scene after every patch, in the order the patches are sewn, so the puzzles can be done in any order.
   A line is 'who|what they say|what they do'. What they do: cheer, dance, grump, or nothing.
   '+who|...' is only said when another place was finished before this one. '@place' changes the scene, '#letter' shows Grandma's letter, '#photo' the family picture. */
const STORY = {
  open: ['@home', 'patch|This is my quilt. Grandma Purl made it for me out of word yarn. It had forty colors.|grump', 'patch|Now it has one. Gray.|grump', 'patch|There was a picnic. The next morning one patch had faded. Then another. And then nobody came to visit anymore.|grump', 'patch|I\u2019m not sad about it. This is my face.|grump', 'honey|Knock knock! It\u2019s Honey! I found a note in my flour jar. It\u2019s from your grandma!|cheer', 'honey|It says: \u201cWord yarn needs words. Find the right ones, and the color comes back.\u201d', 'patch|Find words? Where?|grump', 'honey|Everywhere! I already drew the little squares!|cheer', 'patch|Fine. One patch. Then I\u2019m going back to bed.|grump'],
  bakery: [
    ['cinna|Crosspatch! You came outside! Should somebody write this down?|cheer', 'patch|I came for a cupcake. The company is an accident.|grump', 'honey|Look, one patch has its color back! The words are working!|cheer', 'patch|Hm. One is not forty.|grump'],
    ['patch|You used to bring me buns on Sundays.|grump', 'honey|Did I? Oh. Well. Busy! Buns take, um, all week now.', 'cinna|They take an hour.', 'honey|Cinnamon. Shh.'],
    ['honey|Remember the picnic? All of us under one quilt, and you fell asleep first.', 'patch|I was guarding the pie.|grump', 'cinna|With your mouth open.', 'patch|That\u2019s how you guard pie.'],
    ['cinna|Honey bakes at night now. Forty sorry-cakes. I counted.', 'patch|Sorry for what?', 'honey|Nothing! They\u2019re normal cakes! They just say \u201csorry\u201d on them.', 'patch|I ate one. It tasted worried.|grump'],
    ['honey|All right! It was me! At the picnic I spilled cocoa on your quilt, and I scrubbed it with baking soda.', 'honey|The next morning it had a gray patch. I was too ashamed to come over.', 'patch|So that\u2019s where the buns went. I thought you were tired of me.', 'honey|Never! Here. Your grandma mailed me this strip of paper. It said: keep it until Crosspatch visits.|cheer', '#letter', '+patch|You\u2019re not the first one to tell me it was them. Strange.', 'patch|It\u2019s good to visit. Don\u2019t tell anyone I said that. And bring buns.']],
  space: [
    ['blue|Captain\u2019s log! A grumpy bear has landed!|cheer', 'patch|I was told it would be quiet.|grump', 'luna|It is. Out here nobody can hear you complain. You\u2019ll have to use the radio.', 'patch|Testing. Testing. My seat is hard.|grump'],
    ['luna|I can see your window from up here. Your light was on every night.', 'patch|I was reading.|grump', 'luna|The same page?', 'patch|It was a good page.|grump'],
    ['blue|The moon is gray, and your quilt is gray. Maybe your quilt is MOON!|cheer', 'luna|That isn\u2019t how anything works.', 'patch|Finally. Somebody sensible.'],
    ['patch|You used to wave your lantern at me. Every night at nine.', 'luna|I still do. I just stand behind the curtain now.', 'patch|Why would you wave behind a curtain?|grump', 'luna|Ask me again one patch from now.'],
    ['luna|After the picnic I hung your quilt under the full moon. I wanted it to catch some starlight for you.', 'luna|In the morning one patch had gone pale. I thought I had bleached it.', '+patch|You too? Everybody seems to have ruined my quilt.', 'patch|You wanted to give me starlight. Who gets angry about starlight?', 'luna|I kept this safe for you. It came by mail, in your grandma\u2019s handwriting.|cheer', '#letter', 'patch|Tonight at nine. In front of the curtain, please.']],
  ocean: [
    ['blue|Ahoy! Permission to come aboard: granted!|cheer', 'patch|I didn\u2019t ask.|grump', 'flurry|H-hello, Crosspatch. I saved you a dry spot. It was dry this morning.'],
    ['flurry|Blueberry sings to the whales every evening. Sad songs.', 'blue|They\u2019re not sad! They\u2019re low!', 'patch|What are they about?', 'blue|Blankets. No reason.'],
    ['patch|My feet are wet. My ears are wet. My mood is wet.|grump', 'blue|That\u2019s just the sea saying it missed you!|cheer', 'patch|The sea has never met me.|grump', 'flurry|We told it about you.'],
    ['blue|What if a friend did something terrible with something that wasn\u2019t theirs?', 'patch|Is this about my bucket?', 'blue|It\u2019s bigger than a bucket.', 'patch|You took TWO buckets?|grump'],
    ['blue|I used your quilt as a sail! Only once! It was so windy, and it was so perfect!', 'blue|Then a wave got it, and the salt ate the color. I\u2019ve been hiding on a boat ever since.', 'patch|How fast did it go?', 'blue|\u2026So fast.', 'patch|Good. It\u2019s a good quilt.', 'blue|This came in a bottle, from your grandma. I was to give it to you when you came to see me!|cheer', '#letter', '+patch|Salt this time. My quilt has had quite a life.']],
  spooky: [
    ['domino|WHO GOES THERE? Oh. It\u2019s you. You\u2019re scarier than the last one.', 'patch|What was the last one?', 'domino|A coat.'],
    ['luna|Domino sleeps with nine night-lights. I\u2019m one of them.', 'domino|The dark is very big, and I\u2019m very medium.', 'patch|I\u2019ll leave my hall light on. For me, obviously.|grump'],
    ['domino|There\u2019s a ghost in the attic. It\u2019s gray and square, and it looks disappointed.', 'patch|That sounds like my quilt.|grump', 'domino|WHY would you say that? What have you HEARD?'],
    ['luna|Domino wants to tell you something, but is hiding in the clock.', 'patch|Domino. The clock has feet.', 'domino|This clock has always had feet.'],
    ['domino|I WORE it! I wore your quilt to the Halloween parade! I was a ghost! A fancy one!', 'domino|I said \u201cboo,\u201d and I scared the color right out of it.', 'patch|Was it a good boo?', 'domino|It was my best one.', 'patch|Then I\u2019m proud of you. And of the quilt.', 'domino|This came through the mail slot BY ITSELF. I haven\u2019t slept since. Please take it.', '#letter', '+patch|Everyone thinks it was their fault. I\u2019m starting to see a pattern. Quilts are patterns.']],
  camp: [
    ['cinna|Look who\u2019s here! Sit down, I\u2019m at the good part. The bear was THIS big!|cheer', 'patch|Is this story about me?|grump', 'cinna|It was. Now that you\u2019re here, I\u2019ll have to make you smaller.'],
    ['specs|Fact: a marshmallow burns at the exact moment you look away.', 'patch|Mine is perfect.', 'specs|Yours is on fire.', 'patch|I like it on fire.|grump'],
    ['cinna|Nobody at camp snores like you used to. We called it the engine.', 'patch|I have never snored in my life.|grump', 'specs|I have a recording. I have eleven.'],
    ['specs|Cinnamon tells a story every night. One of them always stops in the middle.', 'cinna|It isn\u2019t finished! I don\u2019t like how it ends.', 'patch|Is there a quilt in it?', 'cinna|\u2026There may be a quilt in it.'],
    ['cinna|Here\u2019s the end, then. At the picnic I used your quilt to pick up a hot pan.', 'cinna|The smoke got in, and by morning it had a gray patch. And I, the bravest bear in the woods, ran away.', 'patch|You were never the bravest. You were the loudest.', 'patch|I missed loud.', 'cinna|Your grandma sent me this. I\u2019ve kept it in my tent. It\u2019s only a little toasted.|cheer', '#letter', '+patch|Cocoa, moonlight, salt, smoke. It can\u2019t have been all of them. Can it?']],
  garden: [
    ['rosie|Crosspatch, darling! You\u2019ve gone pale! Stand in the sun. Not on the lettuce.|cheer', 'patch|I\u2019m a bear. I can\u2019t be watered.|grump', 'honey|Rosie tried it with me. I think I grew a little!'],
    ['rosie|I hear everything in this garden. The bees talk, you know.', 'patch|What do they say about me?|grump', 'honey|Mostly \u201cbzz.\u201d', 'rosie|But they sound concerned.'],
    ['patch|You planted forget-me-nots. A whole field of them. Facing my house.', 'rosie|Did I? What a coincidence.', 'honey|It took three weekends!', 'rosie|Thank you, Honey.'],
    ['honey|Tell him, Rosie. You\u2019ll feel better.', 'rosie|I can\u2019t. My roses aren\u2019t ready.', 'patch|Your roses are enormous.', 'rosie|They aren\u2019t emotionally ready.'],
    ['rosie|I washed it. Your quilt. After the picnic it smelled of mustard, so I scrubbed it and hung it in the sun.', 'rosie|The sun took the color. All your grandma\u2019s work, and I hung it on a fence.', 'patch|It did smell of mustard.', 'patch|You could have just come over and told me.', 'rosie|I came over eleven times. I always turned around at the gate.', 'patch|\u2026I saw you. I thought you were looking at the weather.', 'rosie|This is yours, darling. I pressed it like a flower.|cheer', '#letter', '+patch|All this time you were all sorry. And I thought you were all angry.']],
  snow: [
    ['flurry|You walked all the way up here? In slippers?', 'patch|They were boots. They gave up.|grump', 'domino|There was a SNOWMAN behind you. The WHOLE way.', 'flurry|That was me. I didn\u2019t want to interrupt.'],
    ['flurry|I made you some cocoa. Last week. And the week before. In case you came.', 'patch|That\u2019s a lot of cold cocoa.', 'flurry|We call it the skating rink now.'],
    ['domino|It\u2019s too quiet here. Quiet is just loud things waiting.', 'patch|I like quiet.', 'flurry|You used to say my humming was the best part of it.', 'patch|\u2026It was. Why did you stop?'],
    ['flurry|If something got ruined in the cold, and the cold was somebody\u2019s fault\u2026', 'domino|Flurry has been practicing this on me. It\u2019s very sad. I cried on a penguin.', 'patch|Take your time. I have cocoa to skate on.'],
    ['flurry|After the picnic I put your quilt around a snowman. He looked c-cold.', 'flurry|It froze stiff. When it thawed, some of the color was gone. I\u2019ve wanted to say sorry for so long.', 'patch|You gave my quilt to someone who looked cold.', 'patch|That\u2019s the nicest thing it was ever used for.', 'flurry|I kept this in the icebox, so nothing could happen to it. It\u2019s from your grandma.|cheer', '#letter', '+patch|I should tell you what the others told me. Sit down. This will take a while.']],
  movies: [
    ['specs|Welcome! You\u2019re in row B, seat 4. I\u2019ve kept it free every single week.|cheer', 'patch|What if I had wanted seat 5?|grump', 'rosie|Nobody believes that, darling.'],
    ['rosie|Specs cries at the previews.', 'specs|My glasses leak.', 'patch|What\u2019s the movie about?', 'specs|Friends who stop talking to each other. It\u2019s a horror film.'],
    ['patch|The hero could fix everything with one word.|grump', 'rosie|They never do, though.', 'specs|Fact: \u201csorry\u201d is the hardest word there is. And it only has five letters.', 'patch|I\u2019ve seen worse clues.'],
    ['specs|I\u2019ve done the math. It is ninety-nine percent certain that I\u2019m to blame.', 'patch|For what?', 'specs|I can\u2019t talk about it until the credits.', 'rosie|There are eleven minutes of credits, darling. Get comfortable.'],
    ['specs|At the picnic I ran a test on your quilt. I wanted to know how word yarn works.', 'specs|I pulled out one thread. One! For science! The next day a patch was gray.', 'patch|And what did science say?', 'specs|That I\u2019m a bad friend.', 'patch|Science is wrong. You kept my seat.', 'specs|Your grandma mailed me the last line of something. I\u2019ve been trying to solve it ever since.|cheer', '#letter', '+patch|I think I know what it is. I\u2019ve been collecting the rest.']],
  /* Crosspatch at home, after each finished place: the first, the second, and so on. */
  home: [
    ['patch|One strip of a letter. It\u2019s torn on both sides.', 'patch|Eight places. Eight friends. I suppose there are seven more.'],
    ['patch|Two bears now, and both say they ruined my quilt.', 'patch|It can\u2019t have been both of them.'],
    ['patch|Three. A quilt can only be ruined so many times.', 'patch|Honey sent buns. I ate all of them. It was a lot of buns.'],
    ['patch|Half the letter. And half my friends are on my sofa.', 'patch|It\u2019s loud. I\u2019m not complaining. Write that down, it\u2019s rare.'],
    ['patch|Five of them, all so sorry. And every one of them stayed away BECAUSE they were sorry.', 'patch|That\u2019s the silliest thing I ever heard.'],
    ['patch|I stayed away too, you know.', 'patch|I thought they\u2019d had enough of me.'],
    ['patch|One more strip.', 'patch|I put the kettle on. The big one. Just in case.|cheer']],
  end: ['@home', 'patch|That\u2019s all eight strips. Come here, everybody. Hold yours up.', '#letter', 'luna|So it wasn\u2019t the moon.', 'blue|Or the salt!', 'rosie|Or the sun, darling.', 'specs|It faded because we stopped talking. That fits the data perfectly.', 'patch|You all stayed away because you thought you\u2019d ruined it. And it was ruined because you stayed away.', 'patch|And I could have knocked on a door, too. I\u2019m sorry. There. Five letters.', 'domino|SOMEBODY IS AT THE DOOR! It\u2019s a ghost! It has a BASKET!|cheer', 'purl|Is that kettle on, or do I have to do everything myself?|cheer', 'patch|Grandma!|cheer', 'purl|Let me see that quilt. Forty colors! And all of you squashed together, like buttons in a jar.', 'patch|I found the words, Grandma. All of them.', 'purl|You always had them, you grumpy thing. You only had to use them.', 'patch|\u2026Group hug. Once. I\u2019m counting.|dance', '#photo', 'patch|There\u2019s still a puzzle every day. I\u2019ll be there. Not because I like it.', 'patch|\u2026Because I like it.|cheer']
};
/* The letter, one line from every friend, from top to bottom. */
const LETTER = {
  bakery: 'My dear grumpy bear. If you can read this, somebody finally went visiting.',
  space: 'I made your quilt from word yarn. It drinks up every word that friends say to each other.',
  ocean: 'You can\u2019t spoil it with salt or soap or sunshine. I tried all three.',
  spooky: 'But it can get lonely. Then it turns gray, one patch at a time.',
  camp: 'So if it ever fades, don\u2019t wash it, and don\u2019t you dare hide it.',
  garden: 'Knock on a door. Say hello. Say sorry, even if you\u2019re not sure what for.',
  snow: 'Every word you share is a stitch, and you have never run out of words. Mostly complaints, but they count.',
  movies: 'Now put the kettle on. I\u2019d like to see you all under one quilt. Love, Grandma Purl'
};

const Story = (() => {
  const $ = id => document.getElementById(id), P = () => Save.s.plus, done = w => WORLDS[w].props.filter((_, i) => Save.s.done[w + i]).length, whole = () => WKEYS.filter(w => done(w) === 5).length;
  let ui = null, run = null;
  /* Everything that can be read by now, in the order of the storybook. */
  function shelf() { const o = [['open', 'The gray quilt']]; for (const w of WKEYS) for (let i = 0; i < done(w); i++) o.push([w + (i + 1), `${WORLDS[w].name}, part ${i + 1}`]); if (whole() === 8) o.push(['end', 'All under one quilt']); return o; }
  const on = () => Save.s.opt.story !== false, seen = id => !!P().seen[id], fresh = () => shelf().filter(([id]) => !seen(id)).length;
  function script(id) {
    if (id === 'open' || id === 'end') return STORY[id]; const w = id.slice(0, -1), n = +id.slice(-1), l = ['@' + w, ...STORY[w][n - 1]], k = whole();
    return n === 5 && !seen(id) && k < 8 && done(w) === 5 ? [...l, '@home', ...STORY.home[k - 1]] : l;   // the thoughts at home come once, right after the place is finished
  }
  /* What should be told now that a patch of this place was sewn for the first time. */
  const due = w => { const l = []; if (!on()) return l; const id = w + done(w); if (done(w) && !seen(id)) l.push(id); if (whole() === 8 && !seen('end')) l.push('end'); return l; };
  function tell(ids, then) { ids = ids.slice(); const next = () => ids.length ? play(ids.shift(), next) : then(); next(); }

  // ---- the stage: Crosspatch in the middle, up to two friends beside him ----
  const SLOTS = ['l', 'c', 'r'];
  function enter(who) {
    const r = run; if (r.on[who]) return r.on[who]; let s = 'c';
    if (who !== 'patch') { s = !r.at.l ? 'l' : !r.at.r ? 'r' : r.on[r.at.l].n < r.on[r.at.r].n ? 'l' : 'r'; if (r.at[s]) { r.on[r.at[s]].b.end(); delete r.on[r.at[s]]; } }
    const box = $('sStage').querySelector('.at-' + s), i = WORLDS[r.w]?.bears.indexOf(who) ?? -1, b = Bears.solo(i >= 0 ? `${r.w}_${i}` : who === 'patch' ? 'home_0' : Bears.plain(who), box); if (!Bears.calm) b.c.animate([{ transform: `translateX(${s === 'l' ? -90 : s === 'r' ? 90 : 0}px) scale(.7)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,1.4,.4,1)' }); r.at[s] = who; return r.on[who] = { b, s, n: 0 };
  }
  function clear() { const r = run; for (const k in r.on) r.on[k].b.end(); r.on = {}; r.at = {}; }
  function say(l) {
    const r = run; let [who, t, act] = l.replace(/^\+/, '').split('|'), a = enter(who); a.n = ++r.n; const box = $('sBox'); $('sCard').hidden = true; box.hidden = false; box.dataset.s = a.s; $('sWho').textContent = who === 'purl' ? 'Grandma Purl' : BEARS[who]; for (const k in r.on) r.on[k].b.c.classList.toggle('mute', k !== who);
    if (who === 'patch') a.b.mood(act === 'grump' ? 'grump' : 'idle'); if (act === 'cheer') { a.b.cheer(); Sound.fx('squeak', { patch: -8, purl: -3 }[who] ?? 2); } else if (act === 'dance') for (const k in r.on) r.on[k].b.dance(4000); else if (!Bears.calm) a.b.c.animate([{ transform: 'none' }, { transform: 'translateY(-3.5%) scale(1.02,.99)' }, { transform: 'none' }], { duration: 300 });
    // the words appear letter by letter, but take up their full room from the start
    const p = $('sText'), pitch = { patch: 50, purl: 62, honey: 74, cinna: 60, luna: 65, blue: 70, flurry: 78, domino: 72, specs: 67, rosie: 76 }[who]; clearInterval(r.t); let i = 0; const draw = () => { p.innerHTML = '<span></span><span class="later"></span>'; p.firstChild.textContent = t.slice(0, i); p.lastChild.textContent = t.slice(i); }; r.rest = () => { clearInterval(r.t); r.t = 0; i = t.length; draw(); box.classList.add('full'); }; box.classList.remove('full'); draw(); if (Bears.calm) return r.rest(); r.t = setInterval(() => { i += 2; if (i % 6 === 0 && /[a-z]/i.test(t[i] || '')) Sound.fx('talk', pitch); if (i >= t.length) r.rest(); else draw(); }, 32);
  }
  function card(kind) {
    const r = run, c = $('sCard'); clearInterval(r.t); r.t = 0; $('sBox').hidden = true; c.hidden = false; c.className = kind === 'photo' ? kind : 'strips'; if (kind === 'photo') { c.innerHTML = '<img src="img/family.webp" alt="All nine bears and Grandma Purl under the quilt in its forty colors">'; Sound.fx('win'); Fx.rain(WKEYS.flatMap(w => WORLDS[w].props), 40); Fx.rays(4000); } else { c.innerHTML = ''; c.append(letter(r.w === 'home' ? null : r.w)); Sound.fx('paper'); }
    if (!Bears.calm) c.animate([{ transform: 'scale(.6) rotate(-6deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.2,1.4,.4,1)' });
  }
  /* Grandma's letter with the strips found so far; `now` is the strip that was just handed over. */
  function letter(now) { const o = document.createElement('div'); o.className = 'letter'; for (const w of WKEYS) { const p = document.createElement('p'), have = done(w) === 5; p.className = have ? w === now ? 'now' : '' : 'gap'; if (have) p.textContent = LETTER[w]; else p.setAttribute('aria-label', `A strip is missing. Finish ${WORLDS[w].name} to find it.`); o.append(p); } return o; }
  function step() {
    const r = run; if (!r) return; if (r.t) return r.rest(); const l = r.lines[r.i++]; if (l == null) return stop(); $('sDots').style.setProperty('--p', r.i / r.lines.length);
    if (l[0] === '@') { clear(); r.w = l.slice(1); ui.place(r.w); Sound.play(r.w); enter('patch'); return step(); }
    if (l[0] === '#') return card(l.slice(1)); say(l); if (r.i > 2) Sound.fx('pick');
  }
  function play(id, then) {
    if (run) stop(true); ui.stop(); const k = whole(), lines = script(id).filter(l => l[0] !== '+' || k > 1); run = { id, then, lines, i: 0, n: 0, on: {}, at: {}, t: 0, w: 'home' }; $('sName').textContent = shelf().find(s => s[0] === id)?.[1] ?? ''; $('story').hidden = false; document.body.classList.add('telling'); $('sStage').innerHTML = SLOTS.map(s => `<div class="at-${s}"></div>`).join(''); Sound.level(1); step(); $('sGo').focus({ preventScroll: true });
  }
  function stop(quiet) { const r = run; if (!r) return; clearInterval(r.t); clear(); run = null; $('story').hidden = true; document.body.classList.remove('telling'); if (!seen(r.id)) { P().seen[r.id] = 1; Save.put(); } if (!quiet) r.then?.(); }
  /* The storybook: the letter, and every scene to read again. */
  function book() {
    ui.sheet('Storybook', s => {
      if (WKEYS.some(w => done(w) === 5)) s.append(letter()); else { const p = ui.el('p'); p.textContent = 'Every patch you sew tells a little more. Finish a place, and you find a strip of Grandma\u2019s letter.'; s.append(p); }
      if (whole() === 8 && seen('end')) { const i = ui.el('img', 'family'); i.src = 'img/family.webp'; i.alt = 'All the bears under the quilt'; s.append(i); }
      for (const [id, name] of shelf()) { const b = ui.opt(s, name, '', () => { ui.close(); play(id, ui.home); }); if (!seen(id)) b.append(ui.el('em', 'new', 'New')); }
      ui.opt(s, 'Tell the story while I play', 'A short scene after every new patch', () => { Save.s.opt.story = !on(); Save.put(); Sound.fx('tap'); book(); }, on());
    });
  }
  function start(u) {
    ui = u; $('sGo').onclick = step; $('sSkip').onclick = e => { e.stopPropagation(); Sound.fx('tap'); stop(); };
    addEventListener('keydown', e => { if (!run || $('story').hidden) return; if (e.key === 'Escape') { e.preventDefault(); stop(); } else if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { if (e.target.id === 'sSkip' || e.target.id === 'sGo' && e.key !== 'ArrowRight') return; e.preventDefault(); step(); } }, true);
  }
  return { start, play, stop, step, book, due, tell, fresh, shelf, on, seen, get run() { return run; } };
})();
