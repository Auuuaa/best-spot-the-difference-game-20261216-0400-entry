// Neon Harbor Night Market — spot-the-difference game loop and state.
// Eight rainy stalls, thirteen differences each. Click either picture to
// mark a find on both; beat the harbour clock, chain combos, spend hints
// wisely, and unlock the next stall. A ?shot=1 query freezes a
// deterministic mid-hunt moment for screenshots.

import { LEVELS, PANEL_W, PANEL_H, TOTAL_DIFFS } from './levels.js';
import { renderStallPanel } from './scene.js';
import { MarketAudio } from './audio.js';
import { attachPanelPointer, attachKeyboard, clampToPanel } from './input.js';
import { buildLevelRail, refreshHud, showToast } from './hud.js';

const els = {};
for (const id of ['leftCanvas', 'rightCanvas', 'leftCount', 'foundCount', 'levelName',
  'score', 'combo', 'hintBtn', 'lensBtn', 'muteBtn', 'pauseBtn', 'restartBtn',
  'clock', 'timeFill', 'pips', 'levelRail', 'toast', 'overlay', 'overlayCard', 'stage']) {
  els[id] = document.getElementById(id);
}

const audio = new MarketAudio();
const offscreens = { left: document.createElement('canvas'), right: document.createElement('canvas') };
for (const c of Object.values(offscreens)) { c.width = PANEL_W; c.height = PANEL_H; }

function loadProgress() {
  try {
    const raw = localStorage.getItem('neon-harbor-progress');
    if (raw) { const p = JSON.parse(raw); if (p && Array.isArray(p.stars)) return p; }
  } catch (err) { /* file:// or private mode: play without saving */ }
  return { unlocked: 0, stars: Array(LEVELS.length).fill(0), best: 0 };
}
function saveProgress() {
  try { localStorage.setItem('neon-harbor-progress', JSON.stringify(state.progress)); }
  catch (err) { /* saving is best-effort only */ }
}

const state = {
  level: LEVELS[0], found: new Set(), score: 0, combo: 0, lastFindAt: -1e9,
  hintsLeft: 3, timeLeft: LEVELS[0].seconds, phase: 'playing',
  lensOn: false, lensSide: 'left', lensPoint: { x: 306, y: 280 },
  crosshair: { x: 306, y: 280 }, crosshairSide: 'left', showCrosshair: false,
  hintId: null, hintUntil: 0, shakeUntil: 0, wrongMark: null,
  popups: [], muted: false, frozen: false, frozenTime: 2600,
  progress: loadProgress(),
};

function startLevel(index, keepScore = false) {
  state.level = LEVELS[index];
  state.found = new Set();
  state.combo = 0; state.lastFindAt = -1e9;
  state.hintsLeft = state.level.hints;
  state.timeLeft = state.level.seconds;
  state.phase = 'playing';
  state.hintId = null; state.wrongMark = null; state.popups = [];
  if (!keepScore) state.score = 0;
  els.overlay.className = 'overlay hidden';
  buildLevelRail(els.levelRail, LEVELS, state.progress, index, pickLevel);
  refreshHud(els, state);
}

function pickLevel(index) {
  if (index > state.progress.unlocked && !state.frozen) {
    showToast(els, '🔒 Clear the previous stall first!', 'bad');
    return;
  }
  audio.ensureStarted();
  startLevel(index);
  showToast(els, `🏮 ${state.level.name} — find all 13 differences!`);
}

function starsForFinish() {
  const frac = state.timeLeft / state.level.seconds;
  if (frac > 0.42 && state.hintsLeft === state.level.hints) return 3;
  if (frac > 0.18) return 2;
  return 1;
}

