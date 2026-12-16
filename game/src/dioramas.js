// The seven glass dioramas and their ninety-one quiet lies.
//
// Each diorama is a painter function over the 560x470 panel space. It is
// painted twice from the same seed: once plain (the original) and once with
// a set of active lie ids (the twin). A lie is data — id, centre, radius,
// and the curator's label read aloud when found — and the painter checks
// `m('id')` at exactly that spot, so the twin differs only where it lies.
// Scatter is always generated in full before any lie decides what to draw,
// keeping the shared brushwork identical between the two cases.

import { GalleryRng } from './rng.js';
import {
  PW, PH, rgba, sky, glow, disc, ellipse, limb, ridge, stars, cloud,
  grain, speckle, vignette, leaf, frond, pine, acacia, grass, flower,
  rock, mushroom, birdMark, butterfly,
} from './paint.js';
import {
  toucan, parrot, monkey, camel, fox, giraffe, zebra, elephant, owl,
  deer, rabbit, puffin, goat, eagle,
} from './fauna.js';

function finish(ctx, rng, grainHex) {
  grain(ctx, rng, 130, grainHex, 0.05);
  grain(ctx, rng, 70, '#ffffff', 0.035);
  vignette(ctx, 0.34);
}

/* ------------------------------------------------------------------ */
/* I. The Toucan Conservatory — jungle canopy at first light           */
/* ------------------------------------------------------------------ */
function paintJungle(ctx, m) {
  const rng = new GalleryRng('menagerie-jungle');
  sky(ctx, [[0, '#6fb3a4'], [0.42, '#a8d3b4'], [0.72, '#e9dfae'], [1, '#cfe0b0']]);
  glow(ctx, 430, 86, 130, '#fff3c4', 0.75);
  disc(ctx, 430, 86, m('sun') ? 21 : 33, '#fff6d8');
  ridge(ctx, rng, 205, 34, rgba('#3d7a63', 0.55), false);
  ridge(ctx, rng, 262, 30, rgba('#2c5f4c', 0.75), false);
  // Waterfall threading down the far cliff, right side.
  const fallsW = m('falls') ? 17 : 30;
  ctx.fillStyle = rgba('#eaf6f2', 0.85);
  ctx.fillRect(486 - fallsW / 2, 168, fallsW, 212);
  ctx.fillStyle = rgba('#bfe0dc', 0.8);
  for (let i = 0; i < 5; i++) ctx.fillRect(474 + i * 7, 176 + (i % 3) * 22, 3, 150);
  ellipse(ctx, 486, 388, 42, 12, rgba('#eaf6f2', 0.7));
  rock(ctx, 452, 398, 70, 44, '#4a5d52', '#63796a');
  rock(ctx, 524, 404, 64, 52, '#42564a', '#5a7263');
  // Mist bands drifting between the canopy layers.
  cloud(ctx, 150, 238, 1.5, '#eef6e4', 0.32);
  cloud(ctx, 420, 292, 1.3, '#eef6e4', 0.26);
  // Upper branch, right, with the monkey and its prize.
  limb(ctx, [[566, 138], [470, 168], [384, 196]], 17, '#4a3826');
  limb(ctx, [[566, 132], [470, 160], [392, 186]], 6, '#6b5236');
  for (let i = 0; i < 6; i++) {
    leaf(ctx, 420 + i * 24, 176 - i * 6, 44, 13, -0.5 - i * 0.22, i % 2 ? '#2e6b4a' : '#3d8260', rgba('#1d4a32', 0.6));
  }
  monkey(ctx, 452, 184, 0.95, 1, {
    holding: m('holding') ? 'apple' : 'banana',
    tailCurl: m('tailcurl') ? -1 : 1,
  });
  // Parrot on a far twig, upper left.
  limb(ctx, [[-6, 176], [80, 158], [150, 166]], 9, '#4a3826');
  parrot(ctx, 96, 158, 0.82, 1, m('parrot') ? { body: '#c95d7a', wing: '#8a3a5e' } : {});
  leaf(ctx, 30, 150, 52, 15, -0.9, '#2e6b4a');
  leaf(ctx, 140, 158, 48, 14, -0.25, '#3d8260');
  // Hanging vine with heart leaves, centre.
  const vineEnd = m('vine') ? 138 : 214;
  limb(ctx, [[300, -6], [292, 70], [304, vineEnd]], 4.4, '#2c5f4c');
  for (let i = 0; i < 7; i++) {
    const vy = 26 + i * 27;
    if (vy > vineEnd - 8) break;
    leaf(ctx, 298, vy, 30, 11, i % 2 ? 0.5 : 2.6, i % 2 ? '#3d8260' : '#2e6b4a');
  }
  // Butterfly over the clearing.
  butterfly(ctx, 332, 148, 1, m('butterfly') ? '#9a6bc9' : '#4a90c9', '#f6e7c8', true);
  butterfly(ctx, 210, 108, 0.66, '#e8a13a', '#7a4a1a', false);
  // The great branch and the toucan, centre-left.
  limb(ctx, [[-14, 344], [150, 292], [336, 252]], 24, '#543f2a');
  limb(ctx, [[-14, 334], [150, 282], [330, 244]], 8, '#77593a');
  limb(ctx, [[120, 300], [84, 356]], 12, '#4a3826');
  // Bromeliad rosette on the branch.
  if (!m('bromeliad')) {
    for (let i = 0; i < 7; i++) leaf(ctx, 44, 306, 34, 9, -2.6 + i * 0.42, '#3d8260');
    flower(ctx, 44, 300, 11, '#e86a8a', '#f6e2a0');
  }
  // Toadstools sprouting by the toucan's feet.
  mushroom(ctx, 292, 264, 0.9, m('mushrooms') ? '#3a9a9a' : '#c93b4a', '#f6e7c8');
  mushroom(ctx, 318, 258, 0.62, m('mushrooms') ? '#2e7d8a' : '#a62e3e', '#f6e7c8');
  mushroom(ctx, 270, 270, 0.5, m('mushrooms') ? '#3a9a9a' : '#c93b4a', '#f6e7c8');
  toucan(ctx, 172, 278, 1.06, 1, {
    beakBand: m('beak') ? '#3a7d8a' : '#c93b4a',
    tailLong: m('tail'),
  });
  // Drifting spores in a shaft of light.
  const spores = [];
  for (let i = 0; i < 10; i++) spores.push([rng.range(208, 298), rng.range(330, 392)]);
  const sporeN = m('spores') ? 4 : 10;
  for (let i = 0; i < sporeN; i++) {
    glow(ctx, spores[i][0], spores[i][1], 13, '#ffe9a8', 0.5);
    disc(ctx, spores[i][0], spores[i][1], 2.4, '#fff3c4');
  }
  glow(ctx, 250, 300, 190, '#fff3c4', 0.16);
  // Foreground: orchid cluster, ferns, giant leaves framing the glass.
  ridge(ctx, rng, 438, 16, '#1d4a32', false);
  for (let i = 0; i < 12; i++) {
    const gx = rng.range(8, PW - 8);
    grass(ctx, rng, gx, 472, rng.range(0.9, 1.5), ['#2e6b4a', '#3d8260', '#57a06b']);
  }
  const orchids = [[34, 436], [62, 424], [88, 440], [50, 452], [76, 458]];
  const orchidN = m('orchids') ? 4 : 5;
  for (let i = 0; i < orchidN; i++) {
    limb(ctx, [[orchids[i][0], 470], [orchids[i][0], orchids[i][1] + 8]], 3, '#2e6b4a');
    flower(ctx, orchids[i][0], orchids[i][1], 12, i % 2 ? '#e86a8a' : '#f2f0e4', '#c93b6b');
  }
  leaf(ctx, -16, 486, 190, 52, -0.72, '#1d4a32', rgba('#57a06b', 0.5));
  leaf(ctx, 576, 490, 200, 56, Math.PI + 0.66, '#1d4a32', rgba('#57a06b', 0.5));
  leaf(ctx, 566, 452, 150, 40, Math.PI + 0.32, '#265c3e');
  if (m('leafhole')) {
    disc(ctx, 500, 428, 15, '#274d38');
    disc(ctx, 500, 428, 15, rgba('#0f2c1e', 0.55));
    ctx.strokeStyle = rgba('#57a06b', 0.8);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(500, 428, 15, 0, Math.PI * 2);
    ctx.stroke();
  }
  leaf(ctx, -10, -14, 170, 44, 0.62, '#265c3e');
  leaf(ctx, 570, -16, 180, 46, Math.PI - 0.58, '#265c3e');
  finish(ctx, rng, '#1d4a32');
}

