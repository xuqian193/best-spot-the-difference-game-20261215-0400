// Mouse and keyboard mapping: either picture is clickable, arrows
// move a crosshair for keyboard-only hunts.
import { PANEL } from './hud.js';
export function panelAt(x, y) {
  if (y < PANEL.y || y > PANEL.y + PANEL.h) return null;
  if (x >= PANEL.lx && x <= PANEL.lx + PANEL.w) return { side: 'left', x: x - PANEL.lx, y: y - PANEL.y };
  if (x >= PANEL.rx && x <= PANEL.rx + PANEL.w) return { side: 'right', x: x - PANEL.rx, y: y - PANEL.y };
  return null;
}
export function inRect(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }
export const HINT_BUTTON = { x: 892, y: 676, w: 156, h: 44 };
export const MODE_CARDS = [0, 1, 2].map((i) => ({ x: 250 + i * 272, y: 310, w: 248, h: 128 }));
export const NEXT_BUTTON = { x: 430, y: 552, w: 420, h: 64 };
export const RETRY_BUTTON = { x: 470, y: 410, w: 340, h: 64 };
export function moveCrosshair(cursor, key) {
  const step = 26;
  if (key === 'ArrowLeft') cursor.x = Math.max(10, cursor.x - step);
  if (key === 'ArrowRight') cursor.x = Math.min(PANEL.w - 10, cursor.x + step);
  if (key === 'ArrowUp') cursor.y = Math.max(10, cursor.y - step);
  if (key === 'ArrowDown') cursor.y = Math.min(PANEL.h - 10, cursor.y + step);
  return cursor;
}
