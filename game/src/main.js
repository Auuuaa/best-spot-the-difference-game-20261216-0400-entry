// main.js — the conductor of the hunt: scene flow, clicking, combo and
// score, the brass lens, poetic hints, timer pressure, gallery, pause.
'use strict';

const $ = (id) => document.getElementById(id);
const els = {
  left: $('panel-left'), right: $('panel-right'), lens: $('lens'),
  sceneName: $('scene-name'), sceneSub: $('scene-sub'),
  found: $('found-count'), total: $('total-count'), remain: $('remain-text'),
  score: $('score'), combo: $('combo-text'), timer: $('timer'),
  timerBar: $('timer-bar'), hints: $('hints-left'),
  stationDots: $('station-dots'), diffDots: $('diff-dots'),
  toast: $('toast'), overlay: $('overlay'), overlayTitle: $('overlay-title'),
  overlayBody: $('overlay-body'), overlayActions: $('overlay-actions'),
  gallery: $('gallery'), galleryGrid: $('gallery-grid'),
  btnHint: $('btn-hint'), btnLens: $('btn-lens'), btnMute: $('btn-mute'),
};

const game = {
  sceneIndex: 0,
  found: new Set(),
  score: 0,
  sceneScore: 0,
  combo: 0,
  bestCombo: 0,
  hintsLeft: 3,
  timeLeft: 0,
  timeTotal: 1,
  playing: false,
  paused: false,
  finishedScenes: new Set(),
  sceneBest: {},
  particles: [],
  wrongMarks: [],
  hintMark: null, // {diff, until}
  lensOn: false,
  lensSticky: false,
  mouse: null, // {panel:'left'|'right', x, y, stageX, stageY}
  lastTickSecond: -1,
  frozen: false, // screenshot mode: hold the clock still
};

// Static paintings of both panels, repainted only when the scene changes.
const stills = { left: document.createElement('canvas'), right: document.createElement('canvas') };
stills.left.width = stills.right.width = PANEL_W * 2;
stills.left.height = stills.right.height = PANEL_H * 2;

function paintStill(canvas, scene, twin) {
  const c = canvas.getContext('2d');
  c.setTransform(2, 0, 0, 2, 0, 0);
  c.clearRect(0, 0, PANEL_W, PANEL_H);
  const alt = twin ? new Set(scene.diffs.map((d) => d.id)) : new Set();
  scene.paint(c, alt);
}

function currentScene() {
  return NT_SCENES[game.sceneIndex];
}

function startScene(index, keepScore) {
  game.sceneIndex = clamp(index, 0, NT_SCENES.length - 1);
  const scene = currentScene();
  game.found = new Set();
  game.combo = 0;
  game.hintsLeft = 3;
  game.sceneScore = 0;
  game.timeLeft = scene.time;
  game.timeTotal = scene.time;
  game.playing = true;
  game.paused = false;
  game.particles = [];
  game.wrongMarks = [];
  game.hintMark = null;
  game.lastTickSecond = -1;
  if (!keepScore) game.score = 0;
  paintStill(stills.left, scene, false);
  paintStill(stills.right, scene, true);
  hideOverlay();
  els.gallery.hidden = true;
  buildDots();
  refreshHud();
  toast(scene.title + ' — ' + scene.sub + '. Thirteen differences are hiding.');
}

function buildDots() {
  els.stationDots.innerHTML = '';
  NT_SCENES.forEach((scene, i) => {
    const dot = document.createElement('button');
    dot.className = 'station-dot'
      + (i === game.sceneIndex ? ' current' : '')
      + (game.finishedScenes.has(i) ? ' done' : '');
    dot.title = scene.title;
    dot.addEventListener('click', () => startScene(i, true));
    els.stationDots.appendChild(dot);
  });
  els.diffDots.innerHTML = '';
  currentScene().diffs.forEach((diff) => {
    const dot = document.createElement('span');
    dot.className = 'diff-dot' + (game.found.has(diff.id) ? ' found' : '');
    els.diffDots.appendChild(dot);
  });
}

