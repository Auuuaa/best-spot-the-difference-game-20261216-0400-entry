// Painterly canvas primitives for The Porcelain Menagerie.
//
// Every diorama is painted procedurally in a 560x470 design space: layered
// gradient skies, ridged silhouettes, brushstroke grain, soft glows and a
// hand-placed flora of leaves, fronds, pines and flowers. No images, no
// webfonts — just paths, gradients and a seeded scatter so the original
// painting and its twin share identical brushwork.

export const PW = 560; // panel design width
export const PH = 470; // panel design height
export const SERIF = 'Georgia, "Times New Roman", serif';
export const SANS = '"Trebuchet MS", Verdana, sans-serif';

export function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

// Vertical gradient fill over the whole panel.
export function sky(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, PH);
  for (const [t, c] of stops) g.addColorStop(t, c);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PW, PH);
}

// A soft radial glow (sun halo, moonlight, lantern light, firefly bloom).
export function glow(ctx, x, y, r, hex, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(hex, a));
  g.addColorStop(1, rgba(hex, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

export function disc(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, color, rot) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
  ctx.fill();
}

// Thick round-capped stroke through a list of [x, y] points — limbs, tails,
// branches, necks, vines.
export function limb(ctx, pts, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  ctx.stroke();
}

// A filled silhouette ridge: jagged or rolling skyline down to the panel
// floor. `base` is the mean skyline height, `amp` its wander.
export function ridge(ctx, rng, base, amp, color, jag) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-10, PH + 10);
  const steps = jag ? 26 : 14;
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * (PW + 20) - 10;
    const y = base + Math.sin(i * 1.7 + base) * amp * 0.45 + rng.range(-amp, amp) * 0.55;
    if (i === 0) ctx.lineTo(x, y);
    else if (jag) ctx.lineTo(x, y);
    else {
      const px = ((i - 0.5) / steps) * (PW + 20) - 10;
      ctx.quadraticCurveTo(px, y + rng.range(-amp, amp) * 0.4, x, y);
    }
  }
  ctx.lineTo(PW + 10, PH + 10);
  ctx.closePath();
  ctx.fill();
}

// Scattered stars with a few brighter cross-sparkles.
export function stars(ctx, rng, n, yMax, color, bright) {
  for (let i = 0; i < n; i++) {
    const [x, y] = rng.scatter(6, 4, PW - 12, yMax);
    const r = rng.range(0.7, 1.9);
    ctx.fillStyle = rgba(color, rng.range(0.35, 0.95));
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    if (bright && rng.chance(0.06)) {
      ctx.strokeStyle = rgba(color, 0.55);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - r * 4, y);
      ctx.lineTo(x + r * 4, y);
      ctx.moveTo(x, y - r * 4);
      ctx.lineTo(x, y + r * 4);
      ctx.stroke();
    }
  }
}

// Painterly cloud: overlapping flattened ellipses with a lit underside.
export function cloud(ctx, x, y, s, color, alpha, shade) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ellipse(ctx, x, y, 46 * s, 15 * s, color);
  ellipse(ctx, x - 30 * s, y + 4 * s, 30 * s, 11 * s, color);
  ellipse(ctx, x + 32 * s, y + 5 * s, 32 * s, 12 * s, color);
  ellipse(ctx, x + 4 * s, y - 9 * s, 28 * s, 13 * s, color);
  if (shade) ellipse(ctx, x + 2 * s, y + 9 * s, 40 * s, 8 * s, shade);
  ctx.restore();
}

// Brushstroke grain: short translucent arcs + speckle, the "painted" tooth
// that keeps flat colour from looking like vector clip-art.
export function grain(ctx, rng, n, hex, alpha) {
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const [x, y] = rng.scatter(0, 0, PW, PH);
    const len = rng.range(9, 34);
    const ang = rng.range(-0.22, 0.22) + (rng.chance(0.5) ? 0 : Math.PI / 2);
    ctx.strokeStyle = rgba(hex, alpha * rng.range(0.4, 1));
    ctx.lineWidth = rng.range(1.4, 3.4);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
}