/* ------------------------------------------------------------------ */
/* II. The Camel at the Well — desert oasis at dusk                    */
/* ------------------------------------------------------------------ */
function paintOasis(ctx, m) {
  const rng = new GalleryRng('menagerie-oasis');
  sky(ctx, [[0, '#5e3a5e'], [0.34, '#b8556b'], [0.58, '#e88a4f'], [0.78, '#f6c177'], [1, '#e8a65e']]);
  stars(ctx, rng, 46, 120, '#ffe9c9', false);
  const sunY = m('sun') ? 224 : 272;
  glow(ctx, 150, sunY, 150, '#ffd9a0', 0.8);
  disc(ctx, 150, sunY, 40, '#fff0c9');
  // Birds crossing the dusk.
  const flock = [[398, 66], [430, 52], [462, 64], [486, 44], [420, 88]];
  const flockN = m('birds') ? 3 : 5;
  for (let i = 0; i < flockN; i++) birdMark(ctx, flock[i][0], flock[i][1], 1, '#4a2c3a');
  // Layered dunes.
  ridge(ctx, rng, 296, 22, '#d98a4f', false);
  ridge(ctx, rng, 348, 20, '#c1733c', false);
  if (!m('shrub')) {
    for (let i = 0; i < 6; i++) leaf(ctx, 516, 322, 30, 8, -2.4 + i * 0.5, '#7a6a35');
    disc(ctx, 516, 316, 4, '#c95d7a');
  }
  // Oasis pond in the foreground sand.
  ridge(ctx, rng, 424, 14, '#a8642f', false);
  ellipse(ctx, 268, 434, 196, 30, '#3a7d8a');
  ellipse(ctx, 268, 430, 182, 25, '#57a0a8');
  ellipse(ctx, 196, 428, 60, 9, rgba('#ffd9a0', 0.55));
  for (let i = 0; i < 6; i++) {
    ctx.strokeStyle = rgba('#eaf6f2', 0.5);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(150 + i * 44, 438 + (i % 2) * 8, 17, 4, 0, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  const lilies = [[196, 430], [238, 442], [352, 436]];
  const lilyN = m('lilies') ? 2 : 3;
  for (let i = 0; i < lilyN; i++) {
    ellipse(ctx, lilies[i][0], lilies[i][1], 15, 6, '#3d8260');
    flower(ctx, lilies[i][0] + 6, lilies[i][1] - 4, 6.4, '#f2c9d4', '#e8b23a');
  }
  // Palms framing the water.
  function palm(x, y, topX, topY, fronds, skip) {
    limb(ctx, [[x, y], [(x + topX) / 2 + 12, (y + topY) / 2], [topX, topY]], 15, '#7a5230');
    limb(ctx, [[x - 4, y], [(x + topX) / 2 + 8, (y + topY) / 2], [topX - 3, topY]], 5, '#9a6f42');
    for (let i = 0; i < fronds; i++) {
      if (skip && i === 2) continue;
      const ang = -2.85 + (i / (fronds - 1)) * 2.6;
      frond(ctx, topX, topY, 96, ang, i % 2 ? '#2e6b4a' : '#3d8260', 34);
    }
    disc(ctx, topX - 8, topY + 10, 8, '#8a5a2e');
    disc(ctx, topX + 9, topY + 12, 7, '#7a4a24');
  }
  palm(92, 404, 72, 186, 8, m('frond'));
  palm(498, 396, 512, 224, 7, false);
  // Striped tent, right, with its lantern.
  ctx.fillStyle = '#e8dcc4';
  ctx.beginPath();
  ctx.moveTo(398, 398);
  ctx.lineTo(462, 292);
  ctx.lineTo(528, 398);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = m('tentstripe') ? '#3a7d8a' : '#a63d50';
  ctx.beginPath();
  ctx.moveTo(430, 398);
  ctx.lineTo(462, 292);
  ctx.lineTo(496, 398);
  ctx.lineTo(472, 398);
  ctx.lineTo(462, 330);
  ctx.lineTo(452, 398);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2430';
  ctx.beginPath();
  ctx.moveTo(446, 398);
  ctx.lineTo(462, 344);
  ctx.lineTo(480, 398);
  ctx.closePath();
  ctx.fill();
  limb(ctx, [[462, 292], [462, 268]], 4, '#7a5230');
  ctx.fillStyle = '#e8b23a';
  ctx.beginPath();
  ctx.moveTo(462, 268);
  ctx.lineTo(486, 274);
  ctx.lineTo(462, 282);
  ctx.closePath();
  ctx.fill();
  // Lantern on a pole by the tent door.
  limb(ctx, [[414, 402], [414, 322], [428, 322]], 4.4, '#4a3826');
  if (!m('lantern')) glow(ctx, 428, 340, 52, '#ffca7a', 0.75);
  ctx.fillStyle = '#4a3826';
  ctx.fillRect(419, 324, 18, 6);
  ctx.fillRect(419, 352, 18, 5);
  ellipse(ctx, 428, 341, 8, 11, m('lantern') ? '#8a97a3' : '#ffd98a');
  // Clay jars by the water's edge.
  const jars = [[138, 400, 1], [164, 406, 0.78], [118, 408, 0.62]];
  const jarN = m('jars') ? 2 : 3;
  for (let i = 0; i < jarN; i++) {
    const [jx, jy, js] = jars[i];
    ellipse(ctx, jx, jy - 16 * js, 15 * js, 19 * js, i % 2 ? '#b8553a' : '#c96a42');
    ctx.fillStyle = '#8a3f28';
    ctx.fillRect(jx - 7 * js, jy - 40 * js, 14 * js, 9 * js);
    ctx.strokeStyle = '#e8c87a';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(jx, jy - 20 * js, 14 * js, 6 * js, 0, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }
  // Cactus with its one brave flower, foreground left.
  limb(ctx, [[46, 452], [46, 376]], 21, '#3d7a52');
  limb(ctx, [[46, 414], [24, 414], [24, 388]], 13, '#3d7a52');
  limb(ctx, [[46, 428], [68, 428], [68, 402]], 13, '#35704a');
  for (let i = 0; i < 5; i++) disc(ctx, 40 + (i % 2) * 11, 392 + i * 13, 1.7, '#e8f0d8');
  if (!m('cactusflower')) flower(ctx, 46, 366, 11, '#e86a8a', '#f6e2a0');
  // The camel, patient as porcelain.
  camel(ctx, 268, 398, 1.04, 1, {
    blanketPattern: !m('blanket'),
    bell: !m('bell'),
    earTuft: m('eartuft'),
    tailTuft: m('tailtuft') ? '#e8dcc4' : '#6b4423',
  });
  // Footprints and dry grass in the sand.
  for (let i = 0; i < 6; i++) ellipse(ctx, 120 + i * 34, 414 + (i % 2) * 7, 7, 3.4, rgba('#7a4a24', 0.5), 0.2);
  for (let i = 0; i < 8; i++) {
    const gx = rng.range(16, PW - 16);
    grass(ctx, rng, gx, 470, rng.range(0.7, 1.1), ['#b98a4a', '#d9a65e', '#8a6a35']);
  }
  speckle(ctx, rng, 90, '#ffe9c9', 0.25, 380, 468);
  finish(ctx, rng, '#7a3a2e');
}

/* ------------------------------------------------------------------ */
/* III. The Fox Beneath the Aurora — arctic night                       */
/* ------------------------------------------------------------------ */
function paintArctic(ctx, m) {
  const rng = new GalleryRng('menagerie-arctic');
  sky(ctx, [[0, '#0a1730'], [0.45, '#173457'], [0.75, '#2e5a6b'], [1, '#3d7268']]);
  stars(ctx, rng, 130, 250, '#eaf2ff', true);
  if (!m('brightstar')) {
    glow(ctx, 96, 70, 26, '#cfe4ff', 0.8);
    disc(ctx, 96, 70, 3.4, '#ffffff');
    ctx.strokeStyle = rgba('#ffffff', 0.85);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(80, 70); ctx.lineTo(112, 70);
    ctx.moveTo(96, 54); ctx.lineTo(96, 86);
    ctx.stroke();
  }
  // Aurora ribbons: three translucent curtains.
  const bands = [
    { y: 58, c: '#57e6a9', a: 0.34 },
    { y: 92, c: m('aurora') ? '#e86ac9' : '#3ac9c0', a: 0.3 },
    { y: 128, c: '#7a6be0', a: 0.22 },
  ];
  for (const b of bands) {
    ctx.fillStyle = rgba(b.c, b.a);
    ctx.beginPath();
    ctx.moveTo(-10, b.y + 26);
    ctx.bezierCurveTo(140, b.y - 34, 300, b.y + 40, 570, b.y - 18);
    ctx.lineTo(570, b.y + 22);
    ctx.bezierCurveTo(320, b.y + 74, 150, b.y + 8, -10, b.y + 62);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rgba(b.c, 0.5);
    ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      const x = 30 + i * 62;
      const y = b.y + Math.sin(i * 1.3) * 16;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 6, y + 34);
      ctx.stroke();
    }
  }
  // Moon with its craters.
  glow(ctx, 472, 74, 84, '#dfeaff', 0.55);
  disc(ctx, 472, 74, 27, '#f2f0e0');
  disc(ctx, 462, 66, 5.4, '#d8d4bc');
  disc(ctx, 482, 84, 4, '#d8d4bc');
  if (m('moon')) disc(ctx, 478, 60, 6.4, '#cfc9ae');
  // Far peaks and snowfields.
  ridge(ctx, rng, 252, 42, '#33506e', true);
  speckle(ctx, rng, 60, '#eaf2ff', 0.5, 206, 300);
  ridge(ctx, rng, 330, 20, '#c9d9e8', false);
  // A lone reindeer on the far hill.
  if (!m('reindeer')) {
    ctx.save();
    ctx.globalAlpha = 0.85;
    deer(ctx, 398, 322, 0.3, -1, { spotCount: 0, antlerPoints: 2 });
    ctx.restore();
  }
  ridge(ctx, rng, 398, 16, '#e6eef6', false);
  // Pines with snow shelves; an owl keeps watch from the right one.
  pine(ctx, 58, 386, 1.12, '#1d3a34', m('pinesnow') ? null : '#eef4fa');
  pine(ctx, 122, 402, 0.86, '#24443c', '#eef4fa');
  pine(ctx, 504, 392, 1.02, '#1d3a34', '#eef4fa');
  limb(ctx, [[504, 300], [462, 284]], 7, '#3a2a1c');
  owl(ctx, 478, 288, 0.52, -1, { wink: m('owlwink'), chestSpots: 3 });
  // Igloo with a lamplit window.
  ellipse(ctx, 448, 408, 62, 46, '#eef4fa');
  ellipse(ctx, 448, 408, 62, 46, rgba('#b9cddd', 0.35));
  ctx.strokeStyle = rgba('#9ab4cc', 0.8);
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(448, 408, 62 - i * 4, 20 + i * 12, 0, Math.PI + 0.25, -0.25);
    ctx.stroke();
  }
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(448 + i * 24, 368 + Math.abs(i) * 8);
    ctx.lineTo(448 + i * 27, 406);
    ctx.stroke();
  }
  ellipse(ctx, 448, 408, 17, 21, '#7d97b0');
  ellipse(ctx, 448, 410, 12, 16, '#33506e');
  if (!m('igloowindow')) glow(ctx, 416, 384, 30, '#ffca7a', 0.8);
  ctx.fillStyle = m('igloowindow') ? '#5e7a94' : '#ffd98a';
  ctx.fillRect(408, 376, 15, 15);
  ctx.strokeStyle = '#7d97b0';
  ctx.strokeRect(408, 376, 15, 15);
  // The fox and her cub in its scarf.
  fox(ctx, 262, 414, 1.14, 1, {
    tailTip: m('tailtip') ? '#f2ede2' : '#8fa3b5',
    earPink: !m('foxear'),
  });
  fox(ctx, 162, 424, 0.6, 1, { scarf: m('scarf') ? '#3a9a9a' : '#c93b4a', tailTip: '#8fa3b5' });
  // Footprints wandering in from the left.
  const prints = [];
  for (let i = 0; i < 7; i++) prints.push([26 + i * 17, 436 - i * 2 + (i % 2) * 6]);
  const printN = m('footprints') ? 4 : 7;
  for (let i = 0; i < printN; i++) ellipse(ctx, prints[i][0], prints[i][1], 6, 3.6, rgba('#9ab4cc', 0.65), 0.3);
  // Ice crystals, foreground left.
  const crystals = [[58, 452, 34], [84, 458, 46], [110, 454, 30], [96, 462, 22]];
  const crystalN = m('crystals') ? 3 : 4;
  for (let i = 0; i < crystalN; i++) {
    const [cx, cy, ch] = crystals[i];
    ctx.fillStyle = rgba('#a8d4e8', 0.9);
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy);
    ctx.lineTo(cx, cy - ch);
    ctx.lineTo(cx + 10, cy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = rgba('#eaf6ff', 0.85);
    ctx.beginPath();
    ctx.moveTo(cx, cy - ch);
    ctx.lineTo(cx + 10, cy);
    ctx.lineTo(cx, cy);
    ctx.closePath();
    ctx.fill();
  }
  // Frozen lake sheen with its crack.
  ellipse(ctx, 320, 452, 170, 17, rgba('#a8c8e0', 0.55));
  ctx.strokeStyle = rgba('#ffffff', 0.75);
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(268, 452);
  ctx.lineTo(306, 446);
  ctx.lineTo(338, 454);
  ctx.lineTo(376, 448);
  ctx.stroke();
  if (m('lakecrack')) {
    ctx.beginPath();
    ctx.moveTo(338, 454);
    ctx.lineTo(352, 464);
    ctx.lineTo(384, 464);
    ctx.stroke();
  }
  speckle(ctx, rng, 110, '#ffffff', 0.5, 330, 468);
  finish(ctx, rng, '#33506e');
}

