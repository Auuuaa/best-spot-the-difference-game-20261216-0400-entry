// Object painters for the Neon Harbor stalls.
// Every difference object is drawn by one small function that takes the
// panel's variant, so a colour, letter, count or pattern can quietly change
// between the two pictures while everything around it stays identical.

export function seededRandom(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function disc(ctx, x, y, r, fill, stroke, lw = 3) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); }
}

function glowDot(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

export function paintLantern(ctx, x, y, colour) {
  glowDot(ctx, x, y, 46, colour + '55');
  ctx.strokeStyle = '#0d0d24'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y - 44); ctx.lineTo(x, y - 24); ctx.stroke();
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.ellipse(x, y, 24, 27, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,10,40,.55)'; ctx.lineWidth = 2;
  for (const rx of [7, 14, 20]) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, 27, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,.5)';
  ctx.beginPath(); ctx.ellipse(x, y, 24, 9, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#1b1035'; ctx.fillRect(x - 10, y - 31, 20, 7); ctx.fillRect(x - 10, y + 24, 20, 7);
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y + 31); ctx.lineTo(x, y + 44); ctx.stroke();
  disc(ctx, x, y, 6, 'rgba(255,255,255,.85)');
}

export function paintSignTag(ctx, x, y, letter, neon) {
  glowDot(ctx, x, y, 40, neon + '44');
  ctx.strokeStyle = '#0d0d24'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - 12, y - 34); ctx.lineTo(x, y - 20); ctx.lineTo(x + 12, y - 34); ctx.stroke();
  roundRectPath(ctx, x - 21, y - 21, 42, 42, 9);
  ctx.fillStyle = '#140b33'; ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = neon; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = '900 27px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(letter), x, y + 1);
}

export function paintFlag(ctx, x, y, colour) {
  ctx.strokeStyle = '#e8e6ff'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(x - 20, y - 30); ctx.lineTo(x - 20, y + 30); ctx.stroke();
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.moveTo(x - 20, y - 30); ctx.lineTo(x + 26, y - 18); ctx.lineTo(x - 20, y - 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  ctx.beginPath(); ctx.moveTo(x - 20, y - 21); ctx.lineTo(x + 12, y - 16); ctx.lineTo(x - 20, y - 11); ctx.closePath(); ctx.fill();
  disc(ctx, x - 20, y - 33, 5, '#ffd23f', '#1b1035', 2);
}

export function paintMedallion(ctx, x, y, glyph, neon) {
  glowDot(ctx, x, y, 42, neon + '44');
  disc(ctx, x, y, 25, '#140b33', neon, 4);
  disc(ctx, x, y, 19, null, 'rgba(255,255,255,.5)', 1.5);
  ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#ffd23f';
  if (glyph === 'moon') {
    ctx.beginPath(); ctx.arc(x - 3, y, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#140b33'; ctx.beginPath(); ctx.arc(x + 4, y - 4, 10, 0, Math.PI * 2); ctx.fill();
  } else if (glyph === 'wave') {
    ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const dy of [-7, 3]) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i += 4) ctx.lineTo(x - 12 + i, y + dy + Math.sin(i / 4) * 3.5);
      ctx.stroke();
    }
  } else if (glyph === 'bolt') {
    ctx.beginPath(); ctx.moveTo(x + 4, y - 14); ctx.lineTo(x - 8, y + 3); ctx.lineTo(x - 1, y + 3);
    ctx.lineTo(x - 4, y + 14); ctx.lineTo(x + 9, y - 3); ctx.lineTo(x + 1, y - 3); ctx.closePath(); ctx.fill();
  } else if (glyph === 'drop') {
    ctx.beginPath(); ctx.moveTo(x, y - 15);
    ctx.bezierCurveTo(x + 12, y + 2, x + 10, y + 13, x, y + 13);
    ctx.bezierCurveTo(x - 10, y + 13, x - 12, y + 2, x, y - 15); ctx.fill();
  } else if (glyph === 'leaf') {
    ctx.beginPath(); ctx.ellipse(x, y, 8, 14, 0.7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#140b33'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x - 8, y + 11); ctx.lineTo(x + 8, y - 11); ctx.stroke();
  } else { // star or sun
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 6 : 14, a = -Math.PI / 2 + i * Math.PI / 5;
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill();
    if (glyph === 'sun') disc(ctx, x, y, 5, '#ff7b00');
  }
}