function refreshHud() {
  const scene = currentScene();
  els.sceneName.textContent = (game.sceneIndex + 1) + '. ' + scene.title;
  els.sceneSub.textContent = scene.sub;
  els.found.textContent = game.found.size;
  els.total.textContent = scene.diffs.length;
  const remain = scene.diffs.length - game.found.size;
  els.remain.textContent = remain === 0 ? 'station complete!' : remain + ' still hiding';
  els.score.textContent = game.score.toLocaleString('en-US');
  els.combo.textContent = game.combo > 1 ? 'combo ×' + game.combo + ' — keep going!' : 'combo ×1';
  els.combo.className = game.combo > 2 ? 'hot' : '';
  els.hints.textContent = game.hintsLeft;
  els.btnHint.disabled = game.hintsLeft <= 0 || !game.playing;
  els.timer.textContent = clockText(game.timeLeft);
  const frac = clamp(game.timeLeft / game.timeTotal, 0, 1);
  els.timerBar.style.width = (frac * 100).toFixed(1) + '%';
  const danger = game.timeLeft <= 30 && game.playing;
  els.timer.className = danger ? 'danger' : '';
  els.timerBar.className = danger ? 'danger' : '';
  buildDots();
}

let toastTimer = null;
function toast(message, ms) {
  els.toast.textContent = message;
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('show'), ms || 3400);
}

// ---- finding ------------------------------------------------------------
function panelPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
  };
}

function tryFind(x, y) {
  if (!game.playing || game.paused) return false;
  const scene = currentScene();
  let best = null;
  let bestDist = Infinity;
  for (const diff of scene.diffs) {
    if (game.found.has(diff.id)) continue;
    const dist = Math.hypot(x - diff.x, y - diff.y);
    if (dist <= diff.r + 8 && dist < bestDist) { best = diff; bestDist = dist; }
  }
  if (best) {
    game.found.add(best.id);
    game.combo += 1;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    const gained = 100 + Math.min(game.combo - 1, 8) * 25;
    game.score += gained;
    game.sceneScore += gained;
    burst(best.x, best.y);
    TrainAudio.found(game.combo - 1);
    if (game.hintMark && game.hintMark.diff.id === best.id) game.hintMark = null;
    const remain = scene.diffs.length - game.found.size;
    toast(remain > 0
      ? 'Found! +' + gained + (game.combo > 1 ? ' · combo ×' + game.combo : '') + ' · ' + remain + ' to go'
      : 'Found! +' + gained, 2200);
    refreshHud();
    if (remain === 0) sceneComplete();
    return true;
  }
  // a wrong guess: combo dies, points and seconds slip away
  game.combo = 0;
  game.score = Math.max(0, game.score - 25);
  game.timeLeft = Math.max(0, game.timeLeft - 3);
  game.wrongMarks.push({ x, y, at: performance.now() });
  TrainAudio.wrong();
  toast('Not there — the night keeps its secret. −25 points, −3 seconds.', 2400);
  refreshHud();
  return false;
}

function burst(x, y) {
  const colors = ['#f2c14e', '#7ee2a0', '#ffe9b8', '#c25a6b', '#8ec9f2'];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + Math.random() * 0.4;
    const speed = 40 + Math.random() * 110;
    game.particles.push({
      x, y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - 46,
      life: 0,
      ttl: 0.65 + Math.random() * 0.5,
      color: colors[i % colors.length],
      size: 2 + Math.random() * 3.4,
    });
  }
}

function useHint() {
  if (!game.playing || game.paused || game.hintsLeft <= 0) return;
  const hidden = currentScene().diffs.filter((d) => !game.found.has(d.id));
  if (!hidden.length) return;
  const diff = hidden[Math.floor(Math.random() * hidden.length)];
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - 60);
  game.hintMark = { diff, until: performance.now() + 3600 };
  TrainAudio.hint();
  toast('✦ ' + diff.hint + '  (−60)', 4200);
  refreshHud();
}

