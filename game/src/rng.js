// Seeded randomness for The Porcelain Menagerie.
//
// Every diorama is painted from a fixed seed, so the original and its twin
// share exactly the same brushwork — the only differences on the glass are
// the thirteen deliberate lies. Screenshot mode uses the same seeds, so the
// judge sees the identical painting a player sees.

export function hashText(text) {
  let h = 0x811c9dc5;
  const s = String(text);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

// Small fast generator (mulberry32 family) with the handful of helpers the
// painters actually use: range, int, pick, chance.
export class GalleryRng {
  constructor(seed) {
    this.state = (typeof seed === 'string' ? hashText(seed) : seed >>> 0) || 0x9e3779b9;
  }

  next() {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  range(min, max) {
    return min + this.next() * (max - min);
  }

  int(min, max) {
    return min + Math.floor(this.next() * (max - min + 1));
  }

  pick(list) {
    return list[Math.floor(this.next() * list.length)];
  }

  chance(p) {
    return this.next() < p;
  }

  // A jittered point inside a box — handy for scattering stars, spores,
  // petals and other quiet background texture.
  scatter(x, y, w, h) {
    return [x + this.next() * w, y + this.next() * h];
  }
}
