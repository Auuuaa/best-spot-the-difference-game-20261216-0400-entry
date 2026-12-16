// The porcelain animals themselves.
//
// Each creature is painted from paths in its own local space (anchor at the
// feet or perch, `s` scale, `flip` facing) with options for the details the
// twin is allowed to lie about: a beak band, a saddle pattern, a tail tip,
// an antler point. Flat painterly shapes, one shaded underside, one rim of
// light, and an eye with a catchlight to make it feel glazed and alive.

import { disc, ellipse, eye, limb, rgba } from './paint.js';

function place(ctx, x, y, s, flip, draw) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale((flip || 1) * s, s);
  draw();
  ctx.restore();
}

// Toucan on a branch. Options: beakBand (colour of the stripe near the tip),
// tailLong (extra tail feathers), throat colour.
export function toucan(ctx, x, y, s, flip, o) {
  o = o || {};
  place(ctx, x, y, s, flip, () => {
    // Tail: long graduated feathers dropping behind the branch.
    const tailN = o.tailLong ? 5 : 4;
    for (let i = 0; i < tailN; i++) {
      const dx = -16 - i * 5;
      limb(ctx, [[-8, -34], [dx, 6], [dx - 3, 44 + i * 5]], 8, i % 2 ? '#1d2b33' : '#26383f');
    }
    // Body: plump teardrop, breast toward the viewer.
    ellipse(ctx, 0, -44, 27, 38, '#22333c', -0.18);
    ellipse(ctx, 12, -38, 17, 27, o.throat || '#f6e7c8', -0.15);
    ellipse(ctx, 14, -58, 12, 13, o.throat || '#f6e7c8');
    // Folded wing with a teal sheen stripe.
    ellipse(ctx, -9, -46, 14, 27, '#2e4a52', 0.22);
    limb(ctx, [[-16, -66], [-6, -40], [-2, -22]], 4, '#4d8a8f');
    // Head and the great painted beak.
    disc(ctx, 16, -82, 17, '#22333c');
    ellipse(ctx, 20, -80, 12, 11, o.throat || '#f6e7c8');
    ctx.fillStyle = '#f2a03d';
    ctx.beginPath();
    ctx.moveTo(28, -94);
    ctx.quadraticCurveTo(74, -96, 86, -72);
    ctx.quadraticCurveTo(88, -62, 78, -60);
    ctx.quadraticCurveTo(52, -66, 30, -70);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e2703a';
    ctx.beginPath();
    ctx.moveTo(30, -70);
    ctx.quadraticCurveTo(56, -64, 78, -60);
    ctx.quadraticCurveTo(60, -52, 34, -58);
    ctx.closePath();
    ctx.fill();
    // The band near the tip — a favourite lie.
    ctx.fillStyle = o.beakBand || '#c93b4a';
    ctx.beginPath();
    ctx.moveTo(66, -84);
    ctx.quadraticCurveTo(80, -78, 86, -72);
    ctx.quadraticCurveTo(88, -62, 78, -60);
    ctx.quadraticCurveTo(70, -70, 64, -76);
    ctx.closePath();
    ctx.fill();
    disc(ctx, 40, -88, 2.4, '#8a4a1d');
    // Eye ring and eye.
    disc(ctx, 22, -86, 6.4, '#7fc4c9');
    eye(ctx, 22, -86, 3.6);
    // Feet gripping the branch.
    limb(ctx, [[-2, -8], [-2, 0]], 5, '#5b7d84');
    limb(ctx, [[12, -8], [12, 0]], 5, '#5b7d84');
    limb(ctx, [[-8, 1], [4, 1]], 3.4, '#5b7d84');
    limb(ctx, [[6, 1], [18, 1]], 3.4, '#5b7d84');
  });
}

// Small parrot, mostly silhouette with a coloured wing. Options: body, wing.
export function parrot(ctx, x, y, s, flip, o) {
  o = o || {};
  place(ctx, x, y, s, flip, () => {
    limb(ctx, [[-6, -26], [-14, 10], [-16, 38]], 7, o.wing || '#2e7d6b');
    ellipse(ctx, 0, -34, 16, 24, o.body || '#3fae7a', -0.15);
    ellipse(ctx, 6, -28, 9, 15, '#bfe3c0', -0.1);
    ellipse(ctx, -6, -36, 8, 16, o.wing || '#2e7d6b', 0.25);
    disc(ctx, 10, -60, 12, o.body || '#3fae7a');
    ctx.fillStyle = '#e8d9b0';
    ctx.beginPath();
    ctx.moveTo(19, -64);
    ctx.quadraticCurveTo(32, -62, 30, -52);
    ctx.quadraticCurveTo(24, -48, 18, -52);
    ctx.closePath();
    ctx.fill();
    eye(ctx, 13, -62, 2.8);
    limb(ctx, [[-2, -12], [-2, 0]], 4, '#7a6a4a');
    limb(ctx, [[8, -12], [8, 0]], 4, '#7a6a4a');
  });
}