function finishLevel(won) {
  state.phase = won ? 'won' : 'lost';
  const left = state.level.diffs.length - state.found.size;
  let card;
  if (won) {
    const stars = starsForFinish();
    const bonus = Math.round(state.timeLeft) * 10;
    state.score += bonus;
    state.progress.stars[state.level.index] = Math.max(state.progress.stars[state.level.index], stars);
    state.progress.unlocked = Math.max(state.progress.unlocked,
      Math.min(LEVELS.length - 1, state.level.index + 1));
    state.progress.best = Math.max(state.progress.best, state.score);
    saveProgress();
    audio.playWinJingle();
    const last = state.level.index === LEVELS.length - 1;
    card = `<h2>🎉 Stall cleared!</h2>
      <div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
      <p>All 13 differences found at <b>${state.level.name}</b>.<br>
      Time bonus +${bonus} · Score ${state.score.toLocaleString('en-US')}</p>
      ${last ? `<p>🏆 You conquered the whole night market — ${TOTAL_DIFFS} differences!</p>` : ''}
      <div class="row">
        <button id="againBtn">↻ Replay stall</button>
        ${last ? '' : '<button id="nextBtn" class="primary">Next stall →</button>'}
      </div>`;
  } else {
    audio.playLoseTone();
    card = `<h2>⏰ The harbour bell rang…</h2>
      <p>${left} difference${left === 1 ? '' : 's'} still hiding at <b>${state.level.name}</b>.<br>
      Score ${state.score.toLocaleString('en-US')} — the rain wins this round.</p>
      <div class="row"><button id="againBtn" class="primary">↻ Try again</button></div>`;
  }
  els.overlayCard.innerHTML = card;
  els.overlay.className = 'overlay';
  const again = document.getElementById('againBtn');
  if (again) again.addEventListener('click', () => startLevel(state.level.index));
  const next = document.getElementById('nextBtn');
  if (next) next.addEventListener('click', () => startLevel(state.level.index + 1, true));
  buildLevelRail(els.levelRail, LEVELS, state.progress, state.level.index, pickLevel);
  refreshHud(els, state);
}

function addPopup(x, y, text, colour) {
  state.popups.push({ x, y, text, colour, born: performance.now() });
}

function markAt(side, point) {
  if (state.phase !== 'playing') return;
  audio.ensureStarted();
  const hit = state.level.diffs.find((d) => !state.found.has(d.id)
    && Math.hypot(d.x - point.x, d.y - point.y) <= d.r + 8);
  if (hit) {
    const now = performance.now();
    state.combo = now - state.lastFindAt < 7000 ? state.combo + 1 : 1;
    state.lastFindAt = now;
    state.found.add(hit.id);
    const gained = 100 * state.combo;
    state.score += gained;
    if (state.hintId === hit.id) state.hintId = null;
    addPopup(hit.x, hit.y - 44, `+${gained}`, '#7CFC00');
    audio.playFindChime(state.combo);
    const left = state.level.diffs.length - state.found.size;
    showToast(els, left === 0 ? '🎉 That was the last one!' :
      `✅ ${hit.label} — ${left} left${state.combo > 1 ? ` · combo ×${state.combo}` : ''}`, 'good');
    if (left === 0) finishLevel(true);
  } else {
    state.combo = 0;
    state.score = Math.max(0, state.score - 50);
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.shakeUntil = performance.now() + 380;
    state.wrongMark = { side, x: point.x, y: point.y, until: performance.now() + 650 };
    addPopup(point.x, point.y - 30, '−5s', '#ff5470');
    audio.playWrongBuzz();
    showToast(els, '❌ No difference there — −5 seconds!', 'bad');
    if (state.timeLeft <= 0) finishLevel(false);
  }
  refreshHud(els, state);
}

function useHint() {
  if (state.phase !== 'playing' || state.hintsLeft <= 0) return;
  const remaining = state.level.diffs.filter((d) => !state.found.has(d.id));
  if (!remaining.length) return;
  const target = remaining[Math.floor(Math.random() * remaining.length)];
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 150);
  state.hintId = target.id;
  state.hintUntil = performance.now() + 2600;
  audio.playHintSparkle();
  showToast(els, '💡 Something glimmers in the rain… (−150)');
  refreshHud(els, state);
}

function togglePause() {
  if (state.phase === 'playing') {
    state.phase = 'paused';
    els.overlayCard.innerHTML = `<h2>⏸ Paused</h2><p>The rain waits for no one — except you, briefly.</p>
      <div class="row"><button id="resumeBtn" class="primary">▶ Resume</button></div>`;
    els.overlay.className = 'overlay';
    document.getElementById('resumeBtn').addEventListener('click', togglePause);
  } else if (state.phase === 'paused') {
    state.phase = 'playing';
    els.overlay.className = 'overlay hidden';
  }
  refreshHud(els, state);
}