/* ------------------------------------------------------------------ */
/* IV. The Giraffe at Dusk — savanna sundown                           */
/* ------------------------------------------------------------------ */
const GIRAFFE_SPOTS = [
  [-52, -186, 15], [-24, -204, 13], [6, -192, 16], [34, -206, 12],
  [-40, -156, 12], [-8, -164, 14], [26, -158, 11], [52, -180, 10],
  [66, -252, 10], [80, -300, 9], [92, -332, 7], [-62, -140, 9],
];

function paintSavanna(ctx, m) {
  const rng = new GalleryRng('menagerie-savanna');
  sky(ctx, [[0, '#4a2c52'], [0.36, '#a64a5e'], [0.62, '#e2703a'], [0.82, '#f6b25e'], [1, '#e8a65e']]);
  glow(ctx, 280, 316, 210, '#ffd9a0', 0.85);
  disc(ctx, 280, 316, 88, '#fff0c9');
  disc(ctx, 280, 316, 88, rgba('#f6b25e', 0.35));
  if (!m('suncloud')) {
    cloud(ctx, 322, 288, 1.35, '#7a3a4e', 0.82, '#5e2c3e');
    cloud(ctx, 238, 306, 1.05, '#8a4456', 0.75);
  }
  cloud(ctx, 96, 92, 1.1, '#6b3a5e', 0.7, '#522c48');
  cloud(ctx, 468, 70, 0.95, '#6b3a5e', 0.65);
  const flock = [[86, 150], [118, 134], [150, 146], [176, 126], [104, 172], [142, 168]];
  const flockN = m('flock') ? 4 : 6;
  for (let i = 0; i < flockN; i++) birdMark(ctx, flock[i][0], flock[i][1], 0.95, '#3a2438');
  ridge(ctx, rng, 344, 18, '#8a4a4a', false);
  // Elephant on the far shore, silhouetted against the sun.
  elephant(ctx, 168, 368, 0.46, 1, { tusk: !m('tusk'), color: '#5e3a44', earColor: '#4a2c38' });
  // A second giraffe, far off, right.
  if (!m('fargiraffe')) {
    ctx.save();
    ctx.globalAlpha = 0.8;
    giraffe(ctx, 516, 372, 0.3, -1, { spots: GIRAFFE_SPOTS.slice(0, 6), lashes: false });
    ctx.restore();
  }
  ridge(ctx, rng, 398, 14, '#b96a38', false);
  // Acacias, near and far; a weaver nest hangs in the near one.
  acacia(ctx, 486, 396, 0.66, '#4a2c1c', '#5e4a26', '#7a6232');
  acacia(ctx, 108, 414, 1.02, '#4a2c1c', '#6b5426', '#8a6f36');
  if (!m('nest')) {
    limb(ctx, [[62, 292], [62, 306]], 3, '#4a2c1c');
    ellipse(ctx, 62, 318, 13, 16, '#c9a65e');
    ellipse(ctx, 62, 322, 8, 10, '#a8843f');
    disc(ctx, 62, 316, 4.4, '#4a2c1c');
  }
  birdMark(ctx, 140, 278, 0.8, '#3a2438');
  // The giraffe herself, centre stage.
  const spots = m('spot') ? GIRAFFE_SPOTS.filter((_, i) => i !== 5) : GIRAFFE_SPOTS;
  giraffe(ctx, 282, 444, 0.78, 1, {
    spots,
    ossiconeTuft: m('ossicone') ? '#e8dcc4' : '#6b4423',
    tailTuft: m('tailtuft') ? '#f2e3c2' : '#6b4423',
    lashes: !m('lashes'),
  });
  // Zebra grazing right.
  zebra(ctx, 452, 440, 0.7, -1, { stripeCount: m('stripes') ? 5 : 7 });
  // Termite mound with its doorway, foreground left.
  ctx.fillStyle = '#9a5a34';
  ctx.beginPath();
  ctx.moveTo(28, 470);
  ctx.quadraticCurveTo(44, 404, 72, 402);
  ctx.quadraticCurveTo(100, 404, 114, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b96a38';
  ctx.beginPath();
  ctx.moveTo(52, 470);
  ctx.quadraticCurveTo(60, 420, 72, 402);
  ctx.quadraticCurveTo(84, 420, 90, 470);
  ctx.closePath();
  ctx.fill();
  if (!m('moundhole')) ellipse(ctx, 72, 442, 10, 15, '#4a2c1c');
  // Watering hole catching the last light.
  ellipse(ctx, 436, 458, 86, 13, '#7a4a52');
  ellipse(ctx, 436, 456, 74, 10, '#c97a5e');
  ellipse(ctx, 420, 455, 30, 4.4, rgba('#ffd9a0', 0.8));
  if (!m('ripple')) {
    ctx.strokeStyle = rgba('#ffe9c9', 0.85);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(462, 457, 18, 4.6, 0, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(462, 457, 28, 6.4, 0, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }
  // Foreground grass and its small brave flowers.
  for (let i = 0; i < 16; i++) {
    const gx = rng.range(8, PW - 8);
    grass(ctx, rng, gx, 472, rng.range(0.9, 1.6), ['#8a5426', '#a86a32', '#c98a4a']);
  }
  const blooms = [[188, 456], [210, 462], [232, 454], [200, 466], [222, 466]];
  for (let i = 0; i < blooms.length; i++) {
    flower(ctx, blooms[i][0], blooms[i][1], 6.4, m('flowers') ? '#e86ac9' : '#f6f0dc', '#e8b23a');
  }
  speckle(ctx, rng, 70, '#ffd9a0', 0.3, 400, 468);
  finish(ctx, rng, '#5e2c3e');
}

/* ------------------------------------------------------------------ */
/* V. The Owl's Midnight Court — deep forest                           */
/* ------------------------------------------------------------------ */
function paintForest(ctx, m) {
  const rng = new GalleryRng('menagerie-forest');
  sky(ctx, [[0, '#0c1e30'], [0.5, '#16324a'], [0.8, '#1d4250'], [1, '#24483e']]);
  stars(ctx, rng, 90, 200, '#dfeaff', true);
  // Moon: crescent in the original, fuller in the twin.
  glow(ctx, 468, 78, 96, '#cfe4ff', 0.5);
  disc(ctx, 468, 78, 30, '#f2f0dc');
  disc(ctx, 458, 70, 4.6, '#d8d4bc');
  disc(ctx, 478, 88, 3.6, '#d8d4bc');
  if (!m('moon')) disc(ctx, 452, 70, 26, '#12283e');
  ridge(ctx, rng, 306, 36, '#16302a', true);
  ridge(ctx, rng, 392, 18, '#1d3a2c', false);
  // Canopy silhouettes crowding the top corners.
  for (let i = 0; i < 9; i++) {
    ellipse(ctx, -20 + i * 34, 6 + (i % 3) * 16, 44, 30, '#0f2c22');
    ellipse(ctx, PW + 20 - i * 34, 2 + (i % 4) * 14, 46, 30, '#0f2c22');
  }
  // The great oak, centre-left.
  limb(ctx, [[196, 472], [206, 340], [214, 210]], 44, '#3a2a1e');
  limb(ctx, [[190, 472], [200, 340], [208, 216]], 14, '#543f2c');
  limb(ctx, [[214, 236], [292, 196], [368, 188]], 17, '#3a2a1e');
  limb(ctx, [[212, 268], [140, 224], [76, 226]], 14, '#3a2a1e');
  limb(ctx, [[214, 210], [252, 140], [300, 104]], 12, '#3a2a1e');
  for (let i = 0; i < 7; i++) {
    const lx = 120 + i * 52;
    ellipse(ctx, lx, 96 + (i % 3) * 26, 52, 30, i % 2 ? '#1d4634' : '#26573f');
  }
  ellipse(ctx, 210, 66, 84, 36, '#26573f');
  // A heart carved in the bark — only the twin confesses to it.
  if (m('heart')) {
    ctx.fillStyle = '#c9a87a';
    ctx.beginPath();
    ctx.moveTo(208, 356);
    ctx.bezierCurveTo(188, 334, 196, 316, 208, 328);
    ctx.bezierCurveTo(220, 316, 228, 334, 208, 356);
    ctx.fill();
    ctx.strokeStyle = '#8a6a44';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // Lantern hanging from the left bough.
  limb(ctx, [[120, 224], [120, 252]], 3.4, '#2c2118');
  if (!m('lantern')) glow(ctx, 120, 272, 58, '#ffca7a', 0.8);
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(108, 252, 24, 7);
  ctx.fillRect(108, 288, 24, 6);
  ellipse(ctx, 120, 273, 10, 14, m('lantern') ? '#6b7d8a' : '#ffd98a');
  // The owl presiding.
  owl(ctx, 302, 196, 0.95, 1, {
    wink: m('wink'),
    chestSpots: m('chest') ? 2 : 4,
    earTufts: !m('tufts'),
  });
  // Deer at the clearing's edge.
  deer(ctx, 424, 438, 0.82, -1, {
    antlerPoints: m('antlers') ? 2 : 3,
    spotCount: m('deerspots') ? 4 : 7,
  });
  // Rabbit, foreground left.
  rabbit(ctx, 106, 456, 0.82, 1, { flopEar: m('rabbitear') });
  // Glowing toadstool ring.
  glow(ctx, 66, 414, 62, m('mushrooms') ? '#ffca7a' : '#57e6c9', 0.4);
  mushroom(ctx, 48, 428, 1, m('mushrooms') ? '#d98a3a' : '#2e8a7d', '#eaf6f2');
  mushroom(ctx, 78, 434, 0.74, m('mushrooms') ? '#c9732e' : '#25705f', '#eaf6f2');
  mushroom(ctx, 64, 420, 0.56, m('mushrooms') ? '#d98a3a' : '#2e8a7d', '#eaf6f2');
  // Fireflies, thickest around the court's centre.
  const flies = [];
  for (let i = 0; i < 9; i++) flies.push([rng.range(216, 292), rng.range(300, 362)]);
  const flyN = m('fireflies') ? 3 : 9;
  for (let i = 0; i < flyN; i++) {
    glow(ctx, flies[i][0], flies[i][1], 14, '#ffe98a', 0.65);
    disc(ctx, flies[i][0], flies[i][1], 2.6, '#fff6c9');
  }
  const stray = [];
  for (let i = 0; i < 14; i++) stray.push(rng.scatter(30, 180, PW - 60, 240));
  for (const [fx, fy] of stray) {
    glow(ctx, fx, fy, 9, '#ffe98a', 0.4);
    disc(ctx, fx, fy, 1.9, '#fff6c9');
  }
  // Stream across the foreground, catching moonlight.
  ctx.fillStyle = '#1d4256';
  ctx.fillRect(0, 444, PW, 26);
  ctx.fillStyle = rgba('#57a0b8', 0.5);
  ctx.fillRect(0, 444, PW, 5);
  const sparkles = [];
  for (let i = 0; i < 8; i++) sparkles.push([rng.range(118, 196), rng.range(448, 464)]);
  const sparkN = m('stream') ? 2 : 8;
  ctx.strokeStyle = rgba('#dfeaff', 0.9);
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  for (let i = 0; i < sparkN; i++) {
    ctx.beginPath();
    ctx.moveTo(sparkles[i][0] - 8, sparkles[i][1]);
    ctx.lineTo(sparkles[i][0] + 8, sparkles[i][1]);
    ctx.stroke();
  }
  for (let i = 0; i < 12; i++) {
    const sx = rng.range(230, PW - 20);
    const sy = rng.range(448, 466);
    ctx.strokeStyle = rgba('#dfeaff', 0.45);
    ctx.beginPath();
    ctx.moveTo(sx - 7, sy);
    ctx.lineTo(sx + 7, sy);
    ctx.stroke();
  }
  // Cairn of balanced stones, right foreground.
  const stones = [[516, 452, 30, 13], [516, 440, 24, 11], [516, 430, 18, 10], [516, 421, 12, 9]];
  const stoneN = m('cairn') ? 3 : 4;
  for (let i = 0; i < stoneN; i++) {
    ellipse(ctx, stones[i][0], stones[i][1], stones[i][2] / 2, stones[i][3] / 2, i % 2 ? '#5e6b72' : '#76838a');
  }
  // Ferns framing the floor.
  for (let i = 0; i < 5; i++) frond(ctx, 14, 472, 92, -1.25 + i * 0.34, '#1d4634', 16);
  for (let i = 0; i < 5; i++) frond(ctx, 548, 472, 96, -1.95 + i * 0.34, '#1d4634', 16);
  for (let i = 0; i < 10; i++) {
    const gx = rng.range(10, PW - 10);
    grass(ctx, rng, gx, 448, rng.range(0.7, 1.1), ['#26573f', '#2e6b4a', '#3d8260']);
  }
  finish(ctx, rng, '#0f2c22');
}

/* ------------------------------------------------------------------ */
/* VI. The Puffins of Gull Rock — coastal lighthouse                    */
/* ------------------------------------------------------------------ */
function paintCoast(ctx, m) {
  const rng = new GalleryRng('menagerie-coast');
  sky(ctx, [[0, '#7fb8cc'], [0.4, '#b8dcd2'], [0.68, '#f2dfae'], [1, '#f6e3ba']]);
  glow(ctx, 92, 84, 110, '#fff3c4', 0.8);
  disc(ctx, 92, 84, 29, '#fff6d8');
  cloud(ctx, 240, 66, 1.05, '#fdfaf0', 0.9, rgba('#b8cdd2', 0.8));
  cloud(ctx, 428, 48, 0.8, '#fdfaf0', 0.85);
  const gulls = [[168, 104], [196, 88], [224, 106], [182, 128], [240, 82]];
  const gullN = m('gulls') ? 3 : 5;
  for (let i = 0; i < gullN; i++) {
    birdMark(ctx, gulls[i][0], gulls[i][1], 1.05, '#4a5d66');
    ellipse(ctx, gulls[i][0], gulls[i][1] + 3, 7, 3.4, '#fdfaf0');
  }
  // Sea.
  const sea = ctx.createLinearGradient(0, 248, 0, 420);
  sea.addColorStop(0, '#57a0a8');
  sea.addColorStop(0.5, '#3a7d8a');
  sea.addColorStop(1, '#2c6474');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 248, PW, 172);
  ellipse(ctx, 110, 300, 90, 12, rgba('#fff3c4', 0.4));
  for (let i = 0; i < 22; i++) {
    const wx = rng.range(10, PW - 40);
    const wy = rng.range(262, 404);
    ctx.strokeStyle = rgba('#eaf6f2', rng.range(0.25, 0.6));
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + 16, wy - 5, wx + 34, wy);
    ctx.stroke();
  }
  // A foam crest that the twin smooths away.
  if (!m('foam')) {
    ctx.strokeStyle = rgba('#ffffff', 0.95);
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(96, 338);
    ctx.quadraticCurveTo(130, 324, 164, 338);
    ctx.quadraticCurveTo(186, 346, 206, 338);
    ctx.stroke();
    for (let i = 0; i < 6; i++) disc(ctx, 108 + i * 18, 332 + (i % 2) * 6, 3.4, '#ffffff');
  }
  // Sailboat making for harbour.
  limb(ctx, [[172, 278], [172, 206]], 4.4, '#5b4028');
  ctx.fillStyle = '#fdfaf0';
  ctx.beginPath();
  ctx.moveTo(176, 210);
  ctx.quadraticCurveTo(206, 238, 202, 272);
  ctx.lineTo(176, 272);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = m('sail') ? '#3a7d8a' : '#c93b4a';
  ctx.beginPath();
  ctx.moveTo(176, 238);
  ctx.quadraticCurveTo(194, 254, 200, 272);
  ctx.lineTo(176, 272);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2e3c2';
  ctx.beginPath();
  ctx.moveTo(168, 218);
  ctx.quadraticCurveTo(142, 244, 146, 272);
  ctx.lineTo(168, 272);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a3a2e';
  ctx.beginPath();
  ctx.moveTo(132, 278);
  ctx.lineTo(214, 278);
  ctx.lineTo(198, 296);
  ctx.lineTo(148, 296);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, 172, 302, 44, 5, rgba('#eaf6f2', 0.55));
  // Buoy bobbing centre-sea.
  ellipse(ctx, 330, 362, 20, 5, rgba('#eaf6f2', 0.6));
  ctx.fillStyle = m('buoy') ? '#e8b23a' : '#c93b4a';
  ctx.beginPath();
  ctx.moveTo(318, 360);
  ctx.lineTo(330, 330);
  ctx.lineTo(342, 360);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fdfaf0';
  ctx.fillRect(323, 346, 14, 6);
  disc(ctx, 330, 326, 4.4, m('buoy') ? '#c93b4a' : '#e8b23a');
  // Lighthouse rock and tower, right.
  rock(ctx, 452, 470, 190, 96, '#5e564e', '#7d7468');
  rock(ctx, 392, 470, 110, 58, '#544c44', '#6e6458');
  for (let i = 0; i < 7; i++) {
    const gx = 386 + i * 20;
    grass(ctx, rng, gx, 404 - Math.abs(i - 3) * 4, 0.8, ['#57a06b', '#3d8260']);
  }
  const blooms = [[378, 420], [398, 414], [418, 422], [388, 432], [408, 434]];
  for (let i = 0; i < blooms.length; i++) {
    flower(ctx, blooms[i][0], blooms[i][1], 6.2, m('cliffflowers') ? '#9a6bc9' : '#e86a8a', '#f6e2a0');
  }
  // Tower: tapering, banded.
  const tower = [[426, 398], [434, 218], [470, 218], [478, 398]];
  ctx.fillStyle = '#fdfaf0';
  ctx.beginPath();
  ctx.moveTo(tower[0][0], tower[0][1]);
  for (let i = 1; i < 4; i++) ctx.lineTo(tower[i][0], tower[i][1]);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(tower[0][0], tower[0][1]);
  for (let i = 1; i < 4; i++) ctx.lineTo(tower[i][0], tower[i][1]);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = m('stripe') ? '#3a7d8a' : '#c93b4a';
  ctx.fillRect(420, 252, 64, 34);
  ctx.fillRect(420, 322, 64, 36);
  ctx.fillStyle = rgba('#8a97a3', 0.35);
  ctx.fillRect(462, 218, 16, 180);
  ctx.restore();
  ctx.fillStyle = '#4a3826';
  ctx.beginPath();
  ctx.moveTo(444, 398);
  ctx.lineTo(444, 368);
  ctx.quadraticCurveTo(452, 358, 460, 368);
  ctx.lineTo(460, 398);
  ctx.closePath();
  ctx.fill();
  if (!m('window')) glow(ctx, 452, 304, 26, '#ffca7a', 0.75);
  ctx.fillStyle = m('window') ? '#33506e' : '#ffd98a';
  ctx.fillRect(445, 296, 14, 17);
  ctx.strokeStyle = '#4a3826';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(445, 296, 14, 17);
  // Gallery, lamp room, roof and flag.
  ctx.fillStyle = '#3a3f47';
  ctx.fillRect(424, 210, 56, 9);
  for (let i = 0; i < 7; i++) ctx.fillRect(428 + i * 8, 196, 3, 14);
  if (!m('lamp')) glow(ctx, 452, 188, 64, '#ffe9a8', 0.85);
  ctx.fillStyle = m('lamp') ? '#8a97a3' : '#ffe9a8';
  ctx.fillRect(436, 172, 32, 32);
  ctx.strokeStyle = '#3a3f47';
  ctx.lineWidth = 3;
  ctx.strokeRect(436, 172, 32, 32);
  ctx.beginPath();
  ctx.moveTo(452, 172);
  ctx.lineTo(452, 204);
  ctx.stroke();
  ctx.fillStyle = '#c93b4a';
  ctx.beginPath();
  ctx.moveTo(430, 172);
  ctx.lineTo(452, 146);
  ctx.lineTo(474, 172);
  ctx.closePath();
  ctx.fill();
  limb(ctx, [[452, 146], [452, 124]], 3.4, '#3a3f47');
  ctx.fillStyle = m('flag') ? '#3a7d8a' : '#e8b23a';
  ctx.beginPath();
  ctx.moveTo(452, 124);
  ctx.quadraticCurveTo(470, 128, 480, 124);
  ctx.quadraticCurveTo(470, 136, 452, 138);
  ctx.closePath();
  ctx.fill();
  // Foreground rock shelf and the puffin family.
  rock(ctx, 170, 478, 380, 66, '#6e6458', '#8a7f70');
  rock(ctx, 60, 478, 150, 44, '#5e564e', '#7d7468');
  for (let i = 0; i < 8; i++) {
    const gx = rng.range(16, 360);
    grass(ctx, rng, gx, 438 + rng.range(0, 14), rng.range(0.6, 1), ['#57a06b', '#3d8260', '#7ab87f']);
  }
  // Starfish stranded on the shelf.
  ctx.save();
  ctx.translate(70, 452);
  ctx.rotate(0.4);
  ctx.fillStyle = m('starfish') ? '#9a6bc9' : '#e88a3a';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ellipse(ctx, Math.cos(a) * 11, Math.sin(a) * 11, 12, 5.4, m('starfish') ? '#9a6bc9' : '#e88a3a', a);
  }
  disc(ctx, 0, 0, 7, m('starfish') ? '#7d52a8' : '#c96a2e');
  ctx.restore();
  puffin(ctx, 152, 450, 0.96, 1, { beakBand: m('beakband') ? '#c93b4a' : '#f2c94c' });
  puffin(ctx, 252, 458, 0.8, -1, { eyePatch: m('eyepatch') ? '#3a7d8a' : '#c93b4a' });
  if (!m('chick')) {
    puffin(ctx, 332, 462, 0.5, 1, { cheek: '#b9c0c7', beakBand: '#8a97a3', eyePatch: '#8a97a3' });
  }
  finish(ctx, rng, '#2c6474');
}