// Monkey sitting on a branch, tail curled. Options: holding ('banana' |
// 'apple' | null), tailCurl (1 or -1), fur colours.
export function monkey(ctx, x, y, s, flip, o) {
  o = o || {};
  const fur = o.fur || '#7a5230';
  const face = o.face || '#e6c39a';
  place(ctx, x, y, s, flip, () => {
    // Tail curling up behind.
    const c = o.tailCurl || 1;
    limb(ctx, [[-16, -18], [-40, -34], [-44, -66], [-44 + 20 * c, -80]], 7, fur);
    disc(ctx, -44 + 20 * c, -80, 5, face);
    // Legs folded on the branch.
    ellipse(ctx, -14, -8, 17, 10, fur, 0.3);
    ellipse(ctx, 16, -8, 17, 10, fur, -0.3);
    ellipse(ctx, -24, -2, 8, 5, face);
    ellipse(ctx, 26, -2, 8, 5, face);
    // Body and pale belly.
    ellipse(ctx, 0, -40, 24, 30, fur);
    ellipse(ctx, 2, -34, 15, 21, face);
    // Arms: one resting, one holding the prize.
    limb(ctx, [[-20, -56], [-34, -34], [-30, -12]], 9, fur);
    disc(ctx, -30, -10, 6, face);
    limb(ctx, [[20, -56], [36, -44], [38, -26]], 9, fur);
    disc(ctx, 38, -24, 6.5, face);
    if (o.holding === 'banana') {
      ctx.strokeStyle = '#f2c94c';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(44, -34, 15, 0.4, 2.5);
      ctx.stroke();
      ctx.strokeStyle = '#d9a62e';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(44, -34, 15, 0.7, 2.2);
      ctx.stroke();
    } else if (o.holding === 'apple') {
      disc(ctx, 42, -32, 10, '#c93b4a');
      ellipse(ctx, 38, -36, 3.4, 5, '#e88a94', -0.5);
      limb(ctx, [[42, -41], [44, -48]], 2.6, '#5b3a22');
      ellipse(ctx, 50, -47, 6, 3, '#4d8a4f', -0.5);
    }
    // Head: round ears, heart-shaped face.
    disc(ctx, -24, -84, 10, fur);
    disc(ctx, 24, -84, 10, fur);
    disc(ctx, -24, -84, 5.4, face);
    disc(ctx, 24, -84, 5.4, face);
    disc(ctx, 0, -82, 24, fur);
    ellipse(ctx, 0, -78, 17, 16, face);
    ellipse(ctx, 0, -68, 10, 7, face);
    eye(ctx, -8, -84, 3.4);
    eye(ctx, 8, -84, 3.4);
    disc(ctx, -3, -74, 1.7, '#b98a5e');
    disc(ctx, 3, -74, 1.7, '#b98a5e');
    ctx.strokeStyle = '#8a5f3a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -70, 6, 0.25, Math.PI - 0.25);
    ctx.stroke();
  });
}