export function paintBowl(ctx, x, y, colour) {
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const dx of [-10, 2, 14]) {
    ctx.beginPath(); ctx.moveTo(x + dx - 6, y - 16);
    ctx.bezierCurveTo(x + dx - 12, y - 26, x + dx, y - 30, x + dx - 5, y - 40); ctx.stroke();
  }
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.moveTo(x - 27, y - 12); ctx.lineTo(x + 27, y - 12);
  ctx.bezierCurveTo(x + 24, y + 14, x + 12, y + 22, x, y + 22);
  ctx.bezierCurveTo(x - 12, y + 22, x - 24, y + 14, x - 27, y - 12); ctx.fill();
  ctx.fillStyle = '#ffe8a3'; ctx.beginPath(); ctx.ellipse(x, y - 12, 27, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 6, y - 14); ctx.lineTo(x + 30, y - 38); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 13, y - 13); ctx.lineTo(x + 36, y - 33); ctx.stroke();
  ctx.fillStyle = '#1b1035'; ctx.fillRect(x - 13, y + 22, 26, 5);
}

export function paintBottle(ctx, x, y, label) {
  roundRectPath(ctx, x - 13, y - 8, 26, 38, 6); ctx.fillStyle = '#123a5e'; ctx.fill();
  ctx.fillStyle = '#7bf1ff'; ctx.fillRect(x - 5, y - 30, 10, 24);
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(x - 7, y - 36, 14, 8);
  roundRectPath(ctx, x - 13, y + 2, 26, 19, 3); ctx.fillStyle = label; ctx.fill();
  disc(ctx, x, y + 11, 5.5, '#ffffff');
  ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(x - 9, y - 4, 4, 30);
}

export function paintCup(ctx, x, y, colour) {
  ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 5, y - 20); ctx.bezierCurveTo(x - 11, y - 30, x + 2, y - 32, x - 3, y - 42); ctx.stroke();
  roundRectPath(ctx, x - 19, y - 16, 38, 36, 6); ctx.fillStyle = colour; ctx.fill();
  ctx.strokeStyle = colour; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x + 24, y + 2, 11, -1.2, 1.2); ctx.stroke();
  ctx.fillStyle = '#5b3413'; ctx.beginPath(); ctx.ellipse(x, y - 16, 19, 5, 0, 0, Math.PI * 2); ctx.fill();
  disc(ctx, x, y + 3, 7, 'rgba(255,255,255,.9)');
  ctx.fillStyle = '#1b1035'; ctx.fillRect(x - 23, y + 22, 46, 5);
}

export function paintUmbrella(ctx, x, y, pattern) {
  const base = pattern === 'dots' ? '#ff2e63' : pattern === 'stripes' ? '#00c2ff' : '#ffd23f';
  ctx.beginPath(); ctx.arc(x, y + 4, 32, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = base; ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(x, y + 4, 32, Math.PI, 0); ctx.closePath(); ctx.clip();
  if (pattern === 'dots') { for (const [dx, dy] of [[-18, -12], [0, -22], [18, -12], [-9, -2], [10, -3]]) disc(ctx, x + dx, y + dy, 5, '#ffffff'); }
  if (pattern === 'stripes') { ctx.fillStyle = '#ffffff'; for (const dx of [-24, -8, 8, 24]) ctx.fillRect(x + dx - 4, y - 32, 8, 38); }
  if (pattern === 'plain') { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(x, y + 4, 32, Math.PI, Math.PI * 1.5); ctx.lineTo(x, y + 4); ctx.fill(); }
  ctx.restore();
  ctx.strokeStyle = 'rgba(20,10,40,.6)'; ctx.lineWidth = 2;
  for (const a of [Math.PI * 1.25, Math.PI * 1.5, Math.PI * 1.75]) {
    ctx.beginPath(); ctx.moveTo(x, y - 28); ctx.lineTo(x + Math.cos(a) * 32, y + 4 + Math.sin(a) * 32); ctx.stroke();
  }
  ctx.strokeStyle = '#e8e6ff'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y - 28); ctx.lineTo(x, y + 26); ctx.arc(x + 7, y + 26, 7, Math.PI, 0, true); ctx.stroke();
  disc(ctx, x, y - 31, 4.5, '#ffd23f', '#1b1035', 2);
}