function sceneComplete() {
  game.playing = false;
  const bonus = Math.round(game.timeLeft) * 2;
  game.score += bonus;
  game.sceneScore += bonus;
  game.finishedScenes.add(game.sceneIndex);
  const prevBest = game.sceneBest[game.sceneIndex] || 0;
  game.sceneBest[game.sceneIndex] = Math.max(prevBest, game.sceneScore);
  const isLast = game.sceneIndex === NT_SCENES.length - 1;
  const allDone = game.finishedScenes.size === NT_SCENES.length;
  refreshHud();
  if (allDone) {
    TrainAudio.journeyComplete();
    const rank = game.score >= 11000 ? 'Chief Inspector of the Night Line'
      : game.score >= 9000 ? 'Conductor of the Midnight Express'
      : game.score >= 7000 ? 'Senior Ticket Collector'
      : 'Honorary Night Owl';
    showOverlay('🌅 Dawn at the Terminus',
      'All ninety-one differences found. Final score <strong>' + game.score.toLocaleString('en-US')
      + '</strong> · best combo ×' + game.bestCombo + '.<br>The railway awards you the rank of <em>'
      + rank + '</em>.',
      [
        { label: 'Ride again from dusk', primary: true, fn: () => { game.finishedScenes.clear(); startScene(0, false); } },
        { label: 'Choose a station', fn: openGallery },
      ]);
  } else {
    TrainAudio.sceneComplete();
    showOverlay('★ Station complete!',
      'All thirteen differences found at <em>' + currentScene().title + '</em>.<br>'
      + 'Time bonus +' + bonus + ' · station score ' + game.sceneScore.toLocaleString('en-US')
      + ' · total ' + game.score.toLocaleString('en-US') + '.',
      [
        { label: isLast ? 'Back to the first station' : 'Next station →', primary: true, fn: () => startScene((game.sceneIndex + 1) % NT_SCENES.length, true) },
        { label: 'Choose a station', fn: openGallery },
        { label: 'Replay this station', fn: () => startScene(game.sceneIndex, true) },
      ]);
  }
}

function timeOut() {
  game.playing = false;
  const remain = currentScene().diffs.length - game.found.size;
  TrainAudio.wrong();
  showOverlay('🚂 The train is leaving!',
    'Time ran out at <em>' + currentScene().title + '</em> with ' + remain
    + ' difference' + (remain === 1 ? '' : 's') + ' still hiding.<br>The conductor will hold the train — try again.',
    [
      { label: 'Try this station again', primary: true, fn: () => startScene(game.sceneIndex, true) },
      { label: 'Choose a station', fn: openGallery },
    ]);
}

// ---- overlays & gallery ---------------------------------------------------
function showOverlay(title, bodyHtml, actions) {
  els.overlayTitle.textContent = title;
  els.overlayBody.innerHTML = bodyHtml;
  els.overlayActions.innerHTML = '';
  for (const action of actions) {
    const btn = document.createElement('button');
    btn.className = 'btn' + (action.primary ? ' primary' : '');
    btn.textContent = action.label;
    btn.addEventListener('click', () => { hideOverlay(); action.fn(); });
    els.overlayActions.appendChild(btn);
  }
  els.overlay.hidden = false;
}
function hideOverlay() { els.overlay.hidden = true; }

function openGallery() {
  hideOverlay();
  els.galleryGrid.innerHTML = '';
  NT_SCENES.forEach((scene, i) => {
    const card = document.createElement('button');
    card.className = 'gallery-card';
    const thumb = document.createElement('canvas');
    thumb.width = PANEL_W;
    thumb.height = PANEL_H;
    const c = thumb.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    scene.paint(c, new Set(scene.diffs.map((d) => d.id)));
    const done = game.finishedScenes.has(i);
    const title = document.createElement('span');
    title.className = 'card-title';
    title.innerHTML = (done ? '<span class="card-star">★</span> ' : '') + (i + 1) + '. ' + scene.title;
    const meta = document.createElement('span');
    meta.className = 'card-meta';
    meta.textContent = '13 differences · ' + clockText(scene.time)
      + (game.sceneBest[i] ? ' · best ' + game.sceneBest[i].toLocaleString('en-US') : '');
    card.append(thumb, title, meta);
    card.addEventListener('click', () => startScene(i, true));
    els.galleryGrid.appendChild(card);
  });
  els.gallery.hidden = false;
}

function togglePause(force) {
  if (!game.playing) return;
  game.paused = force != null ? force : !game.paused;
  if (game.paused) {
    showOverlay('❚❚ Paused at ' + currentScene().title,
      'The train waits, steam curling. ' + (currentScene().diffs.length - game.found.size)
      + ' differences still hide in the lamplight.',
      [
        { label: 'Resume the hunt', primary: true, fn: () => { game.paused = false; } },
        { label: 'Restart station', fn: () => startScene(game.sceneIndex, true) },
        { label: 'Choose a station', fn: openGallery },
      ]);
  } else {
    hideOverlay();
  }
}