export function speckle(ctx, rng, n, hex, alpha, y0, y1) {
  for (let i = 0; i < n; i++) {
    const x = rng.range(0, PW);
    const y = rng.range(y0, y1);
    ctx.fillStyle = rgba(hex, alpha * rng.range(0.3, 1));
    ctx.beginPath();
    ctx.arc(x, y, rng.range(0.6, 1.8), 0, Math.PI * 2);
    ctx.fill();
  }
}

// Darkened corners so each case feels lit from the gallery spot above.
export function vignette(ctx, strength) {
  const g = ctx.createRadialGradient(PW / 2, PH * 0.42, PH * 0.34, PW / 2, PH * 0.52, PH * 0.95);
  g.addColorStop(0, 'rgba(10,8,6,0)');
  g.addColorStop(1, 'rgba(10,8,6,' + strength + ')');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PW, PH);
}

// One pointed leaf along a direction, with a centre vein.
export function leaf(ctx, x, y, len, wid, ang, color, vein) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -wid, len, 0);
  ctx.quadraticCurveTo(len * 0.45, wid, 0, 0);
  ctx.fill();
  if (vein) {
    ctx.strokeStyle = vein;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.quadraticCurveTo(len * 0.5, -wid * 0.12, len - 3, 0);
    ctx.stroke();
  }
  ctx.restore();
}

// A drooping frond: stem arc with leaflets shrinking toward the tip.
export function frond(ctx, x, y, len, ang, color, droop) {
  const tipX = x + Math.cos(ang) * len;
  const tipY = y + Math.sin(ang) * len + (droop || 0);
  const midX = x + Math.cos(ang) * len * 0.55;
  const midY = y + Math.sin(ang) * len * 0.55 - len * 0.16;
  limb(ctx, [[x, y], [midX, midY], [tipX, tipY]], 3.4, color);
  for (let i = 1; i <= 7; i++) {
    const t = i / 8;
    const px = lerp(lerp(x, midX, t), lerp(midX, tipX, t), t);
    const py = lerp(lerp(y, midY, t), lerp(midY, tipY, t), t);
    const ll = len * 0.34 * (1 - t * 0.62);
    leaf(ctx, px, py, ll, ll * 0.16, ang + 0.85, color);
    leaf(ctx, px, py, ll, ll * 0.16, ang - 0.85, color);
  }
}

// Layered conifer with optional snow shelves.
export function pine(ctx, x, y, s, color, snow) {
  limb(ctx, [[x, y], [x, y - 26 * s]], 7 * s, '#3a2a1c');
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers;
    const w = (58 - i * 11) * s;
    const ty = y - (18 + i * 30) * s;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - w, ty);
    ctx.quadraticCurveTo(x - w * 0.4, ty - 16 * s, x, ty - 44 * s);
    ctx.quadraticCurveTo(x + w * 0.4, ty - 16 * s, x + w, ty);
    ctx.quadraticCurveTo(x, ty + 12 * s, x - w, ty);
    ctx.fill();
    if (snow) {
      ctx.fillStyle = snow;
      ctx.beginPath();
      ctx.moveTo(x - w * 0.62, ty - 12 * s);
      ctx.quadraticCurveTo(x, ty - 30 * s, x + w * 0.62, ty - 12 * s);
      ctx.quadraticCurveTo(x, ty - 2 * s, x - w * 0.62, ty - 12 * s);
      ctx.fill();
    }
  }
}

// Flat-topped acacia canopy on a forked trunk.
export function acacia(ctx, x, y, s, trunk, canopy, rim) {
  limb(ctx, [[x, y], [x - 4 * s, y - 62 * s], [x - 34 * s, y - 104 * s]], 9 * s, trunk);
  limb(ctx, [[x - 4 * s, y - 62 * s], [x + 30 * s, y - 108 * s]], 8 * s, trunk);
  limb(ctx, [[x - 4 * s, y - 62 * s], [x + 2 * s, y - 116 * s]], 7 * s, trunk);
  ellipse(ctx, x, y - 122 * s, 96 * s, 21 * s, canopy);
  ellipse(ctx, x - 52 * s, y - 112 * s, 52 * s, 15 * s, canopy);
  ellipse(ctx, x + 56 * s, y - 113 * s, 54 * s, 16 * s, canopy);
  ellipse(ctx, x - 6 * s, y - 132 * s, 66 * s, 14 * s, rim);
}