export function paintFish(ctx, x, y, colour) {
  ctx.strokeStyle = '#e8e6ff'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(x, y - 42); ctx.lineTo(x, y - 16); ctx.stroke();
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.ellipse(x - 3, y, 27, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 20, y); ctx.lineTo(x + 36, y - 14); ctx.lineTo(x + 36, y + 14); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  ctx.beginPath(); ctx.ellipse(x - 12, y + 3, 12, 7, 0, 0, Math.PI * 2); ctx.fill();
  disc(ctx, x - 18, y - 4, 4, '#ffffff'); disc(ctx, x - 18, y - 4, 2, '#140b33');
  ctx.strokeStyle = 'rgba(20,10,40,.5)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x - 8, y, 10, -1.1, 1.1); ctx.stroke();
}

export function paintCrab(ctx, x, y, colour) {
  ctx.strokeStyle = colour; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(x + s * 16, y + 6 + i * 4);
    ctx.lineTo(x + s * 30, y + 12 + i * 6); ctx.stroke();
  }
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.ellipse(x, y, 21, 15, 0, 0, Math.PI * 2); ctx.fill();
  for (const s of [-1, 1]) {
    disc(ctx, x + s * 27, y - 14, 10, colour);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(x + s * 27, y - 14); ctx.lineTo(x + s * 36, y - 22); ctx.lineTo(x + s * 33, y - 9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = colour;
    ctx.strokeStyle = colour; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + s * 7, y - 13); ctx.lineTo(x + s * 9, y - 24); ctx.stroke();
    disc(ctx, x + s * 9, y - 26, 5, '#ffffff'); disc(ctx, x + s * 9, y - 26, 2.4, '#140b33');
  }
  ctx.strokeStyle = '#140b33'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x, y + 3, 7, 0.3, Math.PI - 0.3); ctx.stroke();
}

export function paintShell(ctx, x, y, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.moveTo(x, y + 22);
  ctx.bezierCurveTo(x - 30, y + 8, x - 26, y - 22, x, y - 24);
  ctx.bezierCurveTo(x + 26, y - 22, x + 30, y + 8, x, y + 22); ctx.fill();
  ctx.strokeStyle = 'rgba(20,10,40,.45)'; ctx.lineWidth = 2.5;
  for (const dx of [-18, -9, 0, 9, 18]) {
    ctx.beginPath(); ctx.moveTo(x, y + 20); ctx.lineTo(x + dx, y - 18 + Math.abs(dx) / 3); ctx.stroke();
  }
  disc(ctx, x, y + 8, 6, '#ffffff');
}

export function paintBell(ctx, x, y, ribbon) {
  ctx.strokeStyle = '#e8e6ff'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(x, y - 40); ctx.lineTo(x, y - 18); ctx.stroke();
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath(); ctx.moveTo(x - 17, y + 12);
  ctx.bezierCurveTo(x - 15, y - 12, x - 8, y - 20, x, y - 20);
  ctx.bezierCurveTo(x + 8, y - 20, x + 15, y - 12, x + 17, y + 12); ctx.closePath(); ctx.fill();
  ctx.fillRect(x - 19, y + 12, 38, 6);
  disc(ctx, x, y + 24, 5, '#ff7b00');
  ctx.fillStyle = ribbon;
  ctx.beginPath(); ctx.moveTo(x, y + 18); ctx.lineTo(x - 16, y + 38); ctx.lineTo(x - 4, y + 36); ctx.lineTo(x, y + 28);
  ctx.lineTo(x + 4, y + 36); ctx.lineTo(x + 16, y + 38); ctx.closePath(); ctx.fill();
}

