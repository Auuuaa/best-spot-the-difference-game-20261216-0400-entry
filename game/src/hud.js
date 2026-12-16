// Heads-up display: the big remaining counter, timer pressure bar, score,
// combo flame, hint stock, and the eight-stall level rail with stars.

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function buildLevelRail(container, levels, progress, currentIndex, onPick) {
  container.innerHTML = '';
  levels.forEach((level, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'level-chip' + (i === currentIndex ? ' active' : '');
    const stars = progress.stars[i] || 0;
    const locked = i > progress.unlocked;
    btn.disabled = locked;
    btn.innerHTML = `<b>${i + 1}. ${level.short}</b><span>${locked ? '🔒 locked' : '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars)}</span>`;
    btn.title = locked ? 'Clear the previous stall to unlock' : level.name;
    btn.addEventListener('click', () => onPick(i));
    container.appendChild(btn);
  });
}

export function refreshHud(els, state) {
  const left = state.level.diffs.length - state.found.size;
  els.leftCount.textContent = `${left} LEFT`;
  els.foundCount.textContent = `found ${state.found.size}/${state.level.diffs.length}`;
  els.levelName.textContent = `Stall ${state.level.index + 1}/8 · ${state.level.name}`;
  els.score.textContent = `SCORE ${state.score.toLocaleString('en-US')}`;
  els.combo.textContent = state.combo > 1 ? `COMBO ×${state.combo} 🔥` : 'COMBO ×1';
  els.combo.classList.toggle('hot', state.combo > 1);
  els.hintBtn.textContent = `💡 HINT (${state.hintsLeft})`;
  els.hintBtn.disabled = state.hintsLeft <= 0 || state.phase !== 'playing';
  els.lensBtn.textContent = state.lensOn ? '🔍 LENS ON' : '🔍 LENS';
  els.lensBtn.classList.toggle('on', state.lensOn);
  els.muteBtn.textContent = state.muted ? '🔇' : '🔊';
  els.pauseBtn.textContent = state.phase === 'paused' ? '▶ RESUME' : '⏸ PAUSE';
  els.clock.textContent = formatClock(state.timeLeft);
  const frac = Math.max(0, Math.min(1, state.timeLeft / state.level.seconds));
  els.timeFill.style.width = `${frac * 100}%`;
  els.timeFill.className = 'time-fill' + (frac < 0.22 ? ' danger' : frac < 0.45 ? ' warn' : '');
  els.clock.classList.toggle('danger', frac < 0.22 && state.phase === 'playing');
  // pips: one dot per difference, lit as they are found
  els.pips.innerHTML = state.level.diffs
    .map((d) => `<i class="${state.found.has(d.id) ? 'lit' : ''}"></i>`).join('');
}

export function showToast(els, text, kind = '') {
  els.toast.textContent = text;
  els.toast.className = 'toast show ' + kind;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => { els.toast.className = 'toast ' + kind; }, 1900);
}