// ---- drawing markers, hint pulse, lens, crosshair over the painted panels
function drawMarkers(ctx, now) {
  const ordered = state.level.diffs.filter((d) => state.found.has(d.id));
  ordered.forEach((diff, i) => {
    const pulse = 1 + Math.sin(now / 320 + i) * 0.045;
    const r = (diff.r + 7) * pulse;
    ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(10,40,10,.85)'; ctx.stroke();
    ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
    ctx.lineWidth = 3.5; ctx.strokeStyle = '#7CFC00'; ctx.stroke();
    ctx.beginPath(); ctx.arc(diff.x, diff.y, r - 5, 0, Math.PI * 2);
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.stroke();
    const bx = diff.x + r * 0.72, by = diff.y - r * 0.72;
    ctx.beginPath(); ctx.arc(bx, by, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#7CFC00'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#0d3311'; ctx.stroke();
    ctx.fillStyle = '#0d3311'; ctx.font = '900 13px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), bx, by + 0.5);
  });
  if (state.hintId && now < state.hintUntil) {
    const diff = state.level.diffs.find((d) => d.id === state.hintId);
    if (diff) {
      ctx.beginPath(); ctx.arc(diff.x, diff.y, 46, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,245,212,.20)'; ctx.fill();
      for (let k = 0; k < 3; k++) {
        const phase = ((now / 900) + k / 3) % 1;
        ctx.beginPath(); ctx.arc(diff.x, diff.y, 16 + phase * 40, 0, Math.PI * 2);
        ctx.lineWidth = 5.5; ctx.strokeStyle = `rgba(0,245,212,${1 - phase * 0.55})`; ctx.stroke();
      }
      ctx.font = '900 16px system-ui, sans-serif'; ctx.textAlign = 'center';
      const labelY = diff.y < 150 ? diff.y + 66 : diff.y - 56;
      ctx.lineWidth = 5; ctx.strokeStyle = '#140b33';
      ctx.strokeText('💡 HINT', diff.x, labelY);
      ctx.fillStyle = '#00f5d4';
      ctx.fillText('💡 HINT', diff.x, labelY);
    }
  }
}

function drawLens(ctx, side) {
  if (!state.lensOn || state.lensSide !== side) return;
  const { x, y } = state.lensPoint, R = 92, zoom = 2.1;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
  ctx.drawImage(offscreens[side],
    x - R / zoom, y - R / zoom, (R * 2) / zoom, (R * 2) / zoom,
    x - R, y - R, R * 2, R * 2);
  ctx.restore();
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.lineWidth = 6; ctx.strokeStyle = '#ffd23f'; ctx.stroke();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#140b33';
  ctx.beginPath(); ctx.arc(x, y, R + 4, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,210,63,.9)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 14, y); ctx.lineTo(x + 14, y);
  ctx.moveTo(x, y - 14); ctx.lineTo(x, y + 14); ctx.stroke();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + R * 0.72, y + R * 0.72); ctx.lineTo(x + R * 1.12, y + R * 1.12); ctx.stroke();
}

function drawCrosshair(ctx, side) {
  if (!state.showCrosshair || state.crosshairSide !== side) return;
  const { x, y } = state.crosshair;
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ff2e63'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 32, y); ctx.lineTo(x - 12, y); ctx.moveTo(x + 12, y); ctx.lineTo(x + 32, y);
  ctx.moveTo(x, y - 32); ctx.lineTo(x, y - 12); ctx.moveTo(x, y + 12); ctx.lineTo(x, y + 32);
  ctx.stroke();
}