export function paintKite(ctx, x, y, bows) {
  ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y + 24); ctx.bezierCurveTo(x + 14, y + 40, x - 12, y + 48, x + 4, y + 62); ctx.stroke();
  ctx.fillStyle = '#ff2e63';
  ctx.beginPath(); ctx.moveTo(x, y - 30); ctx.lineTo(x + 24, y); ctx.lineTo(x, y + 28); ctx.lineTo(x - 24, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath(); ctx.moveTo(x, y - 30); ctx.lineTo(x + 24, y); ctx.lineTo(x, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#00c2ff';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 24, y); ctx.lineTo(x, y + 28); ctx.closePath(); ctx.fill();
  for (let i = 0; i < Number(bows); i++) {
    const bx = x + Math.sin(i * 1.7) * 9, by = y + 34 + i * 8;
    ctx.fillStyle = i % 2 ? '#00f5d4' : '#ffffff';
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - 8, by - 4); ctx.lineTo(bx - 8, by + 4); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 8, by - 4); ctx.lineTo(bx + 8, by + 4); ctx.closePath(); ctx.fill();
  }
}

export function paintFlowerPot(ctx, x, y, colour) {
  ctx.strokeStyle = '#06d6a0'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  for (const dx of [-13, 0, 13]) { ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.lineTo(x + dx, y - 14); ctx.stroke(); }
  for (const [dx, dy] of [[-15, -18], [0, -26], [15, -18]]) {
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5;
      disc(ctx, x + dx + Math.cos(a) * 7, y + dy + Math.sin(a) * 7, 6.5, colour);
    }
    disc(ctx, x + dx, y + dy, 4.5, '#ffd23f');
  }
  ctx.fillStyle = '#c1440e';
  ctx.beginPath(); ctx.moveTo(x - 19, y + 8); ctx.lineTo(x + 19, y + 8); ctx.lineTo(x + 14, y + 32); ctx.lineTo(x - 14, y + 32); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e36414'; ctx.fillRect(x - 21, y + 2, 42, 8);
}

export function paintClock(ctx, x, y, hour) {
  disc(ctx, x, y, 26, '#fff8e7', '#1b1035', 4);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    disc(ctx, x + Math.sin(a) * 20, y - Math.cos(a) * 20, i % 3 ? 1.8 : 3, '#1b1035');
  }
  const ha = (Number(hour) % 12) * Math.PI / 6;
  ctx.strokeStyle = '#ff2e63'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(ha) * 14, y - Math.cos(ha) * 14); ctx.stroke();
  ctx.strokeStyle = '#1b1035'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 20); ctx.stroke();
  disc(ctx, x, y, 3.5, '#ffd23f', '#1b1035', 1.5);
}

export function paintBalloon(ctx, x, y, colour) {
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y + 22); ctx.bezierCurveTo(x - 10, y + 34, x + 10, y + 42, x, y + 56); ctx.stroke();
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.ellipse(x, y - 4, 21, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 5, y + 20); ctx.lineTo(x + 5, y + 20); ctx.lineTo(x, y + 27); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.65)';
  ctx.beginPath(); ctx.ellipse(x - 8, y - 14, 6, 11, -0.4, 0, Math.PI * 2); ctx.fill();
}

export function paintTeapot(ctx, x, y, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.ellipse(x, y + 6, 25, 19, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 20, y); ctx.lineTo(x + 36, y - 14); ctx.lineTo(x + 30, y + 8); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = colour; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x - 27, y + 4, 11, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.fillStyle = '#1b1035'; ctx.beginPath(); ctx.ellipse(x, y - 13, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
  disc(ctx, x, y - 19, 5, '#ffd23f', '#1b1035', 2);
  ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 34, y - 18); ctx.bezierCurveTo(x + 28, y - 28, x + 40, y - 32, x + 35, y - 42); ctx.stroke();
  disc(ctx, x - 6, y + 4, 6, 'rgba(255,255,255,.85)');
}

