// The Porcelain Menagerie — seven glass dioramas, ninety-one quiet lies,
// one ivory lens.
//
// A spot-the-difference museum. Each diorama is painted twice behind glass
// on a dark gallery wall: the original on the left pedestal, its twin on
// the right, lying thirteen quiet ways. Click a lie in either case to ring
// it in gold. Combo streaks raise the chime and the score; wrong guesses
// cost time; the ivory lens hints and magnifies. Finish a diorama to earn
// stars and unlock the next case in the gallery.
//
// Fully static and offline: canvas painting, WebAudio synthesis, no assets.

import { PW, PH, SERIF, SANS, rgba, clamp, lerp } from './paint.js';
import { LEVELS, TOTAL_DIFFS, renderPanel } from './dioramas.js';
import { GalleryAudio } from './audio.js';

const W = 1280;
const H = 720;
const PANEL_Y = 94;
const PANEL_X = [34, 686];
const STORE_KEY = 'porcelain-menagerie-v1';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const audio = new GalleryAudio();

// ---------------------------------------------------------------- state
const game = {
  screen: 'menu', // menu | playing | paused | won | lost
  levelIndex: 0,
  unlocked: 1,
  stars: {},
  best: {},
  found: new Set(),
  score: 0,
  combo: 0,
  bestCombo: 0,
  wrong: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: 0,
  elapsed: 0,
  hintId: null,
  hintUntil: 0,
  lens: false,
  lensHeld: false,
  muted: false,
  shakeUntil: 0,
  marks: [], // wrong-guess X marks {panel,x,y,until}
  bursts: [], // gold particle bursts {panel,x,y,t0}
  lastLabel: '',
  lastLabelAt: 0,
  message: '',
  winStats: null,
  shot: 0,
  mouse: { x: -100, y: -100, down: false },
  panels: [null, null],
  thumbs: [],
  totalScore: 0,
};

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    game.unlocked = clamp(data.unlocked || 1, 1, LEVELS.length);
    game.stars = data.stars || {};
    game.best = data.best || {};
    game.totalScore = data.totalScore || 0;
  } catch (err) {
    // Private mode or a locked-down browser: play without saving.
  }
}

function saveProgress() {
  if (game.shot) return;
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({
      unlocked: game.unlocked,
      stars: game.stars,
      best: game.best,
      totalScore: game.totalScore,
    }));
  } catch (err) {
    // Saving is a courtesy, never a requirement.
  }
}

function level() {
  return LEVELS[game.levelIndex];
}

function startLevel(index) {
  game.levelIndex = clamp(index, 0, LEVELS.length - 1);
  const lv = level();
  game.panels = [renderPanel(lv, false), renderPanel(lv, true)];
  game.found = new Set();
  game.score = 0;
  game.combo = 0;
  game.bestCombo = 0;
  game.wrong = 0;
  game.hintsLeft = 3;
  game.hintsUsed = 0;
  game.timeLeft = lv.time;
  game.elapsed = 0;
  game.hintId = null;
  game.marks = [];
  game.bursts = [];
  game.lastLabel = '';
  game.message = 'Thirteen quiet lies hide in the twin.';
  game.screen = 'playing';
}

// ---------------------------------------------------------------- helpers
function text(str, x, y, font, color, align) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

const buttons = [];
function button(id, x, y, w, h, label, opts) {
  opts = opts || {};
  const hover = game.mouse.x >= x && game.mouse.x <= x + w &&
    game.mouse.y >= y && game.mouse.y <= y + h;
  buttons.push({ id, x, y, w, h, disabled: !!opts.disabled });
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  if (opts.primary) {
    grad.addColorStop(0, hover ? '#e8c87a' : '#d9b45e');
    grad.addColorStop(1, hover ? '#c9a24a' : '#b8923e');
  } else {
    grad.addColorStop(0, hover ? '#3d4f4c' : '#2c3a38');
    grad.addColorStop(1, hover ? '#2c3a38' : '#1f2b29');
  }
  ctx.fillStyle = grad;
  roundRect(x, y, w, h, 9);
  ctx.fill();
  ctx.strokeStyle = opts.primary ? '#8a6a2a' : rgba('#d8b26a', hover ? 0.85 : 0.45);
  ctx.lineWidth = 1.4;
  ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1,
    (opts.fontSize || 16) + 'px ' + SERIF,
    opts.disabled ? '#7d8a86' : opts.primary ? '#3a2a10' : '#f0e3c2', 'center');
  if (opts.sub) {
    text(opts.sub, x + w / 2, y + h - 11, '11px ' + SANS,
      opts.primary ? '#6b521e' : '#a8b8ae', 'center');
  }
}

function starPath(cx, cy, r, filled) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  if (filled) {
    ctx.fillStyle = '#e8c87a';
    ctx.fill();
    ctx.strokeStyle = '#a87f2e';
  } else {
    ctx.fillStyle = rgba('#e8c87a', 0.14);
    ctx.fill();
    ctx.strokeStyle = rgba('#e8c87a', 0.5);
  }
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

