// SPIN CYCLE — 36 loads, 405 differences, 6 kinds of lie, 3 modes.
// Every wrong click raises the suds; find a lie to drain the wall.
import { LOADS } from './scenes.js';
import { kindTotals } from './differences.js';
import { newRun, clickPanel, useHint, tick, nextLoad, startLoadState, seedFor } from './state.js';
import { drawScenePanel } from './draw-machine.js';
import { INK, rr, shape, drawBubble } from './draw-garments.js';
import { PANEL, drawTopBar, drawBanner, drawBottomBar, drawRingsAndFoam, drawPanelFrames, drawMenu, drawAtlas, drawClear, drawOver } from './hud.js';
import { panelAt, inRect, HINT_BUTTON, MODE_CARDS, NEXT_BUTTON, RETRY_BUTTON, moveCrosshair } from './input.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { stagedRun } from './shots.js';

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let unlocked = 0, savedStars = {};
try {
  const raw = Number(localStorage.getItem('spin-cycle-unlocked'));
  unlocked = Number.isFinite(raw) ? Math.max(0, Math.min(LOADS.length - 1, Math.floor(raw))) : 0;
  savedStars = JSON.parse(localStorage.getItem('spin-cycle-stars') || '{}') || {};
} catch { unlocked = 0; savedStars = {}; }
let run = stagedRun(shot) || newRun('story', unlocked);
run.stars = { ...savedStars, ...run.stars };
run.scoreAtLoadStart = run.score;
const totalsByKind = kindTotals(LOADS, (load) => seedFor('story', load.index, 1, 0));
const cursor = { x: 304, y: 260, side: 'left', show: false };
let mouse = { x: 0, y: 0, down: false };
let lastTickSecond = -1;

function saveUnlock() {
  if (run.mode !== 'story') return;
  unlocked = Math.max(unlocked, Math.min(LOADS.length - 1, run.loadIndex));
  try {
    localStorage.setItem('spin-cycle-unlocked', String(unlocked));
    localStorage.setItem('spin-cycle-stars', JSON.stringify(run.stars));
  } catch { /* private mode */ }
}
function startMode(mode) {
  const keepStars = run.stars;
  run = newRun(mode, mode === 'story' ? unlocked : 0, mode === 'remix' ? 1 + Math.floor(Math.random() * 999) : 1);
  run.stars = keepStars;
  run.scoreAtLoadStart = 0;
  run.phase = 'play';
  sfx.click();
}
function retryLoad() {
  if (run.mode === 'rush') { startMode('rush'); return; }
  const keep = { score: run.scoreAtLoadStart || 0, stars: run.stars, mode: run.mode, loadIndex: run.loadIndex, remixRound: run.remixRound };
  Object.assign(run, startLoadState(keep.mode, keep.loadIndex, keep.remixRound));
  run.score = keep.score; run.scoreAtLoadStart = keep.score;
  run.stars = keep.stars; run.phase = 'play';
}
function advance() {
  if (run.mode === 'story' && run.loadIndex >= LOADS.length - 1) {
    run.phase = 'menu'; saveUnlock(); return; // street done: back to menu
  }
  nextLoad(run); // story/remix step to the next load, rush chains
  run.scoreAtLoadStart = run.score;
  saveUnlock();
}
function handleClick(x, y) {
  if (run.phase === 'menu') {
    const i = MODE_CARDS.findIndex((r) => inRect(x, y, r));
    if (i >= 0) startMode(['story', 'remix', 'rush'][i]);
    return;
  }
  if (run.phase === 'atlas') { run.phase = run.returnPhase || 'menu'; return; }
  if (run.phase === 'clear') { if (inRect(x, y, NEXT_BUTTON)) advance(); return; }
  if (run.phase === 'over') { if (inRect(x, y, RETRY_BUTTON)) retryLoad(); return; }
  if (inRect(x, y, HINT_BUTTON)) { if (useHint(run)) sfx.hint(); return; }
  const hit = panelAt(x, y);
  if (!hit) return;
  const result = clickPanel(run, hit.x, hit.y);
  if (result === 'found') { sfx.pop(run.streak); if (run.phase === 'clear') { sfx.clear(); saveUnlock(); } }
  if (result === 'wrong') { sfx.splash(); if (run.phase === 'over') sfx.over(); }
}
let pressAt = 0, pressPos = null, pressPhase = '';
canvas.addEventListener('pointerdown', (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * 1280 / r.width, y = (e.clientY - r.top) * 800 / r.height;
  mouse = { x, y, down: true };
  pressAt = performance.now(); pressPos = { x, y }; pressPhase = run.phase;
  if (run.phase !== 'play') handleClick(x, y); // menus respond at once
});
canvas.addEventListener('pointermove', (e) => {
  const r = canvas.getBoundingClientRect();
  mouse.x = (e.clientX - r.left) * 1280 / r.width;
  mouse.y = (e.clientY - r.top) * 800 / r.height;
});
window.addEventListener('pointerup', () => {
  // a short press is a click; a hold was the loupe and must not mark
  if (mouse.down && pressPhase === 'play' && run.phase === 'play' && pressPos &&
      performance.now() - pressAt < 220 &&
      Math.hypot(mouse.x - pressPos.x, mouse.y - pressPos.y) < 10) {
    handleClick(pressPos.x, pressPos.y);
  }
  mouse.down = false; pressPos = null;
});
window.addEventListener('keydown', (e) => {
  const key = e.key;
  if (key === 'm' || key === 'M') { setMuted(!isMuted()); return; }
  if (key === 'a' || key === 'A') {
    if (run.phase === 'atlas') run.phase = run.returnPhase || 'menu';
    else { run.returnPhase = run.phase; run.phase = 'atlas'; }
    return;
  }
  if (key === 'Escape') { run.phase = run.phase === 'atlas' ? (run.returnPhase || 'menu') : 'menu'; return; }
  if (run.phase === 'menu' && ['1', '2', '3'].includes(key)) { startMode(['story', 'remix', 'rush'][Number(key) - 1]); return; }
  if (run.phase === 'clear' && key === 'Enter') { advance(); return; }
  if (run.phase === 'over' && key === 'Enter') { retryLoad(); return; }
  if (run.phase !== 'play') return;
  if (key === 'h' || key === 'H') { if (useHint(run)) sfx.hint(); return; }
  if (key === 'Tab') { e.preventDefault(); cursor.side = cursor.side === 'left' ? 'right' : 'left'; cursor.show = true; return; }
  if (key.startsWith('Arrow')) { e.preventDefault(); moveCrosshair(cursor, key); cursor.show = true; return; }
  if (key === 'Enter' || key === ' ') {
    e.preventDefault();
    const result = clickPanel(run, cursor.x, cursor.y);
    if (result === 'found') sfx.pop(run.streak);
    if (result === 'wrong') sfx.splash();
  }
});

