/* Saying the answers. Voice.listen() turns the microphone on for one word; Voice.hear() decides what was meant. The browser does the speech-to-text. */
const Voice = (() => {
  const SR = self.SpeechRecognition || self.webkitSpeechRecognition;
  const APPLE = /iPhone|iPad|iPod/.test(navigator.userAgent) || /Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;   // there this error means that dictation is switched off
  let now = null, fin = null; const off = !SR;

  // ---- what was meant ----
  /* Words that sound just like an answer, or that listening software often writes instead of it. */
  const SAME = Object.fromEntries(`FLOUR FLOWER|DONUT DOUGHNUT|COOKIE COOKY KOOKY|PIE PI PYE|BAGEL BEAGLE|SCONE SKOAN SCON|DOUGH DOE DO DOH|WHISK WISK|BREAD BRED|ICING ISING EYESING|ROLL ROLE|ROLE ROLL|CREAM CREME|TIN TEN|RYE WRY RAI|RISE RIZE|TRAY TREY|TIER TEAR TEER|KNEAD NEED KNEED|CHIP CHIPP|STAR STARR|SUN SON|COMET COMMENT COMMIT|CRATER CREATOR GRATER|METEOR MEATIER|ORION ORYAN|SUIT SOOT SUTE|RING WRING|CREW CRUE KREW|DOCK DOC|GLOW GLO|NIGHT KNIGHT NITE|YODA YODER|AIR HEIR ERR AIRE|TIDE TIED|MOON MOONE|PROBE PROB|WAVE WAIVE|WHALE WAIL WALE WALES|CORAL CORRAL CHORAL|REEF REIF|SAIL SALE|KELP HELP|PEARL PURL PERL|EEL EAL|SURF SERF|BEACH BEECH|TUNA TUNER|ARIEL AERIAL ARIAL|FIN FINN|GILL JILL|BLUE BLEW|MAST MASSED|ROW ROE|OAR OR ORE|PIER PEER|CURRENT CURRANT|HARBOR HARBOUR|WITCH WHICH|BOO BOOHOO|MASK MASQUE|TOMB TOOM|CREAK CREEK|EERIE ERIE EARY|IGOR EGOR EYEGORE|SEEDS CEDES|BREW BRU|TOAD TOWED|COFFIN COUGHIN|CAULDRON CALDRON|CLOAK CLOKE|CARVE CARV|TENT TINT TENTH|SMORE SMORES SOMEMORE|BEAR BARE|DEER DEAR|ANT AUNT|KNOT NOT NAUGHT|COT CAUGHT|WOODS WOULDS WOOD|CHILI CHILLY CHILE CHILLI|CHILLY CHILI CHILE CHILLI|POLE POLL|SONG SUNG|ROCK ROC|TICK TIC|KAYAK KYACK|MARSHMALLOW MARSHMELLOW|ROSE ROWS ROES|SEED CEDE|WEED WED|HOSE HOES|BEE BE B|CARROT CARAT KARAT|PEAS PEACE PIECE PEES PS|BEAN BEEN BIN|MINT MEANT|LEAF LEIF|ROOT ROUTE|BUD BUDD|IVY IVEY|LILY LILLY LILLIE|GNOME NOME|GATE GAIT|RAIN REIGN REIN|MOW MO MOE|APHID AFFID|CAROL CAROLE KAROL|SLEIGH SLAY|FORT FORTE|ANGEL ANGLE|PLOW PLOUGH|TEA TEE T|IDITAROD IDIDAROD IDIDEROD|ARCTIC ARTIC|GLACIER GLAZIER|FREEZE FREES FRIEZE|SHREK SHRIEK|SCENE SEEN|CAST CASTE|AISLE ISLE ILL|PSYCHO SAIKO|REEL REAL|OLAF OLAV|ELSA ELSE|ZERO O|UFO YOUFO`.split('|').map(l => l.split(' ')).map(([a, ...b]) => [a, b]));
  const NUM = 'ZERO ONE TWO THREE FOUR FIVE SIX SEVEN EIGHT NINE TEN ELEVEN TWELVE THIRTEEN FOURTEEN FIFTEEN SIXTEEN SEVENTEEN EIGHTEEN NINETEEN TWENTY'.split(' '), NUM2 = { WON: 1, TO: 2, TOO: 2, FOR: 4, FORE: 4, ATE: 8 };
  const LEAD = new Set('A AN THE UM UMM UH ER ERM HMM OH OK OKAY SO WELL IT IS ITS THAT THATS I IM THINK GUESS MAYBE PROBABLY ANSWER SAY'.split(' '));
  const SAID = { next: ['NEXT', 'SKIP', 'NEXT ONE', 'NEXT CLUE', 'NEXT WORD', 'SKIP IT'], back: ['GO BACK', 'PREVIOUS', 'PREVIOUS CLUE', 'LAST CLUE'], erase: ['ERASE', 'DELETE', 'UNDO', 'ERASE IT', 'ERASE THAT', 'DELETE IT', 'DELETE THAT', 'UNDO THAT'], hint: ['HINT', 'HINTS', 'A HINT', 'GIVE ME A HINT', 'HELP ME'] };
  const words = s => String(s).normalize('NFD').toUpperCase().replace(/['\u2019.\u0300-\u036f]/g, '').replace(/\d+/g, n => ` ${NUM[n] || ''} `).replace(/[^A-Z]+/g, ' ').trim().split(' ').filter(Boolean);
  const bare = t => { let i = 0; while (i < t.length - 1 && LEAD.has(t[i])) i++; return t.slice(i); };   // "um, it's a bagel" is just BAGEL
  /* The bones of a word: its consonant sounds in order. Two long words with the same bones count as the same word said unclearly. */
  const bones = w => w.replace(/^[KG]N/, 'N').replace(/^WR/, 'R').replace(/^PS/, 'S').replace(/MB$/, 'M').replace(/TCH/g, 'C').replace(/GHT/g, 'T').replace(/DG/g, 'J').replace(/PH/g, 'F').replace(/SH/g, 'X').replace(/CH/g, '2').replace(/TH/g, '0').replace(/CK/g, 'K').replace(/C(?=[EIY])/g, 'S').replace(/C/g, 'K').replace(/2/g, 'C').replace(/Q/g, 'K').replace(/Z/g, 'S').replace(/^[AEIOU]/, '1').replace(/[AEIOUYHW]/g, '').replace(/(.)\1+/g, '$1');
  const beats = w => w.replace(/E$/, '').split(/[^AEIOUY]+/).filter(Boolean).length;   // how many vowels it has, so that FROST is not taken for FOREST
  const like = (w, a) => w === a || SAME[a]?.includes(w) || w + 'S' === a || w + 'ES' === a || a + 'S' === w || a.length > 4 && w[0] === a[0] && Math.abs(w.length - a.length) < 3 && bones(a).length > 3 && bones(w) === bones(a) && beats(w) === beats(a);
  function hear(list, o) {   // list: what it may have been, likeliest first. o: the word on the board
    const A = list.map(words).filter(t => t.length), a = o.a; if (!A.length) return { do: 'none' };
    for (const t of A) if (like(t.join(''), a) || like(bare(t).join(''), a)) return { do: 'fill', word: a, right: true };
    for (const t of A) if (t.includes(a) || t.some((w, i) => i && t[i - 1] + w === a)) return { do: 'fill', word: a, right: true };
    for (const t of A.slice(0, 2)) {
      const s = t.join(' '); for (const k in SAID) if (SAID[k].includes(s)) return { do: k };
      const m = /^(?:NUMBER )?([A-Z]+) (ACROSS|A CROSS|DOWN)$/.exec(s), n = m && (NUM2[m[1]] ?? NUM.indexOf(m[1])); if (n > 0) return { do: 'go', n, d: m[2] === 'DOWN' ? 1 : 0 };
    }
    const fits = w => w.length === a.length && o.cells.every((q, i) => !q.ok || q.v === w[i]), B = A.map(t => bare(t).join('')), w = B.find(fits); if (w) return { do: 'fill', word: w, right: false };
    return { do: 'no', said: bare(A[0]).join(' ').toLowerCase(), n: B[0].length, clash: B[0].length === a.length };
  }

  // ---- the microphone: on for one word, then off again ----
  /* on.state('wait' | 'on' | ''), on.part(text so far), on.sure(list) -> is that already the answer?, on.heard(list), on.cue(text) when it speaks first, on.word() -> the answer, on.fail('none' | 'blocked' | 'dictation' | 'nomic' | 'net' | 'quiet' | 'deaf') */
  /* iPhones and iPads on iOS 27 hear one word and then nothing more (bugs.webkit.org/show_bug.cgi?id=321436), unless the device says something before every listening and no listening is ever cut short. So there, until the game has its own ears, the bear asks "Yes?" first, and a listening that isn't needed any more lingers until it ends by itself. */
  const DEAF = APPLE && +(/Version\/(\d+)/.exec(navigator.userAgent)?.[1] ?? 99) >= 27, ONCE = 'crosspatch-ear'; let old = null, after = null, silent = 0, voice = null, met = false; try { met = !!localStorage.getItem(ONCE); } catch { }
  /* The game's own ears (web/ears.js, only in the copy with its own address) take over on those devices as soon as they have been fetched: no "Yes?" any more. Also where the browser can't listen at all. */
  const EARS = self.Ears?.can && (DEAF || off) ? self.Ears : null; if (EARS?.known) addEventListener('pointerdown', () => setTimeout(EARS.load, 1200), { once: true });
  const cut = r => { try { r.abort(); } catch { } };
  function linger(s) {
    const gone = () => { clearTimeout(s.t); s.shut = true; if (old !== s) return; old = null; const f = after; after = null; f?.(); };
    old = s; s.r.onstart = s.r.onerror = null; s.r.onresult = () => { s.spoke = true; }; s.r.onend = gone; s.t = setTimeout(() => { cut(s.r); gone(); }, 5000);   // never leave a microphone on for long
  }
  function ask(then) {
    let t = 0, f = () => { f = null; clearTimeout(t); then(); }; const go = () => f?.();
    try { speechSynthesis.cancel(); voice = new SpeechSynthesisUtterance('Yes?'); voice.lang = 'en-US'; voice.onend = voice.onerror = go; speechSynthesis.speak(voice); t = setTimeout(() => { speechSynthesis.cancel(); go(); }, 3000); } catch { go(); }
  }
  function listen(on) {
    stop(); EARS?.load(); const own = !!EARS?.ready, FUSSY = DEAF && !own; if (off && !own) return on.fail('none'); if (own && old) { const o = old; old = after = null; clearTimeout(o.t); cut(o.r); } let s = null, best = [], over = false, t = 0, early = 0;
    const arm = (ms, f) => { clearTimeout(t); t = setTimeout(f, ms); };
    const end = (f, v) => { if (over) return; over = true; clearTimeout(t); clearTimeout(early); if (now === end) now = null; if (s && !s.shut) FUSSY ? linger(s) : cut(s.r); on.state(''); if (v !== 'quiet') silent = 0; else if (FUSSY && ++silent > 1) v = 'deaf'; f?.(v); };
    const done = () => best.length ? end(on.heard, best) : end(on.fail, 'quiet');
    const hearing = () => { on.state('on'); arm(9000, done); };
    function bind() {
      const r = s.r;
      r.onstart = () => { if (over) return; if (!met) { met = true; try { localStorage.setItem(ONCE, 1); } catch { } } hearing(); };
      r.onresult = e => {
        s.spoke = true; if (over) return; const R = [...e.results]; best = (R.length === 1 ? [...R[0]].map(x => x.transcript) : [R.map(x => x[0].transcript).join(' ')]).filter(s => s.trim()); if (!best.length) return; on.part(best[0].trim()); if (!FUSSY && R.every(x => x.isFinal)) return done();
        if (on.sure(best)) early ||= setTimeout(done, FUSSY ? 1500 : 350); else { clearTimeout(early); early = 0; }   // no need to wait for the browser to make up its mind
        if (FUSSY) arm(R.every(x => x.isFinal) ? 600 : 2500, done); else arm(1600, () => { try { r.stop(); } catch { } arm(800, done); });   // some browsers never say that a word is finished
      };
      r.onerror = e => { const k = e.error; if (k === 'aborted') return end(); if (k === 'not-allowed' || k === 'service-not-allowed') return end(on.fail, k === 'service-not-allowed' && APPLE ? 'dictation' : 'blocked'); end(on.fail, k === 'audio-capture' ? 'nomic' : k === 'network' || k === 'language-not-supported' ? 'net' : 'quiet'); };
      r.onend = () => { s.shut = true; done(); };
    }
    const begin = () => { if (over) return; const r = own ? new EARS.Rec() : new SR(); s = { r }; if (own) r.word = on.word?.() || ''; r.lang = 'en-US'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 8; bind(); try { r.start(); } catch { s = null; end(on.fail, 'none'); } };
    const first = () => { if (over) return; if (!FUSSY || !met) return begin(); on.cue?.('Yes?'); ask(begin); };   // the very first time the browser asks for the microphone, and that has to come straight from the tap
    now = end; fin = () => { if (!s) return end(); if (FUSSY) return best.length ? done() : end(); try { s.r.stop(); } catch { } arm(900, done); };
    on.state('wait'); arm(45000, () => end());   // long enough to answer the browser's question about the microphone
    if (!old) first(); else if (old.spoke) after = first; else { s = old; old = null; clearTimeout(s.t); bind(); hearing(); }   // still listening and nothing said yet: go on with that one
  }
  function stop() { now?.(); }
  function finish() { if (now) fin(); }   // no more talking: make a word of what was heard so far
  addEventListener('visibilitychange', () => { if (document.hidden) { stop(); if (old) cut(old.r); } });
  return { listen, stop, finish, hear, bones, get live() { return !!now; }, get off() { return off; } };
})();
