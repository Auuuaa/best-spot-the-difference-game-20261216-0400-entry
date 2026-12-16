// Neon Harbor Night Market — level catalogue.
// Eight rainy harbor stalls, thirteen hidden differences apiece (104 total).
// A difference names the object kind painted at its spot and the variant each
// panel shows, so the left and right pictures are drawn from one shared spec.

export const PANEL_W = 612;
export const PANEL_H = 560;

// Thirteen hunting spots shared by every stall, nudged per level so the eye
// cannot simply memorise coordinates: sign row, awning row, shelf row,
// counter row, and one reflection down in the wet pavement.
const SPOTS = [
  [80, 82], [306, 112], [532, 82],
  [140, 164], [306, 160], [472, 164],
  [92, 240], [214, 234], [398, 234], [520, 240],
  [158, 350], [454, 350],
  [306, 504],
];
const JITTER = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [-8, 6, 8, 10, -6, -10, 8, -8, 8, -8, 6, -6, -14],
  [8, -4, -8, -10, 8, 10, -8, 8, -8, 8, -6, 6, 14],
  [-6, 4, 6, 8, 0, -8, 6, 10, -10, -6, 10, -10, -10],
  [6, 0, -6, -8, -8, 8, -6, -10, 10, 6, -10, 10, 10],
  [-10, 6, 10, 12, 6, -12, 10, -6, 6, -10, 8, -8, -16],
  [10, -2, -10, -12, -6, 12, -10, 6, -6, 10, -8, 8, 16],
  [0, 4, 0, 6, 10, -6, 4, -12, 12, -4, 12, -12, 0],
];

function makeLevel(spec, index) {
  const diffs = spec.diffs.map((d, i) => ({
    id: `${spec.id}-d${i + 1}`,
    x: SPOTS[i][0] + JITTER[index][i],
    y: SPOTS[i][1] + (i % 3 === 0 ? JITTER[index][(i + 5) % 13] / 2 : 0),
    r: i === 1 || i === 12 ? 30 : 34,
    kind: d[0], left: d[1], right: d[2], label: d[3],
  }));
  return { ...spec, index, diffs, seconds: 165 - index * 9, hints: index < 3 ? 3 : 2 };
}

