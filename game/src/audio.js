// Synthesised sound for the night market: no audio files, just WebAudio.
// Find chimes climb with the combo, a wrong tap buzzes, hints sparkle,
// clearing a stall plays a little harbour-bell jingle, and soft filtered
// noise stands in for rain drumming on the awning.

export class MarketAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.rainNodes = null;
  }

  ensureStarted() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.5;
    this.master.connect(this.ctx.destination);
    this.startRainAmbience();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.5;
  }

  tone(freq, at, dur, type = 'sine', vol = 0.22) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain); gain.connect(this.master);
    osc.start(t); osc.stop(t + dur + 0.05);
  }

  playFindChime(combo) {
    this.ensureStarted();
    const step = Math.min(combo, 10);
    const base = 660 * Math.pow(2, step / 12);
    this.tone(base, 0, 0.28, 'sine', 0.26);
    this.tone(base * 1.5, 0.06, 0.32, 'sine', 0.2);
    this.tone(base * 2, 0.12, 0.36, 'triangle', 0.14);
  }

  playWrongBuzz() {
    this.ensureStarted();
    this.tone(150, 0, 0.22, 'sawtooth', 0.14);
    this.tone(112, 0.02, 0.26, 'square', 0.09);
  }

  playHintSparkle() {
    this.ensureStarted();
    [880, 1174, 1568].forEach((f, i) => this.tone(f, i * 0.07, 0.3, 'triangle', 0.16));
  }

  playWinJingle() {
    this.ensureStarted();
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) =>
      this.tone(f, i * 0.13, 0.42, 'triangle', 0.22));
  }

  playLoseTone() {
    this.ensureStarted();
    [392, 330, 262].forEach((f, i) => this.tone(f, i * 0.16, 0.4, 'sine', 0.2));
  }

  startRainAmbience() {
    if (!this.ctx || this.rainNodes) return;
    const len = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      data[i] = last * 3.2;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer; src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 1400;
    const gain = this.ctx.createGain(); gain.gain.value = 0.05;
    src.connect(filter); filter.connect(gain); gain.connect(this.master);
    src.start();
    this.rainNodes = { src, gain };
  }
}