// ---- drawing the live panels ----------------------------------------------
function drawPanel(canvas, still, now) {
  const c = canvas.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(still, 0, 0);
  c.setTransform(2, 0, 0, 2, 0, 0);
  const scene = currentScene();
  // found rings with a check badge, gently breathing
  for (const diff of scene.diffs) {
    if (!game.found.has(diff.id)) continue;
    const pulse = 1 + Math.sin(now / 420 + diff.x) * 0.045;
    const r = (diff.r * 0.82 + 7) * pulse;
    c.beginPath();
    c.arc(diff.x, diff.y, r, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(20,26,56,0.55)';
    c.lineWidth = 6.5;
    c.stroke();
    c.beginPath();
    c.arc(diff.x, diff.y, r, 0, Math.PI * 2);
    c.strokeStyle = '#7ee2a0';
    c.lineWidth = 3.6;
    c.stroke();
    c.beginPath();
    c.arc(diff.x, diff.y, r - 4.5, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(242,193,78,0.9)';
    c.lineWidth = 1.8;
    c.stroke();
    // check badge at the ring's shoulder
    const bx = diff.x + r * 0.74;
    const by = diff.y - r * 0.74;
    c.beginPath();
    c.arc(bx, by, 10.5, 0, Math.PI * 2);
    c.fillStyle = '#2e7d6b';
    c.fill();
    c.strokeStyle = '#ffe9b8';
    c.lineWidth = 2.2;
    c.stroke();
    c.beginPath();
    c.moveTo(bx - 5, by + 0.5);
    c.lineTo(bx - 1.4, by + 4.4);
    c.lineTo(bx + 5.4, by - 4.4);
    c.strokeStyle = '#ffffff';
    c.lineWidth = 2.8;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.stroke();
  }
  // hint ring, pulsing wider and wider
  if (game.hintMark && now < game.hintMark.until) {
    const diff = game.hintMark.diff;
    const t = (now % 900) / 900;
    for (const [rr, alpha] of [[diff.r + 10 + t * 26, 0.85 * (1 - t)], [diff.r + 4, 0.95]]) {
      c.beginPath();
      c.arc(diff.x, diff.y, rr, 0, Math.PI * 2);
      c.strokeStyle = 'rgba(242,193,78,' + alpha + ')';
      c.lineWidth = 3.4;
      c.setLineDash([9, 7]);
      c.stroke();
      c.setLineDash([]);
    }
    P.starShape(c, diff.x, diff.y - diff.r - 18, 9, '#f2c14e');
  }
  // wrong-click crosses fade out
  game.wrongMarks = game.wrongMarks.filter((m) => now - m.at < 650);
  for (const mark of game.wrongMarks) {
    const t = (now - mark.at) / 650;
    const s = 11 + t * 7;
    c.globalAlpha = 1 - t;
    c.strokeStyle = '#ff6b5e';
    c.lineWidth = 4.4;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(mark.x - s, mark.y - s);
    c.lineTo(mark.x + s, mark.y + s);
    c.moveTo(mark.x + s, mark.y - s);
    c.lineTo(mark.x - s, mark.y + s);
    c.stroke();
    c.globalAlpha = 1;
  }
  // celebration particles
  for (const p of game.particles) {
    c.globalAlpha = clamp(1 - p.life / p.ttl, 0, 1);
    c.beginPath();
    c.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    c.fillStyle = p.color;
    c.fill();
  }
  c.globalAlpha = 1;
  if (game.paused) {
    c.fillStyle = 'rgba(13,17,40,0.55)';
    c.fillRect(0, 0, PANEL_W, PANEL_H);
  }
}

function drawLens() {
  const stage = $('stage');
  const rect = stage.getBoundingClientRect();
  if (els.lens.width !== Math.round(rect.width * 2)) {
    els.lens.width = Math.round(rect.width * 2);
    els.lens.height = Math.round(rect.height * 2);
  }
  const c = els.lens.getContext('2d');
  c.setTransform(2, 0, 0, 2, 0, 0);
  c.clearRect(0, 0, rect.width, rect.height);
  if (!game.lensOn || !game.mouse) return;
  const { panel, x, y, stageX, stageY } = game.mouse;
  const still = panel === 'left' ? stills.left : stills.right;
  const R = 96;
  const zoom = 2.1;
  c.save();
  c.beginPath();
  c.arc(stageX, stageY, R, 0, Math.PI * 2);
  c.clip();
  c.fillStyle = '#101838';
  c.fillRect(stageX - R, stageY - R, R * 2, R * 2);
  // the still is 2x; sample the neighbourhood of the cursor, magnified
  const srcW = (R * 2 / zoom);
  c.drawImage(still,
    (x - srcW / 2) * 2, (y - srcW / 2) * 2, srcW * 2, srcW * 2,
    stageX - R, stageY - R, R * 2, R * 2);
  // found rings stay visible inside the glass
  for (const diff of currentScene().diffs) {
    if (!game.found.has(diff.id)) continue;
    const dx = stageX + (diff.x - x) * zoom;
    const dy = stageY + (diff.y - y) * zoom;
    if (Math.hypot(dx - stageX, dy - stageY) > R + 30) continue;
    c.beginPath();
    c.arc(dx, dy, (diff.r * 0.82 + 7) * zoom, 0, Math.PI * 2);
    c.strokeStyle = '#7ee2a0';
    c.lineWidth = 3.4;
    c.stroke();
  }
  // glass sheen
  const sheen = c.createRadialGradient(stageX - R * 0.4, stageY - R * 0.45, 6, stageX, stageY, R);
  sheen.addColorStop(0, 'rgba(255,255,255,0.20)');
  sheen.addColorStop(0.55, 'rgba(255,255,255,0)');
  c.fillStyle = sheen;
  c.fillRect(stageX - R, stageY - R, R * 2, R * 2);
  c.restore();
  // brass rim and handle
  c.beginPath();
  c.arc(stageX, stageY, R, 0, Math.PI * 2);
  c.strokeStyle = '#8a6a34';
  c.lineWidth = 9;
  c.stroke();
  c.beginPath();
  c.arc(stageX, stageY, R + 4.5, 0, Math.PI * 2);
  c.strokeStyle = '#c9a24d';
  c.lineWidth = 2.4;
  c.stroke();
  c.beginPath();
  c.moveTo(stageX + R * 0.72, stageY + R * 0.72);
  c.lineTo(stageX + R * 1.18, stageY + R * 1.18);
  c.strokeStyle = '#6b4a2a';
  c.lineWidth = 15;
  c.lineCap = 'round';
  c.stroke();
  c.beginPath();
  c.moveTo(stageX + R * 0.72, stageY + R * 0.72);
  c.lineTo(stageX + R * 1.18, stageY + R * 1.18);
  c.strokeStyle = '#8a5a34';
  c.lineWidth = 9;
  c.stroke();
}

// ---- main loop --------------------------------------------------------------
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (game.playing && !game.paused && !game.frozen) {
    game.timeLeft -= dt;
    const whole = Math.ceil(game.timeLeft);
    if (whole !== game.lastTickSecond) {
      game.lastTickSecond = whole;
      if (whole <= 10 && whole > 0) TrainAudio.tick();
      refreshHud();
    }
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      refreshHud();
      timeOut();
    }
  }
  for (const p of game.particles) {
    p.life += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 190 * dt;
  }
  game.particles = game.particles.filter((p) => p.life < p.ttl);
  drawPanel(els.left, stills.left, now);
  drawPanel(els.right, stills.right, now);
  drawLens();
  requestAnimationFrame(frame);
}