// Dromedary camel in profile. Options: blanket colour, blanketPattern
// (diamonds), bell, ear tuft.
export function camel(ctx, x, y, s, flip, o) {
  o = o || {};
  const hide = '#c98d54';
  const dark = '#a96f3c';
  place(ctx, x, y, s, flip, () => {
    // Far legs first, in shadow.
    limb(ctx, [[-52, -64], [-56, -32], [-54, -2]], 11, dark);
    limb(ctx, [[48, -64], [44, -32], [46, -2]], 11, dark);
    // Tail with a dark tuft.
    limb(ctx, [[-78, -104], [-90, -70], [-88, -44]], 6, hide);
    ellipse(ctx, -88, -38, 6, 11, o.tailTuft || '#6b4423');
    // Body and single hump.
    ellipse(ctx, 0, -92, 82, 36, hide);
    ellipse(ctx, -6, -122, 40, 30, hide);
    ellipse(ctx, 4, -78, 70, 24, rgba('#8a5a2e', 0.35));
    // Neck rising in an S, head held high and slightly smug.
    limb(ctx, [[66, -104], [92, -140], [98, -176]], 27, hide);
    limb(ctx, [[72, -100], [96, -136], [100, -168]], 12, rgba('#8a5a2e', 0.3));
    ellipse(ctx, 112, -182, 24, 13, hide, 0.25);
    ellipse(ctx, 130, -176, 12, 8, '#deb083', 0.3);
    disc(ctx, 138, -179, 2.2, '#6b4423');
    ctx.strokeStyle = '#6b4423';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(128, -170, 7, 0.3, 2.2);
    ctx.stroke();
    // Ear and long-lashed eye.
    ellipse(ctx, 94, -194, 6, 9, dark, -0.4);
    if (o.earTuft) ellipse(ctx, 90, -202, 4, 7, '#6b4423', -0.5);
    eye(ctx, 108, -186, 3.6);
    limb(ctx, [[104, -191], [100, -195]], 2, '#4a2f18');
    limb(ctx, [[108, -192], [106, -197]], 2, '#4a2f18');
    // Near legs with knees.
    limb(ctx, [[-64, -66], [-70, -34], [-66, -2]], 12, hide);
    limb(ctx, [[60, -66], [66, -34], [62, -2]], 12, hide);
    ellipse(ctx, -66, -3, 10, 4.4, dark);
    ellipse(ctx, 62, -3, 10, 4.4, dark);
    // Saddle blanket over the hump, tasselled edge.
    ctx.fillStyle = o.blanket || '#a63d50';
    ctx.beginPath();
    ctx.moveTo(-46, -128);
    ctx.quadraticCurveTo(-6, -152, 36, -128);
    ctx.lineTo(42, -88);
    ctx.quadraticCurveTo(-4, -76, -50, -88);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#e8c87a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-48, -94);
    ctx.quadraticCurveTo(-4, -82, 40, -94);
    ctx.stroke();
    if (o.blanketPattern !== false) {
      ctx.fillStyle = '#e8c87a';
      for (const dx of [-30, -4, 22]) {
        ctx.beginPath();
        ctx.moveTo(dx, -122);
        ctx.lineTo(dx + 9, -110);
        ctx.lineTo(dx, -98);
        ctx.lineTo(dx - 9, -110);
        ctx.closePath();
        ctx.fill();
      }
    }
    for (let i = 0; i < 7; i++) {
      const tx = -44 + i * 14.5;
      limb(ctx, [[tx, -86], [tx, -74]], 3, '#e8c87a');
    }
    // Rope halter and the little brass bell.
    limb(ctx, [[96, -168], [104, -140]], 3.4, '#7a4a5e');
    if (o.bell !== false) {
      disc(ctx, 105, -132, 6.4, '#d9a62e');
      disc(ctx, 103, -134, 2, '#f6e2a0');
      disc(ctx, 105, -128, 1.8, '#8a6414');
    }
  });
}

