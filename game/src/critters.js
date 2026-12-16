// critters.js — the night train's passengers, drawn path by path:
// a cat conductor, a fox waiter, an owl astronomer and friends.
// drawCritter(ctx, kind, x, y, size, options) with y at the feet.
'use strict';

function critterEars(c, kind, x, y, s, fur, inner) {
  if (kind === 'cat' || kind === 'fox') {
    for (const sgn of [-1, 1]) {
      P.poly(c, [[x + sgn * 20 * s, y - 58 * s], [x + sgn * 27 * s, y - 92 * s], [x + sgn * 4 * s, y - 76 * s]]);
      P.fillStroke(c, fur, shade(fur, -46), 2);
      P.poly(c, [[x + sgn * 18 * s, y - 64 * s], [x + sgn * 22 * s, y - 83 * s], [x + sgn * 9 * s, y - 72 * s]]);
      P.fillStroke(c, inner, null);
    }
  } else if (kind === 'rabbit') {
    for (const sgn of [-1, 1]) {
      c.save();
      c.translate(x + sgn * 13 * s, y - 92 * s);
      c.rotate(sgn * 0.16);
      P.ell(c, 0, 0, 9 * s, 30 * s);
      P.fillStroke(c, fur, shade(fur, -40), 2);
      P.ell(c, 0, 3 * s, 4.6 * s, 21 * s);
      P.fillStroke(c, inner, null);
      c.restore();
    }
  } else if (kind === 'bear' || kind === 'mouse') {
    for (const sgn of [-1, 1]) {
      P.circle(c, x + sgn * 21 * s, y - 76 * s, (kind === 'mouse' ? 13 : 11) * s);
      P.fillStroke(c, fur, shade(fur, -44), 2);
      P.circle(c, x + sgn * 21 * s, y - 76 * s, (kind === 'mouse' ? 7.5 : 5.5) * s);
      P.fillStroke(c, inner, null);
    }
  } else if (kind === 'owl') {
    for (const sgn of [-1, 1]) {
      P.poly(c, [[x + sgn * 24 * s, y - 72 * s], [x + sgn * 30 * s, y - 92 * s], [x + sgn * 10 * s, y - 80 * s]]);
      P.fillStroke(c, fur, shade(fur, -46), 2);
    }
  }
}

function critterFace(c, kind, x, y, s, o) {
  const hy = y - 62 * s; // head centre height
  if (kind === 'owl') {
    for (const sgn of [-1, 1]) {
      P.circle(c, x + sgn * 12 * s, hy - 2 * s, 12.5 * s);
      P.fillStroke(c, '#fdf3da', shade(o.fur, -30), 1.6);
    }
  }
  if (kind === 'fox' || kind === 'cat' || kind === 'mouse' || kind === 'bear' || kind === 'rabbit') {
    P.ell(c, x, hy + 13 * s, 15 * s, 11 * s);
    P.fillStroke(c, o.muzzle, null);
  }
  // eyes: bright, sleepy arcs, or shut for the night
  for (const sgn of [-1, 1]) {
    const ex = x + sgn * (kind === 'owl' ? 12 : 11) * s;
    const ey = hy - (kind === 'owl' ? 2 : 4) * s;
    if (o.eyes === 'closed') {
      c.beginPath();
      c.arc(ex, ey - 2 * s, 5 * s, 0.25, Math.PI - 0.25);
      c.strokeStyle = INK;
      c.lineWidth = 2.2 * s;
      c.lineCap = 'round';
      c.stroke();
    } else {
      P.circle(c, ex, ey, (kind === 'owl' ? 5 : 3.6) * s);
      P.fillStroke(c, INK, null);
      P.circle(c, ex + 1.4 * s, ey - 1.4 * s, 1.3 * s);
      c.fillStyle = '#ffffff';
      c.fill();
    }
  }
  // nose and mouth
  if (kind === 'owl') {
    P.poly(c, [[x - 5 * s, hy + 7 * s], [x + 5 * s, hy + 7 * s], [x, hy + 15 * s]]);
    P.fillStroke(c, '#e89a2e', '#b56f14', 1.4);
  } else if (kind === 'penguin') {
    P.poly(c, [[x - 6 * s, hy + 6 * s], [x + 6 * s, hy + 6 * s], [x, hy + 14 * s]]);
    P.fillStroke(c, '#e87c2e', '#b5571a', 1.4);
  } else {
    P.ell(c, x, hy + 9 * s, 4.6 * s, 3.4 * s);
    P.fillStroke(c, kind === 'fox' || kind === 'bear' ? '#3a2a20' : '#c25a6b', null);
    c.beginPath();
    c.arc(x, hy + 12 * s, 6 * s, 0.3, Math.PI - 0.3);
    c.strokeStyle = 'rgba(40,30,30,0.65)';
    c.lineWidth = 1.8 * s;
    c.stroke();
  }
  if (kind === 'cat' || kind === 'mouse') {
    c.strokeStyle = 'rgba(50,44,60,0.45)';
    c.lineWidth = 1.3 * s;
    for (const sgn of [-1, 1]) {
      for (const dy of [-2, 3]) {
        c.beginPath();
        c.moveTo(x + sgn * 13 * s, hy + (9 + dy) * s);
        c.lineTo(x + sgn * 27 * s, hy + (7 + dy * 1.6) * s);
        c.stroke();
      }
    }
  }
  // blush
  for (const sgn of [-1, 1]) {
    P.ell(c, x + sgn * 19 * s, hy + 8 * s, 5.5 * s, 3.4 * s);
    c.fillStyle = 'rgba(240,140,140,0.40)';
    c.fill();
  }
  if (o.glasses) {
    c.strokeStyle = '#8a6a34';
    c.lineWidth = 2.4 * s;
    for (const sgn of [-1, 1]) {
      const gx = x + sgn * 12 * s;
      if (o.glasses === 'square') {
        P.rr(c, gx - 10 * s, hy - 14 * s, 20 * s, 19 * s, 4 * s);
        c.stroke();
      } else {
        P.circle(c, gx, hy - 4 * s, 10.5 * s);
        c.stroke();
      }
    }
    P.line(c, x - 2 * s, hy - 6 * s, x + 2 * s, hy - 6 * s, '#8a6a34', 2.4 * s);
  }
}