// ---- input ------------------------------------------------------------------
function bindPanel(canvas, panel) {
  canvas.addEventListener('click', (event) => {
    TrainAudio.ensure();
    const pt = panelPoint(event, canvas);
    tryFind(pt.x, pt.y);
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  canvas.addEventListener('mousedown', (event) => {
    if (event.button === 2) game.lensOn = true;
  });
  canvas.addEventListener('mousemove', (event) => {
    const pt = panelPoint(event, canvas);
    const stageRect = $('stage').getBoundingClientRect();
    game.mouse = {
      panel, x: pt.x, y: pt.y,
      stageX: event.clientX - stageRect.left,
      stageY: event.clientY - stageRect.top,
    };
  });
  canvas.addEventListener('mouseleave', () => { if (!game.lensSticky) game.mouse = null; });
}
bindPanel(els.left, 'left');
bindPanel(els.right, 'right');
window.addEventListener('mouseup', (event) => {
  if (event.button === 2 && !game.lensSticky) game.lensOn = false;
});

$('btn-hint').addEventListener('click', () => { TrainAudio.ensure(); useHint(); });
$('btn-pause').addEventListener('click', () => togglePause());
$('btn-restart').addEventListener('click', () => startScene(game.sceneIndex, true));
$('btn-gallery').addEventListener('click', openGallery);
$('gallery-close').addEventListener('click', () => { els.gallery.hidden = true; });
$('btn-prev').addEventListener('click', () => startScene((game.sceneIndex + NT_SCENES.length - 1) % NT_SCENES.length, true));
$('btn-next').addEventListener('click', () => startScene((game.sceneIndex + 1) % NT_SCENES.length, true));
els.btnLens.addEventListener('click', () => {
  game.lensSticky = !game.lensSticky;
  game.lensOn = game.lensSticky;
  els.btnLens.textContent = game.lensSticky ? '◎ Lens on — move over a picture' : '◎ Lens (hold L)';
  toast(game.lensSticky ? 'Brass lens out. Move over either picture; click Lens again to put it away.' : 'Lens tucked away.', 2600);
});
els.btnMute.addEventListener('click', toggleMute);
function toggleMute() {
  TrainAudio.ensure();
  TrainAudio.setMuted(!TrainAudio.muted);
  els.btnMute.textContent = TrainAudio.muted ? '♪ Muted (M)' : '♪ Sound (M)';
}

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'l') { game.lensOn = true; return; }
  if (event.repeat) return;
  if (key === 'h') { TrainAudio.ensure(); useHint(); }
  else if (key === 'p') togglePause();
  else if (key === 'r') startScene(game.sceneIndex, true);
  else if (key === 'm') toggleMute();
  else if (key === 'escape') {
    if (!els.gallery.hidden) els.gallery.hidden = true;
    else if (game.paused) togglePause(false);
    else openGallery();
  }
});
window.addEventListener('keyup', (event) => {
  if (event.key.toLowerCase() === 'l' && !game.lensSticky) game.lensOn = false;
});

