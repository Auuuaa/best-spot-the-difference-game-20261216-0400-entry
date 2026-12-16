// Painterly canvas helpers and reusable bakery props.
// Everything is drawn procedurally: warm flat shapes, soft shadows, a few
// highlight strokes. No images, no fonts beyond the system serif/sans stack.

export const SERIF = 'Georgia, "Times New Roman", serif';
export const SANS = '"Trebuchet MS", Verdana, sans-serif';
export const HAND = '"Comic Sans MS", "Segoe Print", cursive';

export function roundedRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}

export function fillRound(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  roundedRect(ctx, x, y, w, h, r);
  ctx.fill();
}

export function circle(ctx, x, y, r, color) {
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

export function strokeLine(ctx, x1, y1, x2, y2, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width || 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function label(ctx, text, x, y, size, color, font, align, weight) {
  ctx.fillStyle = color;
  ctx.font = (weight || 'bold') + ' ' + size + 'px ' + (font || SANS);
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

export function verticalGradient(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

export function glowDot(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function softShadow(ctx, x, y, rx, ry) {
  ellipse(ctx, x, y, rx, ry, 'rgba(40,18,8,0.28)');
}

export function plankWall(ctx, x, y, w, h, base, seam) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = seam;
  ctx.lineWidth = 1.4;
  for (let px = x + 46; px < x + w; px += 46) {
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.lineTo(px, y + h);
    ctx.stroke();
  }
}

export function brickWall(ctx, x, y, w, h, base, mortar) {
  ctx.fillStyle = mortar;
  ctx.fillRect(x, y, w, h);
  const bh = 22;
  const bw = 54;
  for (let row = 0; row * bh < h; row++) {
    const offset = row % 2 ? -bw / 2 : 0;
    for (let col = -1; col * bw < w + bw; col++) {
      const shade = (row * 7 + col * 3) % 3;
      ctx.fillStyle = shade === 0 ? base : shade === 1 ? '#9a4a38' : '#8a4030';
      roundedRect(ctx, x + offset + col * bw + 2, y + row * bh + 2, bw - 4, bh - 4, 3);
      ctx.fill();
    }
  }
}

export function woodShelf(ctx, x, y, w, color) {
  fillRound(ctx, x, y, w, 10, 3, color || '#7a4a26');
  fillRound(ctx, x, y, w, 3, 2, 'rgba(255,220,170,0.35)');
  poly(ctx, [[x + 8, y + 10], [x + 22, y + 10], [x + 8, y + 26]], '#5d3719');
  poly(ctx, [[x + w - 8, y + 10], [x + w - 22, y + 10], [x + w - 8, y + 26]], '#5d3719');
}

export function drawLoaf(ctx, x, y, w, crust, scoreCount) {
  const h = w * 0.52;
  softShadow(ctx, x, y + h * 0.42, w * 0.52, h * 0.22);
  ellipse(ctx, x, y, w / 2, h / 2, crust || '#c98a45');
  ellipse(ctx, x - w * 0.08, y - h * 0.16, w * 0.34, h * 0.3, 'rgba(255,225,175,0.55)');
  ctx.strokeStyle = '#8a5524';
  ctx.lineWidth = Math.max(2, w * 0.045);
  ctx.lineCap = 'round';
  const n = scoreCount === undefined ? 3 : scoreCount;
  for (let i = 0; i < n; i++) {
    const sx = x - w * 0.24 + (n === 1 ? w * 0.24 : (i * w * 0.48) / Math.max(1, n - 1));
    ctx.beginPath();
    ctx.moveTo(sx - w * 0.07, y - h * 0.2);
    ctx.quadraticCurveTo(sx, y - h * 0.34, sx + w * 0.07, y - h * 0.18);
    ctx.stroke();
  }
}

export function drawBaguette(ctx, x, y, len, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle || 0);
  ellipse(ctx, 0, 0, len / 2, len * 0.09, '#d9a35c');
  ellipse(ctx, -len * 0.05, -len * 0.03, len * 0.36, len * 0.045, 'rgba(255,230,190,0.6)');
  ctx.strokeStyle = '#9c6527';
  ctx.lineWidth = 2.4;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * len * 0.16 - 6, -3);
    ctx.lineTo(i * len * 0.16 + 6, 3);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawCroissant(ctx, x, y, s) {
  softShadow(ctx, x, y + s * 0.3, s * 0.85, s * 0.24);
  const parts = [[-0.62, 0.18, 0.34], [-0.34, -0.05, 0.46], [0, -0.14, 0.55], [0.34, -0.05, 0.46], [0.62, 0.18, 0.34]];
  for (const [dx, dy, r] of parts) {
    circle(ctx, x + dx * s, y + dy * s, r * s, '#d99a4e');
    circle(ctx, x + dx * s - r * s * 0.25, y + dy * s - r * s * 0.3, r * s * 0.55, 'rgba(255,228,180,0.65)');
  }
  ctx.strokeStyle = 'rgba(140,85,35,0.7)';
  ctx.lineWidth = 1.6;
  for (const dx of [-0.34, 0, 0.34]) {
    ctx.beginPath();
    ctx.arc(x + dx * s, y - s * 0.08, s * 0.34, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
}

export function drawCupcake(ctx, x, y, s, frosting, cherryColor, showCherry) {
  softShadow(ctx, x, y + s * 0.62, s * 0.62, s * 0.16);
  poly(ctx, [[x - s * 0.52, y], [x + s * 0.52, y], [x + s * 0.36, y + s * 0.66], [x - s * 0.36, y + s * 0.66]], '#b5546e');
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1.6;
  for (let i = -2; i <= 2; i++) strokeLine(ctx, x + i * s * 0.18, y + 2, x + i * s * 0.13, y + s * 0.62, 'rgba(255,255,255,0.4)', 1.6);
  circle(ctx, x - s * 0.3, y - s * 0.08, s * 0.3, frosting);
  circle(ctx, x + s * 0.3, y - s * 0.08, s * 0.3, frosting);
  circle(ctx, x, y - s * 0.3, s * 0.36, frosting);
  circle(ctx, x, y - s * 0.55, s * 0.22, frosting);
  circle(ctx, x - s * 0.12, y - s * 0.42, s * 0.13, 'rgba(255,255,255,0.55)');
  if (showCherry !== false) {
    circle(ctx, x, y - s * 0.82, s * 0.17, cherryColor || '#c81f3d');
    circle(ctx, x - s * 0.06, y - s * 0.88, s * 0.06, 'rgba(255,255,255,0.8)');
    strokeLine(ctx, x, y - s * 0.95, x + s * 0.14, y - s * 1.12, '#4a6b2f', 2);
  }
}

export function drawLayerCake(ctx, x, y, w, icing, berryColor, berryCount) {
  const h = w * 0.62;
  softShadow(ctx, x, y + h * 0.52, w * 0.58, h * 0.14);
  ellipse(ctx, x, y + h * 0.46, w * 0.56, h * 0.13, '#e8dcc8');
  fillRound(ctx, x - w / 2, y - h * 0.1, w, h * 0.56, 6, '#8a5a34');
  fillRound(ctx, x - w / 2, y - h * 0.42, w, h * 0.36, 6, '#a9713f');
  ctx.fillStyle = icing;
  roundedRect(ctx, x - w / 2 - 2, y - h * 0.52, w + 4, h * 0.26, 9);
  ctx.fill();
  for (let i = 0; i < 6; i++) {
    const dx = x - w * 0.42 + i * w * 0.168;
    ellipse(ctx, dx, y - h * 0.24 + (i % 2) * 5, w * 0.055, h * 0.13, icing);
  }
  const n = berryCount === undefined ? 5 : berryCount;
  for (let i = 0; i < n; i++) {
    const bx = n === 1 ? x : x - w * 0.36 + (i * w * 0.72) / (n - 1);
    circle(ctx, bx, y - h * 0.56, w * 0.055, berryColor || '#c81f3d');
    circle(ctx, bx - 2, y - h * 0.59, w * 0.02, 'rgba(255,255,255,0.8)');
  }
}

export function drawJar(ctx, x, y, w, h, contents, lidColor, labelText) {
  softShadow(ctx, x, y + h / 2 + 3, w * 0.55, 5);
  fillRound(ctx, x - w / 2, y - h / 2, w, h, 7, 'rgba(225,238,240,0.85)');
  fillRound(ctx, x - w / 2 + 3, y - h / 2 + h * 0.28, w - 6, h * 0.68, 5, contents);
  for (let i = 0; i < 7; i++) {
    const bx = x - w * 0.32 + ((i * 37) % Math.max(8, w * 0.64));
    const by = y + ((i * 23) % Math.max(8, h * 0.5)) - h * 0.05;
    circle(ctx, bx, by, 2.6, 'rgba(255,255,255,0.35)');
  }
  fillRound(ctx, x - w / 2 - 2, y - h / 2 - 9, w + 4, 12, 4, lidColor || '#a63d40');
  fillRound(ctx, x - w * 0.34, y - h * 0.08, w * 0.68, h * 0.34, 3, '#f6ecd8');
  if (labelText) label(ctx, labelText, x, y + h * 0.09, Math.min(11, w * 0.24), '#6b4a2a', HAND);
  fillRound(ctx, x - w / 2 + 4, y - h / 2 + 5, 5, h - 12, 3, 'rgba(255,255,255,0.5)');
}

export function drawMug(ctx, x, y, s, color, steam) {
  softShadow(ctx, x, y + s * 0.55, s * 0.6, s * 0.16);
  fillRound(ctx, x - s * 0.45, y - s * 0.5, s * 0.9, s * 1.02, s * 0.14, color);
  ctx.strokeStyle = color;
  ctx.lineWidth = s * 0.14;
  ctx.beginPath();
  ctx.arc(x + s * 0.58, y, s * 0.3, -Math.PI * 0.45, Math.PI * 0.45);
  ctx.stroke();
  ellipse(ctx, x, y - s * 0.5, s * 0.45, s * 0.13, '#5a3822');
  ellipse(ctx, x - s * 0.12, y - s * 0.52, s * 0.2, s * 0.06, '#8a5f3a');
  if (steam) drawSteam(ctx, x, y - s * 0.75, s);
}

export function drawSteam(ctx, x, y, s) {
  ctx.strokeStyle = 'rgba(255,250,240,0.75)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (const dx of [-0.18, 0.16]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * s, y);
    ctx.bezierCurveTo(x + dx * s - 5, y - s * 0.3, x + dx * s + 6, y - s * 0.5, x + dx * s, y - s * 0.85);
    ctx.stroke();
  }
}

export function drawTeapot(ctx, x, y, s, color) {
  softShadow(ctx, x, y + s * 0.5, s * 0.75, s * 0.16);
  ellipse(ctx, x, y, s * 0.62, s * 0.5, color);
  ellipse(ctx, x - s * 0.18, y - s * 0.18, s * 0.3, s * 0.2, 'rgba(255,255,255,0.35)');
  poly(ctx, [[x - s * 0.5, y - s * 0.1], [x - s * 0.95, y - s * 0.42], [x - s * 0.82, y - s * 0.52], [x - s * 0.38, y - s * 0.28]], color);
  ctx.strokeStyle = color;
  ctx.lineWidth = s * 0.13;
  ctx.beginPath();
  ctx.arc(x + s * 0.66, y - s * 0.05, s * 0.32, -Math.PI * 0.55, Math.PI * 0.55);
  ctx.stroke();
  fillRound(ctx, x - s * 0.3, y - s * 0.58, s * 0.6, s * 0.16, 5, color);
  circle(ctx, x, y - s * 0.66, s * 0.13, '#e8b64c');
  drawSteam(ctx, x - s * 0.85, y - s * 0.6, s * 0.7);
}

export function drawPendantLamp(ctx, x, y, shadeColor, lit) {
  strokeLine(ctx, x, y - 70, x, y, '#3a2a1c', 3);
  poly(ctx, [[x - 34, y + 26], [x + 34, y + 26], [x + 14, y - 4], [x - 14, y - 4]], shadeColor);
  fillRound(ctx, x - 36, y + 24, 72, 6, 3, 'rgba(0,0,0,0.25)');
  if (lit !== false) {
    glowDot(ctx, x, y + 40, 74, 'rgba(255,205,110,0.5)');
    circle(ctx, x, y + 34, 10, '#ffe6a8');
    circle(ctx, x - 3, y + 30, 4, '#fff8e0');
  } else {
    circle(ctx, x, y + 34, 10, '#9a938a');
  }
}

export function drawCat(ctx, x, y, s, fur, eyeColor, awake) {
  // Miso, the bakery cat: round body, striped tail, one ear always listening.
  softShadow(ctx, x, y + s * 0.62, s * 0.95, s * 0.2);
  ctx.strokeStyle = fur;
  ctx.lineWidth = s * 0.22;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + s * 0.55, y + s * 0.45);
  ctx.quadraticCurveTo(x + s * 1.25, y + s * 0.5, x + s * 1.15, y - s * 0.35);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(90,55,30,0.55)';
  ctx.lineWidth = s * 0.09;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + s * (0.95 + i * 0.08), y + s * (0.32 - i * 0.24));
    ctx.lineTo(x + s * (1.12 + i * 0.05), y + s * (0.22 - i * 0.24));
    ctx.stroke();
  }
  ellipse(ctx, x, y + s * 0.18, s * 0.72, s * 0.55, fur);
  ellipse(ctx, x - s * 0.1, y + s * 0.32, s * 0.42, s * 0.34, 'rgba(255,244,225,0.85)');
  poly(ctx, [[x - s * 0.52, y - s * 0.52], [x - s * 0.44, y - s * 1.02], [x - s * 0.08, y - s * 0.68]], fur);
  poly(ctx, [[x + s * 0.52, y - s * 0.52], [x + s * 0.44, y - s * 1.02], [x + s * 0.08, y - s * 0.68]], fur);
  poly(ctx, [[x - s * 0.44, y - s * 0.6], [x - s * 0.4, y - s * 0.88], [x - s * 0.18, y - s * 0.66]], '#e8a0a8');
  poly(ctx, [[x + s * 0.44, y - s * 0.6], [x + s * 0.4, y - s * 0.88], [x + s * 0.18, y - s * 0.66]], '#e8a0a8');
  circle(ctx, x, y - s * 0.38, s * 0.56, fur);
  ellipse(ctx, x, y - s * 0.2, s * 0.34, s * 0.26, 'rgba(255,244,225,0.9)');
  if (awake === false) {
    ctx.strokeStyle = '#4a3220';
    ctx.lineWidth = 2.4;
    for (const dx of [-0.24, 0.24]) {
      ctx.beginPath();
      ctx.arc(x + dx * s, y - s * 0.44, s * 0.11, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }
    label(ctx, 'z', x + s * 0.75, y - s * 1.05, s * 0.5, 'rgba(240,240,255,0.85)', SERIF);
    label(ctx, 'z', x + s * 1.0, y - s * 1.35, s * 0.38, 'rgba(240,240,255,0.6)', SERIF);
  } else {
    circle(ctx, x - s * 0.24, y - s * 0.44, s * 0.11, eyeColor || '#3f7a4a');
    circle(ctx, x + s * 0.24, y - s * 0.44, s * 0.11, eyeColor || '#3f7a4a');
    circle(ctx, x - s * 0.24, y - s * 0.44, s * 0.05, '#1c140e');
    circle(ctx, x + s * 0.24, y - s * 0.44, s * 0.05, '#1c140e');
    circle(ctx, x - s * 0.27, y - s * 0.48, s * 0.03, '#ffffff');
    circle(ctx, x + s * 0.21, y - s * 0.48, s * 0.03, '#ffffff');
  }
  poly(ctx, [[x - s * 0.07, y - s * 0.26], [x + s * 0.07, y - s * 0.26], [x, y - s * 0.16]], '#d96a7a');
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 1.4;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      strokeLine(ctx, x + side * s * 0.3, y - s * (0.3 - i * 0.07), x + side * s * 0.78, y - s * (0.38 - i * 0.13), 'rgba(255,255,255,0.65)', 1.4);
    }
  }
  ellipse(ctx, x - s * 0.34, y + s * 0.68, s * 0.2, s * 0.11, fur);
  ellipse(ctx, x + s * 0.34, y + s * 0.68, s * 0.2, s * 0.11, fur);
}