// Arctic fox, seated, tail wrapped round. Options: tailTip colour, earPink,
// scarf colour or null.
export function fox(ctx, x, y, s, flip, o) {
  o = o || {};
  const fur = o.fur || '#f2ede2';
  const shade = o.shade || '#cfd6dd';
  place(ctx, x, y, s, flip, () => {
    // Great brush tail sweeping around the paws.
    ellipse(ctx, 26, -12, 52, 17, fur, -0.12);
    ellipse(ctx, 62, -16, 20, 13, o.tailTip || '#8fa3b5', -0.2);
    ellipse(ctx, 8, -8, 34, 11, shade, -0.05);
    // Haunch and chest.
    ellipse(ctx, -18, -34, 30, 36, fur, 0.25);
    ellipse(ctx, 8, -52, 24, 40, fur, -0.12);
    ellipse(ctx, 16, -46, 13, 30, '#ffffff', -0.1);
    // Front legs straight down to neat paws.
    limb(ctx, [[2, -40], [2, -6]], 11, fur);
    limb(ctx, [[20, -40], [20, -6]], 11, fur);
    ellipse(ctx, 4, -3, 9, 4.4, shade);
    ellipse(ctx, 22, -3, 9, 4.4, shade);
    // Head: pointed muzzle, tall ears.
    for (const dir of [-1, 1]) {
      ctx.fillStyle = fur;
      ctx.beginPath();
      ctx.moveTo(14 + dir * 13, -104);
      ctx.lineTo(14 + dir * 20, -136);
      ctx.lineTo(14 + dir * 2, -118);
      ctx.closePath();
      ctx.fill();
      if (o.earPink !== false) {
        ctx.fillStyle = '#e8a7b0';
        ctx.beginPath();
        ctx.moveTo(14 + dir * 11, -108);
        ctx.lineTo(14 + dir * 16, -128);
        ctx.lineTo(14 + dir * 5, -114);
        ctx.closePath();
        ctx.fill();
      }
    }
    disc(ctx, 14, -98, 23, fur);
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.moveTo(24, -108);
    ctx.quadraticCurveTo(52, -98, 56, -88);
    ctx.quadraticCurveTo(44, -78, 26, -82);
    ctx.closePath();
    ctx.fill();
    disc(ctx, 55, -89, 4.4, '#2c2c34');
    ctx.strokeStyle = '#9aa7b4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(46, -84, 6, 0.4, 2.4);
    ctx.stroke();
    eye(ctx, 24, -100, 3.8, '#24303c');
    // Cheek ruff strokes.
    limb(ctx, [[-4, -88], [-12, -74]], 5, shade);
    limb(ctx, [[2, -84], [-4, -68]], 5, shade);
    if (o.scarf) {
      ctx.strokeStyle = o.scarf;
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(12, -76, 19, 0.15, Math.PI - 0.4);
      ctx.stroke();
      limb(ctx, [[26, -66], [32, -40]], 10, o.scarf);
      limb(ctx, [[27, -44], [33, -44]], 3, '#f6e2a0');
    }
  });
}

// Giraffe, the full tall order. Options: spotSeed offsets via `spots` array
// of [x,y,r] in local space, ossiconeTuft, tailTuft colour, lashes.
export function giraffe(ctx, x, y, s, flip, o) {
  o = o || {};
  const hide = '#e0aa5e';
  const patch = '#a8642f';
  place(ctx, x, y, s, flip, () => {
    // Far legs in shade.
    limb(ctx, [[-40, -120], [-42, -60], [-40, -2]], 13, '#c68f47');
    limb(ctx, [[38, -120], [36, -60], [38, -2]], 13, '#c68f47');
    // Tail.
    limb(ctx, [[-72, -196], [-88, -150], [-86, -112]], 6, hide);
    ellipse(ctx, -86, -104, 6, 13, o.tailTuft || '#6b4423');
    // Body.
    ellipse(ctx, 0, -168, 76, 42, hide, -0.06);
    ellipse(ctx, 6, -146, 62, 26, rgba('#a8642f', 0.28));
    // The long neck, mane along its back edge.
    limb(ctx, [[52, -196], [86, -286], [102, -348]], 34, hide);
    limb(ctx, [[38, -204], [70, -292], [86, -350]], 9, '#8a5426');
    // Head with ossicones.
    ellipse(ctx, 118, -362, 27, 15, hide, 0.35);
    ellipse(ctx, 140, -352, 14, 9, '#f0cf9e', 0.4);
    disc(ctx, 148, -356, 2.4, '#6b4423');
    for (const dx of [96, 112]) {
      limb(ctx, [[dx, -374], [dx - 3, -396]], 7, hide);
      disc(ctx, dx - 3, -398, 6.4, o.ossiconeTuft || '#6b4423');
    }
    ellipse(ctx, 88, -366, 11, 6, hide, -0.7);
    ellipse(ctx, 88, -366, 6, 3.4, '#f0cf9e', -0.7);
    eye(ctx, 116, -366, 4);
    if (o.lashes !== false) {
      limb(ctx, [[112, -371], [107, -376]], 2.2, '#4a2f18');
      limb(ctx, [[117, -372], [114, -378]], 2.2, '#4a2f18');
    }
    // Near legs.
    limb(ctx, [[-56, -132], [-58, -64], [-56, -2]], 14, hide);
    limb(ctx, [[54, -132], [56, -64], [54, -2]], 14, hide);
    ellipse(ctx, -56, -3, 10, 4.6, '#6b4423');
    ellipse(ctx, 54, -3, 10, 4.6, '#6b4423');
    // Coat patches — caller supplies the map so the twin can lose one.
    const spots = o.spots || [];
    for (const [sx, sy, sr] of spots) {
      ctx.fillStyle = patch;
      ctx.beginPath();
      ctx.moveTo(sx - sr, sy);
      ctx.quadraticCurveTo(sx - sr * 0.4, sy - sr, sx + sr * 0.5, sy - sr * 0.8);
      ctx.quadraticCurveTo(sx + sr, sy - sr * 0.1, sx + sr * 0.6, sy + sr * 0.8);
      ctx.quadraticCurveTo(sx, sy + sr, sx - sr * 0.7, sy + sr * 0.6);
      ctx.closePath();
      ctx.fill();
    }
  });
}