// ------------------------------------------------------------- gallery set
function drawWall(now, bare) {
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, '#22322f');
  wall.addColorStop(0.55, '#182420');
  wall.addColorStop(1, '#10161a');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, H);
  // Wainscot line and floor boards.
  ctx.fillStyle = rgba('#d8b26a', 0.16);
  ctx.fillRect(0, 612, W, 2);
  ctx.fillStyle = '#1a130d';
  ctx.fillRect(0, 614, W, H - 614);
  ctx.strokeStyle = rgba('#d8b26a', 0.07);
  ctx.lineWidth = 1;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 626 + i * 12);
    ctx.lineTo(W, 626 + i * 12);
    ctx.stroke();
  }
  // Picture-light glow above each case (not on the menu wall).
  for (const px of bare ? [] : PANEL_X) {
    const g = ctx.createRadialGradient(px + PW / 2, PANEL_Y - 26, 10, px + PW / 2, PANEL_Y + 190, 430);
    g.addColorStop(0, rgba('#ffe9b8', 0.2));
    g.addColorStop(1, rgba('#ffe9b8', 0));
    ctx.fillStyle = g;
    ctx.fillRect(px - 60, 0, PW + 120, PANEL_Y + PH + 60);
    // Brass picture light bar.
    const bar = ctx.createLinearGradient(px + 90, 0, px + PW - 90, 0);
    bar.addColorStop(0, '#8a6a2a');
    bar.addColorStop(0.5, '#e8c87a');
    bar.addColorStop(1, '#8a6a2a');
    ctx.fillStyle = bar;
    roundRect(px + 90, PANEL_Y - 24, PW - 180, 9, 4);
    ctx.fill();
  }
  void now;
}