export function drawClock(ctx, x, y, r, hourAngle, minuteAngle, faceColor) {
  softShadow(ctx, x + 3, y + r + 4, r * 0.8, 6);
  circle(ctx, x, y, r, '#5d3a1e');
  circle(ctx, x, y, r - 5, faceColor || '#f6ecd8');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const big = i % 3 === 0;
    strokeLine(ctx, x + Math.sin(a) * (r - 12), y - Math.cos(a) * (r - 12), x + Math.sin(a) * (r - (big ? 19 : 15)), y - Math.cos(a) * (r - (big ? 19 : 15)), '#5d3a1e', big ? 3 : 1.6);
  }
  strokeLine(ctx, x, y, x + Math.sin(hourAngle) * r * 0.5, y - Math.cos(hourAngle) * r * 0.5, '#3a2412', 4.5);
  strokeLine(ctx, x, y, x + Math.sin(minuteAngle) * r * 0.72, y - Math.cos(minuteAngle) * r * 0.72, '#3a2412', 3);
  circle(ctx, x, y, 4, '#b5546e');
}

export function drawWindow(ctx, x, y, w, h, skyTop, skyBottom, snowCount, moon) {
  fillRound(ctx, x - 6, y - 6, w + 12, h + 12, 8, '#5d3a1e');
  verticalGradient(ctx, x, y, w, h, [[0, skyTop], [1, skyBottom]]);
  if (moon) {
    glowDot(ctx, x + w * 0.76, y + h * 0.24, 44, 'rgba(240,240,210,0.45)');
    circle(ctx, x + w * 0.76, y + h * 0.24, 17, '#f4eed2');
    circle(ctx, x + w * 0.76 + 8, y + h * 0.24 - 4, 14, skyTop);
  }
  for (let i = 0; i < (snowCount || 26); i++) {
    const sx = x + ((i * 67) % Math.max(10, w - 8)) + 4;
    const sy = y + ((i * 41) % Math.max(10, h - 8)) + 4;
    circle(ctx, sx, sy, 1.6 + (i % 3) * 0.7, 'rgba(255,255,255,0.85)');
  }
  ellipse(ctx, x + w * 0.3, y + h + 2, w * 0.42, 12, '#eef2f6');
  ellipse(ctx, x + w * 0.78, y + h + 3, w * 0.36, 10, '#e2eaf2');
  strokeLine(ctx, x + w / 2, y, x + w / 2, y + h, '#5d3a1e', 5);
  strokeLine(ctx, x, y + h / 2, x + w, y + h / 2, '#5d3a1e', 5);
  fillRound(ctx, x - 10, y + h + 4, w + 20, 9, 3, '#6e4525');
}