// ---- boot, plus screenshot staging (?scene=2&found=6&lens=1) ---------------
function boot() {
  const params = new URLSearchParams(window.location.search);
  const sceneIndex = clamp(parseInt(params.get('scene') || '0', 10) || 0, 0, NT_SCENES.length - 1);
  startScene(sceneIndex, false);
  if (params.has('shot')) {
    game.frozen = true;
    const scene = currentScene();
    const foundCount = clamp(parseInt(params.get('found') || '0', 10) || 0, 0, scene.diffs.length);
    // mark a spread of differences found, as a real player mid-hunt would
    const order = scene.diffs.map((d, i) => i).sort((a, b) => ((a * 5) % 13) - ((b * 5) % 13));
    for (let i = 0; i < foundCount; i++) game.found.add(scene.diffs[order[i]].id);
    game.combo = parseInt(params.get('combo') || '0', 10) || 0;
    game.bestCombo = game.combo;
    game.score = parseInt(params.get('score') || String(foundCount * 150), 10) || 0;
    game.hintsLeft = parseInt(params.get('hints') || '3', 10);
    if (params.has('time')) game.timeLeft = parseFloat(params.get('time'));
    if (params.has('done')) {
      for (let i = 0; i < sceneIndex; i++) game.finishedScenes.add(i);
    }
    if (params.has('hint')) {
      const hidden = scene.diffs.find((d) => !game.found.has(d.id));
      if (hidden) {
        game.hintMark = { diff: hidden, until: performance.now() + 60000 };
        toast('✦ ' + hidden.hint, 60000);
      }
    }
    if (params.has('lens')) {
      const panel = params.get('panel') === 'left' ? 'left' : 'right';
      const canvas = panel === 'left' ? els.left : els.right;
      const stageRect = $('stage').getBoundingClientRect();
      const rect = canvas.getBoundingClientRect();
      const lx = parseFloat(params.get('lensx') || '300');
      const ly = parseFloat(params.get('lensy') || '200');
      game.lensOn = true;
      game.lensSticky = true;
      game.mouse = {
        panel, x: lx, y: ly,
        stageX: rect.left - stageRect.left + (lx / PANEL_W) * rect.width,
        stageY: rect.top - stageRect.top + (ly / PANEL_H) * rect.height,
      };
    }
    if (params.has('gallery')) {
      for (let i = 0; i < 3; i++) game.finishedScenes.add(i);
      openGallery();
    }
    if (!params.has('hint')) {
      clearTimeout(toastTimer);
      els.toast.classList.remove('show');
    }
    refreshHud();
  }
  requestAnimationFrame(frame);
}

// Exposed for automated play-tests: drive the real click logic headlessly.
window.__NT = { game, scenes: NT_SCENES, tryFind, startScene, useHint };

boot();
