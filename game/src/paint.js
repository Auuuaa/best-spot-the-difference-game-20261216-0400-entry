// paint.js — the night train's paintbox: gradients, lamplight, wood, glass,
// snow and steam. Every scene is drawn path by path on canvas; there are
// no image assets anywhere in the game.
'use strict';

const INK = '#1d2438'; // the deep blue-black every outline shares

const P = {
  // ---- basic shapes -----------------------------------------------------
  rr(c, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + rad, y);
    c.arcTo(x + w, y, x + w, y + h, rad);
    c.arcTo(x + w, y + h, x, y + h, rad);
    c.arcTo(x, y + h, x, y, rad);
    c.arcTo(x, y, x + w, y, rad);
    c.closePath();
  },
  ell(c, x, y, rx, ry, rot) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
  },
  circle(c, x, y, r) { P.ell(c, x, y, r, r); },
  poly(c, pts) {
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath();
  },
  fillStroke(c, fill, stroke, width) {
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width || 2;
      c.lineJoin = 'round';
      c.stroke();
    }
  },
  line(c, x1, y1, x2, y2, color, width) {
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.strokeStyle = color;
    c.lineWidth = width || 2;
    c.lineCap = 'round';
    c.stroke();
  },
  shadow(c, x, y, rx, ry, alpha) {
    P.ell(c, x, y, rx, ry);
    c.fillStyle = 'rgba(16,18,38,' + (alpha || 0.22) + ')';
    c.fill();
  },

  // ---- sky, light, weather ---------------------------------------------
  sky(c, stops, w, h) {
    const g = c.createLinearGradient(0, 0, 0, h || PANEL_H);
    for (const [at, color] of stops) g.addColorStop(at, color);
    c.fillStyle = g;
    c.fillRect(0, 0, w || PANEL_W, h || PANEL_H);
  },
  stars(c, seed, count, box, bright) {
    const r = dice(rngStream(seed, 'stars'));
    for (let i = 0; i < count; i++) {
      const x = box.x + r.next() * box.w;
      const y = box.y + r.next() * box.h;
      const s = r.range(0.7, bright ? 2.4 : 1.7);
      c.globalAlpha = r.range(0.35, 1);
      c.fillStyle = r.chance(0.2) ? '#ffe9b8' : '#eef2ff';
      P.circle(c, x, y, s);
      c.fill();
      if (s > 1.9) { // four-point sparkle on the proud ones
        c.globalAlpha *= 0.7;
        P.line(c, x - s * 3, y, x + s * 3, y, '#eef2ff', 1);
        P.line(c, x, y - s * 3, x, y + s * 3, '#eef2ff', 1);
      }
    }
    c.globalAlpha = 1;
  },
  moon(c, x, y, r, phase) {
    P.glow(c, x, y, r * 3.1, 'rgba(255,240,200,0.30)');
    P.circle(c, x, y, r);
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.2, x, y, r);
    g.addColorStop(0, '#fff8e2');
    g.addColorStop(1, '#f3d98f');
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = 'rgba(120,90,40,0.35)';
    c.lineWidth = 1.5;
    c.stroke();
    // craters, same every night
    c.fillStyle = 'rgba(214,178,110,0.5)';
    for (const [dx, dy, cr] of [[-0.3, 0.15, 0.18], [0.25, -0.3, 0.13], [0.4, 0.35, 0.1]]) {
      P.circle(c, x + dx * r, y + dy * r, cr * r);
      c.fill();
    }
    if (phase === 'crescent') {
      // bite a shadow disc out of the moon
      c.save();
      P.circle(c, x, y, r);
      c.clip();
      P.circle(c, x + r * 0.62, y - r * 0.28, r * 0.88);
      c.fillStyle = 'rgba(24,30,64,0.92)';
      c.fill();
      c.restore();
    }
  },
  glow(c, x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(255,220,150,0)');
    c.fillStyle = g;
    P.circle(c, x, y, r);
    c.fill();
  },
  cloud(c, x, y, s, color, alpha) {
    c.save();
    c.globalAlpha = alpha == null ? 0.9 : alpha;
    c.fillStyle = color;
    for (const [dx, dy, r] of [[0, 0, 26], [-30, 6, 19], [30, 7, 21], [-12, -10, 18], [16, -8, 16]]) {
      P.ell(c, x + dx * s, y + dy * s, r * s, r * 0.62 * s);
      c.fill();
    }
    c.restore();
  },
  bird(c, x, y, s, color) {
    c.beginPath();
    c.moveTo(x - 9 * s, y);
    c.quadraticCurveTo(x - 4 * s, y - 6 * s, x, y);
    c.quadraticCurveTo(x + 4 * s, y - 6 * s, x + 9 * s, y);
    c.strokeStyle = color || INK;
    c.lineWidth = 2 * s;
    c.lineCap = 'round';
    c.stroke();
  },
  mountains(c, seed, baseY, color, snowColor, amp) {
    const r = dice(rngStream(seed, 'peaks'));
    const peaks = [];
    let x = -30;
    while (x < PANEL_W + 40) {
      peaks.push([x, baseY - r.range(amp * 0.35, amp)]);
      x += r.range(70, 130);
      peaks.push([x, baseY - r.range(6, amp * 0.3)]);
      x += r.range(40, 80);
    }
    c.beginPath();
    c.moveTo(-30, baseY + 4);
    for (const [px, py] of peaks) c.lineTo(px, py);
    c.lineTo(PANEL_W + 30, baseY + 4);
    c.closePath();
    c.fillStyle = color;
    c.fill();
    if (snowColor) {
      c.fillStyle = snowColor;
      for (const [px, py] of peaks) {
        if (baseY - py > amp * 0.55) {
          P.poly(c, [[px - 13, py + 20], [px, py], [px + 13, py + 20], [px + 5, py + 14], [px, py + 21], [px - 6, py + 13]]);
          c.fill();
        }
      }
    }
  },
  pine(c, x, y, s, color, snow) {
    c.fillStyle = '#4a3423';
    c.fillRect(x - 3 * s, y - 12 * s, 6 * s, 12 * s);
    for (let tier = 0; tier < 3; tier++) {
      const w = (34 - tier * 8) * s;
      const ty = y - 10 * s - tier * 22 * s;
      P.poly(c, [[x - w / 2, ty], [x, ty - 30 * s], [x + w / 2, ty]]);
      P.fillStroke(c, color, 'rgba(10,20,24,0.35)', 1.5);
      if (snow) {
        P.poly(c, [[x - w * 0.22, ty - 17 * s], [x, ty - 30 * s], [x + w * 0.22, ty - 17 * s], [x, ty - 12 * s]]);
        c.fillStyle = 'rgba(240,246,255,0.85)';
        c.fill();
      }
    }
  },
  snowfall(c, seed, count, box) {
    const r = dice(rngStream(seed, 'snow'));
    c.fillStyle = '#ffffff';
    for (let i = 0; i < count; i++) {
      c.globalAlpha = r.range(0.35, 0.95);
      P.circle(c, box.x + r.next() * box.w, box.y + r.next() * box.h, r.range(1, 2.8));
      c.fill();
    }
    c.globalAlpha = 1;
  },
  steam(c, x, y, puffs, color, s) {
    c.save();
    c.strokeStyle = color || 'rgba(255,255,255,0.75)';
    c.lineWidth = 2.4 * (s || 1);
    c.lineCap = 'round';
    for (let i = 0; i < puffs; i++) {
      const ox = (i - (puffs - 1) / 2) * 9 * (s || 1);
      c.beginPath();
      c.moveTo(x + ox, y);
      c.bezierCurveTo(x + ox - 5, y - 9, x + ox + 5, y - 15, x + ox - 2, y - 25 * (s || 1));
      c.stroke();
    }
    c.restore();
  },
  smokePuffs(c, x, y, count, drift) {
    for (let i = 0; i < count; i++) {
      const t = i / Math.max(1, count - 1);
      P.ell(c, x + drift * t * 46, y - i * 17, 9 + t * 15, 7 + t * 10);
      c.fillStyle = 'rgba(226,230,244,' + (0.75 - t * 0.4) + ')';
      c.fill();
    }
  },

  // ---- architecture -----------------------------------------------------
  wallPanels(c, x, y, w, h, base, trim) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, base);
    g.addColorStop(1, shade(base, -26));
    c.fillStyle = g;
    c.fillRect(x, y, w, h);
    c.strokeStyle = trim;
    c.lineWidth = 2;
    const cols = Math.max(2, Math.round(w / 118));
    for (let i = 0; i < cols; i++) {
      const px = x + 12 + (i * (w - 24)) / cols;
      c.strokeRect(px, y + 14, (w - 24) / cols - 12, h - 28);
    }
  },
  woodFloor(c, y, h, base) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, shade(base, 12));
    g.addColorStop(1, shade(base, -34));
    c.fillStyle = g;
    c.fillRect(0, y, PANEL_W, h);
    c.strokeStyle = 'rgba(40,22,10,0.35)';
    c.lineWidth = 1.5;
    for (let i = 0; i < 7; i++) {
      const fy = y + (i * h) / 6;
      P.line(c, 0, fy, PANEL_W, fy, 'rgba(40,22,10,0.30)', 1.5);
    }
    for (let i = 0; i < 9; i++) {
      const fx = (i * PANEL_W) / 8 + (i % 2) * 26;
      P.line(c, fx, y, fx - 18, y + h, 'rgba(40,22,10,0.20)', 1.5);
    }
  },
  checkFloor(c, y, h, a, b) {
    const rows = 4;
    for (let row = 0; row < rows; row++) {
      const ry = y + (row * h) / rows;
      const rh = h / rows;
      const cols = 10;
      for (let col = 0; col < cols; col++) {
        const cw = PANEL_W / cols;
        c.fillStyle = (row + col) % 2 ? a : b;
        c.beginPath();
        c.moveTo(col * cw - row * 7, ry);
        c.lineTo((col + 1) * cw - row * 7, ry);
        c.lineTo((col + 1) * cw - (row + 1) * 7, ry + rh);
        c.lineTo(col * cw - (row + 1) * 7, ry + rh);
        c.closePath();
        c.fill();
      }
    }
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, 'rgba(20,16,40,0.28)');
    g.addColorStop(0.4, 'rgba(20,16,40,0)');
    g.addColorStop(1, 'rgba(20,16,40,0.30)');
    c.fillStyle = g;
    c.fillRect(0, y, PANEL_W, h);
  },
  rug(c, x, y, w, h, base, motif) {
    P.rr(c, x, y, w, h, 14);
    P.fillStroke(c, base, shade(base, -40), 2);
    P.rr(c, x + 9, y + 7, w - 18, h - 14, 10);
    c.strokeStyle = motif;
    c.lineWidth = 2;
    c.stroke();
    const n = Math.max(3, Math.round(w / 64));
    for (let i = 0; i < n; i++) {
      const cx = x + ((i + 0.5) * w) / n;
      const cy = y + h / 2;
      P.poly(c, [[cx, cy - h * 0.26], [cx + 13, cy], [cx, cy + h * 0.26], [cx - 13, cy]]);
      P.fillStroke(c, motif, null);
      P.circle(c, cx, cy, 3.4);
      c.fillStyle = base;
      c.fill();
    }
  },
  windowFrame(c, x, y, w, h, frameColor) {
    // a thick stroked frame, so the night painted inside stays visible
    P.rr(c, x - 4, y - 4, w + 8, h + 8, 14);
    c.strokeStyle = frameColor;
    c.lineWidth = 11;
    c.stroke();
    P.rr(c, x - 9.5, y - 9.5, w + 19, h + 19, 17);
    c.strokeStyle = shade(frameColor, -46);
    c.lineWidth = 2.5;
    c.stroke();
    P.rr(c, x + 1.5, y + 1.5, w - 3, h - 3, 10);
    c.strokeStyle = 'rgba(255,255,255,0.35)';
    c.lineWidth = 2;
    c.stroke();
    // brass latch at the sill
    P.rr(c, x + w / 2 - 9, y + h - 3, 18, 8, 3);
    P.fillStroke(c, '#c9a24d', '#7d5f27', 1.4);
  },
  windowCross(c, x, y, w, h, color) {
    P.line(c, x + w / 2, y, x + w / 2, y + h, color, 5);
    P.line(c, x, y + h / 2, x + w, y + h / 2, color, 5);
  },
  curtain(c, x, y, w, h, color, side, stripe) {
    // a gathered drape hanging from a rod; side = -1 left, +1 right
    c.save();
    const g = c.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, shade(color, side < 0 ? 18 : -22));
    g.addColorStop(0.55, color);
    g.addColorStop(1, shade(color, side < 0 ? -22 : 18));
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + w, y);
    c.bezierCurveTo(x + w - side * 4, y + h * 0.4, x + w * (side < 0 ? 0.42 : 0.58), y + h * 0.62, x + w * (side < 0 ? 0.3 : 0.7), y + h);
    c.lineTo(x + (side < 0 ? 2 : w - 2), y + h);
    c.bezierCurveTo(x + (side < 0 ? 4 : w - 4), y + h * 0.6, x + (side < 0 ? 2 : w - 2), y + h * 0.3, x, y);
    c.closePath();
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = shade(color, -44);
    c.lineWidth = 2;
    c.stroke();
    c.clip();
    c.strokeStyle = 'rgba(0,0,0,0.18)';
    c.lineWidth = 3;
    for (let i = 1; i < 4; i++) {
      c.beginPath();
      c.moveTo(x + (i * w) / 4, y);
      c.quadraticCurveTo(x + (i * w) / 4 + side * 5, y + h * 0.55, x + (i * w) / 4 - side * 3, y + h);
      c.stroke();
    }
    if (stripe) {
      c.fillStyle = stripe;
      c.fillRect(x, y + h - 20, w, 9);
    }
    c.restore();
  },
  rod(c, x, y, w) {
    P.line(c, x, y, x + w, y, '#8a6a34', 5);
    for (const ex of [x, x + w]) {
      P.circle(c, ex, y, 6);
      P.fillStroke(c, '#c9a24d', '#7d5f27', 1.5);
    }
  },
  hangingLamp(c, x, y, drop, shadeColor, lit) {
    P.line(c, x, y, x, y + drop, INK, 2.5);
    if (lit) P.glow(c, x, y + drop + 20, 74, 'rgba(255,205,120,0.42)');
    P.poly(c, [[x - 27, y + drop + 22], [x - 11, y + drop], [x + 11, y + drop], [x + 27, y + drop + 22]]);
    P.fillStroke(c, shadeColor, shade(shadeColor, -48), 2);
    P.circle(c, x, y + drop + 24, 7.5);
    P.fillStroke(c, lit ? '#ffe6ae' : '#9aa0b4', '#8a6a34', 1.5);
  },
  wallSconce(c, x, y, lit, shadeColor) {
    if (lit) P.glow(c, x, y, 56, 'rgba(255,205,120,0.40)');
    P.poly(c, [[x - 17, y + 8], [x - 7, y - 12], [x + 7, y - 12], [x + 17, y + 8]]);
    P.fillStroke(c, shadeColor || '#b5542f', '#6e2f1a', 2);
    P.circle(c, x, y + 10, 5.5);
    P.fillStroke(c, lit ? '#ffe6ae' : '#9aa0b4', '#8a6a34', 1.2);
    P.line(c, x, y + 14, x, y + 26, '#8a6a34', 3.5);
  },
  clockFace(c, x, y, r, hourAngle, minAngle, rim) {
    P.circle(c, x, y, r + 4);
    P.fillStroke(c, rim || '#8a6a34', shade(rim || '#8a6a34', -40), 2);
    P.circle(c, x, y, r);
    P.fillStroke(c, '#fdf6e0', '#b49b5e', 1.5);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      const big = i % 3 === 0;
      P.line(c, x + Math.sin(a) * (r - (big ? 8 : 5)), y - Math.cos(a) * (r - (big ? 8 : 5)),
        x + Math.sin(a) * (r - 2.5), y - Math.cos(a) * (r - 2.5), '#5a4a2a', big ? 2.6 : 1.4);
    }
    P.line(c, x, y, x + Math.sin(hourAngle) * r * 0.52, y - Math.cos(hourAngle) * r * 0.52, INK, 3.6);
    P.line(c, x, y, x + Math.sin(minAngle) * r * 0.78, y - Math.cos(minAngle) * r * 0.78, INK, 2.4);
    P.circle(c, x, y, 3.2);
    P.fillStroke(c, '#b5542f', null);
  },
  poster(c, x, y, w, h, bg, drawInner) {
    P.shadow(c, x + w / 2, y + h + 4, w * 0.52, 5, 0.18);
    P.rr(c, x, y, w, h, 4);
    P.fillStroke(c, bg, '#8a6a34', 3.5);
    c.save();
    P.rr(c, x + 5, y + 5, w - 10, h - 10, 3);
    c.clip();
    drawInner(x + 5, y + 5, w - 10, h - 10);
    c.restore();
  },
  bunting(c, x1, y1, x2, y2, colors, flipIndex, flipColor) {
    const n = 9;
    c.beginPath();
    c.moveTo(x1, y1);
    c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 30, x2, y2);
    c.strokeStyle = 'rgba(240,230,200,0.8)';
    c.lineWidth = 2;
    c.stroke();
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const bx = lerp(x1, x2, t);
      const by = lerp(y1, y2, t) + Math.sin(t * Math.PI) * 26;
      P.poly(c, [[bx - 12, by], [bx + 12, by], [bx, by + 24]]);
      P.fillStroke(c, i === flipIndex ? flipColor : colors[i % colors.length], 'rgba(20,20,40,0.35)', 1.2);
    }
  },

  // ---- furniture & props -------------------------------------------------
  table(c, x, y, w, topColor, legColor) {
    P.ell(c, x, y, w / 2, w * 0.16);
    P.fillStroke(c, topColor, shade(topColor, -42), 2.5);
    P.ell(c, x, y - 3, w / 2 - 8, w * 0.16 - 4);
    c.strokeStyle = 'rgba(255,255,255,0.30)';
    c.lineWidth = 2;
    c.stroke();
    P.poly(c, [[x - 7, y + 4], [x + 7, y + 4], [x + 11, y + 58], [x - 11, y + 58]]);
    P.fillStroke(c, legColor || '#4c3620', null);
    P.ell(c, x, y + 60, 26, 6);
    P.fillStroke(c, legColor || '#4c3620', shade(legColor || '#4c3620', -30), 1.5);
  },
  chair(c, x, y, s, color, cushion) {
    P.rr(c, x - 24 * s, y - 62 * s, 48 * s, 56 * s, 16 * s);
    P.fillStroke(c, color, shade(color, -44), 2.5);
    P.rr(c, x - 17 * s, y - 54 * s, 34 * s, 40 * s, 12 * s);
    P.fillStroke(c, cushion, shade(cushion, -36), 1.8);
    P.rr(c, x - 27 * s, y - 12 * s, 54 * s, 14 * s, 6 * s);
    P.fillStroke(c, color, shade(color, -44), 2);
    for (const dx of [-20, 20]) {
      P.line(c, x + dx * s, y + 2 * s, x + dx * 1.12 * s, y + 34 * s, shade(color, -50), 5 * s);
    }
  },
  bench(c, x, y, w, wood, iron) {
    for (let i = 0; i < 3; i++) {
      P.rr(c, x - w / 2, y - 46 + i * 13, w, 9, 4);
      P.fillStroke(c, wood, shade(wood, -40), 1.6);
    }
    P.rr(c, x - w / 2 - 3, y - 4, w + 6, 11, 4);
    P.fillStroke(c, shade(wood, 8), shade(wood, -40), 1.8);
    for (const dx of [-w / 2 + 12, w / 2 - 12]) {
      P.poly(c, [[x + dx - 5, y + 7], [x + dx + 5, y + 7], [x + dx + 8, y + 38], [x + dx - 8, y + 38]]);
      P.fillStroke(c, iron, shade(iron, -30), 1.5);
      P.line(c, x + dx, y - 46, x + dx, y + 8, iron, 5);
    }
  },
  suitcase(c, x, y, w, h, color, strap, sticker) {
    P.shadow(c, x, y + h / 2 + 3, w * 0.52, 5, 0.2);
    P.rr(c, x - w / 2, y - h / 2, w, h, 9);
    const g = c.createLinearGradient(x, y - h / 2, x, y + h / 2);
    g.addColorStop(0, shade(color, 20));
    g.addColorStop(1, shade(color, -18));
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = shade(color, -48);
    c.lineWidth = 2.4;
    c.stroke();
    for (const fx of [-0.28, 0.28]) {
      c.fillStyle = strap;
      c.fillRect(x + fx * w - 4, y - h / 2, 8, h);
      P.rr(c, x + fx * w - 6, y - 6, 12, 12, 2.5);
      P.fillStroke(c, '#c9a24d', '#7d5f27', 1.4);
    }
    c.beginPath();
    c.moveTo(x - 14, y - h / 2);
    c.quadraticCurveTo(x, y - h / 2 - 15, x + 14, y - h / 2);
    c.strokeStyle = shade(color, -52);
    c.lineWidth = 5;
    c.stroke();
    if (sticker) {
      c.save();
      c.translate(x + w * 0.05, y + h * 0.16);
      c.rotate(-0.14);
      if (sticker === 'star') P.starShape(c, 0, 0, 11, '#f2c14e');
      else if (sticker === 'moon') {
        P.circle(c, 0, 0, 10);
        P.fillStroke(c, '#f6ead0', '#a8894a', 1.4);
        P.circle(c, 4.5, -3, 8.4);
        c.fillStyle = color;
        c.fill();
      } else {
        P.circle(c, 0, 0, 10);
        P.fillStroke(c, sticker, 'rgba(30,30,50,0.4)', 1.4);
        P.starShape(c, 0, 0, 6, '#fff6dd');
      }
      c.restore();
    }
  },
  crate(c, x, y, w, h, color, stencil) {
    P.rr(c, x - w / 2, y - h / 2, w, h, 3);
    P.fillStroke(c, color, shade(color, -46), 2.4);
    c.strokeStyle = shade(color, -34);
    c.lineWidth = 2;
    for (let i = 1; i < 3; i++) {
      P.line(c, x - w / 2 + 3, y - h / 2 + (i * h) / 3, x + w / 2 - 3, y - h / 2 + (i * h) / 3, shade(color, -30), 2);
    }
    P.line(c, x - w / 2 + 4, y - h / 2 + 4, x + w / 2 - 4, y + h / 2 - 4, shade(color, -26), 5);
    P.line(c, x + w / 2 - 4, y - h / 2 + 4, x - w / 2 + 4, y + h / 2 - 4, shade(color, -26), 5);
    if (stencil === 'star') P.starShape(c, x, y, 13, 'rgba(250,240,210,0.9)');
    else if (stencil === 'moon') {
      P.circle(c, x, y, 12);
      c.fillStyle = 'rgba(250,240,210,0.9)';
      c.fill();
      P.circle(c, x + 5, y - 4, 10);
      c.fillStyle = color;
      c.fill();
    }
  },
  parcel(c, x, y, w, h, color, bow) {
    P.rr(c, x - w / 2, y - h / 2, w, h, 4);
    P.fillStroke(c, color, shade(color, -42), 2.2);
    P.line(c, x, y - h / 2, x, y + h / 2, 'rgba(90,60,30,0.55)', 3);
    P.line(c, x - w / 2, y, x + w / 2, y, 'rgba(90,60,30,0.55)', 3);
    if (bow) {
      for (const s of [-1, 1]) {
        P.ell(c, x + s * 9, y - h / 2 - 4, 10, 6, s * 0.5);
        P.fillStroke(c, bow, shade(bow, -40), 1.6);
      }
      P.circle(c, x, y - h / 2 - 3, 4);
      P.fillStroke(c, shade(bow, 14), shade(bow, -40), 1.2);
    }
  },
  tag(c, x, y, color, rot) {
    c.save();
    c.translate(x, y);
    c.rotate(rot || 0.2);
    P.line(c, 0, -16, 0, -4, '#cbb98a', 1.8);
    P.rr(c, -11, -4, 22, 30, 4);
    P.fillStroke(c, color, shade(color, -44), 1.8);
    P.circle(c, 0, 2, 3);
    P.fillStroke(c, '#fdf6e0', shade(color, -44), 1.2);
    P.line(c, -6, 12, 6, 12, 'rgba(60,44,20,0.55)', 2);
    P.line(c, -6, 18, 3, 18, 'rgba(60,44,20,0.4)', 2);
    c.restore();
  },
  book(c, x, y, w, h, color, rot) {
    c.save();
    c.translate(x, y);
    c.rotate(rot || 0);
    P.rr(c, -w / 2, -h / 2, w, h, 3);
    P.fillStroke(c, color, shade(color, -48), 2);
    c.fillStyle = '#fdf6e0';
    c.fillRect(-w / 2 + 4, -h / 2 + 3, w - 7, h - 6);
    P.rr(c, -w / 2, -h / 2, w * 0.34, h, 3);
    P.fillStroke(c, color, shade(color, -48), 1.6);
    P.starShape(c, -w / 2 + w * 0.17, 0, 6, '#f2c14e');
    c.restore();
  },
  mug(c, x, y, color, steamPuffs) {
    if (steamPuffs) P.steam(c, x, y - 16, steamPuffs, 'rgba(255,255,255,0.8)', 0.8);
    P.rr(c, x - 11, y - 13, 22, 24, 4);
    P.fillStroke(c, color, shade(color, -46), 2);
    c.beginPath();
    c.arc(x + 14, y - 1, 7, -1.2, 1.2);
    c.strokeStyle = shade(color, -30);
    c.lineWidth = 3.4;
    c.stroke();
    P.ell(c, x, y - 13, 11, 3.6);
    P.fillStroke(c, '#5a3a22', null);
    P.starShape(c, x, y + 1, 5.5, 'rgba(255,246,221,0.9)');
  },
  plant(c, x, y, s, potColor, leaves) {
    for (let i = 0; i < leaves; i++) {
      const a = -Math.PI / 2 + (i - (leaves - 1) / 2) * 0.42;
      const lx = x + Math.cos(a) * 26 * s;
      const ly = y - 20 * s + Math.sin(a) * 24 * s;
      c.save();
      c.translate(lx, ly);
      c.rotate(a + Math.PI / 2);
      P.ell(c, 0, 0, 7 * s, 16 * s);
      P.fillStroke(c, i % 2 ? '#3f7d4e' : '#4c9459', '#2c5a38', 1.4);
      c.restore();
      P.line(c, x, y - 12 * s, lx, ly + 8 * s, '#2c5a38', 2);
    }
    P.poly(c, [[x - 15 * s, y - 14 * s], [x + 15 * s, y - 14 * s], [x + 11 * s, y + 12 * s], [x - 11 * s, y + 12 * s]]);
    P.fillStroke(c, potColor, shade(potColor, -44), 2);
    P.rr(c, x - 17 * s, y - 20 * s, 34 * s, 9 * s, 3);
    P.fillStroke(c, shade(potColor, 14), shade(potColor, -44), 1.6);
  },
  flower(c, x, y, r, petal, center) {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      P.ell(c, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.55, r * 0.4, a);
      P.fillStroke(c, petal, shade(petal, -36), 1.2);
    }
    P.circle(c, x, y, r * 0.42);
    P.fillStroke(c, center || '#f2c14e', shade(center || '#f2c14e', -36), 1.2);
  },
  vaseFlowers(c, x, y, vaseColor, flowerColors) {
    flowerColors.forEach((col, i) => {
      const fx = x + (i - (flowerColors.length - 1) / 2) * 17;
      const fy = y - 44 - (i % 2) * 9;
      P.line(c, x, y - 14, fx, fy + 6, '#3f7d4e', 2.6);
      P.flower(c, fx, fy, 10, col);
    });
    P.poly(c, [[x - 7, y - 24], [x + 7, y - 24], [x + 12, y], [x - 12, y]]);
    P.fillStroke(c, vaseColor, shade(vaseColor, -44), 2);
    P.ell(c, x, y - 24, 8, 3);
    P.fillStroke(c, shade(vaseColor, -24), null);
  },
  candle(c, x, y, h, lit, wax) {
    if (lit) P.glow(c, x, y - h - 9, 30, 'rgba(255,190,100,0.45)');
    P.rr(c, x - 5, y - h, 10, h, 3);
    P.fillStroke(c, wax || '#f6ead0', '#c9b183', 1.6);
    P.ell(c, x, y + 2, 11, 3.4);
    P.fillStroke(c, '#8a6a34', '#6b5024', 1.2);
    if (lit) {
      P.ell(c, x, y - h - 8, 4.4, 8.5);
      const g = c.createRadialGradient(x, y - h - 5, 1, x, y - h - 8, 9);
      g.addColorStop(0, '#fff3c4');
      g.addColorStop(1, '#f08c2e');
      c.fillStyle = g;
      c.fill();
    } else {
      P.steam(c, x, y - h - 2, 1, 'rgba(200,205,225,0.7)', 0.55);
    }
  },
  teapot(c, x, y, s, color) {
    P.ell(c, x, y, 26 * s, 19 * s);
    const g = c.createRadialGradient(x - 8 * s, y - 8 * s, 4, x, y, 28 * s);
    g.addColorStop(0, shade(color, 34));
    g.addColorStop(1, shade(color, -16));
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = shade(color, -50);
    c.lineWidth = 2.2;
    c.stroke();
    P.poly(c, [[x - 22 * s, y - 4 * s], [x - 38 * s, y - 16 * s], [x - 34 * s, y + 4 * s]]);
    P.fillStroke(c, shade(color, 6), shade(color, -50), 2);
    c.beginPath();
    c.arc(x + 27 * s, y - 2 * s, 11 * s, -1.25, 1.25);
    c.strokeStyle = shade(color, -40);
    c.lineWidth = 4.4 * s;
    c.stroke();
    P.ell(c, x, y - 18 * s, 12 * s, 5 * s);
    P.fillStroke(c, shade(color, -12), shade(color, -50), 1.8);
    P.circle(c, x, y - 24 * s, 4.6 * s);
    P.fillStroke(c, '#f2c14e', '#a87c1e', 1.4);
    P.steam(c, x - 36 * s, y - 18 * s, 2, 'rgba(255,255,255,0.75)', 0.7 * s);
  },
  cakeStand(c, x, y, cherries, icing) {
    P.line(c, x, y + 16, x, y + 34, '#8a6a34', 5);
    P.ell(c, x, y + 36, 22, 5);
    P.fillStroke(c, '#c9a24d', '#7d5f27', 1.6);
    P.ell(c, x, y + 16, 38, 8);
    P.fillStroke(c, '#fdf6e0', '#b49b5e', 1.8);
    P.rr(c, x - 30, y - 12, 60, 26, 7);
    P.fillStroke(c, '#8a5a34', '#5f3c20', 2);
    P.rr(c, x - 30, y - 16, 60, 15, 7);
    P.fillStroke(c, icing, shade(icing, -36), 1.8);
    for (let i = 0; i < cherries; i++) {
      const cx = x + (i - (cherries - 1) / 2) * 19;
      P.circle(c, cx, y - 19, 6);
      P.fillStroke(c, '#c22f45', '#7d1a2b', 1.5);
      P.circle(c, cx - 2, y - 21, 1.8);
      c.fillStyle = 'rgba(255,255,255,0.75)';
      c.fill();
    }
  },
  plate(c, x, y, r, pattern) {
    P.ell(c, x, y, r, r * 0.42);
    P.fillStroke(c, '#fdfaf0', '#b9ac8d', 1.8);
    P.ell(c, x, y, r * 0.62, r * 0.26);
    c.strokeStyle = pattern;
    c.lineWidth = 2.4;
    c.stroke();
    P.ell(c, x, y - 2, r * 0.4, r * 0.18);
    P.fillStroke(c, '#e8b25e', '#b57e32', 1.2);
  },
  starShape(c, x, y, r, color) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 ? r * 0.45 : r;
      const px = x + Math.cos(a) * rad;
      const py = y + Math.sin(a) * rad;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
    P.fillStroke(c, color, 'rgba(90,60,10,0.45)', 1.2);
  },
  heartShape(c, x, y, s, color) {
    c.beginPath();
    c.moveTo(x, y + 9 * s);
    c.bezierCurveTo(x - 15 * s, y - 2 * s, x - 9 * s, y - 13 * s, x, y - 5 * s);
    c.bezierCurveTo(x + 9 * s, y - 13 * s, x + 15 * s, y - 2 * s, x, y + 9 * s);
    P.fillStroke(c, color, shade(color, -42), 1.6);
  },
  hat(c, x, y, s, color, band, pom) {
    P.ell(c, x, y, 24 * s, 6.5 * s);
    P.fillStroke(c, color, shade(color, -46), 2);
    P.rr(c, x - 15 * s, y - 24 * s, 30 * s, 24 * s, 7 * s);
    P.fillStroke(c, shade(color, 10), shade(color, -46), 2);
    c.fillStyle = band;
    c.fillRect(x - 15 * s, y - 9 * s, 30 * s, 7 * s);
    if (pom) {
      P.circle(c, x, y - 28 * s, 7 * s);
      P.fillStroke(c, pom, shade(pom, -40), 1.6);
    }
  },
  umbrella(c, x, y, color, open) {
    P.line(c, x, y, x, y + 66, '#5a4030', 4);
    c.beginPath();
    c.arc(x + 7, y + 68, 8, Math.PI, Math.PI * 2, true);
    c.strokeStyle = '#5a4030';
    c.lineWidth = 4;
    c.stroke();
    if (open) {
      c.beginPath();
      c.arc(x, y, 44, Math.PI, 0);
      for (let i = 0; i < 4; i++) {
        c.arc(x - 44 + 11 + i * 22, y, 11, Math.PI, 0, true);
      }
      c.closePath();
      P.fillStroke(c, color, shade(color, -46), 2.2);
      for (let i = 1; i < 4; i++) {
        P.line(c, x, y - 42, x - 44 + i * 22, y - 2, shade(color, -30), 1.6);
      }
    } else {
      P.poly(c, [[x, y - 52], [x + 13, y + 8], [x + 4, y + 14], [x - 6, y + 10], [x - 12, y + 2]]);
      P.fillStroke(c, color, shade(color, -46), 2.2);
      P.line(c, x, y - 52, x - 2, y + 10, shade(color, -30), 1.8);
    }
  },
  telescope(c, x, y, s, color, band) {
    c.save();
    c.translate(x, y);
    c.rotate(-0.62);
    P.rr(c, -58 * s, -11 * s, 116 * s, 22 * s, 9 * s);
    const g = c.createLinearGradient(0, -11 * s, 0, 11 * s);
    g.addColorStop(0, shade(color, 36));
    g.addColorStop(0.5, color);
    g.addColorStop(1, shade(color, -30));
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = shade(color, -52);
    c.lineWidth = 2.2;
    c.stroke();
    c.fillStyle = band;
    c.fillRect(28 * s, -11 * s, 13 * s, 22 * s);
    c.fillRect(-44 * s, -11 * s, 9 * s, 22 * s);
    P.ell(c, 58 * s, 0, 6 * s, 12 * s);
    P.fillStroke(c, '#bfe0f2', '#5a7d94', 2);
    P.rr(c, -72 * s, -6 * s, 15 * s, 12 * s, 4 * s);
    P.fillStroke(c, '#3c4666', INK, 1.8);
    c.restore();
    for (const [dx, dy] of [[-34, 74], [2, 80], [38, 72]]) {
      P.line(c, x, y + 8, x + dx * s, y + dy * s, '#6b5024', 5 * s);
    }
    P.circle(c, x, y + 6, 8 * s);
    P.fillStroke(c, '#c9a24d', '#7d5f27', 2);
  },
  globe(c, x, y, r, sea, land) {
    P.line(c, x, y + r, x, y + r + 16, '#6b5024', 5);
    P.ell(c, x, y + r + 18, r * 0.72, 6);
    P.fillStroke(c, '#8a6a34', '#6b5024', 1.6);
    c.save();
    c.translate(x, y);
    c.rotate(0.4);
    c.beginPath();
    c.arc(0, 0, r + 6, Math.PI * 0.75, Math.PI * 1.9);
    c.strokeStyle = '#c9a24d';
    c.lineWidth = 4;
    c.stroke();
    c.restore();
    P.circle(c, x, y, r);
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.35, 4, x, y, r);
    g.addColorStop(0, shade(sea, 42));
    g.addColorStop(1, shade(sea, -18));
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = shade(sea, -52);
    c.lineWidth = 2;
    c.stroke();
    c.save();
    P.circle(c, x, y, r);
    c.clip();
    c.fillStyle = land;
    for (const [dx, dy, rx, ry] of [[-0.35, -0.3, 0.42, 0.3], [0.3, 0.05, 0.36, 0.42], [-0.15, 0.45, 0.3, 0.24], [0.55, -0.5, 0.26, 0.2]]) {
      P.ell(c, x + dx * r, y + dy * r, rx * r, ry * r, dx);
      c.fill();
    }
    c.strokeStyle = 'rgba(255,255,255,0.35)';
    c.lineWidth = 1.4;
    for (const fy of [-0.5, 0, 0.5]) {
      P.ell(c, x, y + fy * r, r * Math.sqrt(1 - fy * fy), r * 0.16);
      c.stroke();
    }
    c.restore();
  },
  lampPost(c, x, y, h, lit, color) {
    if (lit) P.glow(c, x, y - h, 66, 'rgba(255,205,120,0.42)');
    P.line(c, x, y, x, y - h + 14, color || '#2c3550', 6);
    P.poly(c, [[x - 9, y], [x + 9, y], [x + 5, y - 16], [x - 5, y - 16]]);
    P.fillStroke(c, color || '#2c3550', INK, 1.6);
    P.rr(c, x - 13, y - h - 16, 26, 32, 7);
    P.fillStroke(c, lit ? '#ffe2a0' : '#5d6a8c', INK, 2.2);
    P.poly(c, [[x - 17, y - h - 14], [x, y - h - 30], [x + 17, y - h - 14]]);
    P.fillStroke(c, '#2c3550', INK, 2);
    P.circle(c, x, y - h - 33, 4);
    P.fillStroke(c, '#c9a24d', '#7d5f27', 1.2);
    P.line(c, x, y - h - 16, x, y - h + 16, 'rgba(40,40,60,0.5)', 2.4);
  },
  signBoard(c, x, y, w, h, bg, drawInner) {
    P.shadow(c, x, y + h / 2 + 4, w * 0.5, 5, 0.18);
    P.rr(c, x - w / 2, y - h / 2, w, h, 7);
    P.fillStroke(c, bg, shade(bg, -48), 2.6);
    P.rr(c, x - w / 2 + 6, y - h / 2 + 6, w - 12, h - 12, 5);
    c.strokeStyle = 'rgba(255,240,200,0.55)';
    c.lineWidth = 1.8;
    c.stroke();
    if (drawInner) drawInner(x, y, w, h);
  },
  snowman(c, x, y, s, scarf, noseDir, hatColor) {
    P.shadow(c, x, y + 4, 34 * s, 7 * s, 0.2);
    P.circle(c, x, y - 24 * s, 27 * s);
    P.fillStroke(c, '#f4f8ff', '#b9c8e2', 2.2);
    P.circle(c, x, y - 66 * s, 20 * s);
    P.fillStroke(c, '#fbfdff', '#b9c8e2', 2.2);
    P.circle(c, x, y - 98 * s, 15 * s);
    P.fillStroke(c, '#ffffff', '#b9c8e2', 2.2);
    for (const by of [-74, -58]) {
      P.circle(c, x, y + by * s, 3 * s);
      P.fillStroke(c, INK, null);
    }
    for (const sgn of [-1, 1]) {
      P.line(c, x + sgn * 16 * s, y - 72 * s, x + sgn * 40 * s, y - 92 * s, '#6b4a2a', 4 * s);
      P.line(c, x + sgn * 34 * s, y - 87 * s, x + sgn * 42 * s, y - 98 * s, '#6b4a2a', 3 * s);
    }
    P.circle(c, x - 5 * s, y - 101 * s, 2.2 * s);
    P.fillStroke(c, INK, null);
    P.circle(c, x + 5 * s, y - 101 * s, 2.2 * s);
    P.fillStroke(c, INK, null);
    P.poly(c, [[x, y - 97 * s], [x + noseDir * 24 * s, y - 93 * s], [x, y - 91 * s]]);
    P.fillStroke(c, '#e87c2e', '#b5571a', 1.6);
    c.beginPath();
    c.arc(x, y - 93 * s, 7 * s, 0.35, Math.PI - 0.35);
    c.strokeStyle = '#8a5a6b';
    c.lineWidth = 1.8;
    c.stroke();
    P.rr(c, x - 16 * s, y - 88 * s, 32 * s, 10 * s, 5 * s);
    P.fillStroke(c, scarf, shade(scarf, -42), 1.8);
    P.rr(c, x + 8 * s, y - 80 * s, 10 * s, 24 * s, 4 * s);
    P.fillStroke(c, shade(scarf, -10), shade(scarf, -42), 1.6);
    P.hat(c, x, y - 110 * s, 0.72 * s, hatColor, '#f2c14e', '#fdf6e0');
  },
  tracks(c, y, h) {
    c.fillStyle = '#3a3f58';
    c.fillRect(0, y, PANEL_W, h);
    for (let i = 0; i < 14; i++) {
      const tx = 8 + i * 41;
      P.rr(c, tx, y + h * 0.3, 26, h * 0.42, 3);
      P.fillStroke(c, '#5a4632', '#3c2c1e', 1.4);
    }
    for (const fy of [0.34, 0.66]) {
      P.line(c, 0, y + h * fy, PANEL_W, y + h * fy, '#c7cede', 4.5);
      P.line(c, 0, y + h * fy + 3, PANEL_W, y + h * fy + 3, '#6d7590', 2);
    }
  },
  grain(c, seed, alpha) {
    const r = dice(rngStream(seed, 'grain'));
    c.save();
    for (let i = 0; i < 420; i++) {
      c.globalAlpha = r.range(0.02, alpha || 0.07);
      c.fillStyle = r.chance(0.5) ? '#ffffff' : '#10142c';
      c.fillRect(r.next() * PANEL_W, r.next() * PANEL_H, r.range(1, 2.4), r.range(1, 2.4));
    }
    c.restore();
  },
  vignette(c, strength) {
    const g = c.createRadialGradient(PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.42, PANEL_W / 2, PANEL_H / 2, PANEL_W * 0.72);
    g.addColorStop(0, 'rgba(10,12,30,0)');
    g.addColorStop(1, 'rgba(10,12,30,' + (strength || 0.30) + ')');
    c.fillStyle = g;
    c.fillRect(0, 0, PANEL_W, PANEL_H);
  },
};

// Lighten (positive) or darken (negative) a #rrggbb colour.
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = clamp((n >> 16) + amt, 0, 255);
  const g = clamp(((n >> 8) & 255) + amt, 0, 255);
  const b = clamp((n & 255) + amt, 0, 255);
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}
