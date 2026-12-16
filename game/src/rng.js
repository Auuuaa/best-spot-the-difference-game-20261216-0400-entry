// Seeded randomness for The Midnight Bakery.
// Every bake-off run is dealt from a seed, so a remix reshuffles which
// differences are on the tray while a screenshot seed always deals the same hand.

export function hashSeed(text) {
  let h = 2166136261 >>> 0;
  const s = String(text);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export class CrumbRng {
  constructor(seed) {
    this.state = (typeof seed === 'string' ? hashSeed(seed) : seed >>> 0) || 987654321;
  }
  nextFloat() {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  nextInt(min, max) {
    return min + Math.floor(this.nextFloat() * (max - min + 1));
  }
  pick(list) {
    return list[Math.floor(this.nextFloat() * list.length)];
  }
  chance(p) {
    return this.nextFloat() < p;
  }
  shuffled(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(this.nextFloat() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }
  deal(list, count) {
    return this.shuffled(list).slice(0, Math.min(count, list.length));
  }
}

export function dailySeed(sceneIndex) {
  const now = new Date();
  return hashSeed(now.getFullYear() + '-' + now.getMonth() + '-' + now.getDate() + '-' + sceneIndex);
}

export function freshSeed() {
  return (Math.floor(Math.random() * 0xffffffff) ^ Date.now()) >>> 0;
}