export function drawChalkboard(ctx, x, y, w, h, lines, title) {
  fillRound(ctx, x - 5, y - 5, w + 10, h + 10, 6, '#6e4525');
  fillRound(ctx, x, y, w, h, 4, '#2e4038');
  if (title) label(ctx, title, x + w / 2, y + 17, 15, '#ffe9b8', HAND);
  lines.forEach((line, i) => {
    label(ctx, line, x + 12, y + 42 + i * 21, 13.5, 'rgba(245,245,235,0.92)', HAND, 'left', 'normal');
  });
}

export function drawBunting(ctx, x, y, w, colors, flagCount) {
  const n = flagCount || 9;
  ctx.strokeStyle = 'rgba(60,40,25,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + w / 2, y + 34, x + w, y);
  ctx.stroke();
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const fx = x + w * t;
    const fy = y + 34 * 2 * t * (1 - t) * 0.92;
    poly(ctx, [[fx - 13, fy], [fx + 13, fy], [fx, fy + 27]], colors[i % colors.length]);
  }
}

export function drawStringLights(ctx, x, y, w, bulbCount, litColor, sag) {
  const n = bulbCount || 11;
  ctx.strokeStyle = 'rgba(40,28,18,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + w / 2, y + (sag || 40) * 2, x + w, y);
  ctx.stroke();
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const bx = x + w * t;
    const by = y + (sag || 40) * 2 * t * (1 - t) * 0.95;
    strokeLine(ctx, bx, by, bx, by + 7, '#3a2a1c', 2);
    glowDot(ctx, bx, by + 14, 20, 'rgba(255,205,110,0.4)');
    circle(ctx, bx, by + 14, 5.5, litColor || '#ffd98a');
    circle(ctx, bx - 1.6, by + 12, 1.8, '#fff6dd');
  }
}