function drawLoupe(t) {
  if (!mouse.down || run.phase !== 'play' || performance.now() - pressAt < 200) return;
  const hit = panelAt(mouse.x, mouse.y);
  if (!hit) return;
  const scene = hit.side === 'left' ? run.base : run.right;
  g.save();
  g.beginPath(); g.arc(mouse.x, mouse.y, 118, 0, 7); g.clip();
  g.fillStyle = '#fffaf0'; g.fillRect(mouse.x - 118, mouse.y - 118, 236, 236);
  g.translate(mouse.x - hit.x * 2, mouse.y - hit.y * 2);
  g.scale(2, 2);
  drawScenePanel(g, scene, t);
  const foamH = (run.suds / 100) * 260;
  g.fillStyle = 'rgba(223,243,251,0.55)';
  g.fillRect(0, 520 - foamH, 608, foamH);
  g.restore();
  g.beginPath(); g.arc(mouse.x, mouse.y, 118, 0, 7);
  g.strokeStyle = INK; g.lineWidth = 8; g.stroke();
  g.strokeStyle = '#f2b705'; g.lineWidth = 3; g.stroke();
  g.fillStyle = INK; g.font = '900 20px Arial'; g.textAlign = 'center';
  g.fillText('LOUPE ×2', mouse.x, mouse.y + 142);
}
function drawCrosshair() {
  if (!cursor.show || run.phase !== 'play') return;
  const px = cursor.side === 'left' ? PANEL.lx : PANEL.rx;
  const x = px + cursor.x, y = PANEL.y + cursor.y;
  g.strokeStyle = '#e63b2e'; g.lineWidth = 4;
  g.beginPath(); g.arc(x, y, 26, 0, 7); g.stroke();
  g.beginPath();
  g.moveTo(x - 38, y); g.lineTo(x - 14, y); g.moveTo(x + 14, y); g.lineTo(x + 38, y);
  g.moveTo(x, y - 38); g.lineTo(x, y - 14); g.moveTo(x, y + 14); g.lineTo(x, y + 38);
  g.stroke();
}
function render(t) {
  g.fillStyle = '#fff3d6'; g.fillRect(0, 0, 1280, 800);
  if (run.phase === 'atlas') { drawAtlas(g, run, totalsByKind); return; }
  drawTopBar(g, run);
  drawBanner(g, run);
  for (const [px, scene] of [[PANEL.lx, run.base], [PANEL.rx, run.right]]) {
    g.save();
    rr(g, px, PANEL.y, PANEL.w, PANEL.h, 10); g.clip();
    g.translate(px, PANEL.y);
    drawScenePanel(g, scene, t);
    g.restore();
  }
  drawPanelFrames(g, run);
  drawRingsAndFoam(g, run, t);
  drawBottomBar(g, run);
  drawCrosshair();
  drawLoupe(t);
  if (run.phase === 'menu') drawMenu(g, run, unlocked);
  if (run.phase === 'clear') drawClear(g, run);
  if (run.phase === 'over') drawOver(g, run);
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    tick(run, dt);
    const sec = Math.ceil(run.seconds);
    if (run.phase === 'play' && sec <= 10 && sec !== lastTickSecond) { lastTickSecond = sec; sfx.tick(); }
  }
  window.__run = run;
  render(now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__shotReady = true;
window.__run = run;