// One glass case: painting, gilt frame, glass reflections, pedestal, label.
function drawCase(side, now) {
  const x = PANEL_X[side];
  const y = PANEL_Y;
  const lv = level();
  // Drop shadow on the wall.
  ctx.fillStyle = rgba('#000000', 0.45);
  roundRect(x - 8, y - 6, PW + 16, PH + 16, 10);
  ctx.fill();
  // Gilt frame.
  const frame = ctx.createLinearGradient(x, y, x + PW, y + PH);
  frame.addColorStop(0, '#a87f2e');
  frame.addColorStop(0.25, '#e8c87a');
  frame.addColorStop(0.55, '#8a6a2a');
  frame.addColorStop(0.8, '#d9b45e');
  frame.addColorStop(1, '#77591f');
  ctx.fillStyle = frame;
  roundRect(x - 7, y - 7, PW + 14, PH + 14, 8);
  ctx.fill();
  ctx.fillStyle = '#241a10';
  ctx.fillRect(x - 2, y - 2, PW + 4, PH + 4);
  // The painting itself.
  if (game.panels[side]) ctx.drawImage(game.panels[side], x, y, PW, PH);
  // Glass: two diagonal reflections and a top sheen.
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, PW, PH);
  ctx.clip();
  const sheen = ctx.createLinearGradient(x, y, x + PW * 0.7, y + PH);
  sheen.addColorStop(0, rgba('#ffffff', 0.13));
  sheen.addColorStop(0.28, rgba('#ffffff', 0.02));
  sheen.addColorStop(0.5, rgba('#ffffff', 0.09));
  sheen.addColorStop(0.72, rgba('#ffffff', 0));
  ctx.fillStyle = sheen;
  ctx.fillRect(x, y, PW, PH);
  ctx.fillStyle = rgba('#ffffff', 0.05);
  ctx.beginPath();
  ctx.moveTo(x + PW * 0.62, y);
  ctx.lineTo(x + PW * 0.86, y);
  ctx.lineTo(x + PW * 0.4, y + PH);
  ctx.lineTo(x + PW * 0.2, y + PH);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Found markers: pulsing gold rings on both cases.
  for (const d of lv.diffs) {
    if (!game.found.has(d.id)) continue;
    const pulse = 1 + Math.sin(now / 320 + d.x) * 0.05;
    const r = Math.max(24, d.r * 0.82) * pulse;
    ctx.strokeStyle = rgba('#ffd98a', 0.95);
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(x + d.x, y + d.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = rgba('#a87f2e', 0.8);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(x + d.x, y + d.y, r + 4.5, 0, Math.PI * 2);
    ctx.stroke();
    // Green check badge at the ring's shoulder.
    const bx = x + d.x + r * 0.72;
    const by = y + d.y - r * 0.72;
    ctx.fillStyle = '#3d8260';
    ctx.beginPath();
    ctx.arc(bx, by, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f0e3c2';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx - 4.4, by + 0.4);
    ctx.lineTo(bx - 1.2, by + 3.8);
    ctx.lineTo(bx + 4.8, by - 3.6);
    ctx.stroke();
  }
  // Hint ring: ivory, breathing, on both cases.
  if (game.hintId && now < game.hintUntil) {
    const d = lv.diffs.find((it) => it.id === game.hintId);
    if (d && !game.found.has(d.id)) {
      const r = Math.max(30, d.r) * (1 + Math.sin(now / 180) * 0.12);
      ctx.strokeStyle = rgba('#fff6e0', 0.95);
      ctx.lineWidth = 3;
      ctx.setLineDash([9, 7]);
      ctx.beginPath();
      ctx.arc(x + d.x, y + d.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      const g = ctx.createRadialGradient(x + d.x, y + d.y, 0, x + d.x, y + d.y, r);
      g.addColorStop(0, rgba('#fff6e0', 0.22));
      g.addColorStop(1, rgba('#fff6e0', 0));
      ctx.fillStyle = g;
      ctx.fillRect(x + d.x - r, y + d.y - r, r * 2, r * 2);
    }
  }
  // Wrong-guess X marks, fading.
  for (const mk of game.marks) {
    if (mk.panel !== side || now > mk.until) continue;
    const a = clamp((mk.until - now) / 700, 0, 1);
    ctx.strokeStyle = rgba('#e86a5e', a);
    ctx.lineWidth = 4.4;
    ctx.lineCap = 'round';
    const r = 13;
    ctx.beginPath();
    ctx.moveTo(x + mk.x - r, y + mk.y - r);
    ctx.lineTo(x + mk.x + r, y + mk.y + r);
    ctx.moveTo(x + mk.x + r, y + mk.y - r);
    ctx.lineTo(x + mk.x - r, y + mk.y + r);
    ctx.stroke();
  }
  // Gold particle bursts.
  for (const b of game.bursts) {
    if (b.panel !== side) continue;
    const t = (now - b.t0) / 750;
    if (t < 0 || t > 1) continue;
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + b.seed;
      const dist = 12 + t * 52;
      const px = x + b.x + Math.cos(ang) * dist;
      const py = y + b.y + Math.sin(ang) * dist - t * 16;
      ctx.fillStyle = rgba(i % 3 ? '#ffd98a' : '#fff6e0', (1 - t) * 0.95);
      ctx.beginPath();
      ctx.arc(px, py, 3.2 * (1 - t) + 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Pedestal: dark wood trapezoid with a brass label plate.
  const py = y + PH + 8;
  const wood = ctx.createLinearGradient(0, py, 0, py + 40);
  wood.addColorStop(0, '#4a3421');
  wood.addColorStop(0.18, '#3a2817');
  wood.addColorStop(1, '#241708');
  ctx.fillStyle = wood;
  ctx.beginPath();
  ctx.moveTo(x + 26, py);
  ctx.lineTo(x + PW - 26, py);
  ctx.lineTo(x + PW - 6, py + 40);
  ctx.lineTo(x + 6, py + 40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = rgba('#e8c87a', 0.28);
  ctx.fillRect(x + 26, py, PW - 52, 2.4);
  const plate = ctx.createLinearGradient(0, py + 8, 0, py + 34);
  plate.addColorStop(0, '#d9b45e');
  plate.addColorStop(0.5, '#b8923e');
  plate.addColorStop(1, '#8a6a2a');
  ctx.fillStyle = plate;
  roundRect(x + PW / 2 - 168, py + 7, 336, 27, 4);
  ctx.fill();
  ctx.strokeStyle = '#6b521e';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  const caption = side === 0
    ? 'No. ' + lv.numeral + ' — AS PAINTED'
    : 'No. ' + lv.numeral + ' — THE TWIN';
  text(caption, x + PW / 2, py + 21, '600 14px ' + SERIF, '#3a2a10', 'center');
}

// ------------------------------------------------------------------- HUD
function drawHud(now) {
  const lv = level();
  const foundN = game.found.size;
  const total = lv.diffs.length;
  const remain = total - foundN;
  // Title block, left.
  text('THE PORCELAIN MENAGERIE', 34, 26, '600 19px ' + SERIF, '#e8c87a');
  text(lv.numeral + '. ' + lv.name + ' — ' + lv.place, 34, 52, 'italic 16px ' + SERIF, '#c9d4c8');
  // Remaining pill, centre — always visible.
  const pillW = 372;
  const pillX = W / 2 - pillW / 2;
  ctx.fillStyle = rgba('#0f1a17', 0.78);
  roundRect(pillX, 12, pillW, 52, 26);
  ctx.fill();
  ctx.strokeStyle = rgba('#d8b26a', 0.65);
  ctx.lineWidth = 1.6;
  ctx.stroke();
  text(foundN + ' of ' + total + ' found · ' + remain + ' remain',
    W / 2, 30, '600 19px ' + SERIF, '#fff6e0', 'center');
  for (let i = 0; i < total; i++) {
    const px = W / 2 - (total - 1) * 11 + i * 22;
    ctx.fillStyle = i < foundN ? '#e8c87a' : rgba('#e8c87a', 0.22);
    ctx.beginPath();
    ctx.arc(px, 52, 4.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Score, combo and timer, right.
  const urgent = game.timeLeft <= 30 && game.screen === 'playing';
  const blink = urgent && Math.floor(now / 420) % 2 === 0;
  text('SCORE ' + game.score, W - 34, 26, '600 19px ' + SERIF, '#fff6e0', 'right');
  const timerColor = blink ? '#e86a5e' : '#c9d4c8';
  text('⏱ ' + fmtTime(game.timeLeft), W - 190, 52, '600 18px ' + SERIF, timerColor, 'right');
  if (game.combo >= 2) {
    const scale = 1 + clamp(0.25 - (now - game.lastLabelAt) / 900, 0, 0.25);
    ctx.save();
    ctx.translate(W - 34, 52);
    ctx.scale(scale, scale);
    text('COMBO ×' + game.combo, 0, 0, '700 18px ' + SERIF, '#ffd98a', 'right');
    ctx.restore();
  } else {
    text('best streak ×' + Math.max(game.bestCombo, game.combo), W - 34, 52,
      '14px ' + SANS, '#8fa398', 'right');
  }
}

function drawControls(now) {
  const y = 626;
  button('hint', 34, y, 168, 52, 'Ivory Hint', {
    sub: game.hintsLeft + ' left · H', disabled: game.hintsLeft <= 0,
  });
  button('lens', 214, y, 150, 52, game.lens ? 'Lens On' : 'Ivory Lens', { sub: 'hold L / right-click' });
  button('pause', 376, y, 118, 52, 'Pause', { sub: 'P' });
  button('restart', 506, y, 128, 52, 'Restart', { sub: 'R' });
  button('menu', 646, y, 128, 52, 'Gallery', { sub: 'Esc' });
  button('mute', 786, y, 104, 52, game.muted ? 'Unmute' : 'Mute', { sub: 'M' });
  // Curator's note: the last lie found, or the standing instruction.
  const fresh = now - game.lastLabelAt < 5200 && game.lastLabel;
  const note = fresh ? '“' + game.lastLabel + '.”' : game.message;
  text(note, 916, y + 16, 'italic 16px ' + SERIF, fresh ? '#ffd98a' : '#a8b8ae');
  const lv = level();
  const remain = lv.diffs.length - game.found.size;
  text(remain === 0 ? 'Every lie confessed.' :
    'Diorama ' + (game.levelIndex + 1) + ' of ' + LEVELS.length +
    ' · ' + TOTAL_DIFFS + ' lies in the gallery · ' + game.hintsUsed + ' hints used',
    916, y + 42, '13px ' + SANS, '#7d8a86');
}

// Magnifying ivory lens following the cursor over either case.
function drawLens() {
  if (!(game.lens || game.lensHeld) || game.screen !== 'playing') return;
  const mx = game.mouse.x;
  const my = game.mouse.y;
  const side = mx >= PANEL_X[1] ? 1 : 0;
  const lx = mx - PANEL_X[side];
  const ly = my - PANEL_Y;
  if (lx < 0 || lx > PW || ly < 0 || ly > PH) return;
  const R = 96;
  const zoom = 2.1;
  ctx.save();
  ctx.beginPath();
  ctx.arc(mx, my, R, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#10161a';
  ctx.fillRect(mx - R, my - R, R * 2, R * 2);
  if (game.panels[side]) {
    const srcR = R / zoom;
    ctx.drawImage(game.panels[side],
      (lx - srcR) * 2, (ly - srcR) * 2, srcR * 4, srcR * 4,
      mx - R, my - R, R * 2, R * 2);
  }
  const sheen = ctx.createLinearGradient(mx - R, my - R, mx + R, my + R);
  sheen.addColorStop(0, rgba('#ffffff', 0.16));
  sheen.addColorStop(0.4, rgba('#ffffff', 0));
  ctx.fillStyle = sheen;
  ctx.fillRect(mx - R, my - R, R * 2, R * 2);
  ctx.restore();
  // Ivory rim and handle.
  ctx.strokeStyle = '#f2e8d2';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(mx, my, R + 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#b8a888';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(mx, my, R + 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#e8dcc0';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(mx + R * 0.72, my + R * 0.72);
  ctx.lineTo(mx + R * 0.72 + 52, my + R * 0.72 + 52);
  ctx.stroke();
  ctx.strokeStyle = '#a87f2e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(mx + R * 0.72, my + R * 0.72);
  ctx.lineTo(mx + R * 0.72 + 52, my + R * 0.72 + 52);
  ctx.stroke();
  disc2(mx, my, 3, rgba('#a63d50', 0.9));
}

function disc2(x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// ---------------------------------------------------------------- screens
function drawMenu(now) {
  drawWall(now, true);
  text('THE PORCELAIN MENAGERIE', W / 2, 84, '600 54px ' + SERIF, '#f0e3c2', 'center');
  text('seven glass dioramas · ninety-one quiet lies · one ivory lens',
    W / 2, 126, 'italic 21px ' + SERIF, '#c9a86a', 'center');
  ctx.fillStyle = rgba('#d8b26a', 0.7);
  ctx.fillRect(W / 2 - 210, 148, 420, 1.6);
  text('Each diorama was painted twice. The twin lies thirteen quiet ways — a beak band,',
    W / 2, 178, '17px ' + SERIF, '#c9d4c8', 'center');
  text('a scarf, a star gone out. Click a lie in either case to ring it in gold.',
    W / 2, 202, '17px ' + SERIF, '#c9d4c8', 'center');
  // Diorama cards.
  const cardW = 158;
  const gap = 14;
  const totalW = LEVELS.length * cardW + (LEVELS.length - 1) * gap;
  const startX = (W - totalW) / 2;
  LEVELS.forEach((lv, i) => {
    const x = startX + i * (cardW + gap);
    const y = 238;
    const locked = i >= game.unlocked;
    const hover = game.mouse.x >= x && game.mouse.x <= x + cardW &&
      game.mouse.y >= y && game.mouse.y <= y + 216;
    buttons.push({ id: 'level:' + i, x, y, w: cardW, h: 216, disabled: locked });
    ctx.fillStyle = rgba('#000000', 0.4);
    roundRect(x - 3, y + 4, cardW + 6, 216, 9);
    ctx.fill();
    ctx.fillStyle = hover && !locked ? '#2c3a38' : '#1f2b29';
    roundRect(x, y, cardW, 216, 9);
    ctx.fill();
    ctx.strokeStyle = rgba('#d8b26a', hover && !locked ? 0.95 : 0.45);
    ctx.lineWidth = hover && !locked ? 2.2 : 1.3;
    ctx.stroke();
    if (!game.thumbs[i]) game.thumbs[i] = renderPanel(lv, false);
    ctx.save();
    roundRect(x + 8, y + 8, cardW - 16, 118, 5);
    ctx.clip();
    ctx.drawImage(game.thumbs[i], x + 8, y + 8, cardW - 16, 118);
    if (locked) {
      ctx.fillStyle = rgba('#10161a', 0.72);
      ctx.fillRect(x + 8, y + 8, cardW - 16, 118);
    }
    ctx.restore();
    if (locked) text('🔒', x + cardW / 2, y + 68, '30px ' + SANS, '#e8c87a', 'center');
    const shortNames = ['Toucan Conservatory', 'Camel at the Well', 'Fox & the Aurora',
      'Giraffe at Dusk', 'The Owl’s Court', 'Puffins of Gull Rock', 'Goats of High Pine'];
    text(lv.numeral + '. ' + shortNames[i], x + cardW / 2, y + 146,
      '600 12.5px ' + SERIF, locked ? '#7d8a86' : '#f0e3c2', 'center');
    text(lv.place, x + cardW / 2, y + 166, 'italic 11.5px ' + SERIF, '#8fa398', 'center');
    const earned = game.stars[lv.id] || 0;
    for (let sIdx = 0; sIdx < 3; sIdx++) {
      starPath(x + cardW / 2 - 26 + sIdx * 26, y + 192, 10, sIdx < earned);
    }
  });
  const nextIndex = Math.min(game.unlocked - 1, LEVELS.length - 1);
  button('play', W / 2 - 150, 492, 300, 58,
    game.unlocked > 1 ? 'Continue — Diorama ' + LEVELS[nextIndex].numeral : 'Enter the Gallery',
    { primary: true, fontSize: 20 });
  const starTotal = LEVELS.reduce((sum, lv) => sum + (game.stars[lv.id] || 0), 0);
  text('Gallery progress: ' + starTotal + ' of ' + LEVELS.length * 3 + ' stars · ' +
    game.unlocked + ' of ' + LEVELS.length + ' dioramas open' +
    (game.totalScore ? ' · lifetime score ' + game.totalScore : ''),
    W / 2, 584, '15px ' + SANS, '#a8b8ae', 'center');
  text('Click either case · H hint · hold L for the ivory lens · P pause · R restart · 1–7 visit a diorama · M mute',
    W / 2, 616, '14px ' + SANS, '#7d8a86', 'center');
  text('Wrong guesses cost 5 seconds and break your combo. Three hints per diorama. Finish one to unlock the next.',
    W / 2, 642, '14px ' + SANS, '#7d8a86', 'center');
}

function drawOverlayPanel(w, h) {
  ctx.fillStyle = rgba('#0a100e', 0.62);
  ctx.fillRect(0, 0, W, H);
  const x = W / 2 - w / 2;
  const y = H / 2 - h / 2;
  ctx.fillStyle = '#1f2b29';
  roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = rgba('#d8b26a', 0.8);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = rgba('#d8b26a', 0.3);
  roundRect(x + 8, y + 8, w - 16, h - 16, 12);
  ctx.stroke();
  return { x, y };
}

function drawPaused() {
  const { y } = drawOverlayPanel(460, 330);
  text('Paused', W / 2, y + 62, '600 40px ' + SERIF, '#f0e3c2', 'center');
  text('The porcelain holds its breath.', W / 2, y + 104,
    'italic 17px ' + SERIF, '#a8b8ae', 'center');
  button('resume', W / 2 - 130, y + 136, 260, 52, 'Resume', { primary: true, fontSize: 19 });
  button('restart', W / 2 - 130, y + 200, 124, 48, 'Restart');
  button('menu', W / 2 + 6, y + 200, 124, 48, 'Gallery');
  text('P or Esc to resume', W / 2, y + 286, '13px ' + SANS, '#7d8a86', 'center');
}

function drawWon(now) {
  const stats = game.winStats || { stars: 1, bonus: 0 };
  const { y } = drawOverlayPanel(560, 420);
  text('Diorama Complete', W / 2, y + 56, '600 38px ' + SERIF, '#f0e3c2', 'center');
  text(level().numeral + '. ' + level().name + ' — every lie confessed',
    W / 2, y + 94, 'italic 17px ' + SERIF, '#c9a86a', 'center');
  for (let i = 0; i < 3; i++) {
    const appear = clamp((now - stats.at - i * 260) / 300, 0, 1);
    const r = 30 * (0.4 + 0.6 * appear);
    starPath(W / 2 - 84 + i * 84, y + 152, r, i < stats.stars);
  }
  const rows = [
    ['Lies found', level().diffs.length + ' of ' + level().diffs.length],
    ['Time', fmtTime(game.elapsed) + '  (' + fmtTime(game.timeLeft) + ' to spare)'],
    ['Best combo', '×' + game.bestCombo],
    ['Wrong guesses', String(game.wrong)],
    ['Time & hint bonus', '+' + stats.bonus],
    ['Score', String(game.score)],
  ];
  rows.forEach((row, i) => {
    const ry = y + 204 + i * 27;
    text(row[0], W / 2 - 190, ry, '16px ' + SERIF, '#a8b8ae');
    text(row[1], W / 2 + 190, ry, '600 16px ' + SERIF, '#fff6e0', 'right');
  });
  const hasNext = game.levelIndex < LEVELS.length - 1;
  if (hasNext) {
    button('next', W / 2 - 268, y + 382 - 34, 252, 52,
      'Next — ' + LEVELS[game.levelIndex + 1].numeral + '. ' +
      LEVELS[game.levelIndex + 1].name.replace(/^The /, ''),
      { primary: true, fontSize: 16 });
  } else {
    button('menu', W / 2 - 268, y + 348, 252, 52, 'The Whole Gallery', { primary: true });
  }
  button('restart', W / 2 + 16, y + 348, 118, 52, 'Replay');
  button('menu2', W / 2 + 146, y + 348, 122, 52, 'Gallery');
}

function drawLost() {
  const { y } = drawOverlayPanel(520, 360);
  const remain = level().diffs.length - game.found.size;
  text('The Gallery Lights Dim', W / 2, y + 60, '600 36px ' + SERIF, '#f0e3c2', 'center');
  text('Time ran out with ' + remain + (remain === 1 ? ' lie' : ' lies') +
    ' still hiding in ' + level().name + '.',
    W / 2, y + 104, 'italic 17px ' + SERIF, '#a8b8ae', 'center');
  text('Found ' + game.found.size + ' of ' + level().diffs.length +
    ' · score ' + game.score + ' · best combo ×' + game.bestCombo,
    W / 2, y + 142, '16px ' + SERIF, '#c9d4c8', 'center');
  // Reveal the missed lies as a curator's list.
  const missed = level().diffs.filter((d) => !game.found.has(d.id));
  missed.slice(0, 4).forEach((d, i) => {
    text('· ' + d.label, W / 2, y + 178 + i * 24, 'italic 14.5px ' + SERIF, '#8fa398', 'center');
  });
  if (missed.length > 4) {
    text('· and ' + (missed.length - 4) + ' more…', W / 2, y + 178 + 4 * 24,
      'italic 14.5px ' + SERIF, '#8fa398', 'center');
  }
  button('restart', W / 2 - 244, y + 296, 232, 52, 'Try Again', { primary: true, fontSize: 19 });
  button('menu', W / 2 + 12, y + 296, 232, 52, 'Gallery');
}

// ---------------------------------------------------------------- actions
function findLie(diff, side, now) {
  game.found.add(diff.id);
  game.combo += 1;
  game.bestCombo = Math.max(game.bestCombo, game.combo);
  const points = 100 + (game.combo - 1) * 25;
  game.score += points;
  game.lastLabel = diff.label;
  game.lastLabelAt = now;
  if (game.hintId === diff.id) game.hintId = null;
  for (const s of [0, 1]) {
    game.bursts.push({ panel: s, x: diff.x, y: diff.y, t0: now, seed: diff.x * 0.01 });
  }
  audio.found(game.combo);
  if (game.found.size >= level().diffs.length) winLevel(now);
}

function winLevel(now) {
  const timeBonus = Math.round(game.timeLeft) * 5;
  const hintBonus = game.hintsLeft * 100;
  const bonus = timeBonus + hintBonus;
  game.score += bonus;
  let stars = 1;
  if (game.wrong <= 3 && game.hintsUsed <= 2) stars = 2;
  if (game.wrong === 0 && game.hintsUsed === 0) stars = 3;
  else if (game.wrong <= 1 && game.timeLeft > level().time * 0.35) stars = 3;
  game.winStats = { stars, bonus, at: now };
  game.screen = 'won';
  const lv = level();
  game.stars[lv.id] = Math.max(game.stars[lv.id] || 0, stars);
  game.best[lv.id] = Math.max(game.best[lv.id] || 0, game.score);
  game.totalScore += game.score;
  game.unlocked = Math.max(game.unlocked, Math.min(LEVELS.length, game.levelIndex + 2));
  saveProgress();
  audio.fanfare();
}

function guess(side, lx, ly, now) {
  const lv = level();
  let nearest = null;
  let nearestDist = Infinity;
  for (const d of lv.diffs) {
    if (game.found.has(d.id)) continue;
    const dist = Math.hypot(lx - d.x, ly - d.y);
    if (dist <= Math.max(d.r, 27) && dist < nearestDist) {
      nearest = d;
      nearestDist = dist;
    }
  }
  if (nearest) {
    findLie(nearest, side, now);
    return;
  }
  // Clicking an already-found lie is free.
  for (const d of lv.diffs) {
    if (game.found.has(d.id) && Math.hypot(lx - d.x, ly - d.y) <= Math.max(d.r, 27)) return;
  }
  game.wrong += 1;
  game.combo = 0;
  game.score = Math.max(0, game.score - 25);
  game.timeLeft = Math.max(0, game.timeLeft - 5);
  game.shakeUntil = now + 320;
  game.marks.push({ panel: side, x: lx, y: ly, until: now + 900 });
  game.message = 'No lie there — the porcelain is innocent. (−5s)';
  game.lastLabel = '';
  audio.miss();
  if (game.timeLeft <= 0) loseLevel();
}

function loseLevel() {
  game.screen = 'lost';
  audio.lose();
}

function useHint(now) {
  if (game.screen !== 'playing' || game.hintsLeft <= 0) return;
  const remaining = level().diffs.filter((d) => !game.found.has(d.id));
  if (!remaining.length) return;
  const pick = remaining[Math.floor(Math.random() * remaining.length)];
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.score = Math.max(0, game.score - 50);
  game.hintId = pick.id;
  game.hintUntil = now + 3400;
  game.message = 'The ivory lens circles something…';
  audio.hint();
}

function activate(id, now) {
  audio.ensure();
  audio.startAmbience();
  if (id.startsWith('level:')) {
    const i = Number(id.slice(6));
    if (i < game.unlocked) {
      audio.click();
      startLevel(i);
    }
    return;
  }
  switch (id) {
    case 'play': {
      audio.click();
      startLevel(Math.min(game.unlocked - 1, LEVELS.length - 1));
      break;
    }
    case 'hint': useHint(now); break;
    case 'lens':
      game.lens = !game.lens;
      audio.click();
      break;
    case 'pause':
      if (game.screen === 'playing') { game.screen = 'paused'; audio.click(); }
      break;
    case 'resume':
      if (game.screen === 'paused') { game.screen = 'playing'; audio.click(); }
      break;
    case 'restart':
      audio.click();
      startLevel(game.levelIndex);
      break;
    case 'next':
      audio.click();
      startLevel(game.levelIndex + 1);
      break;
    case 'menu':
    case 'menu2':
      audio.click();
      game.screen = 'menu';
      break;
    case 'mute':
      game.muted = !game.muted;
      audio.setMuted(game.muted);
      break;
    default:
      break;
  }
}

// ----------------------------------------------------------------- input
function toCanvas(evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((evt.clientX - rect.left) / rect.width) * W,
    y: ((evt.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('pointermove', (evt) => {
  const p = toCanvas(evt);
  game.mouse.x = p.x;
  game.mouse.y = p.y;
});

canvas.addEventListener('pointerdown', (evt) => {
  const p = toCanvas(evt);
  game.mouse.x = p.x;
  game.mouse.y = p.y;
  game.mouse.down = true;
  audio.ensure();
  if (evt.button === 2) {
    game.lensHeld = true;
    return;
  }
  if (evt.button !== 0) return;
  const now = performance.now();
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      if (!b.disabled) activate(b.id, now);
      return;
    }
  }
  if (game.screen !== 'playing') return;
  for (const side of [0, 1]) {
    const lx = p.x - PANEL_X[side];
    const ly = p.y - PANEL_Y;
    if (lx >= 0 && lx <= PW && ly >= 0 && ly <= PH) {
      guess(side, lx, ly, now);
      return;
    }
  }
});

window.addEventListener('pointerup', (evt) => {
  game.mouse.down = false;
  if (evt.button === 2) game.lensHeld = false;
});

canvas.addEventListener('contextmenu', (evt) => evt.preventDefault());

window.addEventListener('keydown', (evt) => {
  const now = performance.now();
  const key = evt.key.toLowerCase();
  if (key === 'm') { activate('mute', now); return; }
  if (game.screen === 'menu') {
    if (key === 'enter' || key === ' ') activate('play', now);
    const n = Number(key);
    if (n >= 1 && n <= LEVELS.length && n <= game.unlocked) startLevel(n - 1);
    return;
  }
  if (key === 'escape') {
    if (game.screen === 'paused') game.screen = 'playing';
    else if (game.screen === 'playing') game.screen = 'menu';
    else game.screen = 'menu';
    return;
  }
  if (key === 'p') {
    if (game.screen === 'playing') game.screen = 'paused';
    else if (game.screen === 'paused') game.screen = 'playing';
    return;
  }
  if (key === 'r' && game.screen !== 'menu') { startLevel(game.levelIndex); return; }
  if (key === 'n' && game.screen === 'won' && game.levelIndex < LEVELS.length - 1) {
    startLevel(game.levelIndex + 1);
    return;
  }
  const n = Number(key);
  if (n >= 1 && n <= LEVELS.length && n <= game.unlocked && game.screen === 'playing') {
    startLevel(n - 1);
    return;
  }
  if (game.screen !== 'playing') return;
  if (key === 'h') useHint(now);
  if (key === 'l') game.lens = !game.lens;
});

// ------------------------------------------------------------ shot mode
// Deterministic gallery states for the dossier screenshots: mid-hunt, with
// gold rings already earned, the counter live, and the ivory lens out.
function setupShot(n) {
  game.shot = n;
  game.unlocked = LEVELS.length;
  const presets = {
    1: { level: 0, found: 4, score: 1850, combo: 4, timeLeft: 187, label: 3 },
    2: { level: 2, found: 3, score: 1325, combo: 3, timeLeft: 164, label: 2, hint: true, lensAt: [302, 332] },
    3: { level: 3, found: 5, score: 2640, combo: 5, timeLeft: 142, label: 4 },
    4: { level: 5, found: 4, score: 1980, combo: 2, timeLeft: 121, label: 1, hint: true, hintIndex: 10 },
  };
  const preset = presets[n] || presets[1];
  startLevel(preset.level);
  const lv = level();
  for (let i = 0; i < preset.found; i++) game.found.add(lv.diffs[i].id);
  game.score = preset.score;
  game.combo = preset.combo;
  game.bestCombo = preset.combo;
  game.timeLeft = preset.timeLeft;
  game.elapsed = lv.time - preset.timeLeft;
  game.hintsLeft = preset.hint ? 2 : 3;
  game.hintsUsed = preset.hint ? 1 : 0;
  game.lastLabel = lv.diffs[preset.label].label;
  game.lastLabelAt = performance.now() + 3600000; // keep the label up for the shot
  if (preset.hint) {
    const target = lv.diffs[preset.hintIndex == null ? preset.found + 1 : preset.hintIndex];
    game.hintId = target.id;
    game.hintUntil = performance.now() + 60000;
  }
  if (preset.lensAt) {
    game.lens = true;
    game.mouse.x = PANEL_X[0] + preset.lensAt[0];
    game.mouse.y = PANEL_Y + preset.lensAt[1];
  }
  game.screen = 'playing';
}

// ------------------------------------------------------------------ loop
let lastTick = performance.now();
let lastSecond = -1;

function frame(now) {
  const dt = Math.min(0.05, (now - lastTick) / 1000);
  lastTick = now;
  buttons.length = 0;

  if (game.screen === 'playing' && !game.shot) {
    game.timeLeft -= dt;
    game.elapsed += dt;
    const sec = Math.ceil(game.timeLeft);
    if (sec !== lastSecond) {
      lastSecond = sec;
      if (sec <= 10 && sec > 0) audio.tick();
    }
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      loseLevel();
    }
  }
  game.marks = game.marks.filter((mk) => now < mk.until);
  game.bursts = game.bursts.filter((b) => now - b.t0 < 800);

  ctx.save();
  if (now < game.shakeUntil) {
    const amp = 5 * ((game.shakeUntil - now) / 320);
    ctx.translate(Math.sin(now / 22) * amp, Math.cos(now / 27) * amp * 0.6);
  }

  if (game.screen === 'menu') {
    drawMenu(now);
  } else {
    drawWall(now);
    drawCase(0, now);
    drawCase(1, now);
    drawHud(now);
    drawControls(now);
    drawLens();
    if (game.screen === 'paused') drawPaused();
    else if (game.screen === 'won') drawWon(now);
    else if (game.screen === 'lost') drawLost();
  }
  ctx.restore();
  requestAnimationFrame(frame);
}

// ------------------------------------------------------------------ boot
loadProgress();
const shotParam = new URLSearchParams(window.location.search).get('shot');
if (shotParam) {
  setupShot(clamp(parseInt(shotParam, 10) || 1, 1, 4));
} else {
  game.panels = [renderPanel(LEVELS[0], false), renderPanel(LEVELS[0], true)];
}
requestAnimationFrame(frame);