// Zebra at a distance, mostly stripes and ears. Options: stripeCount.
export function zebra(ctx, x, y, s, flip, o) {
  o = o || {};
  place(ctx, x, y, s, flip, () => {
    limb(ctx, [[-34, -58], [-36, -2]], 9, '#e8e2d4');
    limb(ctx, [[34, -58], [36, -2]], 9, '#e8e2d4');
    limb(ctx, [[-52, -92], [-62, -58]], 5, '#3a3630');
    ellipse(ctx, -63, -52, 4.4, 9, '#3a3630');
    ellipse(ctx, 0, -84, 56, 30, '#efe9da');
    limb(ctx, [[44, -98], [66, -132]], 22, '#efe9da');
    limb(ctx, [[36, -106], [58, -140]], 7, '#3a3630');
    ellipse(ctx, 78, -140, 20, 11, '#efe9da', 0.4);
    ellipse(ctx, 94, -132, 9, 7, '#4a443c', 0.4);
    ellipse(ctx, 62, -150, 5, 10, '#efe9da', -0.3);
    eye(ctx, 76, -144, 3);
    const n = o.stripeCount || 7;
    ctx.strokeStyle = '#3a3630';
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const sx = -42 + i * (84 / Math.max(1, n - 1));
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(sx, -110);
      ctx.quadraticCurveTo(sx + 6, -84, sx, -58);
      ctx.stroke();
    }
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(52, -116);
    ctx.quadraticCurveTo(60, -104, 56, -92);
    ctx.stroke();
  });
}

// Elephant silhouette for the far shore. Options: tusk, earFlap.
export function elephant(ctx, x, y, s, flip, o) {
  o = o || {};
  const body = o.color || '#5e4a52';
  place(ctx, x, y, s, flip, () => {
    limb(ctx, [[-38, -52], [-38, -2]], 17, body);
    limb(ctx, [[36, -52], [36, -2]], 17, body);
    limb(ctx, [[-66, -96], [-76, -60]], 6, body);
    ellipse(ctx, -77, -54, 5, 10, body);
    ellipse(ctx, 0, -88, 68, 42, body);
    disc(ctx, 62, -104, 30, body);
    // Great ear.
    ellipse(ctx, 46, -100, o.earFlap ? 26 : 20, 30, o.earColor || '#4c3a42', 0.25);
    // Trunk curling down.
    limb(ctx, [[84, -96], [96, -62], [90, -30], [78, -18]], 15, body);
    if (o.tusk !== false) {
      ctx.strokeStyle = '#f0e6d2';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(80, -78);
      ctx.quadraticCurveTo(98, -66, 104, -48);
      ctx.stroke();
    }
    eye(ctx, 68, -112, 3.2);
  });
}