// A tuft of grass blades fanning from one root point.
export function grass(ctx, rng, x, y, s, colors) {
  for (let i = 0; i < 9; i++) {
    const lean = rng.range(-16, 16) * s;
    const h = rng.range(20, 42) * s;
    limb(ctx, [[x, y], [x + lean * 0.4, y - h * 0.6], [x + lean, y - h]], 2.2 * s, rng.pick(colors));
  }
}

// Five-petal flower with a contrasting heart.
export function flower(ctx, x, y, r, petal, heart) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ellipse(ctx, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.62, r * 0.44, petal, a);
  }
  disc(ctx, x, y, r * 0.42, heart);
}

// Faceted rock: shaded polygon with a lit top facet.
export function rock(ctx, x, y, w, h, base, lit) {
  ctx.fillStyle = base;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.lineTo(x - w * 0.34, y - h * 0.72);
  ctx.lineTo(x - w * 0.05, y - h);
  ctx.lineTo(x + w * 0.3, y - h * 0.8);
  ctx.lineTo(x + w / 2, y - h * 0.3);
  ctx.lineTo(x + w * 0.42, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = lit;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.34, y - h * 0.72);
  ctx.lineTo(x - w * 0.05, y - h);
  ctx.lineTo(x + w * 0.3, y - h * 0.8);
  ctx.lineTo(x + w * 0.08, y - h * 0.52);
  ctx.lineTo(x - w * 0.16, y - h * 0.5);
  ctx.closePath();
  ctx.fill();
}

// Glowing toadstool with a spotted cap.
export function mushroom(ctx, x, y, s, cap, spot) {
  ellipse(ctx, x, y - 4 * s, 7 * s, 12 * s, '#e8dcc4');
  ctx.fillStyle = cap;
  ctx.beginPath();
  ctx.arc(x, y - 12 * s, 17 * s, Math.PI, 0);
  ctx.quadraticCurveTo(x, y - 4 * s, x - 17 * s, y - 12 * s);
  ctx.fill();
  disc(ctx, x - 7 * s, y - 20 * s, 2.6 * s, spot);
  disc(ctx, x + 5 * s, y - 24 * s, 3.2 * s, spot);
  disc(ctx, x + 11 * s, y - 16 * s, 2 * s, spot);
}

// Distant bird: two curved wing strokes.
export function birdMark(ctx, x, y, s, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 11 * s, y);
  ctx.quadraticCurveTo(x - 4 * s, y - 7 * s, x, y);
  ctx.quadraticCurveTo(x + 4 * s, y - 7 * s, x + 11 * s, y);
  ctx.stroke();
}

// Butterfly with patterned wings; `open` tilts the wings up.
export function butterfly(ctx, x, y, s, wing, edge, open) {
  const lift = open ? 0.55 : 0.15;
  for (const dir of [-1, 1]) {
    ellipse(ctx, x + dir * 11 * s, y - 6 * s, 13 * s, 8 * s, wing, dir * -lift);
    ellipse(ctx, x + dir * 9 * s, y + 6 * s, 10 * s, 7 * s, wing, dir * lift * 0.7);
    disc(ctx, x + dir * 13 * s, y - 7 * s, 3 * s, edge);
    disc(ctx, x + dir * 9 * s, y + 6 * s, 2.2 * s, edge);
  }
  ellipse(ctx, x, y, 3 * s, 11 * s, '#2c2118');
  limb(ctx, [[x, y - 9 * s], [x - 7 * s, y - 18 * s]], 1.6 * s, '#2c2118');
  limb(ctx, [[x, y - 9 * s], [x + 7 * s, y - 18 * s]], 1.6 * s, '#2c2118');
}

// Eye with a catchlight — the smallest unit of "alive".
export function eye(ctx, x, y, r, iris) {
  disc(ctx, x, y, r, '#fdfaf2');
  disc(ctx, x, y, r * 0.58, iris || '#33241a');
  disc(ctx, x + r * 0.22, y - r * 0.26, r * 0.2, '#ffffff');
}