export function drawPretzel(ctx, x, y, s) {
  ctx.strokeStyle = '#b5793a';
  ctx.lineWidth = s * 0.24;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - s * 0.3, y - s * 0.1, s * 0.34, Math.PI * 0.2, Math.PI * 1.7);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + s * 0.3, y - s * 0.1, s * 0.34, Math.PI * 1.3, Math.PI * 0.8, true);
  ctx.stroke();
  strokeLine(ctx, x - s * 0.42, y + s * 0.42, x + s * 0.3, y - s * 0.28, '#b5793a', s * 0.22);
  strokeLine(ctx, x + s * 0.42, y + s * 0.42, x - s * 0.3, y - s * 0.28, '#a56a30', s * 0.22);
  for (let i = 0; i < 8; i++) {
    circle(ctx, x + ((i * 29) % Math.floor(s)) - s / 2, y + ((i * 17) % Math.floor(s * 0.7)) - s * 0.35, 1.8, '#fff4dc');
  }
}

export function drawDonut(ctx, x, y, s, icing, sprinkles) {
  softShadow(ctx, x, y + s * 0.42, s * 0.62, s * 0.16);
  circle(ctx, x, y, s * 0.58, '#d9a35c');
  circle(ctx, x, y - s * 0.05, s * 0.52, icing);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    circle(ctx, x + Math.cos(a) * s * 0.47, y - s * 0.05 + Math.sin(a) * s * 0.47, s * 0.13, icing);
  }
  circle(ctx, x, y - s * 0.03, s * 0.2, '#f3e3c8');
  if (sprinkles !== false) {
    const cols = ['#ffffff', '#ffd23e', '#4ecdc4', '#ff6b9d'];
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4;
      const r = s * (0.3 + (i % 3) * 0.09);
      strokeLine(ctx, x + Math.cos(a) * r, y - s * 0.05 + Math.sin(a) * r, x + Math.cos(a) * r + 5, y - s * 0.05 + Math.sin(a) * r + 2, cols[i % 4], 2.2);
    }
  }
}