/* ------------------------------------------------------------------ */
/* VII. The Goats of the High Pine — alpine ledge                      */
/* ------------------------------------------------------------------ */
function paintAlpine(ctx, m) {
  const rng = new GalleryRng('menagerie-alpine');
  sky(ctx, [[0, '#8ab4d4'], [0.45, '#c4dcea'], [0.75, '#f2e3ba'], [1, '#e8d9ae']]);
  glow(ctx, 84, 76, 104, '#fff3c4', 0.8);
  disc(ctx, 84, 76, 27, '#fff6d8');
  cloud(ctx, 190, 62, 0.95, '#fdfaf0', 0.9, rgba('#a8c0cc', 0.8));
  cloud(ctx, 470, 54, 0.8, '#fdfaf0', 0.85);
  // Three great peaks with snow caps.
  const peaks = [[120, 268, 96, 150], [332, 282, 150, 196], [500, 272, 110, 158]];
  for (let i = 0; i < peaks.length; i++) {
    const [px, py, pw2, ph2] = peaks[i];
    ctx.fillStyle = i === 1 ? '#6e8296' : '#7d93a8';
    ctx.beginPath();
    ctx.moveTo(px - pw2, py);
    ctx.lineTo(px - pw2 * 0.3, py - ph2 * 0.62);
    ctx.lineTo(px, py - ph2);
    ctx.lineTo(px + pw2 * 0.42, py - ph2 * 0.55);
    ctx.lineTo(px + pw2, py);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = rgba('#4a5d6e', 0.45);
    ctx.beginPath();
    ctx.moveTo(px, py - ph2);
    ctx.lineTo(px + pw2 * 0.42, py - ph2 * 0.55);
    ctx.lineTo(px + pw2, py);
    ctx.lineTo(px + pw2 * 0.2, py);
    ctx.closePath();
    ctx.fill();
    // Snow cap with a dripping edge; the middle peak's cap shrinks in the twin.
    const capT = i === 1 && m('snowcap') ? 0.2 : 0.34;
    const capY = py - ph2 + ph2 * capT;
    ctx.fillStyle = '#f6fafc';
    ctx.beginPath();
    ctx.moveTo(px - pw2 * capT * 0.95, capY);
    ctx.lineTo(px, py - ph2);
    ctx.lineTo(px + pw2 * capT * 1.15, capY + 6);
    ctx.quadraticCurveTo(px + pw2 * 0.16, capY - 8, px + pw2 * 0.05, capY + 12);
    ctx.quadraticCurveTo(px - pw2 * 0.12, capY - 6, px - pw2 * capT * 0.95, capY);
    ctx.closePath();
    ctx.fill();
  }
  if (m('peakcloud')) cloud(ctx, 332, 96, 1.25, '#fdfaf0', 0.95, rgba('#a8c0cc', 0.8));
  // Eagle riding the morning thermal.
  eagle(ctx, 186, 118, 0.82, 1, { wingLift: m('eagle') ? 4 : 30 });
  birdMark(ctx, 268, 150, 0.8, '#4a5d6e');
  birdMark(ctx, 300, 168, 0.66, '#4a5d6e');
  // Pine slopes.
  ridge(ctx, rng, 336, 22, '#3d6350', false);
  ridge(ctx, rng, 398, 18, '#2c4f3c', false);
  const slopePines = [[36, 368, 0.8], [150, 356, 0.66], [238, 366, 0.74], [368, 358, 0.62], [428, 368, 0.78]];
  for (const [px, py, ps] of slopePines) pine(ctx, px, py, ps, '#24443a', null);
  // A stand of pines right; the twin fells one.
  pine(ctx, 472, 404, 0.92, '#1d3a30', null);
  if (!m('pine')) pine(ctx, 516, 412, 1.06, '#24443a', null);
  pine(ctx, 542, 398, 0.8, '#1d3a30', null);
  // Waterfall spilling from the right rocks.
  rock(ctx, 452, 402, 96, 74, '#6e7a82', '#8a97a0');
  ctx.fillStyle = rgba('#eaf6fa', 0.9);
  ctx.fillRect(464, 344, 13, 92);
  if (m('falls')) ctx.fillRect(484, 356, 8, 80);
  ctx.fillStyle = rgba('#b8dcea', 0.85);
  ctx.fillRect(468, 344, 3, 92);
  ellipse(ctx, 470, 442, 34, 9, rgba('#eaf6fa', 0.75));
  // Cabin on the left slope, smoke curling from its chimney.
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(78, 344, 62, 40);
  ctx.strokeStyle = rgba('#54381e', 0.8);
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(78, 344 + i * 10);
    ctx.lineTo(140, 344 + i * 10);
    ctx.stroke();
  }
  ctx.fillStyle = '#4a3421';
  ctx.beginPath();
  ctx.moveTo(68, 346);
  ctx.lineTo(109, 316);
  ctx.lineTo(150, 346);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f6fafc';
  ctx.beginPath();
  ctx.moveTo(80, 338);
  ctx.lineTo(109, 316);
  ctx.lineTo(138, 338);
  ctx.quadraticCurveTo(109, 330, 80, 338);
  ctx.closePath();
  ctx.fill();
  glow(ctx, 96, 364, 26, '#ffca7a', 0.7);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(88, 356, 16, 16);
  ctx.strokeStyle = '#4a3421';
  ctx.strokeRect(88, 356, 16, 16);
  ctx.fillStyle = '#5b4028';
  ctx.fillRect(118, 356, 15, 28);
  ctx.fillRect(124, 322, 10, 18);
  const puffs = [[129, 312, 8], [140, 296, 11], [156, 278, 14]];
  const puffN = m('smoke') ? 2 : 3;
  for (let i = 0; i < puffN; i++) {
    ellipse(ctx, puffs[i][0], puffs[i][1], puffs[i][2], puffs[i][2] * 0.72, rgba('#fdfaf0', 0.85));
  }
  // Foreground ledge and meadow.
  ridge(ctx, rng, 446, 12, '#5e6b62', false);
  rock(ctx, 250, 478, 300, 52, '#76838a', '#97a5ad');
  rock(ctx, 96, 478, 150, 40, '#6b787f', '#8a97a0');
  for (let i = 0; i < 14; i++) {
    const gx = rng.range(10, PW - 10);
    grass(ctx, rng, gx, 472, rng.range(0.7, 1.2), ['#3d7a52', '#57a06b', '#7ab87f']);
  }
  const blooms = [[128, 456], [150, 462], [172, 454], [140, 466], [162, 466]];
  for (let i = 0; i < blooms.length; i++) {
    flower(ctx, blooms[i][0], blooms[i][1], 6.6, m('flowers') ? '#e8b23a' : '#9a6bc9', '#f6e2a0');
  }
  // The goats: patriarch, kid, and a sentinel far left.
  goat(ctx, 96, 434, 0.66, 1, { coat: '#d8cbb2' });
  goat(ctx, 252, 450, 1.0, 1, {
    hornScale: m('horns') ? 0.68 : 1,
    beard: !m('beard'),
    bell: m('bell'),
  });
  goat(ctx, 424, 456, 0.58, -1, { patch: m('kidpatch') ? null : '#a8845e', beard: false });
  // Cairn marking the path, right foreground.
  const stones = [[518, 458, 32, 13], [518, 446, 25, 11], [518, 436, 18, 10], [518, 427, 12, 9]];
  const stoneN = m('cairn') ? 3 : 4;
  for (let i = 0; i < stoneN; i++) {
    ellipse(ctx, stones[i][0], stones[i][1], stones[i][2] / 2, stones[i][3] / 2, i % 2 ? '#6b787f' : '#8a97a0');
  }
  // Great framing pine, left foreground, snow on its shelves.
  pine(ctx, 34, 486, 1.28, '#1d3a30', m('pinesnow') ? null : '#eef4fa');
  finish(ctx, rng, '#3d5a6e');
}