function drawPanel(canvas, side, now, sceneTime) {
  renderStallPanel(offscreens[side].getContext('2d'), state.level, side, sceneTime);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, PANEL_W, PANEL_H);
  ctx.save();
  if (now < state.shakeUntil) {
    const k = (state.shakeUntil - now) / 380;
    ctx.translate(Math.sin(now / 24) * 7 * k, Math.cos(now / 31) * 4 * k);
  }
  ctx.drawImage(offscreens[side], 0, 0);
  drawMarkers(ctx, now);
  if (state.wrongMark && state.wrongMark.side === side && now < state.wrongMark.until) {
    const { x, y } = state.wrongMark;
    ctx.strokeStyle = '#ff5470'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 15, y - 15); ctx.lineTo(x + 15, y + 15);
    ctx.moveTo(x + 15, y - 15); ctx.lineTo(x - 15, y + 15); ctx.stroke();
  }
  drawLens(ctx, side);
  drawCrosshair(ctx, side);
  for (const pop of state.popups) {
    const age = (now - pop.born) / 1100;
    if (age > 1) continue;
    ctx.globalAlpha = 1 - age;
    ctx.font = '900 26px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = '#140b33';
    ctx.strokeText(pop.text, pop.x, pop.y - age * 42);
    ctx.fillStyle = pop.colour;
    ctx.fillText(pop.text, pop.x, pop.y - age * 42);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// ---- deterministic screenshot state from query parameters
function applyShotParams(params) {
  state.frozen = true;
  const scene = Math.min(LEVELS.length, Math.max(1, Number(params.get('scene') || 1)));
  state.progress.unlocked = LEVELS.length - 1;
  state.progress.stars = [3, 3, 2, 2, 1, 0, 0, 0];
  startLevel(scene - 1);
  const foundCount = Math.min(13, Math.max(0, Number(params.get('found') || 0)));
  // spread the pre-found markers across the whole stall, as a real hunt would
  const huntOrder = [0, 2, 6, 9, 4, 11, 12, 3, 8, 1, 10, 5, 7];
  huntOrder.slice(0, foundCount).forEach((i) => state.found.add(state.level.diffs[i].id));
  state.score = Number(params.get('score') || 0);
  state.combo = Number(params.get('combo') || 1);
  state.hintsLeft = Number(params.get('hints') ?? state.level.hints);
  state.timeLeft = Number(params.get('time') || state.level.seconds * 0.6);
  if (params.get('lens') === '1') {
    state.lensOn = true;
    state.lensSide = params.get('lensside') === 'right' ? 'right' : 'left';
    state.lensPoint = {
      x: Number(params.get('lensx') || 306), y: Number(params.get('lensy') || 280),
    };
  }
  if (params.get('hint') === '1') {
    const shelfSpot = state.level.diffs[7];
    const next = shelfSpot && !state.found.has(shelfSpot.id) ? shelfSpot
      : state.level.diffs.find((d) => !state.found.has(d.id));
    if (next) { state.hintId = next.id; state.hintUntil = performance.now() + 60_000; }
  }
  if (params.get('done') === '1') { state.phase = 'won'; }
  refreshHud(els, state);
}

const params = new URLSearchParams(location.search);
if (params.get('shot') === '1') applyShotParams(params);
else {
  startLevel(Math.min(state.progress.unlocked, LEVELS.length - 1));
  showToast(els, '🏮 Find 13 differences in each rainy stall — click either picture!');
}

for (const [canvas, side] of [[els.leftCanvas, 'left'], [els.rightCanvas, 'right']]) {
  attachPanelPointer(canvas, side, {
    onHover: (s, point) => {
      state.lensSide = s; state.lensPoint = clampToPanel(point);
      state.crosshair = clampToPanel(point); state.crosshairSide = s;
    },
    onTap: (s, point) => markAt(s, point),
    onLeave: () => {},
  });
}
attachKeyboard({
  onMoveCrosshair: (dx, dy) => {
    state.showCrosshair = true;
    state.crosshair = clampToPanel({ x: state.crosshair.x + dx, y: state.crosshair.y + dy });
    state.lensPoint = state.crosshair; state.lensSide = state.crosshairSide;
  },
  onMarkCrosshair: () => markAt(state.crosshairSide, state.crosshair),
  onHint: useHint,
  onToggleLens: () => { state.lensOn = !state.lensOn; refreshHud(els, state); },
  onRestart: () => startLevel(state.level.index),
  onToggleMute: () => {
    state.muted = !state.muted; audio.setMuted(state.muted); refreshHud(els, state);
  },
  onTogglePause: togglePause,
  onPickLevel: pickLevel,
});
els.hintBtn.addEventListener('click', useHint);
els.lensBtn.addEventListener('click', () => { state.lensOn = !state.lensOn; refreshHud(els, state); });
els.pauseBtn.addEventListener('click', togglePause);
els.restartBtn.addEventListener('click', () => startLevel(state.level.index));
els.muteBtn.addEventListener('click', () => {
  state.muted = !state.muted; audio.setMuted(state.muted); refreshHud(els, state);
});

let lastTick = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if (state.phase === 'playing' && !state.frozen) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) { state.timeLeft = 0; finishLevel(false); }
    if (now - state.lastFindAt > 7000 && state.combo > 1) state.combo = 1;
    refreshHud(els, state);
  }
  state.popups = state.popups.filter((p) => now - p.born < 1150);
  const sceneTime = state.frozen ? state.frozenTime : now;
  drawPanel(els.leftCanvas, 'left', state.frozen ? 2600 : now, sceneTime);
  drawPanel(els.rightCanvas, 'right', state.frozen ? 2600 : now, sceneTime);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