export function drawPlantPot(ctx, x, y, s, leafColor) {
  poly(ctx, [[x - s * 0.4, y], [x + s * 0.4, y], [x + s * 0.28, y + s * 0.7], [x - s * 0.28, y + s * 0.7]], '#b05a3c');
  fillRound(ctx, x - s * 0.46, y - s * 0.14, s * 0.92, s * 0.18, 3, '#c06a48');
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.38;
    const lx = x + Math.cos(a) * s * 0.55;
    const ly = y - s * 0.14 + Math.sin(a) * s * 0.55;
    ellipse(ctx, lx, ly, s * 0.13, s * 0.3, leafColor || '#4a7a44', a + Math.PI / 2);
  }
}

export function drawCandle(ctx, x, y, s, lit) {
  softShadow(ctx, x, y + s * 0.55, s * 0.4, s * 0.12);
  fillRound(ctx, x - s * 0.22, y - s * 0.3, s * 0.44, s * 0.85, 4, '#f2e6cf');
  ellipse(ctx, x, y - s * 0.3, s * 0.22, s * 0.08, '#e4d2ae');
  if (lit !== false) {
    glowDot(ctx, x, y - s * 0.55, s * 0.85, 'rgba(255,190,90,0.45)');
    ellipse(ctx, x, y - s * 0.55, s * 0.11, s * 0.24, '#ffb84d');
    ellipse(ctx, x, y - s * 0.5, s * 0.05, s * 0.13, '#fff0c0');
  }
}

export function drawBook(ctx, x, y, w, h, cover, title) {
  fillRound(ctx, x, y, w, h, 3, cover);
  fillRound(ctx, x + 3, y + 3, w - 6, h - 6, 2, 'rgba(255,250,238,0.92)');
  fillRound(ctx, x, y, 6, h, 3, cover);
  if (title) {
    ctx.save();
    ctx.translate(x + w / 2 + 2, y + h / 2);
    ctx.rotate(-Math.PI / 2);
    label(ctx, title, 0, 0, 9.5, '#6b4a2a', SERIF);
    ctx.restore();
  }
}

export function drawSack(ctx, x, y, w, h, labelText, color) {
  softShadow(ctx, x, y + h / 2, w * 0.55, 7);
  ctx.fillStyle = color || '#d8c49c';
  ctx.beginPath();
  ctx.moveTo(x - w * 0.42, y + h / 2);
  ctx.quadraticCurveTo(x - w * 0.55, y - h * 0.1, x - w * 0.3, y - h * 0.38);
  ctx.lineTo(x + w * 0.3, y - h * 0.38);
  ctx.quadraticCurveTo(x + w * 0.55, y - h * 0.1, x + w * 0.42, y + h / 2);
  ctx.closePath();
  ctx.fill();
  fillRound(ctx, x - w * 0.32, y - h * 0.5, w * 0.64, h * 0.16, 5, '#b89a6c');
  ellipse(ctx, x, y + h * 0.08, w * 0.3, h * 0.2, 'rgba(255,250,238,0.75)');
  if (labelText) label(ctx, labelText, x, y + h * 0.08, 12, '#7a5a34', HAND);
}

