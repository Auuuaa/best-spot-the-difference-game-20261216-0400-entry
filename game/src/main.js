// The Midnight Bakery: Spot the Crumbs
// A spot-the-difference game in six hand-painted bakery rooms. Each run deals
// a seeded subset of a scene's fourteen possible changes; find them all by
// mouse or keyboard, ask Miso the cat for a hint when stuck, and use the
// magnifier lens for the sneaky ones. Fully offline, no assets.

import { SCENES, PANEL_W, PANEL_H, sceneByIndex } from './scenes.js';
import { CrumbRng, freshSeed } from './rng.js';
import { BakeryAudio } from './audio.js';
import {
  SERIF, SANS, HAND, roundedRect, fillRound, circle, ellipse, strokeLine,
  label, verticalGradient, glowDot, drawCat,
} from './paint.js';

const VIEW_W = 1280;
const VIEW_H = 720;
const PANEL_Y = 112;
const LEFT_X = 36;
const RIGHT_X = 664;
const DIFFICULTIES = [
  { name: 'Casual', count: 7, hints: 5 },
  { name: 'Baker', count: 10, hints: 3 },
  { name: 'Master', count: 12, hints: 2 },
];
const SHOT_SETUPS = {
  1: { scene: 0, dealt: [0, 1, 2, 3, 4, 5, 6, 7, 8, 11], found: 4, seconds: 74, score: 1850, streak: 3, hint: false },
  2: { scene: 1, dealt: [0, 1, 2, 3, 4, 5, 7, 8, 9, 11], found: 3, seconds: 96, score: 1240, streak: 2, hint: true, hintAt: 5 },
  3: { scene: 4, dealt: [2, 5, 0, 9, 12, 1, 4, 7, 11, 13], found: 5, seconds: 121, score: 2380, streak: 4, hint: false },
  4: { scene: 5, dealt: [0, 1, 2, 3, 4, 6, 8, 9, 10, 13], found: 4, seconds: 88, score: 1960, streak: 3, hint: false },
};

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const leftCanvas = document.createElement('canvas');
const rightCanvas = document.createElement('canvas');
leftCanvas.width = rightCanvas.width = PANEL_W;
leftCanvas.height = rightCanvas.height = PANEL_H;
const audio = new BakeryAudio();

const params = new URLSearchParams(window.location.search);
const shotId = params.get('shot');
const shotMode = shotId !== null && SHOT_SETUPS[shotId] !== undefined;