// Owl on a branch, heart-faced. Options: wink, eyeColour, chestSpots count,
// earTufts.
export function owl(ctx, x, y, s, flip, o) {
  o = o || {};
  place(ctx, x, y, s, flip, () => {
    ellipse(ctx, 0, -46, 30, 42, '#6b4a33');
    ellipse(ctx, 0, -36, 20, 30, '#e6d3ae');
    // Chest speckles in neat rows.
    const rows = o.chestSpots == null ? 4 : o.chestSpots;
    ctx.fillStyle = '#a97e4f';
    for (let r = 0; r < rows; r++) {
      for (let c = -1; c <= 1; c++) {
        disc(ctx, c * 11 + (r % 2 ? 5 : 0), -56 + r * 13, 2.6, '#a97e4f');
      }
    }
    // Folded wings.
    ellipse(ctx, -26, -48, 12, 32, '#54382a', 0.18);
    ellipse(ctx, 26, -48, 12, 32, '#54382a', -0.18);
    limb(ctx, [[-30, -70], [-24, -34]], 3.4, '#8a6544');
    limb(ctx, [[30, -70], [24, -34]], 3.4, '#8a6544');
    // Head disc with ear tufts.
    if (o.earTufts !== false) {
      for (const dir of [-1, 1]) {
        ctx.fillStyle = '#6b4a33';
        ctx.beginPath();
        ctx.moveTo(dir * 12, -104);
        ctx.lineTo(dir * 26, -128);
        ctx.lineTo(dir * 30, -100);
        ctx.closePath();
        ctx.fill();
      }
    }
    disc(ctx, 0, -88, 27, '#7d583a');
    disc(ctx, -11, -90, 13, '#e6d3ae');
    disc(ctx, 11, -90, 13, '#e6d3ae');
    if (o.wink) {
      ctx.strokeStyle = '#33241a';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-11, -92, 6, 0.15, Math.PI - 0.15);
      ctx.stroke();
    } else {
      eye(ctx, -11, -90, 6.4, o.eyeColour || '#2c1e12');
      disc(ctx, -11, -90, 2.6, o.eyeColour || '#2c1e12');
    }
    eye(ctx, 11, -90, 6.4, o.eyeColour || '#2c1e12');
    disc(ctx, 11, -90, 2.6, o.eyeColour || '#2c1e12');
    // Small hooked beak.
    ctx.fillStyle = '#d9a62e';
    ctx.beginPath();
    ctx.moveTo(-5, -80);
    ctx.lineTo(5, -80);
    ctx.lineTo(0, -71);
    ctx.closePath();
    ctx.fill();
    // Talons on the branch.
    for (const dx of [-12, 12]) {
      limb(ctx, [[dx, -8], [dx, 0]], 5, '#d9a62e');
      limb(ctx, [[dx - 6, 1], [dx + 6, 1]], 3.2, '#d9a62e');
    }
  });
}

// Deer in profile, head turned to the viewer. Options: antlerPoints,
// spotCount, earColour.
export function deer(ctx, x, y, s, flip, o) {
  o = o || {};
  const hide = '#a9713f';
  place(ctx, x, y, s, flip, () => {
    limb(ctx, [[-42, -76], [-46, -38], [-44, -2]], 10, '#8a5a30');
    limb(ctx, [[40, -76], [36, -38], [38, -2]], 10, '#8a5a30');
    ellipse(ctx, -70, -118, 9, 14, '#e6d3ae', 0.5);
    ellipse(ctx, 0, -104, 72, 36, hide, -0.04);
    ellipse(ctx, 4, -84, 58, 22, rgba('#6b4423', 0.3));
    // Neck up to a turned head.
    limb(ctx, [[54, -122], [76, -168]], 26, hide);
    ellipse(ctx, 88, -182, 17, 22, hide, 0.2);
    ellipse(ctx, 96, -166, 10, 8, '#e6d3ae');
    disc(ctx, 102, -170, 3.6, '#33241a');
    eye(ctx, 84, -188, 3.6);
    // Ears, one swivelled.
    ellipse(ctx, 66, -196, 14, 6, hide, -0.7);
    ellipse(ctx, 66, -196, 9, 3.6, o.earColour || '#e6b8a0', -0.7);
    ellipse(ctx, 104, -198, 13, 6, hide, 0.6);
    // Antlers: main beam plus tines.
    const tines = o.antlerPoints == null ? 3 : o.antlerPoints;
    for (const dir of [-1, 1]) {
      const bx = 84 + dir * 8;
      limb(ctx, [[bx, -200], [bx + dir * 14, -238], [bx + dir * 10, -268]], 5.4, '#cbb493');
      for (let i = 0; i < tines; i++) {
        const ty = -222 - i * 16;
        limb(ctx, [[bx + dir * 13, ty], [bx + dir * 30, ty - 16]], 4, '#cbb493');
      }
    }
    limb(ctx, [[-54, -84], [-58, -40], [-56, -2]], 11, hide);
    limb(ctx, [[52, -84], [56, -40], [54, -2]], 11, hide);
    ellipse(ctx, -56, -3, 8, 4, '#4a2f18');
    ellipse(ctx, 54, -3, 8, 4, '#4a2f18');
    // Pale spots along the flank.
    const n = o.spotCount == null ? 7 : o.spotCount;
    ctx.fillStyle = rgba('#f2e3c2', 0.85);
    const spots = [[-44, -116], [-24, -128], [-4, -118], [16, -130], [34, -116], [-34, -100], [6, -102], [44, -128]];
    for (let i = 0; i < Math.min(n, spots.length); i++) {
      ellipse(ctx, spots[i][0], spots[i][1], 5.4, 3.8, rgba('#f2e3c2', 0.85), 0.3);
    }
  });
}