export function drawGingerbread(ctx, x, y, s, icing) {
  softShadow(ctx, x, y + s * 0.95, s * 0.6, s * 0.14);
  const dough = '#a5662f';
  circle(ctx, x, y - s * 0.62, s * 0.34, dough);
  fillRound(ctx, x - s * 0.3, y - s * 0.34, s * 0.6, s * 0.72, s * 0.2, dough);
  ctx.strokeStyle = dough;
  ctx.lineWidth = s * 0.26;
  ctx.lineCap = 'round';
  strokeLine(ctx, x - s * 0.26, y - s * 0.12, x - s * 0.72, y + s * 0.18, dough, s * 0.26);
  strokeLine(ctx, x + s * 0.26, y - s * 0.12, x + s * 0.72, y + s * 0.18, dough, s * 0.26);
  strokeLine(ctx, x - s * 0.16, y + s * 0.32, x - s * 0.34, y + s * 0.88, dough, s * 0.28);
  strokeLine(ctx, x + s * 0.16, y + s * 0.32, x + s * 0.34, y + s * 0.88, dough, s * 0.28);
  circle(ctx, x - s * 0.13, y - s * 0.68, s * 0.05, icing || '#fff6e8');
  circle(ctx, x + s * 0.13, y - s * 0.68, s * 0.05, icing || '#fff6e8');
  ctx.strokeStyle = icing || '#fff6e8';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(x, y - s * 0.56, s * 0.14, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  circle(ctx, x, y - s * 0.08, s * 0.07, '#c81f3d');
  circle(ctx, x, y + s * 0.14, s * 0.07, '#3f7a4a');
}

export function drawScale(ctx, x, y, s, needleAngle) {
  softShadow(ctx, x, y + s * 0.75, s * 0.7, s * 0.14);
  fillRound(ctx, x - s * 0.55, y + s * 0.35, s * 1.1, s * 0.42, 6, '#8a4a3a');
  fillRound(ctx, x - s * 0.08, y - s * 0.35, s * 0.16, s * 0.75, 4, '#c8a24a');
  ellipse(ctx, x, y - s * 0.42, s * 0.62, s * 0.16, '#e0b85c');
  ellipse(ctx, x, y - s * 0.46, s * 0.5, s * 0.11, '#f0d08a');
  circle(ctx, x, y + s * 0.52, s * 0.3, '#f6ecd8');
  ctx.strokeStyle = '#8a4a3a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y + s * 0.52, s * 0.3, 0, Math.PI * 2);
  ctx.stroke();
  strokeLine(ctx, x, y + s * 0.52, x + Math.sin(needleAngle || 0.6) * s * 0.24, y + s * 0.52 - Math.cos(needleAngle || 0.6) * s * 0.24, '#c81f3d', 2.6);
  circle(ctx, x, y + s * 0.52, 3.4, '#5d3a1e');
}

export function drawCopperPot(ctx, x, y, s) {
  softShadow(ctx, x, y + s * 0.55, s * 0.62, s * 0.14);
  poly(ctx, [[x - s * 0.5, y - s * 0.35], [x + s * 0.5, y - s * 0.35], [x + s * 0.4, y + s * 0.55], [x - s * 0.4, y + s * 0.55]], '#b56a3e');
  ellipse(ctx, x, y - s * 0.35, s * 0.5, s * 0.13, '#d18a52');
  ellipse(ctx, x, y - s * 0.35, s * 0.38, s * 0.09, '#7a4526');
  fillRound(ctx, x - s * 0.34, y - s * 0.2, s * 0.13, s * 0.6, 5, 'rgba(255,220,180,0.5)');
  ctx.strokeStyle = '#8a4f2a';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(x, y - s * 0.4, s * 0.52, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
}

export function drawWoodenPeel(ctx, x, y, s, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle || 0);
  fillRound(ctx, -s * 0.09, -s * 0.2, s * 0.18, s * 1.5, 6, '#a9713f');
  ellipse(ctx, 0, -s * 0.52, s * 0.52, s * 0.42, '#c08a4e');
  ellipse(ctx, 0, -s * 0.52, s * 0.42, s * 0.33, '#d0a05e');
  ctx.restore();
}

export function drawChair(ctx, x, y, s, color) {
  fillRound(ctx, x - s * 0.42, y - s * 0.9, s * 0.12, s * 0.95, 4, color);
  fillRound(ctx, x + s * 0.3, y - s * 0.9, s * 0.12, s * 0.95, 4, color);
  fillRound(ctx, x - s * 0.42, y - s * 0.9, s * 0.84, s * 0.16, 5, color);
  fillRound(ctx, x - s * 0.42, y - s * 0.52, s * 0.84, s * 0.13, 5, color);
  fillRound(ctx, x - s * 0.48, y, s * 0.96, s * 0.14, 4, color);
  fillRound(ctx, x - s * 0.42, y + s * 0.14, s * 0.11, s * 0.8, 3, color);
  fillRound(ctx, x + s * 0.31, y + s * 0.14, s * 0.11, s * 0.8, 3, color);
}

export function drawPictureFrame(ctx, x, y, w, h, artKind) {
  fillRound(ctx, x - 5, y - 5, w + 10, h + 10, 5, '#8a5f2a');
  fillRound(ctx, x, y, w, h, 3, '#f2e6cf');
  if (artKind === 'cake') {
    drawLayerCake(ctx, x + w / 2, y + h * 0.55, w * 0.62, '#e88aa8', '#c81f3d', 3);
  } else if (artKind === 'wheat') {
    ctx.strokeStyle = '#c8a24a';
    ctx.lineWidth = 2.4;
    for (let i = -2; i <= 2; i++) {
      strokeLine(ctx, x + w / 2 + i * 7, y + h - 8, x + w / 2 + i * 12, y + 14, '#c8a24a', 2.4);
      for (let j = 0; j < 4; j++) {
        ellipse(ctx, x + w / 2 + i * 12 - 4, y + 18 + j * 9, 4, 7, '#e0b85c', -0.5);
        ellipse(ctx, x + w / 2 + i * 12 + 4, y + 18 + j * 9, 4, 7, '#e0b85c', 0.5);
      }
    }
  } else {
    circle(ctx, x + w * 0.72, y + h * 0.3, 11, '#f4d35e');
    poly(ctx, [[x + 4, y + h - 4], [x + w * 0.4, y + h * 0.42], [x + w * 0.66, y + h - 4]], '#7a9a5c');
    poly(ctx, [[x + w * 0.42, y + h - 4], [x + w * 0.74, y + h * 0.5], [x + w - 4, y + h - 4]], '#5d7f46');
  }
}

export function drawRug(ctx, x, y, w, h, base, border, stripes) {
  fillRound(ctx, x, y, w, h, 12, base);
  ctx.strokeStyle = border;
  ctx.lineWidth = 4;
  roundedRect(ctx, x + 7, y + 7, w - 14, h - 14, 9);
  ctx.stroke();
  if (stripes) {
    ctx.strokeStyle = 'rgba(255,240,215,0.5)';
    ctx.lineWidth = 2.4;
    for (let i = 1; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(x + (w / 6) * i, y + 12);
      ctx.lineTo(x + (w / 6) * i, y + h - 12);
      ctx.stroke();
    }
  }
  for (let i = 0; i < 9; i++) {
    const dx = x + 26 + i * ((w - 52) / 8);
    poly(ctx, [[dx, y + h / 2 - 9], [dx + 9, y + h / 2], [dx, y + h / 2 + 9], [dx - 9, y + h / 2]], 'rgba(255,240,215,0.55)');
  }
}

export function drawFireplace(ctx, x, y, w, h, flameScale) {
  fillRound(ctx, x, y, w, h, 6, '#8a4a3a');
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 4; col++) {
      fillRound(ctx, x + 6 + col * (w / 4) + (row % 2) * 12 - 6, y + 6 + row * 20, w / 4 - 8, 15, 3, row % 2 ? '#9a5540' : '#7e4232');
    }
  }
  fillRound(ctx, x - 8, y - 12, w + 16, 16, 4, '#6e4525');
  const fx = x + w / 2;
  const fy = y + h - 14;
  ctx.fillStyle = '#2a1810';
  ctx.beginPath();
  ctx.moveTo(fx - w * 0.3, fy);
  ctx.lineTo(fx - w * 0.3, fy - h * 0.42);
  ctx.arc(fx, fy - h * 0.42, w * 0.3, Math.PI, 0);
  ctx.lineTo(fx + w * 0.3, fy);
  ctx.closePath();
  ctx.fill();
  const fs = flameScale || 1;
  glowDot(ctx, fx, fy - h * 0.3, w * 0.55, 'rgba(255,150,60,0.4)');
  for (const [dx, fh, col] of [[-0.16, 0.42, '#e86a2a'], [0, 0.58, '#f28c38'], [0.16, 0.4, '#e86a2a'], [0, 0.36, '#ffc84d']]) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(fx + dx * w - 13 * fs, fy - 8);
    ctx.quadraticCurveTo(fx + dx * w, fy - h * fh * fs, fx + dx * w + 13 * fs, fy - 8);
    ctx.quadraticCurveTo(fx + dx * w, fy - 2, fx + dx * w - 13 * fs, fy - 8);
    ctx.fill();
  }
  fillRound(ctx, fx - w * 0.26, fy - 13, w * 0.52, 11, 5, '#5d3a1e');
  fillRound(ctx, fx - w * 0.2, fy - 24, w * 0.44, 10, 5, '#6e4525');
}