const game = {
  mode: 'title',
  sceneIndex: 0,
  difficultyIndex: 1,
  dealt: [],
  foundIds: new Set(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  guesses: 0,
  correct: 0,
  hintsLeft: 3,
  hintDiff: null,
  hintUntil: 0,
  startedAt: 0,
  elapsedBeforePause: 0,
  frozenSeconds: null,
  message: '',
  messageUntil: 0,
  wrongMarks: [],
  particles: [],
  floaters: [],
  shakeUntil: 0,
  mouse: { x: -100, y: -100, down: false },
  crosshair: { side: 0, x: PANEL_W / 2, y: PANEL_H / 2, active: false },
  magnifier: false,
  shiftHeld: false,
  buttons: [],
  seed: freshSeed(),
  completedAt: 0,
  stars: 0,
};

function loadProgress() {
  try {
    return JSON.parse(window.localStorage.getItem('midnight-bakery-progress') || '{}');
  } catch (err) {
    return {};
  }
}
function saveProgress(progress) {
  try {
    window.localStorage.setItem('midnight-bakery-progress', JSON.stringify(progress));
  } catch (err) {
    // storage may be unavailable; the game plays on regardless
  }
}
const progress = loadProgress();

function currentScene() {
  return sceneByIndex(game.sceneIndex);
}
function difficulty() {
  return DIFFICULTIES[game.difficultyIndex];
}
function remainingCount() {
  return game.dealt.length - game.foundIds.size;
}
function elapsedSeconds(now) {
  if (game.frozenSeconds !== null) return game.frozenSeconds;
  if (game.mode === 'play') return game.elapsedBeforePause + (now - game.startedAt) / 1000;
  return game.elapsedBeforePause;
}
function formatTime(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return m + ':' + String(s).padStart(2, '0');
}
function accuracyPercent() {
  if (game.guesses === 0) return 100;
  return Math.round((game.correct / game.guesses) * 100);
}

function dealRun(sceneIndex, seed) {
  game.sceneIndex = sceneIndex;
  game.seed = seed;
  const rng = new CrumbRng(seed);
  game.dealt = rng.deal(currentScene().diffs, difficulty().count);
  resetRunState();
}
function resetRunState() {
  game.foundIds = new Set();
  game.score = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.guesses = 0;
  game.correct = 0;
  game.hintsLeft = difficulty().hints;
  game.hintDiff = null;
  game.wrongMarks = [];
  game.particles = [];
  game.floaters = [];
  game.elapsedBeforePause = 0;
  game.frozenSeconds = null;
  game.startedAt = performance.now();
  game.message = 'Find ' + game.dealt.length + ' differences. Click either picture!';
  game.messageUntil = performance.now() + 4200;
}
function startPlay(sceneIndex) {
  dealRun(sceneIndex, freshSeed());
  game.mode = 'play';
  audio.playShuffle();
}
function remixRun() {
  dealRun(game.sceneIndex, freshSeed());
  game.mode = 'play';
  audio.playShuffle();
}
function setupShot() {
  const setup = SHOT_SETUPS[shotId];
  game.sceneIndex = setup.scene;
  game.difficultyIndex = 1;
  const scene = currentScene();
  game.dealt = setup.dealt.map((i) => scene.diffs[i]);
  resetRunState();
  for (let i = 0; i < setup.found; i++) game.foundIds.add(game.dealt[i].id);
  game.score = setup.score;
  game.streak = setup.streak;
  game.bestStreak = setup.streak;
  game.guesses = setup.found + 1;
  game.correct = setup.found;
  game.frozenSeconds = setup.seconds;
  game.message = game.dealt[setup.found - 1].label;
  game.messageUntil = Number.POSITIVE_INFINITY;
  if (setup.hint) {
    game.hintDiff = game.dealt[setup.hintAt === undefined ? setup.found : setup.hintAt];
    game.hintUntil = Number.POSITIVE_INFINITY;
    game.hintsLeft = 2;
  }
  game.mode = 'play';
}

function panelOrigin(side) {
  return side === 0 ? LEFT_X : RIGHT_X;
}
function toPanelCoords(px, py) {
  if (py < PANEL_Y || py > PANEL_Y + PANEL_H) return null;
  if (px >= LEFT_X && px <= LEFT_X + PANEL_W) return { side: 0, x: px - LEFT_X, y: py - PANEL_Y };
  if (px >= RIGHT_X && px <= RIGHT_X + PANEL_W) return { side: 1, x: px - RIGHT_X, y: py - PANEL_Y };
  return null;
}

function burstCrumbs(side, x, y) {
  const ox = panelOrigin(side) + x;
  const oy = PANEL_Y + y;
  const colors = ['#f2d98a', '#e8b64c', '#fff3d0', '#d99a4e', '#f2a8c0'];
  for (let i = 0; i < 26; i++) {
    const angle = (i / 26) * Math.PI * 2 + Math.random() * 0.4;
    const speed = 40 + Math.random() * 130;
    game.particles.push({
      x: ox, y: oy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      life: 0, maxLife: 0.7 + Math.random() * 0.5,
      size: 2 + Math.random() * 3.6,
      color: colors[i % colors.length],
    });
  }
}

function guessAt(side, x, y) {
  if (game.mode !== 'play' || shotMode) return;
  const hit = game.dealt.find((diff) => {
    if (game.foundIds.has(diff.id)) return false;
    const dx = x - diff.x;
    const dy = y - diff.y;
    return dx * dx + dy * dy <= (diff.r + 12) * (diff.r + 12);
  });
  game.guesses++;
  if (hit) {
    game.correct++;
    game.foundIds.add(hit.id);
    game.streak++;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    const points = 150 + (game.streak - 1) * 25;
    game.score += points;
    game.message = hit.label + '  +' + points;
    game.messageUntil = performance.now() + 3400;
    if (game.hintDiff && game.hintDiff.id === hit.id) game.hintDiff = null;
    burstCrumbs(0, hit.x, hit.y);
    burstCrumbs(1, hit.x, hit.y);
    game.floaters.push({ x: panelOrigin(side) + hit.x, y: PANEL_Y + hit.y - hit.r - 8, text: '+' + points, life: 0 });
    audio.playFound(game.streak);
    if (remainingCount() === 0) completeRun();
  } else {
    game.streak = 0;
    game.score = Math.max(0, game.score - 40);
    game.wrongMarks.push({ side, x, y, until: performance.now() + 900 });
    game.shakeUntil = performance.now() + 320;
    game.message = 'Just crumbs there. Keep looking!';
    game.messageUntil = performance.now() + 2000;
    audio.playMiss();
  }
}

function completeRun() {
  game.mode = 'complete';
  game.completedAt = performance.now();
  game.elapsedBeforePause = elapsedSeconds(performance.now());
  const acc = accuracyPercent();
  const secs = game.elapsedBeforePause;
  game.stars = acc >= 90 && secs < 180 ? 3 : acc >= 70 ? 2 : 1;
  game.score += Math.max(0, 600 - Math.floor(secs) * 2);
  audio.playComplete();
  const key = currentScene().id + '-' + difficulty().name;
  const prev = progress[key] || {};
  progress[key] = {
    bestSeconds: prev.bestSeconds === undefined ? Math.floor(secs) : Math.min(prev.bestSeconds, Math.floor(secs)),
    bestScore: Math.max(prev.bestScore || 0, game.score),
    stars: Math.max(prev.stars || 0, game.stars),
    clears: (prev.clears || 0) + 1,
  };
  saveProgress(progress);
  for (let i = 0; i < 5; i++) burstCrumbs(i % 2, 90 + i * 100, 120 + (i % 3) * 90);
}

function askMiso() {
  if (game.mode !== 'play' || shotMode) return;
  if (game.hintsLeft <= 0) {
    game.message = 'Miso is out of hints. Trust your eyes!';
    game.messageUntil = performance.now() + 2400;
    audio.playMiss();
    return;
  }
  const remaining = game.dealt.filter((d) => !game.foundIds.has(d.id));
  if (remaining.length === 0) return;
  game.hintDiff = remaining[Math.floor(Math.random() * remaining.length)];
  game.hintUntil = performance.now() + 3600;
  game.hintsLeft--;
  game.score = Math.max(0, game.score - 75);
  game.message = 'Miso purrs toward something... (-75)';
  game.messageUntil = performance.now() + 2800;
  audio.playHint();
}

function togglePause() {
  if (game.mode === 'play') {
    game.elapsedBeforePause = elapsedSeconds(performance.now());
    game.mode = 'pause';
  } else if (game.mode === 'pause') {
    game.startedAt = performance.now();
    game.mode = 'play';
  }
}

// ------------------------------------------------------------------ drawing

function paintPanel(target, after) {
  const pctx = target.getContext('2d');
  const active = new Set(game.dealt.map((d) => d.id));
  pctx.clearRect(0, 0, PANEL_W, PANEL_H);
  currentScene().paint(pctx, (id) => after && active.has(id));
}

function drawBackdrop(now) {
  verticalGradient(ctx, 0, 0, VIEW_W, VIEW_H, [[0, '#241612'], [0.55, '#332016'], [1, '#1c100c']]);
  for (let i = 0; i < 46; i++) {
    const sx = (i * 173) % VIEW_W;
    const sy = (i * 97) % VIEW_H;
    const tw = 0.35 + 0.3 * Math.sin(now / 700 + i * 1.7);
    circle(ctx, sx, sy, 1.4, 'rgba(255,225,170,' + Math.max(0.08, tw).toFixed(3) + ')');
  }
  glowDot(ctx, 180, 60, 260, 'rgba(255,180,90,0.13)');
  glowDot(ctx, 1120, 660, 280, 'rgba(255,150,90,0.10)');
}

function drawHeader(now) {
  label(ctx, 'THE MIDNIGHT BAKERY', 36, 30, 27, '#ffe9b8', SERIF, 'left');
  label(ctx, 'Spot the Crumbs', 38, 58, 16, '#e8a8b8', HAND, 'left', 'normal');
  const scene = currentScene();
  label(ctx, (game.sceneIndex + 1) + ' / ' + SCENES.length + '  ·  ' + scene.name, 36, 88, 17, '#f2d8b8', SERIF, 'left');

  // the big remaining counter, centre stage
  const remain = remainingCount();
  fillRound(ctx, 520, 12, 240, 66, 14, 'rgba(20,10,6,0.72)');
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 2.4;
  roundedRect(ctx, 520, 12, 240, 66, 14);
  ctx.stroke();
  label(ctx, String(remain), 576, 46, 44, '#ffd98a', SERIF);
  label(ctx, remain === 1 ? 'difference' : 'differences', 668, 34, 17, '#ffe9b8', SERIF, 'left');
  label(ctx, 'remain', 668, 56, 17, '#ffe9b8', SERIF, 'left');

  // progress pips
  const total = game.dealt.length;
  const pipW = Math.min(26, 240 / Math.max(1, total));
  for (let i = 0; i < total; i++) {
    const px = 640 - (total * pipW) / 2 + i * pipW + pipW / 2;
    if (i < game.foundIds.size) {
      circle(ctx, px, 94, 7, '#e8b64c');
      label(ctx, '✓', px, 94, 10, '#4a2c10', SANS);
    } else {
      ctx.strokeStyle = 'rgba(255,233,184,0.55)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(px, 94, 7, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  const statsX = 806;
  const stats = [
    ['TIME', formatTime(elapsedSeconds(now))],
    ['SCORE', String(game.score)],
    ['STREAK', game.streak > 1 ? 'x' + game.streak : '—'],
    ['ACCURACY', accuracyPercent() + '%'],
  ];
  stats.forEach(([name, value], i) => {
    const x = statsX + i * 116;
    fillRound(ctx, x, 14, 106, 56, 10, 'rgba(20,10,6,0.6)');
    label(ctx, name, x + 53, 30, 11, 'rgba(255,233,184,0.75)', SANS);
    label(ctx, value, x + 53, 54, 23, '#fff3d0', SERIF);
  });
  label(ctx, difficulty().name + ' · ' + difficulty().count + ' to find', 1244, 88, 13.5, 'rgba(242,216,184,0.8)', SANS, 'right', 'normal');
}

function drawPanels(now) {
  paintPanel(leftCanvas, false);
  paintPanel(rightCanvas, true);
  const shaking = now < game.shakeUntil && !shotMode;
  const shakeX = shaking ? Math.sin(now / 18) * 5 : 0;
  const origins = [LEFT_X + shakeX, RIGHT_X + shakeX];
  const captions = ['BEFORE MIDNIGHT', 'AFTER MIDNIGHT'];
  for (let side = 0; side < 2; side++) {
    const ox = origins[side];
    fillRound(ctx, ox - 7, PANEL_Y - 7, PANEL_W + 14, PANEL_H + 14, 14, '#4a2c18');
    ctx.strokeStyle = '#c8a24a';
    ctx.lineWidth = 2.4;
    roundedRect(ctx, ox - 7, PANEL_Y - 7, PANEL_W + 14, PANEL_H + 14, 14);
    ctx.stroke();
    ctx.save();
    roundedRect(ctx, ox, PANEL_Y, PANEL_W, PANEL_H, 9);
    ctx.clip();
    ctx.drawImage(side === 0 ? leftCanvas : rightCanvas, ox, PANEL_Y);
    ctx.restore();
    fillRound(ctx, ox + PANEL_W / 2 - 104, PANEL_Y - 2, 208, 27, 8, side === 0 ? '#33523e' : '#6e2a3e');
    label(ctx, captions[side], ox + PANEL_W / 2, PANEL_Y + 12, 14.5, '#ffe9b8', SERIF);
  }
  drawMarkers(now, origins);
}

function drawMarkers(now, origins) {
  for (const diff of game.dealt) {
    if (!game.foundIds.has(diff.id)) continue;
    for (let side = 0; side < 2; side++) {
      const cx = origins[side] + diff.x;
      const cy = PANEL_Y + diff.y;
      glowDot(ctx, cx, cy, diff.r + 16, 'rgba(255,205,90,0.30)');
      ctx.strokeStyle = '#ffd23e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, diff.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cx, cy, diff.r - 4.5, 0, Math.PI * 2);
      ctx.stroke();
      circle(ctx, cx + diff.r * 0.72, cy - diff.r * 0.72, 12, '#3f9a4a');
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + diff.r * 0.72 - 5.5, cy - diff.r * 0.72);
      ctx.lineTo(cx + diff.r * 0.72 - 1.5, cy - diff.r * 0.72 + 4.5);
      ctx.lineTo(cx + diff.r * 0.72 + 6, cy - diff.r * 0.72 - 4.5);
      ctx.stroke();
    }
  }
  if (game.hintDiff && now < game.hintUntil) {
    const pulse = shotMode ? 0.6 : 0.5 + 0.5 * Math.sin(now / 190);
    for (let side = 0; side < 2; side++) {
      const cx = origins[side] + game.hintDiff.x;
      const cy = PANEL_Y + game.hintDiff.y;
      const r = game.hintDiff.r + 13 + pulse * 10;
      ctx.strokeStyle = 'rgba(120,220,255,' + (0.95 - pulse * 0.4).toFixed(3) + ')';
      ctx.lineWidth = 4.5;
      ctx.setLineDash([12, 9]);
      ctx.beginPath();
      ctx.arc(cx, cy, r, now / 600, now / 600 + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      label(ctx, 'Miso sniffs here…', cx, Math.max(PANEL_Y + 18, cy - r - 14), 15, '#aee6ff', HAND);
    }
  }
  for (const mark of game.wrongMarks) {
    if (now > mark.until) continue;
    const cx = origins[mark.side] + mark.x;
    const cy = PANEL_Y + mark.y;
    ctx.strokeStyle = '#ff4a4a';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    strokeLine(ctx, cx - 13, cy - 13, cx + 13, cy + 13, '#ff4a4a', 5);
    strokeLine(ctx, cx + 13, cy - 13, cx - 13, cy + 13, '#ff4a4a', 5);
  }
  if (game.crosshair.active && game.mode === 'play') {
    const cx = origins[game.crosshair.side] + game.crosshair.x;
    const cy = PANEL_Y + game.crosshair.y;
    ctx.strokeStyle = '#aee6ff';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(cx, cy, 21, 0, Math.PI * 2);
    ctx.stroke();
    strokeLine(ctx, cx - 30, cy, cx - 12, cy, '#aee6ff', 2.6);
    strokeLine(ctx, cx + 12, cy, cx + 30, cy, '#aee6ff', 2.6);
    strokeLine(ctx, cx, cy - 30, cx, cy - 12, '#aee6ff', 2.6);
    strokeLine(ctx, cx, cy + 12, cx, cy + 30, '#aee6ff', 2.6);
    circle(ctx, cx, cy, 3, '#aee6ff');
  }
}

function drawMagnifier() {
  if (!(game.magnifier || game.shiftHeld) || game.mode !== 'play') return;
  const spot = toPanelCoords(game.mouse.x, game.mouse.y);
  if (!spot) return;
  const lensR = 92;
  const zoom = 2.1;
  const source = spot.side === 0 ? leftCanvas : rightCanvas;
  ctx.save();
  ctx.beginPath();
  ctx.arc(game.mouse.x, game.mouse.y, lensR, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(
    source,
    spot.x - lensR / zoom, spot.y - lensR / zoom, (lensR * 2) / zoom, (lensR * 2) / zoom,
    game.mouse.x - lensR, game.mouse.y - lensR, lensR * 2, lensR * 2,
  );
  ctx.restore();
  ctx.strokeStyle = '#c8a24a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(game.mouse.x, game.mouse.y, lensR, 0, Math.PI * 2);
  ctx.stroke();
  strokeLine(ctx, game.mouse.x + lensR * 0.72, game.mouse.y + lensR * 0.72, game.mouse.x + lensR * 1.25, game.mouse.y + lensR * 1.25, '#6e4525', 13);
  circle(ctx, game.mouse.x, game.mouse.y, 3, 'rgba(200,60,60,0.9)');
}

function drawParticles(dt) {
  game.particles = game.particles.filter((p) => p.life < p.maxLife);
  for (const p of game.particles) {
    p.life += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    const fade = 1 - p.life / p.maxLife;
    ctx.globalAlpha = Math.max(0, fade);
    circle(ctx, p.x, p.y, p.size, p.color);
  }
  ctx.globalAlpha = 1;
  game.floaters = game.floaters.filter((f) => f.life < 1.15);
  for (const f of game.floaters) {
    f.life += dt;
    ctx.globalAlpha = Math.max(0, 1 - f.life / 1.15);
    label(ctx, f.text, f.x, f.y - f.life * 46, 21, '#ffd98a', SERIF);
  }
  ctx.globalAlpha = 1;
}

function addButton(x, y, w, h, text, action, accent) {
  const hover = game.mouse.x >= x && game.mouse.x <= x + w && game.mouse.y >= y && game.mouse.y <= y + h;
  fillRound(ctx, x, y, w, h, 10, accent ? (hover ? '#c8842a' : '#a5662f') : hover ? 'rgba(255,233,184,0.28)' : 'rgba(20,10,6,0.65)');
  ctx.strokeStyle = accent ? '#ffd98a' : 'rgba(232,185,100,0.7)';
  ctx.lineWidth = 1.8;
  roundedRect(ctx, x, y, w, h, 10);
  ctx.stroke();
  label(ctx, text, x + w / 2, y + h / 2 + 1, 15.5, accent ? '#fff6dd' : '#ffe9b8', SANS);
  game.buttons.push({ x, y, w, h, action });
}

function drawFooter(now) {
  if (now < game.messageUntil && game.message) {
    fillRound(ctx, 436, 630, 408, 40, 12, 'rgba(20,10,6,0.82)');
    ctx.strokeStyle = 'rgba(232,185,100,0.75)';
    ctx.lineWidth = 1.8;
    roundedRect(ctx, 436, 630, 408, 40, 12);
    ctx.stroke();
    const msgSize = game.message.length > 42 ? 15 : 17.5;
    label(ctx, game.message, 640, 651, msgSize, '#fff3d0', HAND, 'center', 'normal');
  }
  addButton(36, 630, 160, 40, '🐾 Miso hint (H) · ' + game.hintsLeft, () => askMiso(), false);
  addButton(204, 630, 112, 40, '↻ Remix (R)', () => remixRun(), false);
  addButton(324, 630, 104, 40, '☰ Scenes', () => { game.mode = 'menu'; }, false);
  addButton(852, 630, 120, 40, difficulty().name + ' ▾', () => {
    game.difficultyIndex = (game.difficultyIndex + 1) % DIFFICULTIES.length;
    remixRun();
  }, false);
  addButton(980, 630, 118, 40, game.mode === 'pause' ? '▶ Resume' : '⏸ Pause (P)', () => togglePause(), false);
  addButton(1106, 630, 138, 40, audio.muted ? '🔇 Sound off' : '🔊 Sound on', () => audio.toggleMute(), false);
  label(
    ctx,
    'Click either picture · Arrows/WASD + Enter to mark · Hold Shift or M for magnifier · H hint · R remix · 1–6 scenes · P pause',
    640, 694, 14.5, 'rgba(242,216,184,0.85)', SANS, 'center', 'normal',
  );
}

function drawOverlayPanel(w, h) {
  ctx.fillStyle = 'rgba(16,8,5,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const x = (VIEW_W - w) / 2;
  const y = (VIEW_H - h) / 2;
  fillRound(ctx, x, y, w, h, 20, '#3a2416');
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 3;
  roundedRect(ctx, x, y, w, h, 20);
  ctx.stroke();
  return { x, y };
}

function drawTitleOverlay() {
  const { x, y } = drawOverlayPanel(760, 500);
  label(ctx, 'THE MIDNIGHT BAKERY', 640, y + 62, 42, '#ffe9b8', SERIF);
  label(ctx, '— Spot the Crumbs —', 640, y + 104, 24, '#e8a8b8', HAND, 'center', 'normal');
  drawCat(ctx, 640, y + 196, 52, '#e0a05c', '#3f7a4a', true);
  label(ctx, 'Something changed after midnight in six cosy rooms.', 640, y + 292, 18, '#f2d8b8', SANS, 'center', 'normal');
  label(ctx, 'Compare the two pictures and click every difference you find.', 640, y + 320, 18, '#f2d8b8', SANS, 'center', 'normal');
  label(ctx, 'Miso the cat will sniff out a hint when you are stuck.', 640, y + 348, 18, '#f2d8b8', SANS, 'center', 'normal');
  addButton(490, y + 384, 300, 54, '▶  Start finding', () => startPlay(game.sceneIndex), true);
  label(ctx, 'Keyboard: arrows + Enter · Shift magnifier · H hint · R remix', 640, y + 466, 14, 'rgba(242,216,184,0.75)', SANS, 'center', 'normal');
}

function drawMenuOverlay() {
  const { x, y } = drawOverlayPanel(880, 560);
  label(ctx, 'TONIGHT’S MENU', 640, y + 48, 34, '#ffe9b8', SERIF);
  label(ctx, 'Choose a room — each run deals a fresh set of changes', 640, y + 82, 16, 'rgba(242,216,184,0.85)', SANS, 'center', 'normal');
  SCENES.forEach((scene, i) => {
    const bx = x + 48 + (i % 2) * 404;
    const by = y + 112 + Math.floor(i / 2) * 104;
    const key = scene.id + '-' + difficulty().name;
    const best = progress[key];
    const hover = game.mouse.x >= bx && game.mouse.x <= bx + 380 && game.mouse.y >= by && game.mouse.y <= by + 90;
    fillRound(ctx, bx, by, 380, 90, 14, hover ? 'rgba(255,233,184,0.2)' : 'rgba(20,10,6,0.55)');
    ctx.strokeStyle = i === game.sceneIndex ? '#ffd23e' : 'rgba(232,185,100,0.6)';
    ctx.lineWidth = i === game.sceneIndex ? 3 : 1.8;
    roundedRect(ctx, bx, by, 380, 90, 14);
    ctx.stroke();
    label(ctx, (i + 1) + '. ' + scene.name, bx + 20, by + 28, 19, '#fff3d0', SERIF, 'left');
    label(ctx, scene.sub, bx + 20, by + 54, 13.5, 'rgba(242,216,184,0.8)', SANS, 'left', 'normal');
    label(ctx, best ? '★'.repeat(best.stars) + '  best ' + formatTime(best.bestSeconds) + ' · ' + best.bestScore : 'not cleared yet', bx + 20, by + 76, 13, '#ffd98a', SANS, 'left', 'normal');
    game.buttons.push({ x: bx, y: by, w: 380, h: 90, action: () => startPlay(i) });
  });
  DIFFICULTIES.forEach((diff, i) => {
    const bx = 640 - 330 + i * 226;
    addButton(bx, y + 440, 210, 46, diff.name + ' · ' + diff.count + ' differences', () => {
      game.difficultyIndex = i;
      audio.playClick();
    }, i === game.difficultyIndex);
  });
  addButton(520, y + 500, 240, 42, '← Back to the counter', () => {
    if (game.dealt.length === 0) startPlay(game.sceneIndex);
    else game.mode = 'play';
    game.startedAt = performance.now();
  }, false);
}

function drawPauseOverlay() {
  const { y } = drawOverlayPanel(520, 330);
  label(ctx, 'PAUSED', 640, y + 70, 40, '#ffe9b8', SERIF);
  label(ctx, 'The ovens wait. Miso naps.', 640, y + 112, 17, '#f2d8b8', HAND, 'center', 'normal');
  drawCat(ctx, 640, y + 190, 42, '#e0a05c', '#3f7a4a', false);
  addButton(490, y + 248, 300, 50, '▶  Keep looking', () => togglePause(), true);
}

function drawCompleteOverlay(now) {
  const { y } = drawOverlayPanel(680, 470);
  label(ctx, 'TRAY CLEARED!', 640, y + 58, 40, '#ffe9b8', SERIF);
  label(ctx, 'Every crumb accounted for in ' + currentScene().name, 640, y + 96, 16.5, '#f2d8b8', SANS, 'center', 'normal');
  for (let i = 0; i < 3; i++) {
    const sx = 640 + (i - 1) * 86;
    const earned = i < game.stars;
    const pop = Math.min(1, Math.max(0, (now - game.completedAt - i * 220) / 300));
    label(ctx, '★', sx, y + 160, 30 + 38 * pop, earned ? '#ffd23e' : 'rgba(255,233,184,0.28)', SERIF);
  }
  const rows = [
    ['Time', formatTime(game.elapsedBeforePause)],
    ['Score', String(game.score)],
    ['Accuracy', accuracyPercent() + '%  (' + game.correct + '/' + game.guesses + ')'],
    ['Best streak', 'x' + game.bestStreak],
  ];
  rows.forEach(([name, value], i) => {
    const ry = y + 216 + i * 34;
    label(ctx, name, 500, ry, 17, 'rgba(242,216,184,0.85)', SANS, 'left', 'normal');
    label(ctx, value, 780, ry, 19, '#fff3d0', SERIF, 'right');
  });
  addButton(408, y + 362, 210, 52, '↻ Play again', () => remixRun(), false);
  addButton(640, y + 362, 232, 52, 'Next room ▶', () => startPlay((game.sceneIndex + 1) % SCENES.length), true);
  label(ctx, 'or press 1–6 for a room, R to remix this one', 640, y + 442, 13.5, 'rgba(242,216,184,0.7)', SANS, 'center', 'normal');
}

// -------------------------------------------------------------------- input

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}
canvas.addEventListener('mousemove', (event) => {
  const p = canvasPoint(event);
  game.mouse.x = p.x;
  game.mouse.y = p.y;
});
canvas.addEventListener('mousedown', (event) => {
  const p = canvasPoint(event);
  game.mouse.x = p.x;
  game.mouse.y = p.y;
  audio.ensureContext();
  for (let i = game.buttons.length - 1; i >= 0; i--) {
    const b = game.buttons[i];
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      audio.playClick();
      b.action();
      return;
    }
  }
  const spot = toPanelCoords(p.x, p.y);
  if (spot) {
    game.crosshair.side = spot.side;
    game.crosshair.x = spot.x;
    game.crosshair.y = spot.y;
    guessAt(spot.side, spot.x, spot.y);
  }
});
window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'shift') game.shiftHeld = true;
  const step = event.shiftKey ? 26 : 13;
  const move = (dx, dy) => {
    game.crosshair.active = true;
    game.crosshair.x = Math.max(8, Math.min(PANEL_W - 8, game.crosshair.x + dx));
    game.crosshair.y = Math.max(8, Math.min(PANEL_H - 8, game.crosshair.y + dy));
    event.preventDefault();
  };
  if (key === 'arrowleft' || key === 'a') move(-step, 0);
  else if (key === 'arrowright' || key === 'd') move(step, 0);
  else if (key === 'arrowup' || key === 'w') move(0, -step);
  else if (key === 'arrowdown' || key === 's') move(0, step);
  else if (key === 'tab') {
    game.crosshair.side = 1 - game.crosshair.side;
    game.crosshair.active = true;
    event.preventDefault();
  } else if (key === 'enter' || key === ' ') {
    if (game.mode === 'title') startPlay(game.sceneIndex);
    else if (game.mode === 'play') guessAt(game.crosshair.side, game.crosshair.x, game.crosshair.y);
    event.preventDefault();
  } else if (key === 'h') askMiso();
  else if (key === 'm') game.magnifier = !game.magnifier;
  else if (key === 'r') remixRun();
  else if (key === 'p' || key === 'escape') togglePause();
  else if (key >= '1' && key <= '6') startPlay(Number(key) - 1);
});
window.addEventListener('keyup', (event) => {
  if (event.key.toLowerCase() === 'shift') game.shiftHeld = false;
});

// --------------------------------------------------------------------- loop

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  game.buttons = [];
  drawBackdrop(shotMode ? 1200 : now);
  drawHeader(now);
  drawPanels(shotMode ? 1200 : now);
  if (!shotMode) drawParticles(dt);
  drawMagnifier();
  drawFooter(shotMode ? 0 : now);
  if (game.mode === 'title') drawTitleOverlay();
  else if (game.mode === 'menu') drawMenuOverlay();
  else if (game.mode === 'pause') drawPauseOverlay();
  else if (game.mode === 'complete') drawCompleteOverlay(now);
  if (!shotMode) window.requestAnimationFrame(frame);
}

if (shotMode) {
  setupShot();
  frame(1200);
} else if (params.get('scene')) {
  const wanted = Math.max(1, Math.min(SCENES.length, Number(params.get('scene')) || 1));
  dealRun(wanted - 1, freshSeed());
  game.mode = 'play';
  window.requestAnimationFrame(frame);
} else {
  dealRun(0, freshSeed());
  game.mode = 'title';
  window.requestAnimationFrame(frame);
}
