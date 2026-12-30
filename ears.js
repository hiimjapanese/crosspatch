/* The game's own ears: speech recognition that runs on the player's device (web/ears, see NOTICE.txt there). Only in the copy with its own address, and only used where the browser's own listening is broken or missing (voice.js decides).
   Ears.Rec looks like the browser's SpeechRecognition, so voice.js can use either. It knows the game's words, and is a little biased towards the right answer (BIAS), which helps a lot when it is noisy.
   The first time about 44 MB are fetched; after that everything stays on the device. */
self.Ears = (() => {
  const KEY = 'crosspatch-ears', AC = self.AudioContext || self.webkitAudioContext, can = !!(self.Worker && self.WebAssembly && AC && navigator.mediaDevices?.getUserMedia && self.indexedDB), BIAS = 8;
  const EXTRA = 'next skip erase delete undo hint previous go back across down number clue word one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty the a an it is it\'s i think um uh'.split(' ').concat('some more', '[unk]');
  const flag = v => { try { return v === undefined ? localStorage.getItem(KEY) || '' : localStorage.setItem(KEY, v); } catch { return ''; } };
  let worker = null, ready = false, going = null, ids = 0, rate = 48000, words = null, free = '', dumb = 0; const recs = new Map(), line = [];
  const send = (m, t) => worker.postMessage(m, t || []), grammar = a => { words ||= [...new Set(Object.values(CLUES).flatMap(c => Object.keys(c)))].map(w => w.toLowerCase()).concat(EXTRA); return JSON.stringify([...words, ...Array(a ? BIAS : 0).fill(a === 'smore' ? 'some more' : a)]); };

  /* flag: 'ok' once it is on the device. tries: how often it was started without getting ready. Perhaps the page ran out of memory then, so after three times in a row it isn't tried again and the browser's own way stays. */
  const tries = v => { try { return v === undefined ? +localStorage.getItem(KEY + '-tries') || 0 : localStorage.setItem(KEY + '-tries', v); } catch { return 0; } };
  function load() {
    if (going || !can || tries() > 2) return going; const had = flag() === 'ok'; tries(tries() + 1);
    return going = new Promise(done => {
      const at = f => new URL('ears/' + f, document.baseURI).href, bad = () => { worker?.terminate(); worker = null; ready = false; for (const r of [...recs.values()]) r.broken(); recs.clear(); line.length = 0; done(false); };
      worker = new Worker(at('vosk.worker.js'), { type: 'module' }); worker.onerror = bad;
      worker.onmessage = ({ data: m }) => { if (!m) return; if (m.event === 'load') { if (!m.result) return bad(); ready = true; flag('ok'); tries(0); free = 'free'; recs.set(free, { got: m => line[0]?.(m), broken() { } }); send({ action: 'create', recognizerId: free, sampleRate: rate }); done(true); if (!had) Ears.onready?.(); return; } if (m.event === 'error' && !m.recognizerId && !ready) return bad(); recs.get(m.recognizerId)?.got(m); };
      send({ action: 'set', key: 'logLevel', value: -1 }); send({ action: 'load', wasmUrl: at('vosk.wasm'), modelUrl: at('model.tar.gz') });
    });
  }

  class Rec {
    constructor() { this.word = ''; this.all = []; this.id = 'r' + ++ids; }
    fire(alts, final) { const r = alts.map(transcript => ({ transcript })); r.isFinal = final; this.onresult?.({ results: [r] }); }
    async start() {
      this.live = true; recs.set(this.id, this); this.made = rate; send({ action: 'create', recognizerId: this.id, sampleRate: rate, grammar: grammar(this.word) });   // it gets ready while the microphone opens
      try {
        const s = this.stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); if (!this.live) return this.shut();
        const own = s.getAudioTracks()[0].getSettings?.().sampleRate; try { this.ac = new AC(own ? { sampleRate: own } : {}); } catch { this.ac = new AC(); } if (this.ac.state !== 'running') await this.ac.resume(); rate = this.ac.sampleRate; const src = this.ac.createMediaStreamSource(s);
        try { await this.ac.audioWorklet.addModule(new URL('ears/tap.js', document.baseURI).href); this.node = new AudioWorkletNode(this.ac, 'tap'); this.node.port.onmessage = e => this.sound(e.data); } catch { this.node = this.ac.createScriptProcessor(4096, 1, 1); this.node.onaudioprocess = e => this.sound(new Float32Array(e.inputBuffer.getChannelData(0))); }
        if (!this.live) return this.shut(); src.connect(this.node); this.node.connect(this.ac.destination);
      } catch (e) { if (!this.live) return this.shut(); this.over({ NotAllowedError: 'not-allowed', SecurityError: 'not-allowed', NotFoundError: 'audio-capture' }[e?.name] || 'audio-capture'); }
    }
    sound(f) {
      if (!this.live || this.ending) return; if (!this.all.length) this.onstart?.(); for (let i = 0; i < f.length; i++) { const v = f[i] * 32768; if (v > 1 || v < -1) this.loud = true; f[i] = v; } this.all.push(f.slice()); send({ action: 'audioChunk', recognizerId: this.id, sampleRate: rate, data: f }, [f.buffer]);
    }
    got({ event, result, error }) {
      if (!this.live || this.shown) return; if (error) return this.over('audio-capture'); const own = t => (t || '').replace(/\[unk\]/g, ' ').replace(/\s+/g, ' ').trim();
      if (event === 'partialresult') {
        /* a noisy room never sounds finished: when nothing new came for a second, that was the word */
        const raw = result.partial.replace(/(\[unk\] ?)+/g, '? ').trim(), now = Date.now(); if (raw !== this.raw) { this.raw = raw; this.since = now; } else if (raw && now - this.since > 1000) return this.stop();
        const t = own(result.partial); if (t && t !== this.was && !this.ending) { this.was = t; this.fire([t], false); } return; }
      if (event !== 'result') return; const t = own(result?.text); if (!t && !/unk/.test(result?.text || '') && !this.ending) return;   // only a silence so far
      this.ending = this.shown = true; this.shut(); const list = t ? [t] : [];
      /* a second opinion that knows every English word: for a word that isn't in the game, and to say what was heard */
      const second = []; let left = this.all.length + 1;   // every piece gets exactly one answer, and so does the question at the end
      line.push(m => { if (m.event === 'result' && m.result?.text) second.push(m.result.text); if (--left) return; line.shift(); if (!this.live) return; const s = own(second.join(' ')); if (s && s !== t) / /.test(t) || s.length > 6 && !/ /.test(s) && !words.includes(s) ? list.unshift(s) : list.push(s);   /* two short words in a row, or a long one that isn't in the game: then the second opinion is the better one */ this.fire(list.length ? list : ['\u2026'], true); this.over(); });
      for (const f of this.all) { send({ action: 'audioChunk', recognizerId: free, sampleRate: rate, data: f }, [f.buffer]); } send({ action: 'retrieveFinalResult', recognizerId: free });
    }
    stop() { if (!this.live || this.ending) return; if (!this.all.length) return this.over(); send({ action: 'retrieveFinalResult', recognizerId: this.id }); this.ending = true; this.shut(); }
    abort() { if (this.live) this.over('aborted'); }
    broken() { this.over('audio-capture'); }
    shut() { this.stream?.getTracks().forEach(t => t.stop()); this.stream = null; if (this.node) { this.node.disconnect(); if (this.node.port) this.node.port.onmessage = null; this.node = null; } const a = this.ac; this.ac = null; a?.close().catch(() => { }); }
    over(error) {
      if (!this.live) return; this.live = false; this.shut(); recs.delete(this.id); if (worker) send({ action: 'remove', recognizerId: this.id });
      if (this.all.length > 20 && !this.loud) { if (++dumb > 1) ready = false; } else if (this.loud) dumb = 0;   // a microphone that gives nothing at all, twice: back to the browser's own way
      if (error) this.onerror?.({ error }); this.onend?.();
    }
  }
  return { Rec, load, can, get ready() { return ready; }, get known() { return flag() === 'ok' && tries() < 3; }, onready: null };
})();