export function paintTicket(ctx, x, y, text) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.12);
  roundRectPath(ctx, -30, -18, 60, 36, 6); ctx.fillStyle = '#fff3b0'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ff2e63'; ctx.stroke();
  ctx.setLineDash([4, 4]); ctx.strokeStyle = '#9a031e'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(12, -18); ctx.lineTo(12, 18); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#1b1035'; ctx.font = '900 19px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(text), -9, 1);
  disc(ctx, 21, 0, 6, '#ff2e63');
  ctx.restore();
}

export function paintKey(ctx, x, y, colour) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(0.6);
  disc(ctx, -14, 0, 13, null, colour, 7);
  ctx.strokeStyle = colour; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(30, 0); ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(20, 13); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(30, 16); ctx.stroke();
  ctx.restore();
}

export function paintMask(ctx, x, y, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x - 28, y - 12);
  ctx.bezierCurveTo(x - 14, y - 28, x + 14, y - 28, x + 28, y - 12);
  ctx.bezierCurveTo(x + 24, y + 12, x + 10, y + 22, x, y + 14);
  ctx.bezierCurveTo(x - 10, y + 22, x - 24, y + 12, x - 28, y - 12);
  ctx.fill();
  ctx.fillStyle = '#140b33';
  ctx.beginPath(); ctx.ellipse(x - 13, y - 4, 8, 5, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 13, y - 4, 8, 5, 0.2, 0, Math.PI * 2); ctx.fill();
  disc(ctx, x, y - 16, 5, '#ff2e63');
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x, y + 2, 16, 0.4, Math.PI - 0.4); ctx.stroke();
}

export function paintDrum(ctx, x, y, colour) {
  ctx.fillStyle = colour;
  roundRectPath(ctx, x - 26, y - 16, 52, 36, 8); ctx.fill();
  ctx.fillStyle = '#fff8e7'; ctx.beginPath(); ctx.ellipse(x, y - 16, 26, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i <= 4; i++) ctx.lineTo(x - 24 + i * 12, y + (i % 2 ? 12 : -4));
  ctx.stroke();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 8, y - 20); ctx.lineTo(x - 26, y - 38); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 10, y - 20); ctx.lineTo(x + 28, y - 36); ctx.stroke();
  disc(ctx, x - 27, y - 39, 5, '#ff2e63'); disc(ctx, x + 29, y - 37, 5, '#00c2ff');
}

