// rng.js — deterministic seeds so both panels of a scene share one world.
// The left picture and its twin are painted from the same seed; only the
// planned differences are allowed to disagree.
'use strict';

const PANEL_W = 560;
const PANEL_H = 420;

// mulberry32: tiny, fast, and stable across browsers.
function makeRng(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A named stream: painters ask for "stars" or "grain" and always get the
// same sequence, whatever order the rest of the scene painted in.
function rngStream(seed, salt) {
  let h = seed >>> 0;
  for (let i = 0; i < salt.length; i++) {
    h = Math.imul(h ^ salt.charCodeAt(i), 0x01000193) >>> 0;
  }
  return makeRng(h);
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

// Range helper bound to an rng: r.range(2, 5), r.pick([...]), r.int(1, 6).
function dice(rng) {
  return {
    next: rng,
    range(lo, hi) { return lo + rng() * (hi - lo); },
    int(lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); },
    pick(list) { return list[Math.floor(rng() * list.length)]; },
    chance(p) { return rng() < p; },
  };
}

// Format seconds as m:ss for the departure-board timer.
function clockText(totalSeconds) {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const m = Math.floor(s / 60);
  const rest = s % 60;
  return m + ':' + String(rest).padStart(2, '0');
}
