/* Hands the microphone's sound to ears.js in pieces of about a twelfth of a second. */
registerProcessor('tap', class extends AudioWorkletProcessor {
  constructor() { super(); this.size = Math.round(sampleRate / 12 / 128) * 128; this.b = new Float32Array(this.size); this.n = 0; }
  process([ch]) { const c = ch[0]; if (c) { this.b.set(c, this.n); this.n += c.length; if (this.n >= this.size) { this.port.postMessage(this.b, [this.b.buffer]); this.b = new Float32Array(this.size); this.n = 0; } } return true; }
});