const RAW_LEVELS = [
  {
    id: 'ramen', name: 'Ramen Stall', short: 'RAMEN', sign: 'RAMEN-YA', sub: 'hot broth · open till dawn',
    motif: 'ramen', vendor: 'cat', guest: 'frog',
    pal: { sky: ['#101a4e', '#3b1163'], wall: '#4a1458', awn: ['#ff2e63', '#ffd23f'], neon: '#00f5d4', neon2: '#ff2e63', wood: '#6b2d5b', ground: '#1b2450', glow: '#ffb703' },
    diffs: [
      ['lantern', '#ff2e63', '#00c2ff', 'lantern colour'], ['signTag', 'R', 'B', 'sign tag letter'],
      ['lantern', '#ffd23f', '#7CFC00', 'lantern colour'], ['flag', '#00f5d4', '#ff7b00', 'pennant colour'],
      ['medallion', 'star', 'moon', 'awning medallion'], ['flag', '#ff2e63', '#00c2ff', 'pennant colour'],
      ['bowl', '#00c2ff', '#ff2e63', 'bowl colour'], ['bottle', '#7CFC00', '#ffd23f', 'bottle label'],
      ['cup', '#ffd23f', '#00f5d4', 'cup colour'], ['bowl', '#ff7b00', '#9b5de5', 'bowl colour'],
      ['hatCat', '#ffd23f', '#00c2ff', 'vendor hat'], ['umbrella', 'dots', 'stripes', 'guest umbrella'],
      ['paperBoat', '#ffffff', '#ffd23f', 'paper boat in the puddle'],
    ],
  },
  {
    id: 'lantern', name: 'Lantern Alley', short: 'LANTERNS', sign: 'LANTERN ROW', sub: 'paper moons for every wish',
    motif: 'lanterns', vendor: 'owl', guest: 'cat',
    pal: { sky: ['#0b1038', '#571845'], wall: '#3d1650', awn: ['#ff7b00', '#ff2e63'], neon: '#ffd23f', neon2: '#00f5d4', wood: '#5c2a4d', ground: '#191d45', glow: '#ff9e00' },
    diffs: [
      ['lantern', '#ff9e00', '#ff2e63', 'lantern colour'], ['signTag', 'L', 'T', 'sign tag letter'],
      ['lantern', '#00f5d4', '#ffd23f', 'lantern colour'], ['bell', '#ff2e63', '#00c2ff', 'bell ribbon'],
      ['medallion', 'moon', 'sun', 'awning medallion'], ['kite', 3, 5, 'kite tail bows'],
      ['flowerPot', '#ff2e63', '#ffd23f', 'flower colour'], ['clock', 9, 3, 'wall clock hands'],
      ['balloon', '#00c2ff', '#ff2e63', 'balloon colour'], ['flowerPot', '#9b5de5', '#00f5d4', 'flower colour'],
      ['hatOwl', '#00f5d4', '#ff7b00', 'vendor scarf'], ['mask', '#ffd23f', '#00c2ff', 'festival mask'],
      ['paperBoat', '#ffd23f', '#00f5d4', 'paper boat in the puddle'],
    ],
  },
  {
    id: 'fish', name: 'Fish Market', short: 'FISH', sign: 'FRESH CATCH', sub: 'straight off the night boats',
    motif: 'fish', vendor: 'frog', guest: 'cat',
    pal: { sky: ['#04263b', '#0b4f6c'], wall: '#0a3d54', awn: ['#00c2ff', '#ffffff'], neon: '#00f5d4', neon2: '#ffd23f', wood: '#14506b', ground: '#0a2e44', glow: '#7bf1ff' },
    diffs: [
      ['lantern', '#00c2ff', '#ffd23f', 'lantern colour'], ['signTag', 'F', 'E', 'sign tag letter'],
      ['flag', '#ffd23f', '#ff2e63', 'pennant colour'], ['fish', '#ff7b00', '#9b5de5', 'hanging fish'],
      ['medallion', 'wave', 'star', 'awning medallion'], ['fish', '#00f5d4', '#ff2e63', 'hanging fish'],
      ['crab', '#ff2e63', '#ff7b00', 'crab colour'], ['bottle', '#00c2ff', '#7CFC00', 'bottle label'],
      ['shell', '#ffd23f', '#ff8fab', 'shell colour'], ['crab', '#ff7b00', '#9b5de5', 'crab colour'],
      ['hatFrog', '#ffd23f', '#ff2e63', 'vendor cap'], ['umbrella', 'stripes', 'dots', 'guest umbrella'],
      ['sailboat', '#ffffff', '#ff2e63', 'toy sail in the puddle'],
    ],
  },
  {
    id: 'arcade', name: 'Arcade Pier', short: 'ARCADE', sign: 'PIXEL PIER', sub: 'one coin · endless rain',
    motif: 'arcade', vendor: 'cat', guest: 'owl',
    pal: { sky: ['#160b36', '#3a0ca3'], wall: '#2b1055', awn: ['#7209b7', '#00f5d4'], neon: '#f72585', neon2: '#4cc9f0', wood: '#3d1d6e', ground: '#1d1445', glow: '#b5179e' },
    diffs: [
      ['lantern', '#f72585', '#4cc9f0', 'lantern colour'], ['signTag', 'P', 'R', 'sign tag letter'],
      ['lantern', '#4cc9f0', '#ffd23f', 'lantern colour'], ['arcadeScreen', 'heart', 'star', 'cabinet screen'],
      ['medallion', 'star', 'bolt', 'awning medallion'], ['arcadeScreen', 'ghost', 'heart', 'cabinet screen'],
      ['ticket', '10', '99', 'prize ticket'], ['balloon', '#ffd23f', '#f72585', 'balloon colour'],
      ['key', '#ffd23f', '#4cc9f0', 'brass key'], ['ticket', '50', '05', 'prize ticket'],
      ['hatCat', '#f72585', '#4cc9f0', 'vendor hat'], ['mask', '#4cc9f0', '#ffd23f', 'festival mask'],
      ['paperBoat', '#4cc9f0', '#f72585', 'paper boat in the puddle'],
    ],
  },
  {
    id: 'tea', name: 'Tea House', short: 'TEA', sign: 'MOON TEA', sub: 'steam, ginger and quiet',
    motif: 'tea', vendor: 'owl', guest: 'frog',
    pal: { sky: ['#0d2b26', '#14532d'], wall: '#17453a', awn: ['#06d6a0', '#ffd23f'], neon: '#ffd23f', neon2: '#06d6a0', wood: '#24594a', ground: '#122e33', glow: '#ffe8a3' },
    diffs: [
      ['lantern', '#ffd23f', '#06d6a0', 'lantern colour'], ['signTag', 'M', 'N', 'sign tag letter'],
      ['lantern', '#06d6a0', '#ff8fab', 'lantern colour'], ['bell', '#ffd23f', '#ff2e63', 'bell ribbon'],
      ['medallion', 'moon', 'leaf', 'awning medallion'], ['kite', 4, 2, 'kite tail bows'],
      ['teapot', '#06d6a0', '#ffd23f', 'teapot colour'], ['cup', '#ffffff', '#ffd23f', 'cup colour'],
      ['flowerPot', '#ff8fab', '#ffffff', 'flower colour'], ['teapot', '#ffd23f', '#ff2e63', 'teapot colour'],
      ['hatOwl', '#ffd23f', '#06d6a0', 'vendor scarf'], ['umbrella', 'dots', 'plain', 'guest umbrella'],
      ['paperBoat', '#ffffff', '#06d6a0', 'paper boat in the puddle'],
    ],
  },
  {
    id: 'umbrella', name: 'Umbrella Repair', short: 'UMBRELLAS', sign: 'MEND & GO', sub: 'we fix what the rain breaks',
    motif: 'umbrellas', vendor: 'cat', guest: 'frog',
    pal: { sky: ['#1a1b4b', '#5f0f40'], wall: '#43184e', awn: ['#fb8b24', '#9a031e'], neon: '#00f5d4', neon2: '#fb8b24', wood: '#5e2b52', ground: '#201a4a', glow: '#ffd23f' },
    diffs: [
      ['umbrella', 'dots', 'stripes', 'hanging umbrella'], ['signTag', 'M', 'W', 'sign tag letter'],
      ['umbrella', 'stripes', 'plain', 'hanging umbrella'], ['flag', '#fb8b24', '#00f5d4', 'pennant colour'],
      ['medallion', 'drop', 'star', 'awning medallion'], ['bell', '#00f5d4', '#ffd23f', 'bell ribbon'],
      ['bottle', '#fb8b24', '#00c2ff', 'bottle label'], ['clock', 6, 12, 'wall clock hands'],
      ['key', '#00f5d4', '#ffd23f', 'brass key'], ['flowerPot', '#fb8b24', '#ff2e63', 'flower colour'],
      ['hatCat', '#fb8b24', '#00f5d4', 'vendor hat'], ['hatFrog', '#00f5d4', '#ffd23f', 'guest cap'],
      ['sailboat', '#fb8b24', '#00f5d4', 'toy sail in the puddle'],
    ],
  },
  {
    id: 'ferry', name: 'Ferry Dock', short: 'FERRY', sign: 'LAST FERRY', sub: 'tickets until the harbour bell',
    motif: 'ferry', vendor: 'frog', guest: 'owl',
    pal: { sky: ['#081c3a', '#124e78'], wall: '#123a5e', awn: ['#ffd23f', '#124e78'], neon: '#7bf1ff', neon2: '#ffd23f', wood: '#1d4e6b', ground: '#0c2a47', glow: '#ffe8a3' },
    diffs: [
      ['lantern', '#ffd23f', '#7bf1ff', 'lantern colour'], ['signTag', 'L', 'F', 'sign tag letter'],
      ['flag', '#ff2e63', '#ffd23f', 'pennant colour'], ['sailboat', '#ffffff', '#ffd23f', 'model sail'],
      ['medallion', 'wave', 'moon', 'awning medallion'], ['sailboat', '#ffd23f', '#ff2e63', 'model sail'],
      ['ticket', 'A1', 'B2', 'ferry ticket'], ['bottle', '#7bf1ff', '#ffd23f', 'bottle label'],
      ['shell', '#ffffff', '#ffd23f', 'shell colour'], ['ticket', '07', '70', 'ferry ticket'],
      ['hatFrog', '#7bf1ff', '#ffd23f', 'vendor cap'], ['mask', '#ffd23f', '#7bf1ff', 'festival mask'],
      ['paperBoat', '#ffffff', '#7bf1ff', 'paper boat in the puddle'],
    ],
  },
  {
    id: 'shrine', name: 'Rooftop Shrine Market', short: 'SHRINE', sign: 'SKY SHRINE', sub: 'wishes above the wet rooftops',
    motif: 'shrine', vendor: 'owl', guest: 'cat',
    pal: { sky: ['#240046', '#5a189a'], wall: '#3c096c', awn: ['#ff2e63', '#ffd23f'], neon: '#ffd23f', neon2: '#ff2e63', wood: '#4a1d6e', ground: '#241047', glow: '#ff9e00' },
    diffs: [
      ['lantern', '#ff2e63', '#ffd23f', 'lantern colour'], ['signTag', 'S', 'Z', 'sign tag letter'],
      ['lantern', '#ffd23f', '#00f5d4', 'lantern colour'], ['bell', '#ffd23f', '#ff2e63', 'bell ribbon'],
      ['medallion', 'sun', 'moon', 'awning medallion'], ['kite', 5, 3, 'kite tail bows'],
      ['flowerPot', '#ff2e63', '#ffffff', 'flower colour'], ['drum', '#ff2e63', '#ffd23f', 'festival drum'],
      ['key', '#ffd23f', '#ff2e63', 'brass key'], ['drum', '#9b5de5', '#00f5d4', 'festival drum'],
      ['hatOwl', '#ff2e63', '#ffd23f', 'vendor scarf'], ['hatCat', '#ffd23f', '#ff2e63', 'guest hat'],
      ['paperBoat', '#ffd23f', '#ff2e63', 'paper boat in the puddle'],
    ],
  },
];

export const LEVELS = RAW_LEVELS.map(makeLevel);
export const TOTAL_DIFFS = LEVELS.reduce((n, l) => n + l.diffs.length, 0);