export function drawCurtain(ctx, x, y, w, h, color, tieSide) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.quadraticCurveTo(x + w * (tieSide > 0 ? 0.45 : 0.9), y + h * 0.55, x + w * (tieSide > 0 ? 0.3 : 0.75), y + h);
  ctx.lineTo(x + w * 0.08, y + h);
  ctx.quadraticCurveTo(x + w * 0.18, y + h * 0.5, x, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2.4;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + (w / 4) * i, y + 4);
    ctx.quadraticCurveTo(x + (w / 4) * i - 4, y + h * 0.55, x + (w / 4) * i - 8, y + h - 6);
    ctx.stroke();
  }
  fillRound(ctx, x + w * 0.2, y + h * 0.52, w * 0.55, 8, 4, '#e8b64c');
}

export function drawBicycle(ctx, x, y, s, frameColor, basketLoaves) {
  const wheelR = s * 0.34;
  const backX = x - s * 0.62;
  const frontX = x + s * 0.62;
  const groundY = y;
  softShadow(ctx, x, groundY + 6, s * 0.95, 7);
  for (const wx of [backX, frontX]) {
    ctx.strokeStyle = '#33302e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(wx, groundY - wheelR, wheelR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(200,205,210,0.8)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      strokeLine(ctx, wx, groundY - wheelR, wx + Math.cos(a) * wheelR, groundY - wheelR + Math.sin(a) * wheelR, 'rgba(200,205,210,0.7)', 1.4);
    }
    circle(ctx, wx, groundY - wheelR, 4.5, '#888');
  }
  const seatX = x - s * 0.28;
  const seatY = groundY - s * 0.98;
  const barX = x + s * 0.44;
  const barY = groundY - s * 1.02;
  const crankX = x - s * 0.02;
  const crankY = groundY - s * 0.42;
  strokeLine(ctx, backX, groundY - wheelR, seatX, seatY, frameColor, 5);
  strokeLine(ctx, seatX, seatY, crankX, crankY, frameColor, 5);
  strokeLine(ctx, crankX, crankY, barX, barY, frameColor, 5);
  strokeLine(ctx, seatX, seatY + 6, barX, barY + 4, frameColor, 5);
  strokeLine(ctx, barX, barY, frontX, groundY - wheelR, frameColor, 5);
  strokeLine(ctx, crankX, crankY, backX, groundY - wheelR, frameColor, 4);
  circle(ctx, crankX, crankY, 9, '#555');
  ellipse(ctx, seatX - 4, seatY - 5, 17, 6, '#6e4525');
  ctx.strokeStyle = '#444';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(barX + 6, barY - 8, 13, Math.PI * 0.9, Math.PI * 1.9);
  ctx.stroke();
  // front basket with loaves
  const bx = frontX + s * 0.1;
  const by = groundY - s * 1.06;
  if (basketLoaves !== 0) {
    const n = basketLoaves === undefined ? 3 : basketLoaves;
    for (let i = 0; i < n; i++) {
      drawBaguette(ctx, bx - 16 + i * 17, by - 16 - (i % 2) * 7, 56, -1.15 + i * 0.28);
    }
  }
  poly(ctx, [[bx - 30, by], [bx + 30, by], [bx + 22, by + 40], [bx - 22, by + 40]], '#a9713f');
  ctx.strokeStyle = 'rgba(90,55,25,0.6)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) strokeLine(ctx, bx - 28 + i * 4, by + 8 + i * 9, bx + 28 - i * 4, by + 8 + i * 9, 'rgba(90,55,25,0.55)', 2);
  for (let i = -2; i <= 2; i++) strokeLine(ctx, bx + i * 12, by + 2, bx + i * 9, by + 38, 'rgba(90,55,25,0.55)', 2);
}

