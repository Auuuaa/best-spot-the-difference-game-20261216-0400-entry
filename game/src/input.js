// Pointer and keyboard input for the twin panels.
// Clicks on either picture hunt in the same logical coordinate space;
// the magnifier lens and the keyboard crosshair share that space too.

import { PANEL_W, PANEL_H } from './levels.js';

export function panelPointFromEvent(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * PANEL_W,
    y: (event.clientY - rect.top) / rect.height * PANEL_H,
  };
}

export function attachPanelPointer(canvas, side, handlers) {
  canvas.addEventListener('pointermove', (event) => {
    handlers.onHover(side, panelPointFromEvent(canvas, event));
  });
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    handlers.onTap(side, panelPointFromEvent(canvas, event));
  });
  canvas.addEventListener('pointerleave', () => handlers.onLeave(side));
}

export function attachKeyboard(handlers) {
  window.addEventListener('keydown', (event) => {
    const key = event.key;
    const step = event.shiftKey ? 26 : 11;
    if (key === 'ArrowLeft') { handlers.onMoveCrosshair(-step, 0); event.preventDefault(); }
    else if (key === 'ArrowRight') { handlers.onMoveCrosshair(step, 0); event.preventDefault(); }
    else if (key === 'ArrowUp') { handlers.onMoveCrosshair(0, -step); event.preventDefault(); }
    else if (key === 'ArrowDown') { handlers.onMoveCrosshair(0, step); event.preventDefault(); }
    else if (key === 'Enter' || key === ' ') { handlers.onMarkCrosshair(); event.preventDefault(); }
    else if (key === 'h' || key === 'H') handlers.onHint();
    else if (key === 'l' || key === 'L') handlers.onToggleLens();
    else if (key === 'r' || key === 'R') handlers.onRestart();
    else if (key === 'm' || key === 'M') handlers.onToggleMute();
    else if (key === 'p' || key === 'P' || key === 'Escape') handlers.onTogglePause();
    else if (/^[1-8]$/.test(key)) handlers.onPickLevel(Number(key) - 1);
  });
}

export function clampToPanel(point) {
  return {
    x: Math.max(6, Math.min(PANEL_W - 6, point.x)),
    y: Math.max(6, Math.min(PANEL_H - 6, point.y)),
  };
}