function drawCritter(c, kind, x, y, s, o) {
  o = o || {};
  o.fur = o.fur || '#c98d5a';
  o.muzzle = o.muzzle || '#f6e3c8';
  const inner = o.inner || '#f2b8c6';
  P.shadow(c, x, y + 3, 30 * s, 6.5 * s, 0.22);

  // tail first, behind the body
  if (kind === 'cat' || kind === 'fox') {
    c.beginPath();
    const sway = o.tailSway == null ? 1 : o.tailSway;
    c.moveTo(x + 20 * s, y - 14 * s);
    c.bezierCurveTo(x + 48 * s, y - 16 * s, x + 52 * s, y - 52 * s * sway, x + 36 * s, y - 62 * s * sway);
    c.strokeStyle = o.fur;
    c.lineWidth = (kind === 'fox' ? 15 : 10) * s;
    c.lineCap = 'round';
    c.stroke();
    if (kind === 'fox') {
      P.circle(c, x + 36 * s, y - 62 * s * sway, 8.5 * s);
      P.fillStroke(c, '#fdf3da', null);
    }
    if (o.tailStripes) {
      c.strokeStyle = shade(o.fur, -52);
      c.lineWidth = 3.4 * s;
      for (const t of [0.45, 0.68]) {
        const tx = x + lerp(34, 44, t) * s;
        const ty = y - lerp(30, 56, t) * s * sway;
        c.beginPath();
        c.moveTo(tx - 6 * s, ty);
        c.lineTo(tx + 6 * s, ty - 4 * s);
        c.stroke();
      }
    }
  }
  if (kind === 'mouse') {
    c.beginPath();
    c.moveTo(x - 18 * s, y - 8 * s);
    c.bezierCurveTo(x - 52 * s, y - 4 * s, x - 58 * s, y - 30 * s, x - 44 * s, y - 44 * s);
    c.strokeStyle = '#d9a0a8';
    c.lineWidth = 4 * s;
    c.lineCap = 'round';
    c.stroke();
  }

  // body: a soft pear
  const bodyG = c.createLinearGradient(x, y - 52 * s, x, y);
  bodyG.addColorStop(0, shade(o.fur, 22));
  bodyG.addColorStop(1, shade(o.fur, -14));
  c.beginPath();
  c.moveTo(x - 26 * s, y);
  c.bezierCurveTo(x - 32 * s, y - 34 * s, x - 18 * s, y - 50 * s, x, y - 50 * s);
  c.bezierCurveTo(x + 18 * s, y - 50 * s, x + 32 * s, y - 34 * s, x + 26 * s, y);
  c.closePath();
  c.fillStyle = bodyG;
  c.fill();
  c.strokeStyle = shade(o.fur, -48);
  c.lineWidth = 2.2;
  c.stroke();
  // belly
  P.ell(c, x, y - 20 * s, 15 * s, 19 * s);
  c.fillStyle = o.muzzle;
  c.globalAlpha = 0.92;
  c.fill();
  c.globalAlpha = 1;
  if (kind === 'owl') {
    c.strokeStyle = 'rgba(90,60,30,0.35)';
    c.lineWidth = 1.6;
    for (let row = 0; row < 3; row++) {
      for (let col = -1; col <= 1; col++) {
        c.beginPath();
        c.arc(x + col * 10 * s, y - (30 - row * 10) * s, 5.5 * s, 0.2, Math.PI - 0.2);
        c.stroke();
      }
    }
  }
  // arms / wings
  for (const sgn of [-1, 1]) {
    c.save();
    c.translate(x + sgn * 25 * s, y - 34 * s);
    c.rotate(sgn * (o.armLift ? -0.9 : 0.5));
    P.ell(c, 0, 10 * s, 7.5 * s, 15 * s);
    P.fillStroke(c, shade(o.fur, -8), shade(o.fur, -48), 1.8);
    c.restore();
  }
  // feet
  for (const sgn of [-1, 1]) {
    P.ell(c, x + sgn * 14 * s, y - 1 * s, 10 * s, 4.6 * s);
    P.fillStroke(c, kind === 'penguin' ? '#e87c2e' : shade(o.fur, -26), shade(o.fur, -52), 1.6);
  }

  // head
  critterEars(c, kind, x, y, s, o.fur, inner);
  const headG = c.createRadialGradient(x - 10 * s, y - 76 * s, 6, x, y - 62 * s, 34 * s);
  headG.addColorStop(0, shade(o.fur, 30));
  headG.addColorStop(1, shade(o.fur, -8));
  P.circle(c, x, y - 62 * s, 29 * s);
  c.fillStyle = headG;
  c.fill();
  c.strokeStyle = shade(o.fur, -48);
  c.lineWidth = 2.2;
  c.stroke();
  if (kind === 'penguin') {
    P.ell(c, x, y - 60 * s, 21 * s, 24 * s);
    P.fillStroke(c, '#fdf6ea', null);
  }
  if (kind === 'fox') {
    for (const sgn of [-1, 1]) {
      P.poly(c, [[x + sgn * 28 * s, y - 56 * s], [x + sgn * 13 * s, y - 40 * s], [x + sgn * 26 * s, y - 38 * s]]);
      P.fillStroke(c, '#fdf3da', null);
    }
  }
  critterFace(c, kind, x, y, s, o);

  // wardrobe
  if (o.scarf) {
    P.rr(c, x - 21 * s, y - 40 * s, 42 * s, 12 * s, 6 * s);
    P.fillStroke(c, o.scarf, shade(o.scarf, -44), 2);
    P.rr(c, x + 9 * s, y - 32 * s, 12 * s, 26 * s, 5 * s);
    P.fillStroke(c, shade(o.scarf, -12), shade(o.scarf, -44), 1.8);
    c.strokeStyle = 'rgba(255,255,255,0.5)';
    c.lineWidth = 2;
    for (const fy of [-24, -17]) {
      P.line(c, x + 11 * s, y + fy * s, x + 19 * s, y + fy * s, 'rgba(255,255,255,0.5)', 2);
    }
  }
  if (o.bowtie) {
    for (const sgn of [-1, 1]) {
      P.poly(c, [[x, y - 38 * s], [x + sgn * 15 * s, y - 45 * s], [x + sgn * 15 * s, y - 31 * s]]);
      P.fillStroke(c, o.bowtie, shade(o.bowtie, -44), 1.8);
    }
    P.circle(c, x, y - 38 * s, 4.4 * s);
    P.fillStroke(c, shade(o.bowtie, -16), shade(o.bowtie, -44), 1.4);
  }
  if (o.hat) {
    P.hat(c, x, y - 86 * s, s * 0.92, o.hat, o.hatBand || '#f2c14e', o.pom);
    if (o.hatBadge === 'star') P.starShape(c, x, y - 96 * s, 6.5 * s, '#f2c14e');
    if (o.hatBadge === 'moon') {
      P.circle(c, x, y - 96 * s, 6 * s);
      P.fillStroke(c, '#f6ead0', '#a8894a', 1.2);
      P.circle(c, x + 2.6 * s, y - 98 * s, 5 * s);
      c.fillStyle = shade(o.hat, 10);
      c.fill();
    }
  }
  if (o.nightcap) {
    c.beginPath();
    c.moveTo(x - 24 * s, y - 82 * s);
    c.quadraticCurveTo(x - 6 * s, y - 112 * s, x + 30 * s, y - 104 * s);
    c.quadraticCurveTo(x + 16 * s, y - 92 * s, x + 24 * s, y - 82 * s);
    c.closePath();
    P.fillStroke(c, o.nightcap, shade(o.nightcap, -44), 2);
    P.rr(c, x - 25 * s, y - 88 * s, 50 * s, 10 * s, 5 * s);
    P.fillStroke(c, '#fdf6e0', '#c9b183', 1.6);
    P.circle(c, x + 31 * s, y - 103 * s, 7 * s);
    P.fillStroke(c, '#fdf6e0', '#c9b183', 1.6);
    P.starShape(c, x - 4 * s, y - 97 * s, 6 * s, '#f2c14e');
  }
}