// Rabbit sitting up. Options: flopEar, tailColour.
export function rabbit(ctx, x, y, s, flip, o) {
  o = o || {};
  const fur = o.fur || '#9aa3ad';
  place(ctx, x, y, s, flip, () => {
    disc(ctx, -22, -14, 10, o.tailColour || '#f2ede2');
    ellipse(ctx, 0, -26, 24, 28, fur, 0.15);
    ellipse(ctx, 10, -20, 12, 18, '#e8e2d4');
    ellipse(ctx, 14, -4, 15, 6, fur);
    limb(ctx, [[12, -34], [18, -8]], 8, fur);
    disc(ctx, 14, -62, 16, fur);
    // Ears: both up, or one flopped in the twin.
    ellipse(ctx, 6, -94, 6, 22, fur, -0.14);
    ellipse(ctx, 6, -94, 3.2, 16, '#e8b8c4', -0.14);
    if (o.flopEar) {
      ellipse(ctx, 30, -78, 6, 20, fur, 0.95);
      ellipse(ctx, 30, -78, 3.2, 14, '#e8b8c4', 0.95);
    } else {
      ellipse(ctx, 20, -94, 6, 22, fur, 0.16);
      ellipse(ctx, 20, -94, 3.2, 16, '#e8b8c4', 0.16);
    }
    eye(ctx, 20, -64, 3.2);
    disc(ctx, 29, -58, 2.6, '#d97b8c');
    limb(ctx, [[24, -52], [34, -50]], 1.6, '#e8e2d4');
    limb(ctx, [[24, -55], [34, -57]], 1.6, '#e8e2d4');
  });
}

// Puffin standing on rock, clown beak and all. Options: beakBand colour,
// eyePatch colour, chick (smaller, duller).
export function puffin(ctx, x, y, s, flip, o) {
  o = o || {};
  place(ctx, x, y, s, flip, () => {
    // Orange feet.
    ellipse(ctx, -8, -2, 11, 4.4, '#e2703a');
    ellipse(ctx, 12, -2, 11, 4.4, '#e2703a');
    // Body: black back, white breast.
    ellipse(ctx, 0, -38, 27, 36, '#2c3138', -0.1);
    ellipse(ctx, 12, -32, 17, 27, '#f6f1e4', -0.08);
    ellipse(ctx, -12, -42, 12, 25, '#1e2229', 0.3);
    limb(ctx, [[-18, -60], [-8, -30]], 3.6, '#4a5560');
    // Head with pale cheek patches.
    disc(ctx, 12, -80, 19, '#2c3138');
    ellipse(ctx, 18, -78, 12, 13, o.cheek || '#e9e4d8');
    // The great triangular beak: slate base, orange blade, yellow band.
    ctx.fillStyle = '#5b7d8a';
    ctx.beginPath();
    ctx.moveTo(26, -92);
    ctx.lineTo(38, -88);
    ctx.lineTo(36, -68);
    ctx.lineTo(25, -70);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = o.beakBand || '#f2c94c';
    ctx.beginPath();
    ctx.moveTo(38, -88);
    ctx.lineTo(44, -86);
    ctx.lineTo(42, -68);
    ctx.lineTo(36, -68);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e2703a';
    ctx.beginPath();
    ctx.moveTo(44, -86);
    ctx.quadraticCurveTo(62, -80, 60, -74);
    ctx.quadraticCurveTo(52, -68, 42, -68);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rgba('#7a3a1a', 0.6);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(28, -78);
    ctx.lineTo(58, -75);
    ctx.stroke();
    // Eye with its little triangular patch.
    ctx.fillStyle = o.eyePatch || '#c93b4a';
    ctx.beginPath();
    ctx.moveTo(14, -90);
    ctx.lineTo(26, -86);
    ctx.lineTo(15, -80);
    ctx.closePath();
    ctx.fill();
    eye(ctx, 19, -85, 3.4);
  });
}

