// audio.js — every sound is synthesised live with WebAudio: a chime that
// climbs with your combo, a soft thud for a wrong guess, a harp gliss for
// hints, and the low clickety-clack of the train under it all.
'use strict';

const TrainAudio = {
  ctx: null,
  master: null,
  muted: false,
  ambienceTimer: null,

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return true;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.9;
    this.master.connect(this.ctx.destination);
    this.startAmbience();
    return true;
  },

  setMuted(muted) {
    this.muted = muted;
    if (this.master) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.9, this.ctx.currentTime, 0.05);
    }
  },

  tone(freq, at, dur, type, gain, slideTo) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(gain || 0.16, t0 + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(env).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  },

  noiseBurst(at, dur, freq, gain) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + at;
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
    const env = this.ctx.createGain();
    env.gain.value = gain;
    src.connect(filter).connect(env).connect(this.master);
    src.start(t0);
  },

  // A find rings a bell whose pitch climbs the pentatonic ladder with combo.
  found(combo) {
    if (!this.ensure()) return;
    const ladder = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
    const base = ladder[Math.min(combo, ladder.length - 1)];
    this.tone(base, 0, 0.5, 'sine', 0.20);
    this.tone(base * 2, 0.02, 0.34, 'sine', 0.07);
    this.tone(base * 1.5, 0.09, 0.42, 'triangle', 0.12);
    this.noiseBurst(0, 0.08, 5200, 0.05);
  },

  wrong() {
    if (!this.ensure()) return;
    this.tone(150, 0, 0.22, 'triangle', 0.18, 92);
    this.noiseBurst(0, 0.1, 420, 0.10);
  },

  hint() {
    if (!this.ensure()) return;
    [659.25, 783.99, 987.77, 1318.51].forEach((f, i) => {
      this.tone(f, i * 0.09, 0.55, 'sine', 0.10);
    });
  },

  tick() {
    if (!this.ctx) return;
    this.tone(1180, 0, 0.06, 'square', 0.035);
  },

  sceneComplete() {
    if (!this.ensure()) return;
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) => {
      this.tone(f, i * 0.13, 0.6, 'triangle', 0.15);
    });
    this.noiseBurst(0.1, 0.5, 7000, 0.04);
  },

  journeyComplete() {
    if (!this.ensure()) return;
    [392, 523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
      this.tone(f, i * 0.16, 0.9, 'triangle', 0.16);
      this.tone(f / 2, i * 0.16, 0.9, 'sine', 0.08);
    });
    // a cheerful two-tone whistle as the train rolls in
    this.tone(659.25, 1.25, 0.7, 'sine', 0.10);
    this.tone(830.61, 1.25, 0.7, 'sine', 0.08);
  },

  // Low rumble + rail joints, looping quietly under the hunt.
  startAmbience() {
    if (!this.ctx || this.ambienceTimer) return;
    const rumble = () => {
      if (!this.ctx) return;
      this.noiseBurst(0, 0.09, 240, 0.10);
      this.noiseBurst(0.14, 0.09, 200, 0.085);
      this.noiseBurst(0.62, 0.09, 240, 0.10);
      this.noiseBurst(0.76, 0.09, 200, 0.085);
    };
    rumble();
    this.ambienceTimer = setInterval(rumble, 1250);
  },
};
