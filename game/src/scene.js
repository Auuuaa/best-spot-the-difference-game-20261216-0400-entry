// Scene renderer: paints one stall panel (612x560 logical pixels).
// The same code draws both panels; only the thirteen difference objects
// receive a different variant on the right, everything else — skyline,
// shelves, clutter, rain — is seeded identically so the pair stays fair.

import { PANEL_W, PANEL_H } from './levels.js';
import { seededRandom, roundRectPath, paintDifferenceObject } from './painters.js';

const INK = '#140b33';

function paintSkyAndSkyline(ctx, level, rnd) {
  const pal = level.pal;
  const sky = ctx.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, pal.sky[0]); sky.addColorStop(1, pal.sky[1]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  // crescent moon and stars
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath(); ctx.arc(556, 34, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = pal.sky[0];
  ctx.beginPath(); ctx.arc(564, 29, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for (let i = 0; i < 46; i++) ctx.fillRect(rnd() * PANEL_W, rnd() * 120, 2, 2);
  // harbour skyline silhouettes with lit windows
  for (let bx = -6; bx < PANEL_W; bx += 44 + rnd() * 30) {
    const bw = 38 + rnd() * 30, bh = 70 + rnd() * 95;
    ctx.fillStyle = 'rgba(8,6,32,.72)';
    ctx.fillRect(bx, 196 - bh, bw, bh);
    for (let wy = 196 - bh + 9; wy < 186; wy += 15) {
      for (let wx = bx + 6; wx < bx + bw - 7; wx += 13) {
        if (rnd() > 0.45) {
          ctx.fillStyle = rnd() > 0.3 ? 'rgba(255,210,63,.9)' : 'rgba(123,241,255,.9)';
          ctx.fillRect(wx, wy, 6, 8);
        }
      }
    }
  }
  // distant masts and harbour lights
  ctx.strokeStyle = 'rgba(232,230,255,.5)'; ctx.lineWidth = 2;
  for (const mx of [36, 576]) {
    ctx.beginPath(); ctx.moveTo(mx, 196); ctx.lineTo(mx, 96); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(mx, 104); ctx.lineTo(mx + (mx < 300 ? 30 : -30), 150); ctx.stroke();
  }
}

function paintSignBoard(ctx, level) {
  const pal = level.pal;
  const glow = ctx.createRadialGradient(306, 62, 10, 306, 62, 230);
  glow.addColorStop(0, pal.neon + '33'); glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow; ctx.fillRect(60, 0, 492, 150);
  roundRectPath(ctx, 128, 16, 356, 82, 16);
  ctx.fillStyle = '#12082e'; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = pal.neon; ctx.stroke();
  roundRectPath(ctx, 136, 24, 340, 66, 12);
  ctx.lineWidth = 2; ctx.strokeStyle = pal.neon2; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '900 40px system-ui, sans-serif';
  ctx.fillStyle = pal.neon2;
  ctx.fillText(level.sign, 309, 50);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(level.sign, 306, 47);
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillStyle = pal.glow;
  ctx.fillText(level.sub.toUpperCase(), 306, 80);
  // bulb trim around the board
  for (let i = 0; i < 14; i++) {
    const bx = 142 + i * 25.2;
    ctx.fillStyle = i % 2 ? '#ffd23f' : pal.neon;
    ctx.beginPath(); ctx.arc(bx, 16, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(bx, 98, 4, 0, Math.PI * 2); ctx.fill();
  }
}

function paintStringLights(ctx, level, rnd) {
  const colours = ['#ffd23f', level.pal.neon, level.pal.neon2, '#ffffff'];
  for (const [x0, x1, sag] of [[6, 306, 34], [306, 606, 34]]) {
    ctx.strokeStyle = 'rgba(13,13,36,.8)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x0, 8);
    ctx.quadraticCurveTo((x0 + x1) / 2, 8 + sag * 2, x1, 8); ctx.stroke();
    for (let i = 1; i < 10; i++) {
      const t = i / 10;
      const bx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * (x0 + x1) / 2 + t * t * x1;
      const by = (1 - t) * (1 - t) * 8 + 2 * (1 - t) * t * (8 + sag * 2) + t * t * 8;
      ctx.fillStyle = colours[Math.floor(rnd() * colours.length)];
      ctx.beginPath(); ctx.arc(bx, by + 7, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      ctx.beginPath(); ctx.arc(bx - 1.5, by + 5.5, 1.8, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function paintStallShell(ctx, level) {
  const pal = level.pal;
  // back wall with vertical boards
  const wall = ctx.createLinearGradient(0, 170, 0, 400);
  wall.addColorStop(0, pal.wall); wall.addColorStop(1, INK);
  ctx.fillStyle = wall; ctx.fillRect(30, 168, 552, 238);
  ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = 3;
  for (let x = 62; x < 582; x += 32) { ctx.beginPath(); ctx.moveTo(x, 172); ctx.lineTo(x, 402); ctx.stroke(); }
  // side posters / menu boards
  for (const [px, title] of [[44, 'MENU'], [516, 'OPEN']]) {
    roundRectPath(ctx, px, 196, 52, 74, 7);
    ctx.fillStyle = '#fff8e7'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = pal.neon2; ctx.stroke();
    ctx.fillStyle = INK; ctx.font = '900 13px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.fillText(title, px + 26, 214);
    ctx.fillStyle = 'rgba(20,11,51,.55)';
    for (let i = 0; i < 4; i++) ctx.fillRect(px + 9, 226 + i * 11, 34 - (i % 2) * 9, 4.5);
  }
  // shelves the difference objects sit on
  for (const sy of [272, 392]) {
    ctx.fillStyle = pal.wood; ctx.fillRect(38, sy, 536, 12);
    ctx.fillStyle = pal.neon; ctx.fillRect(38, sy, 536, 3.5);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(38, sy + 12, 536, 6);
  }
  // awning: striped, scalloped, dripping
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = pal.awn[i % 2];
    const ax = 24 + i * 47;
    ctx.beginPath();
    ctx.moveTo(ax, 126); ctx.lineTo(ax + 47, 126); ctx.lineTo(ax + 52, 178);
    ctx.arc(ax + 23.5, 178, 28.5, 0, Math.PI);
    ctx.lineTo(ax - 5, 178); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(24, 126, 564, 9);
  ctx.strokeStyle = 'rgba(20,11,51,.5)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(24, 126); ctx.lineTo(588, 126); ctx.stroke();
  // poles
  for (const px of [34, 570]) {
    ctx.fillStyle = '#241047'; ctx.fillRect(px, 140, 9, 322);
    ctx.fillStyle = pal.neon; ctx.fillRect(px, 140, 3, 322);
  }
}

function paintShelfClutter(ctx, level, rnd) {
  const pal = level.pal;
  const jarColours = ['#ff2e63', '#ffd23f', '#00c2ff', '#06d6a0', '#ff7b00', '#9b5de5', '#ffffff'];
  // jars, books and tins between the difference spots on the top shelf
  const slots = [150, 176, 262, 288, 330, 356, 446, 472];
  slots.forEach((sx, i) => {
    const c = jarColours[Math.floor(rnd() * jarColours.length)];
    if (i % 3 === 2) { // stacked books resting on the shelf
      ctx.fillStyle = c; ctx.fillRect(sx - 13, 263, 26, 9);
      ctx.fillStyle = jarColours[(i + 2) % jarColours.length]; ctx.fillRect(sx - 11, 254, 22, 9);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(sx - 13, 266, 26, 3);
    } else { // jar with lid
      roundRectPath(ctx, sx - 11, 238, 22, 34, 5); ctx.fillStyle = c; ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(sx - 7, 242, 5, 26);
      ctx.fillStyle = INK; ctx.fillRect(sx - 12, 232, 24, 7);
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(sx, 255, 5, 0, Math.PI * 2); ctx.fill();
    }
  });
  // hanging ladles, tags and a price string under the shelf
  ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(70, 296); ctx.quadraticCurveTo(306, 318, 542, 296); ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const tx = 96 + i * 52, ty = 302 + Math.sin(i / 8 * Math.PI) * 9;
    ctx.fillStyle = i % 2 ? pal.neon : '#ffd23f';
    roundRectPath(ctx, tx - 11, ty, 22, 15, 3); ctx.fill();
    ctx.fillStyle = INK; ctx.font = '900 10px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(String(3 + ((i * 7 + level.index * 3) % 9)), tx, ty + 11);
  }
}

function paintMotifCentrepiece(ctx, level, timeMs) {
  const pal = level.pal, cx = 306;
  const bob = Math.sin(timeMs / 700) * 2;
  ctx.save(); ctx.translate(0, bob);
  if (level.motif === 'ramen') {
    ctx.fillStyle = '#2b2d42'; ctx.beginPath(); ctx.ellipse(cx, 352, 62, 40, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffb703'; ctx.beginPath(); ctx.ellipse(cx, 330, 58, 17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffe8a3'; ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(cx - 30 + i * 20, 330, 9, 0, Math.PI); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const dx of [-34, 0, 34]) {
      ctx.beginPath(); ctx.moveTo(cx + dx, 312);
      ctx.bezierCurveTo(cx + dx - 12, 292, cx + dx + 12, 282, cx + dx, 260); ctx.stroke();
    }
  } else if (level.motif === 'lanterns') {
    for (const [dx, dy, c] of [[-44, 316, '#ff2e63'], [0, 300, '#ffd23f'], [44, 316, '#00f5d4'], [-22, 352, '#ff7b00'], [22, 352, '#9b5de5']]) {
      ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(cx + dx, dy, 21, 25, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = INK; ctx.fillRect(cx + dx - 8, dy - 29, 16, 6); ctx.fillRect(cx + dx - 8, dy + 23, 16, 6);
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(cx + dx, dy, 5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (level.motif === 'fish') {
    roundRectPath(ctx, cx - 68, 292, 136, 92, 10);
    ctx.fillStyle = 'rgba(0,194,255,.34)'; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#7bf1ff'; ctx.stroke();
    for (const [dx, dy, c, flip] of [[-36, 322, '#ff7b00', 1], [22, 306, '#ffd23f', -1], [-8, 352, '#ff2e63', 1], [40, 356, '#06d6a0', -1]]) {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.ellipse(cx + dx, dy, 20, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx + dx + flip * 17, dy);
      ctx.lineTo(cx + dx + flip * 30, dy - 10); ctx.lineTo(cx + dx + flip * 30, dy + 10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx + dx - flip * 12, dy - 2, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    for (const [dx, dy] of [[-52, 306], [54, 322], [8, 318]]) { ctx.beginPath(); ctx.arc(cx + dx, dy, 3.5, 0, Math.PI * 2); ctx.fill(); }
  } else if (level.motif === 'arcade') {
    for (const [dx, c] of [[-46, '#f72585'], [0, '#4cc9f0'], [46, '#ffd23f']]) {
      roundRectPath(ctx, cx + dx - 21, 292, 42, 96, 7);
      ctx.fillStyle = '#1b1035'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = c; ctx.stroke();
      roundRectPath(ctx, cx + dx - 15, 300, 30, 34, 4); ctx.fillStyle = '#0b2a4a'; ctx.fill();
      ctx.fillStyle = c; ctx.fillRect(cx + dx - 9, 310 + ((dx + 46) % 17), 18, 6);
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx + dx - 8, 356, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx + dx + 8, 356, 4.5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (level.motif === 'tea') {
    ctx.fillStyle = pal.wood; ctx.fillRect(cx - 72, 376, 144, 10);
    for (const [dx, c] of [[-44, '#06d6a0'], [0, '#ffd23f'], [44, '#ff8fab']]) {
      ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(cx + dx, 352, 24, 19, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx + dx + 19, 346); ctx.lineTo(cx + dx + 34, 334); ctx.lineTo(cx + dx + 28, 356); ctx.closePath(); ctx.fill();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(cx + dx, 334, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx + dx + 32, 330);
      ctx.bezierCurveTo(cx + dx + 26, 318, cx + dx + 38, 314, cx + dx + 33, 302); ctx.stroke();
    }
  } else if (level.motif === 'umbrellas') {
    const cols = ['#ff2e63', '#00c2ff', '#ffd23f', '#06d6a0', '#9b5de5'];
    cols.forEach((c, i) => {
      const ux = cx - 58 + i * 29;
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(ux, 336, 27, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#e8e6ff'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(ux, 310); ctx.lineTo(ux, 386); ctx.stroke();
    });
    ctx.fillStyle = pal.wood; ctx.fillRect(cx - 74, 382, 148, 9);
  } else if (level.motif === 'ferry') {
    roundRectPath(ctx, cx - 76, 288, 152, 98, 10);
    ctx.fillStyle = '#0b2a4a'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = pal.neon; ctx.stroke();
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(cx + 48, 312, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(cx - 6, 306); ctx.lineTo(cx - 6, 352); ctx.lineTo(cx + 34, 352); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7bf1ff';
    ctx.beginPath(); ctx.moveTo(cx - 12, 316); ctx.lineTo(cx - 12, 352); ctx.lineTo(cx - 42, 352); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a4b1f';
    ctx.beginPath(); ctx.moveTo(cx - 52, 356); ctx.lineTo(cx + 52, 356); ctx.lineTo(cx + 38, 374); ctx.lineTo(cx - 38, 374); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(123,241,255,.85)'; ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 28; i += 4) ctx.lineTo(cx - 66 + i * 4.7, 380 + Math.sin(i / 3.4) * 3);
    ctx.stroke();
  } else { // shrine gate
    ctx.fillStyle = '#d00000';
    ctx.fillRect(cx - 62, 306, 14, 84); ctx.fillRect(cx + 48, 306, 14, 84);
    ctx.beginPath(); ctx.moveTo(cx - 84, 292); ctx.quadraticCurveTo(cx, 272, cx + 84, 292);
    ctx.lineTo(cx + 78, 308); ctx.quadraticCurveTo(cx, 290, cx - 78, 308); ctx.closePath(); ctx.fill();
    ctx.fillRect(cx - 58, 326, 116, 11);
    ctx.fillStyle = '#ffd23f'; ctx.fillRect(cx - 5, 296, 10, 34);
    for (const dx of [-38, 38]) {
      ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.ellipse(cx + dx, 356, 13, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = INK; ctx.fillRect(cx + dx - 6, 338, 12, 5);
    }
  }
  ctx.restore();
}

function paintCounterAndGround(ctx, level, rnd) {
  const pal = level.pal;
  // counter front with panels and stickers
  const front = ctx.createLinearGradient(0, 404, 0, 466);
  front.addColorStop(0, pal.wood); front.addColorStop(1, INK);
  ctx.fillStyle = front; ctx.fillRect(30, 404, 552, 62);
  ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 3;
  for (let x = 122; x < 560; x += 92) { ctx.beginPath(); ctx.moveTo(x, 410); ctx.lineTo(x, 460); ctx.stroke(); }
  const stickerCols = ['#ffd23f', pal.neon, pal.neon2, '#ffffff'];
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = stickerCols[Math.floor(rnd() * stickerCols.length)];
    ctx.save(); ctx.translate(66 + i * 54, 434 + (rnd() * 14 - 7)); ctx.rotate(rnd() * 0.5 - 0.25);
    ctx.fillRect(-13, -8, 26, 16);
    ctx.fillStyle = INK; ctx.fillRect(-9, -2, 18, 3.5);
    ctx.restore();
  }
  // crates flanking the counter, catching the neon
  for (const [cx, cy, s] of [[64, 496, 46], [112, 510, 34], [548, 496, 46], [500, 510, 34]]) {
    ctx.fillStyle = '#a86a2e'; ctx.fillRect(cx - s / 2, cy - s / 2, s, s);
    ctx.fillStyle = 'rgba(255,210,63,.35)'; ctx.fillRect(cx - s / 2, cy - s / 2, s, 6);
    ctx.strokeStyle = '#4a2a10'; ctx.lineWidth = 3.5; ctx.strokeRect(cx - s / 2, cy - s / 2, s, s);
    ctx.beginPath(); ctx.moveTo(cx - s / 2, cy - s / 2); ctx.lineTo(cx + s / 2, cy + s / 2);
    ctx.moveTo(cx + s / 2, cy - s / 2); ctx.lineTo(cx - s / 2, cy + s / 2); ctx.stroke();
  }
  // wet pavement with neon reflections
  const ground = ctx.createLinearGradient(0, 466, 0, PANEL_H);
  ground.addColorStop(0, pal.ground); ground.addColorStop(1, '#0a0a26');
  ctx.fillStyle = ground; ctx.fillRect(0, 466, PANEL_W, PANEL_H - 466);
  ctx.strokeStyle = 'rgba(255,255,255,.10)'; ctx.lineWidth = 2.5;
  for (let x = 0; x <= PANEL_W; x += 76) { ctx.beginPath(); ctx.moveTo(x, 466); ctx.lineTo(x - 26, PANEL_H); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, 512); ctx.lineTo(PANEL_W, 512); ctx.stroke();
  const refl = [pal.neon, pal.neon2, '#ffd23f', '#ffffff'];
  for (let i = 0; i < 34; i++) {
    const rx = 30 + rnd() * 552, ry = 474 + rnd() * 76, len = 14 + rnd() * 44;
    ctx.fillStyle = refl[Math.floor(rnd() * refl.length)] + '55';
    ctx.fillRect(rx, ry, len, 3.5);
  }
  for (const [px, py, pr] of [[150, 522, 58], [462, 528, 64], [306, 540, 78]]) {
    ctx.fillStyle = 'rgba(123,241,255,.16)';
    ctx.beginPath(); ctx.ellipse(px, py, pr, 12, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function paintRain(ctx, level, timeMs) {
  const rnd = seededRandom(9000 + level.index * 131);
  ctx.strokeStyle = 'rgba(190,230,255,.42)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  const fall = (timeMs / 9) % 90;
  ctx.beginPath();
  for (let i = 0; i < 95; i++) {
    const rx = rnd() * (PANEL_W + 80) - 40;
    const ry = (rnd() * (PANEL_H + 90) + fall) % (PANEL_H + 90) - 45;
    ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 15);
  }
  ctx.stroke();
  // splash rings on the pavement
  ctx.strokeStyle = 'rgba(190,230,255,.5)'; ctx.lineWidth = 1.8;
  for (let i = 0; i < 16; i++) {
    const sx = rnd() * PANEL_W, sy = 478 + rnd() * 74;
    const phase = ((timeMs / 620) + rnd()) % 1;
    ctx.beginPath(); ctx.ellipse(sx, sy, 3 + phase * 11, 1.5 + phase * 4, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // awning drips
  ctx.fillStyle = 'rgba(190,230,255,.8)';
  for (let i = 0; i < 12; i++) {
    const dx = 48 + i * 47, dy = 196 + ((timeMs / 7 + i * 37) % 44);
    ctx.beginPath(); ctx.ellipse(dx, dy, 2.2, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function paintCritterBodies(ctx, level) {
  // vendor and guest torsos behind the counter; their heads are difference
  // spots painted afterwards, so hats can change while bodies never do
  const outfits = { cat: '#ff2e63', frog: '#00c2ff', owl: '#7209b7' };
  for (const [cx, who] of [[158, level.vendor], [454, level.guest]]) {
    ctx.fillStyle = outfits[who] || '#ff2e63';
    ctx.beginPath();
    ctx.moveTo(cx - 34, 404); ctx.quadraticCurveTo(cx - 30, 368, cx, 366);
    ctx.quadraticCurveTo(cx + 30, 368, cx + 34, 404); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.92)';
    ctx.beginPath();
    ctx.moveTo(cx - 17, 404); ctx.lineTo(cx - 12, 376); ctx.lineTo(cx + 12, 376);
    ctx.lineTo(cx + 17, 404); ctx.closePath(); ctx.fill();
    ctx.fillStyle = level.pal.neon;
    ctx.beginPath(); ctx.arc(cx, 390, 6, 0, Math.PI * 2); ctx.fill();
  }
}

export function renderStallPanel(ctx, level, side, timeMs) {
  const rnd = seededRandom(4200 + level.index * 977);
  paintSkyAndSkyline(ctx, level, rnd);
  paintStringLights(ctx, level, rnd);
  paintSignBoard(ctx, level);
  paintStallShell(ctx, level);
  paintShelfClutter(ctx, level, rnd);
  paintMotifCentrepiece(ctx, level, timeMs);
  paintCounterAndGround(ctx, level, rnd);
  paintCritterBodies(ctx, level);
  // the thirteen hunted objects, variant per panel
  for (const diff of level.diffs) paintDifferenceObject(ctx, diff, side, level.pal);
  paintRain(ctx, level, timeMs);
  // soft vignette so the stall pops from the frame
  const v = ctx.createRadialGradient(306, 270, 240, 306, 280, 470);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(4,2,20,.42)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}