// Mountain goat on a ledge. Options: hornScale, beard, bell, patch (flank
// marking colour or null).
export function goat(ctx, x, y, s, flip, o) {
  o = o || {};
  const coat = o.coat || '#e8e0d0';
  const shade = '#c9bda6';
  place(ctx, x, y, s, flip, () => {
    limb(ctx, [[-36, -62], [-38, -2]], 10, shade);
    limb(ctx, [[34, -62], [32, -2]], 10, shade);
    // Short upright tail.
    limb(ctx, [[-58, -104], [-68, -128]], 8, coat);
    ellipse(ctx, 0, -92, 62, 34, coat, -0.03);
    ellipse(ctx, 2, -72, 50, 20, rgba('#a08a68', 0.35));
    if (o.patch) ellipse(ctx, -18, -100, 20, 15, o.patch, 0.3);
    // Shaggy skirt strokes.
    for (let i = 0; i < 7; i++) {
      limb(ctx, [[-46 + i * 15, -66], [-48 + i * 15, -50]], 4.4, shade);
    }
    // Neck and head.
    limb(ctx, [[46, -108], [68, -140]], 24, coat);
    ellipse(ctx, 84, -150, 21, 13, coat, 0.45);
    ellipse(ctx, 99, -140, 10, 7, '#d8cbb2', 0.5);
    disc(ctx, 105, -143, 2.2, '#4a3a28');
    eye(ctx, 82, -154, 3.4);
    ellipse(ctx, 64, -152, 11, 5.4, coat, -0.8);
    // Swept ridged horns — the twin may shrink them.
    const hs = o.hornScale || 1;
    for (const off of [0, 9]) {
      ctx.strokeStyle = off ? '#b39a72' : '#cbb493';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(72 + off, -162);
      ctx.quadraticCurveTo(52 + off, -196 * hs, 30 + off, -188 * hs);
      ctx.stroke();
      ctx.strokeStyle = rgba('#8a7452', 0.7);
      ctx.lineWidth = 2;
      for (let i = 1; i <= 3; i++) {
        const t = i / 4;
        const hx = 72 + off - 42 * t;
        const hy = -162 - 30 * hs * Math.sin(t * Math.PI * 0.62);
        ctx.beginPath();
        ctx.moveTo(hx - 3, hy - 4);
        ctx.lineTo(hx + 3, hy + 4);
        ctx.stroke();
      }
    }
    if (o.beard !== false) {
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.moveTo(88, -134);
      ctx.lineTo(98, -132);
      ctx.lineTo(92, -108);
      ctx.closePath();
      ctx.fill();
    }
    limb(ctx, [[-46, -70], [-48, -2]], 11, coat);
    limb(ctx, [[44, -70], [46, -2]], 11, coat);
    ellipse(ctx, -48, -3, 8, 4, '#4a3a28');
    ellipse(ctx, 46, -3, 8, 4, '#4a3a28');
    if (o.bell) {
      limb(ctx, [[58, -128], [72, -116]], 5, '#a63d50');
      disc(ctx, 68, -110, 6, '#d9a62e');
      disc(ctx, 66, -112, 1.8, '#f6e2a0');
    }
  });
}

// Soaring eagle, wings in a shallow V. Options: wingLift, tailFan colour.
export function eagle(ctx, x, y, s, flip, o) {
  o = o || {};
  const lift = o.wingLift == null ? 26 : o.wingLift;
  place(ctx, x, y, s, flip, () => {
    for (const dir of [-1, 1]) {
      ctx.fillStyle = '#4a3421';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(dir * 44, -lift, dir * 88, -lift - 6);
      ctx.quadraticCurveTo(dir * 70, 4, dir * 40, 8);
      ctx.quadraticCurveTo(dir * 16, 10, 0, 6);
      ctx.closePath();
      ctx.fill();
      // Primary feather fingers at the tip.
      for (let i = 0; i < 4; i++) {
        limb(ctx, [[dir * (72 + i * 5), -lift + i * 3], [dir * (92 + i * 4), -lift - 4 + i * 5]], 4.4, '#3a2817');
      }
    }
    ellipse(ctx, 0, 2, 13, 17, '#5b4028');
    // White tail fan and head.
    ctx.fillStyle = o.tailFan || '#f2ede2';
    ctx.beginPath();
    ctx.moveTo(-9, 14);
    ctx.lineTo(9, 14);
    ctx.lineTo(15, 34);
    ctx.lineTo(-15, 34);
    ctx.closePath();
    ctx.fill();
    disc(ctx, 0, -14, 10, '#f2ede2');
    ctx.fillStyle = '#e8b23a';
    ctx.beginPath();
    ctx.moveTo(6, -18);
    ctx.quadraticCurveTo(18, -14, 13, -6);
    ctx.quadraticCurveTo(7, -8, 5, -12);
    ctx.closePath();
    ctx.fill();
    eye(ctx, 4, -16, 2.6);
  });
}