/* ------------------------------------------------------------------ */
/* The catalogue                                                       */
/* ------------------------------------------------------------------ */
export const LEVELS = [
  {
    id: 'jungle',
    numeral: 'I',
    name: 'The Toucan Conservatory',
    place: 'Jungle canopy, first light',
    time: 260,
    paint: paintJungle,
    diffs: [
      { id: 'beak', x: 250, y: 200, r: 30, label: 'The toucan’s beak band turned teal' },
      { id: 'tail', x: 138, y: 306, r: 32, label: 'The toucan grew a fifth tail feather' },
      { id: 'holding', x: 496, y: 150, r: 30, label: 'The monkey traded its banana for an apple' },
      { id: 'tailcurl', x: 410, y: 108, r: 30, label: 'The monkey’s tail curls the other way' },
      { id: 'parrot', x: 98, y: 112, r: 34, label: 'The parrot blushed rose-pink' },
      { id: 'orchids', x: 62, y: 440, r: 38, label: 'One orchid slipped from the cluster' },
      { id: 'butterfly', x: 332, y: 148, r: 30, label: 'The blue butterfly turned violet' },
      { id: 'vine', x: 300, y: 182, r: 30, label: 'The hanging vine was trimmed short' },
      { id: 'mushrooms', x: 296, y: 256, r: 30, label: 'The toadstools turned sea-green' },
      { id: 'leafhole', x: 500, y: 428, r: 32, label: 'Something nibbled the great leaf' },
      { id: 'spores', x: 252, y: 362, r: 36, label: 'Half the drifting spores vanished' },
      { id: 'bromeliad', x: 44, y: 300, r: 32, label: 'The bromeliad left the branch' },
      { id: 'sun', x: 430, y: 86, r: 38, label: 'The morning sun shrank' },
    ],
  },
  {
    id: 'oasis',
    numeral: 'II',
    name: 'The Camel at the Well',
    place: 'Desert oasis, dusk',
    time: 250,
    paint: paintOasis,
    diffs: [
      { id: 'sun', x: 150, y: 248, r: 46, label: 'The sun climbed back up the sky' },
      { id: 'birds', x: 442, y: 66, r: 40, label: 'Two birds left the evening flight' },
      { id: 'lilies', x: 352, y: 436, r: 32, label: 'A water lily closed and sank' },
      { id: 'frond', x: 66, y: 160, r: 48, label: 'The tall palm lost a frond' },
      { id: 'blanket', x: 264, y: 276, r: 44, label: 'The saddle blanket lost its diamonds' },
      { id: 'bell', x: 378, y: 260, r: 26, label: 'The camel’s brass bell went silent' },
      { id: 'eartuft', x: 362, y: 188, r: 26, label: 'The camel grew a tuft on its ear' },
      { id: 'tailtuft', x: 176, y: 358, r: 28, label: 'The tail tuft turned pale' },
      { id: 'lantern', x: 428, y: 340, r: 30, label: 'The tent lantern went out' },
      { id: 'tentstripe', x: 464, y: 330, r: 38, label: 'The tent stripe turned oasis-teal' },
      { id: 'jars', x: 138, y: 392, r: 34, label: 'One clay jar was carried away' },
      { id: 'cactusflower', x: 46, y: 366, r: 30, label: 'The cactus flower folded shut' },
      { id: 'shrub', x: 516, y: 314, r: 32, label: 'The dune shrub blew away' },
    ],
  },
  {
    id: 'arctic',
    numeral: 'III',
    name: 'The Fox Beneath the Aurora',
    place: 'Arctic night, aurora',
    time: 250,
    paint: paintArctic,
    diffs: [
      { id: 'aurora', x: 280, y: 104, r: 52, label: 'The aurora blushed pink' },
      { id: 'brightstar', x: 96, y: 70, r: 28, label: 'The brightest star went out' },
      { id: 'moon', x: 472, y: 74, r: 36, label: 'The moon gained a crater' },
      { id: 'owlwink', x: 478, y: 242, r: 28, label: 'The snowy owl winked' },
      { id: 'pinesnow', x: 58, y: 296, r: 42, label: 'Snow slid off the great pine' },
      { id: 'foxear', x: 284, y: 268, r: 30, label: 'The fox’s ears lost their pink' },
      { id: 'tailtip', x: 340, y: 396, r: 34, label: 'The fox’s tail tip turned white' },
      { id: 'scarf', x: 170, y: 378, r: 30, label: 'The cub’s scarf turned teal' },
      { id: 'igloowindow', x: 416, y: 384, r: 30, label: 'The igloo window went dark' },
      { id: 'crystals', x: 84, y: 434, r: 34, label: 'An ice crystal melted away' },
      { id: 'lakecrack', x: 356, y: 458, r: 34, label: 'The frozen lake cracked further' },
      { id: 'footprints', x: 116, y: 428, r: 32, label: 'The last footprints filled with snow' },
      { id: 'reindeer', x: 398, y: 288, r: 36, label: 'The far reindeer wandered off' },
    ],
  },
  {
    id: 'savanna',
    numeral: 'IV',
    name: 'The Giraffe at Dusk',
    place: 'Savanna, sundown',
    time: 240,
    paint: paintSavanna,
    diffs: [
      { id: 'suncloud', x: 306, y: 292, r: 44, label: 'The cloud drifted off the sun' },
      { id: 'spot', x: 276, y: 316, r: 38, label: 'The giraffe lost a flank patch' },
      { id: 'ossicone', x: 352, y: 130, r: 28, label: 'Her ossicone tufts turned pale' },
      { id: 'tailtuft', x: 215, y: 363, r: 28, label: 'Her tail tuft turned cream' },
      { id: 'lashes', x: 374, y: 160, r: 26, label: 'Her eyelashes were trimmed' },
      { id: 'stripes', x: 452, y: 380, r: 40, label: 'The zebra lost two stripes' },
      { id: 'tusk', x: 214, y: 338, r: 28, label: 'The elephant’s tusk vanished' },
      { id: 'fargiraffe', x: 516, y: 302, r: 38, label: 'The far giraffe walked away' },
      { id: 'flock', x: 128, y: 150, r: 40, label: 'Two birds left the dusk flight' },
      { id: 'nest', x: 62, y: 314, r: 32, label: 'The weaver nest fell from the acacia' },
      { id: 'moundhole', x: 72, y: 442, r: 30, label: 'The termite doorway was sealed' },
      { id: 'ripple', x: 462, y: 457, r: 32, label: 'The watering hole went still' },
      { id: 'flowers', x: 210, y: 460, r: 34, label: 'The grass flowers turned pink' },
    ],
  },
  {
    id: 'forest',
    numeral: 'V',
    name: 'The Owl’s Midnight Court',
    place: 'Deep forest, midnight',
    time: 240,
    paint: paintForest,
    diffs: [
      { id: 'moon', x: 468, y: 78, r: 40, label: 'The crescent moon filled out' },
      { id: 'wink', x: 292, y: 110, r: 30, label: 'The owl winked at the court' },
      { id: 'chest', x: 302, y: 162, r: 32, label: 'Half the owl’s chest speckles faded' },
      { id: 'tufts', x: 326, y: 86, r: 30, label: 'The owl’s ear tufts vanished' },
      { id: 'antlers', x: 352, y: 238, r: 38, label: 'The deer lost an antler point' },
      { id: 'deerspots', x: 424, y: 344, r: 38, label: 'Three spots faded from the deer' },
      { id: 'rabbitear', x: 120, y: 380, r: 32, label: 'The rabbit’s ear flopped over' },
      { id: 'mushrooms', x: 64, y: 418, r: 34, label: 'The toadstools glow amber now' },
      { id: 'fireflies', x: 254, y: 332, r: 38, label: 'Most of the fireflies drifted away' },
      { id: 'heart', x: 208, y: 338, r: 30, label: 'A heart was carved in the oak' },
      { id: 'cairn', x: 516, y: 436, r: 30, label: 'The top stone toppled' },
      { id: 'lantern', x: 120, y: 272, r: 32, label: 'The hanging lantern went out' },
      { id: 'stream', x: 156, y: 456, r: 36, label: 'The stream lost its moon-sparkle' },
    ],
  },
  {
    id: 'coast',
    numeral: 'VI',
    name: 'The Puffins of Gull Rock',
    place: 'Coastal lighthouse, evening',
    time: 230,
    paint: paintCoast,
    diffs: [
      { id: 'gulls', x: 210, y: 105, r: 44, label: 'Two gulls left the harbour sky' },
      { id: 'foam', x: 150, y: 334, r: 38, label: 'A foam crest smoothed away' },
      { id: 'sail', x: 188, y: 254, r: 34, label: 'The sail stripe turned sea-teal' },
      { id: 'stripe', x: 452, y: 338, r: 36, label: 'A lighthouse band turned teal' },
      { id: 'lamp', x: 452, y: 188, r: 34, label: 'The lighthouse lamp went dark' },
      { id: 'window', x: 452, y: 304, r: 26, label: 'The tower window went dark' },
      { id: 'flag', x: 466, y: 131, r: 26, label: 'The pennant changed colour' },
      { id: 'chick', x: 332, y: 434, r: 34, label: 'The puffin chick hid away' },
      { id: 'beakband', x: 196, y: 374, r: 30, label: 'The puffin’s beak band turned red' },
      { id: 'eyepatch', x: 234, y: 390, r: 28, label: 'Her eye patch turned teal' },
      { id: 'buoy', x: 330, y: 344, r: 30, label: 'The buoy was repainted yellow' },
      { id: 'starfish', x: 70, y: 452, r: 30, label: 'The starfish turned violet' },
      { id: 'cliffflowers', x: 398, y: 424, r: 34, label: 'The cliff flowers turned violet' },
    ],
  },
  {
    id: 'alpine',
    numeral: 'VII',
    name: 'The Goats of the High Pine',
    place: 'Alpine ledge, morning',
    time: 230,
    paint: paintAlpine,
    diffs: [
      { id: 'peakcloud', x: 332, y: 96, r: 46, label: 'A cloud settled on the great peak' },
      { id: 'snowcap', x: 332, y: 140, r: 38, label: 'The snow cap shrank in the sun' },
      { id: 'eagle', x: 186, y: 104, r: 46, label: 'The eagle flattened its wings' },
      { id: 'pine', x: 516, y: 356, r: 38, label: 'A pine was felled from the stand' },
      { id: 'falls', x: 478, y: 392, r: 34, label: 'The waterfall split in two' },
      { id: 'smoke', x: 148, y: 286, r: 34, label: 'A puff of cabin smoke dispersed' },
      { id: 'horns', x: 300, y: 262, r: 40, label: 'The patriarch’s horns shrank' },
      { id: 'beard', x: 346, y: 326, r: 28, label: 'His beard was shaved clean' },
      { id: 'bell', x: 318, y: 340, r: 26, label: 'A brass bell appeared on his collar' },
      { id: 'kidpatch', x: 434, y: 398, r: 32, label: 'The kid’s flank patch faded' },
      { id: 'flowers', x: 150, y: 460, r: 34, label: 'The alpine flowers turned gold' },
      { id: 'cairn', x: 518, y: 442, r: 30, label: 'The cairn lost its top stone' },
      { id: 'pinesnow', x: 34, y: 392, r: 40, label: 'Snow slid off the great pine' },
    ],
  },
];

export const TOTAL_DIFFS = LEVELS.reduce((sum, lv) => sum + lv.diffs.length, 0);

// Paint one panel of a level into an offscreen canvas at 2x for crispness.
// `twin` applies every lie; the original applies none.
export function renderPanel(level, twin) {
  const canvas = document.createElement('canvas');
  canvas.width = PW * 2;
  canvas.height = PH * 2;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  ctx.beginPath();
  ctx.rect(0, 0, PW, PH);
  ctx.clip();
  const active = twin ? new Set(level.diffs.map((d) => d.id)) : new Set();
  level.paint(ctx, (id) => active.has(id));
  return canvas;
}
