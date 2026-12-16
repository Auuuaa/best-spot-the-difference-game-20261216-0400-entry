// Synthesized gallery sounds for The Porcelain Menagerie.
//
// No audio files: a soft glass chime for a find (rising with the combo
// streak), a low wooden thock for a wrong guess, a breath of ivory for the
// hint, a small music-box fanfare for a completed diorama, and a barely
// there room tone of filtered noise under it all. Everything is created
// lazily on the first user gesture, as browsers require.

export class GalleryAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.ambience = null;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.85;
    this.master.connect(this.ctx.destination);
    return true;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.03);
    }
  }

  // One enveloped oscillator note with a gentle lowpass, bell-like.
  tone(freq, delay, dur, type, vol, slideTo) {
    if (!this.ensure()) return;
    const t0 = this.ctx.currentTime + (delay || 0);
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    filter.type = 'lowpass';
    filter.frequency.value = 4200;
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol || 0.16, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(filter).connect(gain).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  // A short burst of filtered noise — page turns, glass taps, thocks.
  noise(delay, dur, freq, vol) {
    if (!this.ensure()) return;
    const t0 = this.ctx.currentTime + (delay || 0);
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = 1.1;
    const gain = this.ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t0);
  }

  // Found a lie: two glass notes, the second climbing with the streak.
  found(streak) {
    const step = Math.min(streak || 0, 10);
    const base = 659.25 * Math.pow(2, step / 12); // E5 upward
    this.tone(base, 0, 0.34, 'sine', 0.17);
    this.tone(base * 1.5, 0.07, 0.42, 'sine', 0.15);
    this.tone(base * 3, 0.07, 0.2, 'sine', 0.045);
    this.noise(0, 0.06, 5200, 0.05);
  }

  // Wrong guess: a dull thock and a soft descending buzz.
  miss() {
    this.noise(0, 0.1, 420, 0.16);
    this.tone(196, 0, 0.22, 'triangle', 0.12, 147);
  }

  // Hint: a breathy ivory shimmer.
  hint() {
    this.tone(1174.66, 0, 0.5, 'sine', 0.07, 1567.98);
    this.tone(587.33, 0.05, 0.55, 'sine', 0.05);
    this.noise(0, 0.3, 3400, 0.025);
  }

  click() {
    this.noise(0, 0.045, 2600, 0.07);
    this.tone(880, 0, 0.09, 'sine', 0.05);
  }

  // Diorama complete: a music-box arpeggio in C major.
  fanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
    notes.forEach((f, i) => {
      this.tone(f, i * 0.13, 0.55, 'sine', 0.15);
      this.tone(f * 2, i * 0.13, 0.3, 'sine', 0.04);
    });
    this.noise(0.1, 0.5, 6000, 0.02);
  }

  // Time ran out: two low, kind notes.
  lose() {
    this.tone(392, 0, 0.5, 'triangle', 0.13);
    this.tone(311.13, 0.28, 0.8, 'triangle', 0.13);
  }

  tick() {
    this.tone(1046.5, 0, 0.07, 'sine', 0.06);
  }

  // Gallery room tone: looped filtered noise at whisper level, with a slow
  // swell. Started once, silenced by the mute toggle.
  startAmbience() {
    if (!this.ensure() || this.ambience) return;
    const len = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02; // brown-ish drift
      data[i] = last * 3.2;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.035;
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.012;
    lfo.connect(lfoGain).connect(gain.gain);
    src.connect(filter).connect(gain).connect(this.master);
    src.start();
    lfo.start();
    this.ambience = { src, lfo };
  }
}