export function paintArcadeScreen(ctx, x, y, glyph) {
  roundRectPath(ctx, x - 24, y - 32, 48, 64, 7); ctx.fillStyle = '#1b1035'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#4cc9f0'; ctx.stroke();
  roundRectPath(ctx, x - 18, y - 26, 36, 34, 5); ctx.fillStyle = '#0b2a4a'; ctx.fill();
  ctx.fillStyle = glyph === 'heart' ? '#f72585' : glyph === 'ghost' ? '#ffffff' : '#ffd23f';
  if (glyph === 'heart') {
    ctx.beginPath(); ctx.moveTo(x, y + 2);
    ctx.bezierCurveTo(x - 18, y - 12, x - 8, y - 24, x, y - 14);
    ctx.bezierCurveTo(x + 8, y - 24, x + 18, y - 12, x, y + 2); ctx.fill();
  } else if (glyph === 'ghost') {
    ctx.beginPath(); ctx.arc(x, y - 12, 11, Math.PI, 0); ctx.lineTo(x + 11, y + 2);
    for (let i = 0; i < 4; i++) ctx.lineTo(x + 11 - i * 5.5 - 2.75, y - 4);
    ctx.lineTo(x - 11, y + 2); ctx.closePath(); ctx.fill();
    disc(ctx, x - 4, y - 13, 2.4, '#140b33'); disc(ctx, x + 4, y - 13, 2.4, '#140b33');
  } else {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 6 : 13, a = -Math.PI / 2 + i * Math.PI / 5;
      ctx.lineTo(x + Math.cos(a) * r, y - 9 + Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill();
  }
  disc(ctx, x - 11, y + 18, 5, '#f72585'); disc(ctx, x + 2, y + 18, 5, '#ffd23f'); disc(ctx, x + 14, y + 18, 5, '#06d6a0');
}

export function paintSailboat(ctx, x, y, sail) {
  ctx.strokeStyle = '#e8e6ff'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(x, y - 34); ctx.lineTo(x, y + 16); ctx.stroke();
  ctx.fillStyle = sail;
  ctx.beginPath(); ctx.moveTo(x + 3, y - 32); ctx.lineTo(x + 3, y + 12); ctx.lineTo(x + 30, y + 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#00c2ff';
  ctx.beginPath(); ctx.moveTo(x - 3, y - 24); ctx.lineTo(x - 3, y + 12); ctx.lineTo(x - 24, y + 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a4b1f';
  ctx.beginPath(); ctx.moveTo(x - 32, y + 16); ctx.lineTo(x + 34, y + 16); ctx.lineTo(x + 24, y + 30); ctx.lineTo(x - 22, y + 30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(x - 32, y + 16, 66, 5);
}

export function paintPaperBoat(ctx, x, y, colour) {
  ctx.fillStyle = 'rgba(123,241,255,.28)';
  ctx.beginPath(); ctx.ellipse(x, y + 18, 52, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, y + 18, 40, 9, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.moveTo(x, y - 30); ctx.lineTo(x + 20, y + 10); ctx.lineTo(x - 20, y + 10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(20,10,40,.18)';
  ctx.beginPath(); ctx.moveTo(x, y - 30); ctx.lineTo(x + 20, y + 10); ctx.lineTo(x, y + 10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.moveTo(x - 34, y + 10); ctx.lineTo(x + 34, y + 10); ctx.lineTo(x + 20, y + 24); ctx.lineTo(x - 20, y + 24); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(20,10,40,.4)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - 34, y + 10); ctx.lineTo(x + 34, y + 10); ctx.stroke();
}

// Critter heads double as difference spots: the hat / cap / scarf variant
// changes while the face underneath stays exactly the same.
export function paintCatHead(ctx, x, y, hat) {
  ctx.fillStyle = '#ffb703';
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(x + s * 22, y - 14); ctx.lineTo(x + s * 30, y - 38); ctx.lineTo(x + s * 6, y - 28); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff8fab';
    ctx.beginPath(); ctx.moveTo(x + s * 20, y - 19); ctx.lineTo(x + s * 25, y - 32); ctx.lineTo(x + s * 11, y - 25); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffb703';
  }
  disc(ctx, x, y, 27, '#ffb703');
  ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.ellipse(x, y + 12, 15, 11, 0, 0, Math.PI * 2); ctx.fill();
  disc(ctx, x - 10, y - 4, 3.6, '#140b33'); disc(ctx, x + 10, y - 4, 3.6, '#140b33');
  ctx.fillStyle = '#ff2e63';
  ctx.beginPath(); ctx.moveTo(x - 4, y + 6); ctx.lineTo(x + 4, y + 6); ctx.lineTo(x, y + 11); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2;
  for (const s of [-1, 1]) for (const dy of [4, 10]) {
    ctx.beginPath(); ctx.moveTo(x + s * 14, y + dy); ctx.lineTo(x + s * 30, y + dy - 3); ctx.stroke();
  }
  ctx.fillStyle = hat;
  ctx.beginPath(); ctx.arc(x, y - 20, 19, Math.PI, 0); ctx.closePath(); ctx.fill();
  roundRectPath(ctx, x - 25, y - 24, 50, 8, 4); ctx.fill();
  disc(ctx, x, y - 40, 6, '#ffffff', '#1b1035', 2);
}

export function paintFrogHead(ctx, x, y, cap) {
  disc(ctx, x, y + 4, 27, '#38b000');
  ctx.fillStyle = '#d8f3dc'; ctx.beginPath(); ctx.ellipse(x, y + 15, 16, 11, 0, 0, Math.PI * 2); ctx.fill();
  for (const s of [-1, 1]) {
    disc(ctx, x + s * 14, y - 20, 10, '#38b000');
    disc(ctx, x + s * 14, y - 20, 6.5, '#ffffff');
    disc(ctx, x + s * 14, y - 20, 3, '#140b33');
    disc(ctx, x + s * 20, y + 8, 6, 'rgba(255,143,171,.8)');
  }
  ctx.strokeStyle = '#14532d'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y + 6, 13, 0.35, Math.PI - 0.35); ctx.stroke();
  ctx.fillStyle = cap;
  ctx.beginPath(); ctx.arc(x, y - 16, 21, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 8, y - 16, 27, 6, 0, 0, Math.PI * 2); ctx.fill();
  disc(ctx, x, y - 36, 5, '#ffffff', '#1b1035', 2);
}

export function paintOwlHead(ctx, x, y, scarf) {
  ctx.fillStyle = '#9b5de5';
  ctx.beginPath(); ctx.ellipse(x, y, 26, 29, 0, 0, Math.PI * 2); ctx.fill();
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(x + s * 18, y - 22); ctx.lineTo(x + s * 27, y - 40); ctx.lineTo(x + s * 6, y - 28); ctx.closePath(); ctx.fill();
  }
  disc(ctx, x - 11, y - 8, 11, '#ffffff'); disc(ctx, x + 11, y - 8, 11, '#ffffff');
  disc(ctx, x - 11, y - 8, 5, '#140b33'); disc(ctx, x + 11, y - 8, 5, '#140b33');
  disc(ctx, x - 9.5, y - 10, 1.8, '#ffffff'); disc(ctx, x + 12.5, y - 10, 1.8, '#ffffff');
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath(); ctx.moveTo(x - 6, y + 3); ctx.lineTo(x + 6, y + 3); ctx.lineTo(x, y + 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = scarf;
  roundRectPath(ctx, x - 24, y + 18, 48, 12, 6); ctx.fill();
  roundRectPath(ctx, x + 8, y + 26, 13, 24, 5); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  ctx.fillRect(x - 24, y + 22, 48, 3); ctx.fillRect(x + 8, y + 38, 13, 3);
}

const PAINTERS = {
  lantern: (c, x, y, v) => paintLantern(c, x, y, v),
  signTag: (c, x, y, v, pal) => paintSignTag(c, x, y, v, pal.neon),
  flag: (c, x, y, v) => paintFlag(c, x, y, v),
  medallion: (c, x, y, v, pal) => paintMedallion(c, x, y, v, pal.neon2),
  bowl: (c, x, y, v) => paintBowl(c, x, y, v),
  bottle: (c, x, y, v) => paintBottle(c, x, y, v),
  cup: (c, x, y, v) => paintCup(c, x, y, v),
  umbrella: (c, x, y, v) => paintUmbrella(c, x, y, v),
  fish: (c, x, y, v) => paintFish(c, x, y, v),
  crab: (c, x, y, v) => paintCrab(c, x, y, v),
  shell: (c, x, y, v) => paintShell(c, x, y, v),
  bell: (c, x, y, v) => paintBell(c, x, y, v),
  kite: (c, x, y, v) => paintKite(c, x, y, v),
  flowerPot: (c, x, y, v) => paintFlowerPot(c, x, y, v),
  clock: (c, x, y, v) => paintClock(c, x, y, v),
  balloon: (c, x, y, v) => paintBalloon(c, x, y, v),
  teapot: (c, x, y, v) => paintTeapot(c, x, y, v),
  ticket: (c, x, y, v) => paintTicket(c, x, y, v),
  key: (c, x, y, v) => paintKey(c, x, y, v),
  mask: (c, x, y, v) => paintMask(c, x, y, v),
  drum: (c, x, y, v) => paintDrum(c, x, y, v),
  arcadeScreen: (c, x, y, v) => paintArcadeScreen(c, x, y, v),
  sailboat: (c, x, y, v) => paintSailboat(c, x, y, v),
  paperBoat: (c, x, y, v) => paintPaperBoat(c, x, y, v),
  hatCat: (c, x, y, v) => paintCatHead(c, x, y, v),
  hatFrog: (c, x, y, v) => paintFrogHead(c, x, y, v),
  hatOwl: (c, x, y, v) => paintOwlHead(c, x, y, v),
};

export function paintDifferenceObject(ctx, diff, side, palette) {
  const variant = side === 'left' ? diff.left : diff.right;
  const painter = PAINTERS[diff.kind];
  if (painter) painter(ctx, diff.x, diff.y, variant, palette);
}
