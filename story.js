/* The story. One short scene after every patch, in the order the patches are sewn, so the puzzles can be done in any order.
   A line is 'who|what they say|what they do'. What they do, any number of these words:
     sad worry gasp grump happy   their face, which stays until their next line
     cheer dance hide             a move; hide: behind Crosspatch
     *cocoa                       one of the crocheted things (things.js) pops up next to them
     patch:gasp                   somebody else's face or move
   '+who|...' is only said when another place was finished before this one. '@place' changes the scene, '#film' plays the little film of this scene (FILMS), '#letter' shows Grandma's letter, '#photo' the family picture. */
const STORY = {
  open: ['@home', 'patch|This is my quilt. Grandma Purl made it for me out of word yarn.|grump *yarnball', 'patch|It had forty colors. Now it has one. Gray.|sad', '#film', 'patch|I\u2019m not sad about it. This is my face.|grump', 'honey|Knock knock! It\u2019s Honey! I found a note in my flour jar. It\u2019s from your grandma!|cheer *floursack patch:gasp', 'honey|It says: \u201cWord yarn needs words. Find the right ones, and the color comes back.\u201d|*scroll', 'patch|Find words? Where?|worry', 'honey|Everywhere! I already drew the little squares!|cheer', 'patch|Fine. One patch. Then I\u2019m going back to bed.|grump'],
  bakery: [
    ['cinna|Crosspatch! You came outside! Should somebody write this down?|cheer', 'patch|I came for a cupcake. The company is an accident.|grump *cupcake', 'honey|Look, one patch has its color back! The words are working!|cheer cinna:gasp', 'patch|Hm. One is not forty.|grump'],
    ['patch|You used to bring me buns on Sundays.|sad *cinnamonroll', 'honey|Did I? Oh. Well. Busy! Buns take, um, all week now.|worry', 'cinna|They take an hour.', 'honey|Cinnamon. Shh.|gasp hide'],
    ['honey|Remember the picnic? All of us under one quilt, and you fell asleep first.|*basket', 'patch|I was guarding the pie.|grump *pie', 'cinna|With your mouth open.|cheer', 'patch|That\u2019s how you guard pie.|grump'],
    ['cinna|Honey bakes at night now. Forty sorry-cakes. I counted.|*cake honey:gasp', 'patch|Sorry for what?', 'honey|Nothing! They\u2019re normal cakes! They just say \u201csorry\u201d on them.|worry *cakeslice', 'patch|I ate one. It tasted worried.|grump'],
    ['honey|All right! All right! It was me!|sad cinna:gasp', '#film', 'patch|So that\u2019s where the buns went. I thought you were tired of me.|sad honey:sad', 'honey|Never! Here. Your grandma mailed me this strip of paper. It said: keep it until Crosspatch visits.|cheer cinna:happy', '#letter', '+patch|You\u2019re not the first one to tell me it was them. Strange.|worry', 'patch|It\u2019s good to visit. Don\u2019t tell anyone I said that. And bring buns.|*cinnamonroll honey:cheer']],
  space: [
    ['blue|Captain\u2019s log! A grumpy bear has landed!|cheer *rocket', 'patch|I was told it would be quiet.|grump', 'luna|It is. Out here nobody can hear you complain. You\u2019ll have to use the radio.', 'patch|Testing. Testing. My seat is hard.|grump *microphone'],
    ['luna|I can see your window from up here. Your light was on every night.|worry *telescope', 'patch|I was reading.|grump *storybook', 'luna|The same page?|worry', 'patch|It was a good page.|sad'],
    ['blue|The moon is gray, and your quilt is gray. Maybe your quilt is MOON!|cheer *moon', 'luna|That isn\u2019t how anything works.', 'patch|Finally. Somebody sensible.|blue:sad'],
    ['patch|You used to wave your lantern at me. Every night at nine.|sad *lantern', 'luna|I still do. I just stand behind the curtain now.|worry', 'patch|Why would you wave behind a curtain?|grump', 'luna|Ask me again one patch from now.|sad hide'],
    ['luna|You asked about the curtain. It\u2019s because of the picnic.|sad', '#film', '+patch|You too? Everybody seems to have ruined my quilt.|gasp', 'patch|You wanted to give me starlight. Who gets angry about starlight?|*star luna:gasp', 'luna|I kept this safe for you. It came by mail, in your grandma\u2019s handwriting.|cheer', '#letter', 'patch|Tonight at nine. In front of the curtain, please.|*lantern luna:cheer']],
  ocean: [
    ['blue|Ahoy! Permission to come aboard: granted!|cheer *sailboat', 'patch|I didn\u2019t ask.|grump', 'flurry|H-hello, Crosspatch. I saved you a dry spot. It was dry this morning.|worry *waterdrop'],
    ['flurry|Blueberry sings to the whales every evening. Sad songs.|worry *whale', 'blue|They\u2019re not sad! They\u2019re low!|gasp', 'patch|What are they about?', 'blue|Blankets. No reason.|worry *notes'],
    ['patch|My feet are wet. My ears are wet. My mood is wet.|grump *waterdrop', 'blue|That\u2019s just the sea saying it missed you!|cheer', 'patch|The sea has never met me.|grump', 'flurry|We told it about you.|patch:gasp'],
    ['blue|What if a friend did something terrible with something that wasn\u2019t theirs?|worry', 'patch|Is this about my bucket?|*bucket', 'blue|It\u2019s bigger than a bucket.|sad', 'patch|You took TWO buckets?|grump flurry:gasp'],
    ['blue|It\u2019s not the bucket! It\u2019s your QUILT! I borrowed your quilt!|sad flurry:gasp', '#film', 'patch|How fast did it go?', 'blue|\u2026So fast.|worry', 'patch|Good. It\u2019s a good quilt.|blue:gasp', 'blue|This came in a bottle, from your grandma. I was to give it to you when you came to see me!|cheer *bottle', '#letter', '+patch|Salt this time. My quilt has had quite a life.|worry']],
  spooky: [
    ['domino|WHO GOES THERE? Oh. It\u2019s you. You\u2019re scarier than the last one.|gasp', 'patch|What was the last one?', 'domino|A coat.|worry *coat'],
    ['luna|Domino sleeps with nine night-lights. I\u2019m one of them.|*lightbulb', 'domino|The dark is very big, and I\u2019m very medium.|worry', 'patch|I\u2019ll leave my hall light on. For me, obviously.|grump *candle domino:happy'],
    ['domino|There\u2019s a ghost in the attic. It\u2019s gray and square, and it looks disappointed.|worry *ghost', 'patch|That sounds like my quilt.|grump', 'domino|WHY would you say that? What have you HEARD?|gasp hide'],
    ['luna|Domino wants to tell you something, but is hiding in the clock.|*timer', 'patch|Domino. The clock has feet.|grump', 'domino|This clock has always had feet.|worry hide'],
    ['domino|I can\u2019t keep it in any longer! I WORE it! I wore your quilt!|gasp luna:gasp', '#film', 'patch|Was it a good boo?', 'domino|It was my best one.|worry', 'patch|Then I\u2019m proud of you. And of the quilt.|domino:happy', 'domino|This came through the mail slot BY ITSELF. I haven\u2019t slept since. Please take it.|gasp', '#letter', '+patch|Everyone thinks it was their fault. I\u2019m starting to see a pattern. Quilts are patterns.|worry']],
  camp: [
    ['cinna|Look who\u2019s here! Sit down, I\u2019m at the good part. The bear was THIS big!|cheer *campfire', 'patch|Is this story about me?|grump', 'cinna|It was. Now that you\u2019re here, I\u2019ll have to make you smaller.|worry'],
    ['specs|Fact: a marshmallow burns at the exact moment you look away.|*marshstick', 'patch|Mine is perfect.', 'specs|Yours is on fire.|gasp', 'patch|I like it on fire.|grump *campfire'],
    ['cinna|Nobody at camp snores like you used to. We called it the engine.|cheer', 'patch|I have never snored in my life.|grump', 'specs|I have a recording. I have eleven.|*microphone patch:gasp'],
    ['specs|Cinnamon tells a story every night. One of them always stops in the middle.|*storybook', 'cinna|It isn\u2019t finished! I don\u2019t like how it ends.|worry', 'patch|Is there a quilt in it?', 'cinna|\u2026There may be a quilt in it.|sad hide'],
    ['cinna|Here\u2019s the end of the story, then. It isn\u2019t about a brave bear.|sad', '#film', 'patch|You were never the bravest. You were the loudest.|cinna:sad', 'patch|I missed loud.|sad cinna:gasp', 'cinna|Your grandma sent me this. I\u2019ve kept it in my tent. It\u2019s only a little toasted.|cheer *tent', '#letter', '+patch|Cocoa, moonlight, salt, smoke. It can\u2019t have been all of them. Can it?|worry']],
  garden: [
    ['rosie|Crosspatch, darling! You\u2019ve gone pale! Stand in the sun. Not on the lettuce.|gasp *lettuce', 'patch|I\u2019m a bear. I can\u2019t be watered.|grump *waterdrop', 'honey|Rosie tried it with me. I think I grew a little!|cheer'],
    ['rosie|I hear everything in this garden. The bees talk, you know.|*bee', 'patch|What do they say about me?|grump', 'honey|Mostly \u201cbzz.\u201d', 'rosie|But they sound concerned.|worry'],
    ['patch|You planted forget-me-nots. A whole field of them. Facing my house.|*flowerbed', 'rosie|Did I? What a coincidence.|worry', 'honey|It took three weekends!|cheer rosie:gasp', 'rosie|Thank you, Honey.|sad'],
    ['honey|Tell him, Rosie. You\u2019ll feel better.|worry', 'rosie|I can\u2019t. My roses aren\u2019t ready.|sad *rose', 'patch|Your roses are enormous.', 'rosie|They aren\u2019t emotionally ready.|sad hide'],
    ['rosie|The roses are ready, darling. So am I. It was the wash.|sad', '#film', 'patch|You could have just come over and told me.|sad rosie:sad', 'rosie|I came over eleven times. I always turned around at the gate.|sad *gate', 'patch|\u2026I saw you. I thought you were looking at the weather.|worry', 'rosie|This is yours, darling. I pressed it like a flower.|cheer *bloom', '#letter', '+patch|All this time you were all sorry. And I thought you were all angry.|sad']],
  snow: [
    ['flurry|You walked all the way up here? In slippers?|gasp', 'patch|They were boots. They gave up.|grump *boots', 'domino|There was a SNOWMAN behind you. The WHOLE way.|gasp *snowman', 'flurry|That was me. I didn\u2019t want to interrupt.|worry'],
    ['flurry|I made you some cocoa. Last week. And the week before. In case you came.|worry *cocoa', 'patch|That\u2019s a lot of cold cocoa.|gasp', 'flurry|We call it the skating rink now.|*iceskate'],
    ['domino|It\u2019s too quiet here. Quiet is just loud things waiting.|worry', 'patch|I like quiet.|grump', 'flurry|You used to say my humming was the best part of it.|sad *notes', 'patch|\u2026It was. Why did you stop?|sad'],
    ['flurry|If something got ruined in the cold, and the cold was somebody\u2019s fault\u2026|sad', 'domino|Flurry has been practicing this on me. It\u2019s very sad. I cried on a penguin.|sad *penguin', 'patch|Take your time. I have cocoa to skate on.|*iceskate'],
    ['flurry|I\u2019m ready now. I practiced. He looked c-cold. That\u2019s how it starts.|sad *snowman', '#film', 'patch|You gave my quilt to someone who looked cold.|flurry:sad', 'patch|That\u2019s the nicest thing it was ever used for.|flurry:gasp', 'flurry|I kept this in the icebox, so nothing could happen to it. It\u2019s from your grandma.|cheer *icecube', '#letter', '+patch|I should tell you what the others told me. Sit down. This will take a while.|worry']],
  movies: [
    ['specs|Welcome! You\u2019re in row B, seat 4. I\u2019ve kept it free every single week.|cheer *seat', 'patch|What if I had wanted seat 5?|grump', 'rosie|Nobody believes that, darling.'],
    ['rosie|Specs cries at the previews.|*popcorn', 'specs|My glasses leak.|sad', 'patch|What\u2019s the movie about?', 'specs|Friends who stop talking to each other. It\u2019s a horror film.|worry *screen'],
    ['patch|The hero could fix everything with one word.|grump *filmreel', 'rosie|They never do, though.|sad', 'specs|Fact: \u201csorry\u201d is the hardest word there is. And it only has five letters.|worry', 'patch|I\u2019ve seen worse clues.'],
    ['specs|I\u2019ve done the math. It is ninety-nine percent certain that I\u2019m to blame.|worry *script', 'patch|For what?', 'specs|I can\u2019t talk about it until the credits.|sad', 'rosie|There are eleven minutes of credits, darling. Get comfortable.|*credits patch:grump'],
    ['specs|The credits are over. I have to show you something. I filmed the evidence.|sad *filmreel', '#film', 'patch|And what did science say?', 'specs|That I\u2019m a bad friend.|sad rosie:sad', 'patch|Science is wrong. You kept my seat.|*seat specs:gasp', 'specs|Your grandma mailed me the last line of something. I\u2019ve been trying to solve it ever since.|cheer', '#letter', '+patch|I think I know what it is. I\u2019ve been collecting the rest.|gasp']],
  /* Crosspatch at home, after each finished place: the first, the second, and so on. */
  home: [
    ['patch|One strip of a letter. It\u2019s torn on both sides.|worry *scroll', 'patch|Eight places. Eight friends. I suppose there are seven more.'],
    ['patch|Two bears now, and both say they ruined my quilt.|worry', 'patch|It can\u2019t have been both of them.|grump'],
    ['patch|Three. A quilt can only be ruined so many times.|grump', 'patch|Honey sent buns. I ate all of them. It was a lot of buns.|*cinnamonroll'],
    ['patch|Half the letter. And half my friends are on my sofa.|*scroll', 'patch|It\u2019s loud. I\u2019m not complaining. Write that down, it\u2019s rare.|grump'],
    ['patch|Five of them, all so sorry. And every one of them stayed away BECAUSE they were sorry.|sad', 'patch|That\u2019s the silliest thing I ever heard.|grump'],
    ['patch|I stayed away too, you know.|sad', 'patch|I thought they\u2019d had enough of me.|sad'],
    ['patch|One more strip.|*scroll', 'patch|I put the kettle on. The big one. Just in case.|cheer *teapot']],
  end: ['@home', 'patch|That\u2019s all eight strips. Come here, everybody. Hold yours up.', '#letter', 'luna|So it wasn\u2019t the moon.|gasp *moon', 'blue|Or the salt!|gasp', 'rosie|Or the sun, darling.|gasp *sun', 'specs|It faded because we stopped talking. That fits the data perfectly.|worry *script', 'patch|You all stayed away because you thought you\u2019d ruined it. And it was ruined because you stayed away.|sad specs:sad', 'patch|And I could have knocked on a door, too. I\u2019m sorry. There. Five letters.|sad *door', 'domino|SOMEBODY IS AT THE DOOR! It\u2019s a ghost! It has a BASKET!|gasp *basket patch:gasp', 'purl|Is that kettle on, or do I have to do everything myself?|cheer *teapot domino:happy', 'patch|Grandma!|cheer', 'purl|You found all the words, you grumpy thing. Now let\u2019s see that quilt. Everybody under it!', '#film', 'patch|\u2026Group hug. Once. I\u2019m counting.|dance', '#photo', 'patch|There\u2019s still a puzzle every day. I\u2019ll be there. Not because I like it.|grump', 'patch|\u2026Because I like it.|cheer']
};
/* The little films (film/*.mp4, made by art3d/films.py and films_pack.py): who tells what from which second on, and what can be heard. at: which part a phone shows, where the picture is square. With reduced motion, or when a film can't be loaded, the same words are simply said. */
const FILMS = {
  open: { say: [[.2, 'patch', 'There was a picnic. Nine bears under one quilt, and it still had all its colors.'], [5.3, 'patch', 'The next morning, one patch had faded.', 'worry'], [8.2, 'patch', 'Then another. And another.', 'worry'], [11.6, 'patch', 'And then nobody came to visit anymore.', 'sad']], fx: [[.6, 'giggle'], [2.4, 'giggle'], [6.5, 'gasp'], [8.4, 'pops'], [9.2, 'pops'], [9.9, 'pops'], [10.6, 'pops'], [11.6, 'slow']] },
  bakery: { say: [[.1, 'honey', 'I only wanted to bring you some cocoa.', 'worry'], [2.7, 'honey', 'Then I tripped. Right in the middle of your quilt!', 'gasp'], [5.2, 'honey', 'I scrubbed it with baking soda. A lot of baking soda.', 'worry'], [8.9, 'honey', 'The next morning it had a gray patch, and I was too ashamed to come over.', 'sad']], fx: [[.3, 'steps'], [2.6, 'boing'], [3.1, 'splash'], [5.2, 'bubbles'], [6.4, 'bubbles'], [8.0, 'ding'], [9.4, 'gasp'], [10.4, 'slow']] },
  space: { say: [[.1, 'luna', 'I hung your quilt under the full moon. I wanted it to catch some starlight for you.'], [5.9, 'luna', 'It was lovely. All night long.'], [8.4, 'luna', 'But in the morning one patch had gone pale. I thought I had bleached it.', 'sad']], fx: [[1.5, 'chime'], [2.7, 'harp'], [4.1, 'chime'], [5.4, 'harp'], [8.8, 'gasp'], [9.9, 'slow']] },
  ocean: { say: [[.1, 'blue', 'I used it as a sail! Only once! It was so windy, and it was so perfect!'], [4.0, 'blue', 'Then a wave got it.', 'gasp'], [7.5, 'blue', 'The salt ate the color! I\u2019ve been hiding on a boat ever since.', 'sad']], fx: [[.2, 'waves'], [2.0, 'whoosh'], [4.0, 'gasp'], [4.9, 'splash'], [6.4, 'waves'], [8.0, 'gasp'], [9.3, 'slow']] },
  spooky: { say: [[.1, 'domino', 'I wore it to the Halloween parade! I was a ghost! A fancy one!'], [4.4, 'domino', 'I said \u201cBOO!\u201d', 'gasp'], [6.8, 'domino', 'And I scared the color right out of it.', 'sad']], fx: [[.3, 'steps'], [1.9, 'steps'], [3.4, 'creak'], [4.7, 'moan'], [5.0, 'gasp'], [7.0, 'pops'], [8.1, 'gasp'], [9.8, 'slow']] },
  camp: { say: [[.1, 'cinna', 'At the picnic I needed something to pick up a hot pan.', 'worry'], [4.3, 'cinna', 'I took your quilt. It smelled wonderful. Then it smelled like smoke.', 'gasp'], [7.4, 'cinna', 'By morning it had a gray patch.', 'sad'], [9.6, 'cinna', 'And I, the bravest bear in the woods, ran away.', 'sad']], fx: [[.2, 'crackle'], [1.8, 'gasp'], [3.4, 'whoosh'], [5.2, 'sizzle'], [6.6, 'gasp'], [6.9, 'thud'], [9.6, 'steps'], [10.7, 'steps']] },
  garden: { at: '20% 50%', say: [[.1, 'rosie', 'After the picnic it smelled of mustard, so I washed it and hung it in the sun.'], [3.4, 'rosie', 'I watered my tulips. The sun was so helpful.', 'worry'], [8.0, 'rosie', 'It took the color. All your grandma\u2019s work, and I hung it on a fence.', 'sad']], fx: [[.3, 'pour'], [3.4, 'spray'], [4.4, 'pops'], [5.4, 'pops'], [8.5, 'gasp'], [9.8, 'slow']] },
  snow: { say: [[.1, 'flurry', 'I put your quilt around a snowman. He looked c-cold.', 'worry'], [4.0, 'flurry', 'It froze stiff.', 'gasp'], [8.4, 'flurry', 'When it thawed, some of the color was gone. I\u2019ve wanted to say sorry for so long.', 'sad']], fx: [[.4, 'steps'], [2.9, 'chime'], [4.3, 'wind'], [7.1, 'knock'], [8.6, 'crunch'], [9.3, 'gasp'], [10.3, 'slow']] },
  movies: { say: [[.1, 'specs', 'I ran a test on your quilt. I wanted to know how word yarn works.'], [2.9, 'specs', 'I pulled out one thread. One! For science!', 'worry'], [7.2, 'specs', 'It was a very long thread.', 'gasp'], [9.6, 'specs', 'The next day a patch was gray.', 'sad']], fx: [[1.0, 'hint'], [3.0, 'yarn'], [4.2, 'yarn'], [5.4, 'yarn'], [6.5, 'yarn'], [7.2, 'pops'], [9.8, 'slow']] },
  end: { say: [[.2, 'purl', 'Every word you share is a stitch.'], [2.6, 'purl', 'There it goes. One patch, and the next one, and the next.'], [6.4, 'purl', 'Forty colors! And all of you squashed together, like buttons in a jar.'], [9.4, 'patch', 'I found the words, Grandma. All of them.']], fx: [[1.6, 'chime'], [2.6, 'harp'], [3.6, 'chime'], [4.6, 'harp'], [5.6, 'chime'], [6.6, 'win']] }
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
  let ui = null, run = null, here = null;
  /* Everything that can be read by now, in the order of the storybook. */
  function shelf() { const o = [['open', 'The gray quilt']]; for (const w of WKEYS) for (let i = 0; i < done(w); i++) o.push([w + (i + 1), `${WORLDS[w].name}, part ${i + 1}`]); if (whole() === 8) o.push(['end', 'All under one quilt']); return o; }
  const on = () => Save.s.opt.story !== false, seen = id => !!P().seen[id], fresh = () => shelf().filter(([id]) => !seen(id)).length;
  function script(id) {
    if (id === 'open' || id === 'end') return STORY[id]; const w = id.slice(0, -1), n = +id.slice(-1), l = ['@' + w, ...STORY[w][n - 1]], k = whole();
    return n === 5 && !seen(id) && k < 8 && done(w) === 5 ? [...l, '@home', ...STORY.home[k - 1]] : l;   // the thoughts at home come once, right after the place is finished
  }
  /* What should be told now that a patch of this place was sewn for the first time. i: the stop where that was; the scene plays there. */
  const due = (w, i) => { const l = []; if (!on()) return l; const id = w + done(w); if (done(w) && !seen(id)) { l.push(id); here = { id, i }; } if (whole() === 8 && !seen('end')) l.push('end'); return l; };
  function tell(ids, then) { ids = ids.slice(); const next = () => ids.length ? play(ids.shift(), next) : then(); next(); }

  // ---- the stage: Crosspatch in the middle, up to two friends beside him ----
  const SLOTS = ['l', 'c', 'r'], FACE = ['sad', 'worry', 'gasp', 'grump', 'happy'], PITCH = { patch: 50, purl: 62, honey: 74, cinna: 60, luna: 65, blue: 70, flurry: 78, domino: 72, specs: 67, rosie: 76 }, nameOf = who => who === 'purl' ? 'Grandma Purl' : BEARS[who], el = (t, c, box) => { const e = document.createElement(t); if (c) e.className = c; box?.append(e); return e; };
  /* A bear comes in hopping from its side and leaves the same way. */
  const HOPS = 4, walk = (s, far) => { const o = []; for (let i = 0; i <= HOPS * 2; i++) { const k = 1 - i / (HOPS * 2); o.push({ transform: `translate(${s * far * k}px,${i % 2 ? -7 : 0}%) rotate(${i % 2 ? s * -4 : 0}deg)` }); } return o; };
  function leave(who) {
    const r = run, a = r.on[who]; if (!a) return; delete r.on[who]; if (r.at[a.s] === who) delete r.at[a.s]; a.thing?.remove(); if (Bears.calm) return a.b.end();
    const c = a.b.c; c.style.position = 'absolute'; c.classList.remove('hid'); c.animate(walk(a.s === 'l' ? -1 : 1, c.offsetWidth * 1.9).reverse(), { duration: 620, easing: 'linear', fill: 'forwards' }).onfinish = () => a.b.end(); r.gone.push(a.b);
  }
  function enter(who) {
    const r = run; if (r.on[who]) return r.on[who]; let s = 'c';
    if (who !== 'patch') { s = !r.at.l ? 'l' : !r.at.r ? 'r' : r.on[r.at.l].n < r.on[r.at.r].n ? 'l' : 'r'; if (r.at[s]) leave(r.at[s]); }
    const box = $('sStage').querySelector('.at-' + s), i = WORLDS[r.w]?.bears.indexOf(who) ?? -1, b = Bears.solo(i >= 0 ? `${r.w}_${i}` : who === 'patch' ? 'home_0' : Bears.plain(who), box);
    if (!Bears.calm) { if (s === 'c') b.c.animate([{ transform: 'translateY(60%) scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,1.4,.4,1)' }); else b.c.animate(walk(s === 'l' ? -1 : 1, (b.c.offsetWidth || 180) * 1.9), { duration: 760, easing: 'linear' }); }
    r.at[s] = who; return r.on[who] = { b, s, n: 0 };
  }
  function clear() { const r = run; for (const k in r.on) { r.on[k].thing?.remove(); r.on[k].b.end(); } for (const b of r.gone) b.end(); r.on = {}; r.at = {}; r.gone = []; }
  /* One of the crocheted things pops up next to whoever speaks. */
  function thing(a, n) {
    const p = PAIRS[n], k = p?.[1] ? 3 : 0, all = p ? 5 : 2, e = el('i', 'thing', a.b.c.parentNode); e.style.backgroundImage = `url(img/${p ? p[0] : 't_' + n}.webp)`; e.style.backgroundSize = `400% ${(all + 1) * 100}%`; const at = f => `${f % 4 / 3 * 100}% ${((f >> 2) + k) / all * 100}%`; e.style.backgroundPosition = at(0); a.thing = e; if (Bears.calm) return;
    e.animate(Array.from({ length: 13 }, (_, f) => ({ backgroundPosition: at(f % 12), easing: 'step-end' })), { duration: 1200, iterations: Infinity }); e.animate([{ transform: 'translateY(30%) scale(0) rotate(-40deg)' }, { transform: 'translateY(-14%) scale(1.14) rotate(8deg)', offset: .6 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' }); Sound.fx('pops');
  }
  /* What a bear does while it speaks or listens: its face, and one move that goes with it. */
  function act(who, words, talks) {
    const a = run.on[who]; if (!a) return; const c = a.b.c, face = words.find(w => FACE.includes(w)), s = a.s === 'l' ? 1 : a.s === 'r' ? -1 : 0; c.classList.toggle('hid', words.includes('hide')); a.b.mood(face === 'happy' ? 'idle' : face || (talks ? 'idle' : a.b.rest)); const go = (k, ms, easing) => Bears.calm || c.animate(k, { duration: ms, easing: easing || 'ease-in-out', composite: 'add' });
    if (words.includes('cheer')) { a.b.cheer(); Sound.fx('squeak', { patch: -8, purl: -3 }[who] ?? 2); } else if (words.includes('dance')) for (const k in run.on) run.on[k].b.dance(4000);
    else if (words.includes('hide')) Sound.fx('whoosh'); else if (face === 'gasp') { go([{ transform: 'none' }, { transform: 'translateY(-13%) scale(.96,1.06)', offset: .35 }, { transform: 'translateY(0) scale(1.05,.94)', offset: .7 }, { transform: 'none' }], 460); if (talks) Sound.fx('boing'); }
    else if (face === 'worry') go([0, 1, 0, -1, 0, 1, 0, -1, 0].map(x => ({ transform: `translateX(${x * 1.4}%)` })), 620, 'linear'); else if (face === 'sad') go([{ transform: 'none' }, { transform: 'translateY(2.5%) scale(1.03,.95)', offset: .5 }, { transform: 'none' }], 1300);
    else if (talks) go([{ transform: 'none' }, { transform: `translateY(-3.5%) rotate(${s * 2}deg) scale(1.02,.99)` }, { transform: 'none' }], 300);
  }
  /* The words appear letter by letter, but take up their full room from the start. */
  function type(p, box, t, who) {
    const r = run; clearInterval(r.t); let i = 0; const draw = () => { p.innerHTML = '<span></span><span class="later"></span>'; p.firstChild.textContent = t.slice(0, i); p.lastChild.textContent = t.slice(i); }; r.rest = () => { clearInterval(r.t); r.t = 0; i = t.length; draw(); box.classList.add('full'); }; box.classList.remove('full'); draw(); if (Bears.calm) return r.rest(); r.t = setInterval(() => { i += 2; if (i % 6 === 0 && /[a-z]/i.test(t[i] || '')) Sound.fx('talk', PITCH[who]); if (i >= t.length) r.rest(); else draw(); }, 32);
  }
  function say(l) {
    const r = run; let [who, t, does = ''] = l.replace(/^\+/, '').split('|'), a = enter(who); a.n = ++r.n; const box = $('sBox'), words = does.split(' ').filter(Boolean); $('sCard').hidden = true; box.hidden = false; box.dataset.s = a.s; $('sWho').textContent = nameOf(who); for (const k in r.on) { r.on[k].b.c.classList.toggle('mute', k !== who); r.on[k].thing?.remove(); delete r.on[k].thing; }
    r.last = who; act(who, words.filter(w => !w.includes(':')), true); for (const w of words) if (w.includes(':')) { const [k, f] = w.split(':'); enter(k); act(k, [f]); } else if (w[0] === '*') thing(a, w.slice(1)); type($('sText'), box, t, who);
  }
  function card(kind) {
    const r = run, c = $('sCard'), from = r.on[r.last]?.b.c.getBoundingClientRect(); clearInterval(r.t); r.t = 0; $('sBox').hidden = true; c.hidden = false; c.className = kind === 'photo' ? kind : 'strips'; if (kind === 'photo') { c.innerHTML = '<img src="img/family.webp" alt="All nine bears and Grandma Purl under the quilt in its forty colors">'; Sound.fx('win'); Fx.rain(WKEYS.flatMap(w => WORLDS[w].props), 40); Fx.rays(4000); } else { c.innerHTML = ''; c.append(letter(r.w === 'home' ? null : r.w)); Sound.fx('paper'); }
    if (Bears.calm) return; const to = c.getBoundingClientRect();   // the letter is handed over: it comes out of the paws of whoever spoke last
    c.animate(kind === 'letter' && from ? [{ transform: `translate(${from.left + from.width / 2 - to.left - to.width / 2}px,${from.top + from.height * .6 - to.top - to.height / 2}px) scale(.08) rotate(-30deg)`, opacity: .3 }, { transform: 'translateY(-2%) scale(1.03) rotate(2deg)', opacity: 1, offset: .75 }, { transform: 'none' }] : [{ transform: 'scale(.6) rotate(-6deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 620, easing: 'cubic-bezier(.3,.8,.4,1)' });
  }
  /* Grandma's letter with the strips found so far; `now` is the strip that was just handed over. */
  function letter(now) { const o = document.createElement('div'); o.className = 'letter'; for (const w of WKEYS) { const p = document.createElement('p'), have = done(w) === 5; p.className = have ? w === now ? 'now' : '' : 'gap'; if (have) p.textContent = LETTER[w]; else p.setAttribute('aria-label', `A strip is missing. Finish ${WORLDS[w].name} to find it.`); o.append(p); } return o; }

  // ---- the little films. One is fetched whole while the bears are still talking, so that it starts at once, also on an iPhone ----
  function fetchFilm(n) {
    const v = el('video'); v.muted = v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.preload = 'auto'; v.disablePictureInPicture = true; v.tabIndex = -1; v.setAttribute('aria-hidden', 'true'); const o = { v, n, bad: false }; v.onerror = () => { if (v.src) { o.bad = true; o.fail?.(); } };
    (async () => { let src = `film/${n}.mp4`; if (location.protocol.startsWith('http')) try { const q = await fetch(src); if (q.ok) src = o.url = URL.createObjectURL(new Blob([await q.arrayBuffer()], { type: 'video/mp4' })); } catch { } if (o.off) return drop(o); v.src = src; v.load(); if (o.want) roll(o); })(); return o;
  }
  const roll = o => o.v.play().catch(e => { if (e.name === 'NotAllowedError' && !o.off) { o.bad = true; o.fail?.(); } });   // an iPhone that saves power may say no: then the bears tell it at once
  function drop(o) { if (!o) return; o.off = true; clearInterval(o.clock); clearTimeout(o.late); o.v.onerror = null; o.v.pause(); o.v.removeAttribute('src'); o.v.load(); o.v.remove(); if (o.url) { URL.revokeObjectURL(o.url); o.url = ''; } }
  function film(n) {
    const r = run, F = FILMS[n], o = r.film; let c = 0, f = 0; const words = () => { r.film = null; drop(o); $('sFilm').hidden = true; $('sHint').textContent = 'Tap to go on'; $('story').classList.remove('cine'); r.lines.splice(r.i, 0, ...F.say.map(([, who, t, how]) => `${who}|${t}|${how || ''}`)); step(); };
    if (Bears.calm || !o || o.bad) return words(); clearInterval(r.t); r.t = 0; for (const k in r.on) { r.on[k].thing?.remove(); delete r.on[k].thing; } $('sBox').hidden = $('sCard').hidden = true; $('sFilm').hidden = false; $('story').classList.add('cine'); $('sPic').replaceChildren(o.v); $('sSay').textContent = ''; $('sTeller').textContent = nameOf(F.say[0][1]); $('sHint').textContent = 'Tap to skip the film'; const v = o.v; v.style.objectPosition = F.at || ''; o.on = true; o.want = true; o.t0 = performance.now(); o.fail = words;
    if (!Bears.calm) $('sPic').animate([{ transform: 'scale(.5) rotate(-5deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,1.3,.4,1)' }); if (v.src) roll(o); o.late = setTimeout(() => { if (!c) words(); }, 6000);   // no picture after six seconds: then the bears tell it themselves
    const over = () => { if (o.done) return; o.done = true; $('sHint').textContent = 'Tap to go on'; }; v.onended = over;
    o.clock = setInterval(() => { const t = v.currentTime; if (v.readyState < 2 || !t && v.paused) return; while (c < F.say.length && t >= F.say[c][0]) { const [, who, text] = F.say[c++]; $('sTeller').textContent = nameOf(who); type($('sSay'), $('sSub'), text, who); } while (f < F.fx.length && t >= F.fx[f][0]) Sound.fx(F.fx[f++][1]); if (v.duration && t >= v.duration - .05) over(); }, 50);
  }
  function endFilm() { const r = run, o = r.film; clearInterval(r.t); r.t = 0; r.film = null; drop(o); $('sFilm').hidden = true; $('story').classList.remove('cine'); $('sHint').textContent = 'Tap to go on'; }

  function step() {
    const r = run; if (!r) return; if (r.film?.on) { if (performance.now() - r.film.t0 < 900) return; if (r.film.done && r.t) return r.rest(); endFilm(); } else if (r.t) return r.rest(); const l = r.lines[r.i++]; if (l == null) return stop(); $('sDots').style.setProperty('--p', r.i / r.lines.length);
    if (l[0] === '@') { clear(); r.w = l.slice(1); r.lv = WORLDS[r.w] ? r.stop : undefined; ui.place(r.w, r.lv); Sound.play(r.w); enter('patch'); return step(); }
    if (l === '#film') return film(r.key); if (l[0] === '#') return card(l.slice(1)); say(l); if (r.i > 2) Sound.fx('pick');
  }
  function play(id, then) {
    if (run) stop(true); ui.stop(); const k = whole(), lines = script(id).filter(l => l[0] !== '+' || k > 1), key = WORLDS[id.slice(0, -1)] ? id.slice(0, -1) : id; run = { id, key, then, lines, i: 0, n: 0, on: {}, at: {}, gone: [], t: 0, w: 'home', stop: here?.id === id ? here.i : Math.max(0, +id.slice(-1) - 1 || 0), film: null }; if (lines.includes('#film') && FILMS[key] && !Bears.calm) run.film = fetchFilm(key);
    for (const l of lines) for (const m of l.split('|')[2]?.match(/\*\w+/g) || []) { const p = PAIRS[m.slice(1)]; new Image().src = `img/${p ? p[0] : 't_' + m.slice(1)}.webp`; }
    $('sName').textContent = shelf().find(s => s[0] === id)?.[1] ?? ''; $('story').hidden = false; $('sFilm').hidden = true; $('sHint').textContent = 'Tap to go on'; document.body.classList.add('telling'); $('sStage').innerHTML = SLOTS.map(s => `<div class="at-${s}"></div>`).join(''); Sound.level(1); step(); $('sGo').focus({ preventScroll: true });
  }
  function stop(quiet) { const r = run; if (!r) return; clearInterval(r.t); if (r.film) endFilm(); clear(); run = null; $('story').hidden = true; document.body.classList.remove('telling'); if (!seen(r.id)) { P().seen[r.id] = 1; Save.put(); } if (!quiet) r.then?.(); }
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
    addEventListener('visibilitychange', () => { const o = run?.film; if (o?.on && !o.done && !document.hidden) o.v.play().catch(() => { }); }); addEventListener('keydown', e => { if (!run || $('story').hidden) return; if (e.key === 'Escape') { e.preventDefault(); stop(); } else if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { if (e.target.id === 'sSkip' || e.target.id === 'sGo' && e.key !== 'ArrowRight') return; e.preventDefault(); step(); } }, true);
  }
  return { start, play, stop, step, book, due, tell, fresh, shelf, on, seen, get run() { return run; } };
})();
