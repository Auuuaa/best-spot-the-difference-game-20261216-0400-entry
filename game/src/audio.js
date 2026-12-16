// Synthesized bakery sounds: no audio files, just oscillators and filtered noise.
// A soft oven bell for a find, a dull wooden thock for a miss, a purr-ish
// wobble for Miso's hint, and a little music-box arpeggio when the tray is clear.

export class BakeryAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }
  ensureContext() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    return true;
  }
  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }
  tone(freq, startOffset, duration, type, volume, slideTo) {
    if (this.muted || !this.ensureContext()) return;
    const t0 = this.ctx.currentTime + startOffset;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume || 0.2, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }
  noiseBurst(duration, volume, filterFreq) {
    if (this.muted || !this.ensureContext()) return;
    const len = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq || 900;
    const gain = this.ctx.createGain();
    gain.gain.value = volume || 0.15;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start();
  }
  playFound(streak) {
    const lift = Math.min(streak || 0, 8) * 40;
    this.tone(880 + lift, 0, 0.35, 'sine', 0.22);
    this.tone(1320 + lift, 0.07, 0.4, 'sine', 0.16);
    this.tone(1760 + lift, 0.14, 0.45, 'triangle', 0.1);
    this.noiseBurst(0.08, 0.05, 3200);
  }
  playMiss() {
    this.tone(160, 0, 0.22, 'triangle', 0.25, 90);
    this.noiseBurst(0.12, 0.12, 500);
  }
  playHint() {
    for (let i = 0; i < 5; i++) {
      this.tone(110 + (i % 2) * 18, i * 0.11, 0.12, 'sine', 0.2);
    }
    this.tone(1568, 0.55, 0.3, 'sine', 0.12);
  }
  playClick() {
    this.tone(620, 0, 0.08, 'triangle', 0.12);
  }
  playComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568];
    notes.forEach((n, i) => this.tone(n, i * 0.13, 0.55, 'triangle', 0.18));
    this.tone(261.63, 0, 1.1, 'sine', 0.12);
  }
  playShuffle() {
    this.noiseBurst(0.25, 0.08, 2400);
    this.tone(440, 0, 0.15, 'triangle', 0.1, 660);
  }
}