export function drawPigeon(ctx, x, y, s, bodyColor, headBob) {
  softShadow(ctx, x, y + s * 0.42, s * 0.6, s * 0.14);
  ellipse(ctx, x, y, s * 0.55, s * 0.42, bodyColor || '#8a93a5', -0.25);
  ellipse(ctx, x - s * 0.08, y + s * 0.08, s * 0.36, s * 0.26, 'rgba(255,255,255,0.35)', -0.25);
  poly(ctx, [[x - s * 0.42, y - s * 0.05], [x - s * 0.95, y + s * 0.28], [x - s * 0.88, y + s * 0.42], [x - s * 0.35, y + s * 0.3]], '#6e7789');
  const hx = x + s * 0.48;
  const hy = y - s * 0.42 + (headBob || 0);
  circle(ctx, hx, hy, s * 0.27, '#5d7a8a');
  ellipse(ctx, hx - s * 0.08, hy + s * 0.2, s * 0.18, s * 0.22, '#7a9a8a');
  poly(ctx, [[hx + s * 0.22, hy - s * 0.04], [hx + s * 0.48, hy + s * 0.05], [hx + s * 0.2, hy + s * 0.13]], '#e8a13c');
  circle(ctx, hx + s * 0.08, hy - s * 0.08, s * 0.055, '#1c140e');
  strokeLine(ctx, x - s * 0.08, y + s * 0.38, x - s * 0.08, y + s * 0.58, '#d96a5a', 2.4);
  strokeLine(ctx, x + s * 0.14, y + s * 0.38, x + s * 0.14, y + s * 0.58, '#d96a5a', 2.4);
}

export function drawStreetLamp(ctx, x, y, h, lit) {
  fillRound(ctx, x - 4, y - h, 8, h, 3, '#2e3438');
  fillRound(ctx, x - 13, y - 8, 26, 10, 3, '#2e3438');
  poly(ctx, [[x - 17, y - h - 26], [x + 17, y - h - 26], [x, y - h - 46]], '#2e3438');
  fillRound(ctx, x - 13, y - h - 28, 26, 30, 4, lit === false ? '#6e7a80' : '#ffe2a0');
  if (lit !== false) glowDot(ctx, x, y - h - 13, 62, 'rgba(255,210,120,0.5)');
  strokeLine(ctx, x - 13, y - h - 13, x + 13, y - h - 13, '#2e3438', 2.4);
}

export function drawCrate(ctx, x, y, w, h, contentsKind) {
  softShadow(ctx, x + w / 2, y + h + 4, w * 0.55, 6);
  if (contentsKind === 'loaves') {
    drawLoaf(ctx, x + w * 0.3, y - 4, w * 0.44, '#c98a45', 2);
    drawLoaf(ctx, x + w * 0.72, y - 6, w * 0.44, '#d9a35c', 3);
  } else if (contentsKind === 'apples') {
    for (let i = 0; i < 6; i++) {
      circle(ctx, x + 16 + (i % 3) * (w / 3.2), y - 4 - Math.floor(i / 3) * 14, 11, i % 2 ? '#c83a3a' : '#a8c256');
    }
  }
  fillRound(ctx, x, y, w, h, 4, '#9c6a38');
  ctx.strokeStyle = 'rgba(80,48,20,0.65)';
  ctx.lineWidth = 2.4;
  for (let i = 1; i < 3; i++) strokeLine(ctx, x + 3, y + (h / 3) * i, x + w - 3, y + (h / 3) * i, 'rgba(80,48,20,0.6)', 2.4);
  for (let i = 1; i < 4; i++) strokeLine(ctx, x + (w / 4) * i, y + 3, x + (w / 4) * i, y + h - 3, 'rgba(80,48,20,0.45)', 2);
  fillRound(ctx, x, y, w, 7, 3, '#b07c44');
}

export function drawAwning(ctx, x, y, w, stripeA, stripeB, stripeCount) {
  const n = stripeCount || 10;
  const sw = w / n;
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = i % 2 ? stripeB : stripeA;
    ctx.beginPath();
    ctx.moveTo(x + i * sw, y);
    ctx.lineTo(x + (i + 1) * sw, y);
    ctx.lineTo(x + (i + 1) * sw + 8, y + 52);
    ctx.lineTo(x + i * sw + 8, y + 52);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + i * sw + sw / 2 + 8, y + 52, sw / 2, 0, Math.PI);
    ctx.fill();
  }
  fillRound(ctx, x - 4, y - 8, w + 8, 10, 4, 'rgba(0,0,0,0.22)');
}

export function drawSnowGround(ctx, x, y, w, h) {
  verticalGradient(ctx, x, y, w, h, [[0, '#e8eef4'], [1, '#c9d6e2']]);
  ellipse(ctx, x + w * 0.22, y + 8, w * 0.3, 13, '#f4f8fb');
  ellipse(ctx, x + w * 0.74, y + 10, w * 0.34, 15, '#eef4f9');
  for (let i = 0; i < 22; i++) {
    circle(ctx, x + ((i * 53) % Math.max(10, w - 10)) + 5, y + 14 + ((i * 29) % Math.max(8, h - 20)), 1.8, 'rgba(255,255,255,0.9)');
  }
}

export function drawPineTree(ctx, x, y, s, snow) {
  fillRound(ctx, x - 5, y - s * 0.16, 10, s * 0.18, 3, '#5d3a1e');
  for (let i = 0; i < 3; i++) {
    const w = s * (0.85 - i * 0.22);
    const ty = y - s * (0.14 + i * 0.3);
    poly(ctx, [[x - w / 2, ty], [x + w / 2, ty], [x, ty - s * 0.42]], i % 2 ? '#33523e' : '#3d6148');
    if (snow) {
      poly(ctx, [[x - w * 0.28, ty - s * 0.2], [x + w * 0.28, ty - s * 0.2], [x, ty - s * 0.42]], 'rgba(240,246,250,0.85)');
    }
  }
}
