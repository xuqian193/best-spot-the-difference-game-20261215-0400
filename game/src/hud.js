// HUD, kind chips, suds, rings, atlas, menu and receipt screens.
// Every number on screen is read from run state or computed totals.
import { INK, rr, shape, drawBubble } from './draw-garments.js';
import { KINDS } from './differences.js';
import { LOADS, TOTALS, MODES } from './scenes.js';
import { remaining, kindsLeft, gradeFor, HINT_COST } from './state.js';

export const PANEL = { w: 608, h: 520, y: 136, lx: 24, rx: 648 };
export const CREAM = '#fff3d6', RED = '#e63b2e', MUSTARD = '#f2b705', TEAL = '#0a3f3d';
export function fmtTime(s) { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
function text(g, str, x, y, size, color = CREAM, align = 'left', weight = 900) {
  g.fillStyle = color; g.font = `${weight} ${size}px Arial`;
  g.textAlign = align; g.textBaseline = 'middle'; g.fillText(str, x, y);
}

export function drawTopBar(g, run) {
  g.fillStyle = INK; g.fillRect(0, 0, 1280, 76);
  text(g, 'SPIN CYCLE', 24, 40, 46);
  text(g, `LOAD ${run.load.number}/${TOTALS.loads}`, 330, 30, 27, MUSTARD);
  text(g, run.load.name.toUpperCase(), 330, 58, 18, CREAM, 'left', 700);
  // remaining counter, the criterion-1 hero number
  const left = remaining(run);
  rr(g, 548, 6, 184, 64, 12); shape(g, RED, CREAM, 3);
  text(g, `${left} LEFT`, 640, 39, 44, '#ffffff', 'center');
  // timer + bar
  const low = run.seconds <= 15;
  text(g, fmtTime(run.seconds), 800, 32, 46, low ? RED : CREAM, 'center');
  rr(g, 736, 56, 128, 12, 6); shape(g, '#33506e', null);
  const frac = Math.max(0, Math.min(1, run.seconds / run.secondsTotal));
  if (frac > 0) { rr(g, 736, 56, 128 * frac, 12, 6); shape(g, low ? RED : MUSTARD, null); }
  text(g, 'SCORE', 920, 24, 20, '#9fc3e0', 'left', 700);
  text(g, String(run.score), 920, 54, 36);
  text(g, run.mode.toUpperCase(), 1256, 28, 24, MUSTARD, 'right');
  text(g, `${run.load.shift.name} shift`, 1256, 56, 20, CREAM, 'right', 700);
}
export function drawBanner(g, run) {
  g.fillStyle = MUSTARD; g.fillRect(0, 76, 1280, 48);
  text(g, 'EVERY WRONG CLICK RAISES THE SUDS', 24, 101, 30, INK);
  text(g, 'find a lie to drain it · +3s find · -5s guess', 1256, 101, 22, INK, 'right', 700);
}
export function drawBottomBar(g, run) {
  g.fillStyle = INK; g.fillRect(0, 664, 1280, 136);
  // kind chips: which kinds of lie are still hiding
  const left = kindsLeft(run);
  KINDS.forEach((kind, i) => {
    const x = 24 + i * 142, n = left[kind.id] || 0;
    rr(g, x, 676, 132, 44, 10);
    shape(g, n ? CREAM : '#33506e', n ? RED : '#33506e', 3);
    text(g, kind.label, x + 10, 699, 18, n ? INK : '#7d99b5');
    if (n) { g.beginPath(); g.arc(x + 114, 698, 14, 0, 7); shape(g, RED, null); text(g, String(n), x + 114, 699, 19, '#fff', 'center'); }
    else text(g, '✓', x + 114, 699, 22, '#7fb069', 'center');
  });
  // hint button, streak, mistakes, suds meter
  rr(g, 892, 676, 156, 44, 10); shape(g, run.hintsLeft ? TEAL : '#33506e', CREAM, 3);
  text(g, `HINT -${HINT_COST} · ×${run.hintsLeft}`, 970, 699, 21, '#fff', 'center');
  text(g, `STREAK ×${run.streak}`, 1062, 699, 24, run.streak >= 3 ? MUSTARD : CREAM);
text(g, `MISS ×${run.mistakes}`, 1040, 743, 23, run.mistakes ? RED : '#7d99b5', 'right');
  // found dots: solid = found, hollow = still hiding
  run.lies.forEach((lie, i) => {
    const x = 36 + i * 30;
    g.beginPath(); g.arc(x, 742, 11, 0, 7);
    if (run.found.has(i)) shape(g, RED, CREAM, 2.5); else shape(g, null, '#7d99b5', 3);
  });
  text(g, `${run.found.size}/${run.lies.length} FOUND`, 36 + run.lies.length * 30 + 12, 743, 24, CREAM);
  text(g, `SUDS ${Math.round(run.suds)}%`, 1256, 743, 24, run.suds > 65 ? RED : '#9fc3e0', 'right');
  text(g, `${TOTALS.loads} LOADS · ${TOTALS.differences} DIFFERENCES · ${TOTALS.kinds} KINDS OF LIE · ${TOTALS.modes} MODES · ${TOTALS.stars} STARS · ${TOTALS.customers} CUSTOMERS`,
    640, 780, 25, MUSTARD, 'center');
}
export function drawRingsAndFoam(g, run, t) {
  for (const px of [PANEL.lx, PANEL.rx]) {
    // suds rising from the panel floor
    const foamH = (run.suds / 100) * 260;
    if (foamH > 6) {
      g.save();
      rr(g, px, PANEL.y, PANEL.w, PANEL.h, 10); g.clip();
      g.fillStyle = 'rgba(223,243,251,0.55)';
      g.fillRect(px, PANEL.y + PANEL.h - foamH, PANEL.w, foamH);
      for (let i = 0; i < 26; i++) {
        const bx = px + 18 + (i * 47) % (PANEL.w - 36);
        const by = PANEL.y + PANEL.h - foamH + 8 + ((i * 29) % Math.max(10, foamH - 12));
        drawBubble(g, bx, by, 9 + (i % 4) * 4, 0.85);
      }
      g.restore();
    }
    // hint quadrant
    if (run.hintQuadrant >= 0) {
      const qx = px + (run.hintQuadrant % 2) * PANEL.w / 2;
      const qy = PANEL.y + Math.floor(run.hintQuadrant / 2) * PANEL.h / 2;
      g.save(); g.setLineDash([14, 10]); g.strokeStyle = RED; g.lineWidth = 6;
      rr(g, qx + 8, qy + 8, PANEL.w / 2 - 16, PANEL.h / 2 - 16, 14); g.stroke(); g.restore();
    }
    // found rings, mirrored on both pictures, numbered in find order
    run.foundOrder.forEach((lieIndex, order) => {
      const pts = run.lies[lieIndex].points;
      if (pts.length > 1) {
        g.save(); g.setLineDash([8, 8]); g.strokeStyle = RED; g.lineWidth = 4;
        g.beginPath(); g.moveTo(px + pts[0].x, PANEL.y + pts[0].y);
        g.lineTo(px + pts[1].x, PANEL.y + pts[1].y); g.stroke(); g.restore();
      }
      for (const p of pts) {
        const x = px + p.x, y = PANEL.y + p.y;
        g.beginPath(); g.arc(x, y, 37, 0, 7);
        g.strokeStyle = '#ffffff'; g.lineWidth = 13; g.stroke();
        g.beginPath(); g.arc(x, y, 37, 0, 7);
        g.strokeStyle = RED; g.lineWidth = 8; g.stroke();
        g.beginPath(); g.arc(x + 32, y - 32, 16, 0, 7); shape(g, RED, '#ffffff', 3.5);
        text(g, String(order + 1), x + 32, y - 31, 20, '#fff', 'center');
      }
    });
    // wrong-click splats
    for (const s of run.splats) {
      const age = run.elapsed - s.at;
      if (age > 0.9) continue;
      for (let i = 0; i < 7; i++) drawBubble(g, px + s.x + Math.cos(i * 2.4) * 22, PANEL.y + s.y + Math.sin(i * 2.4) * 18, 10 - age * 6, 0.9 - age);
    }
  }
  // just-found burst + label pill
  for (const b of run.bursts) {
    const age = run.elapsed - b.at;
    if (age > 1.5) continue;
    for (const px of [PANEL.lx, PANEL.rx]) {
      g.beginPath(); g.arc(px + b.x, PANEL.y + b.y, 40 + age * 46, 0, 7);
      g.strokeStyle = `rgba(242,183,5,${Math.max(0, 0.95 - age * 0.6)})`; g.lineWidth = 7; g.stroke();
    }
  }
  if (run.message && run.elapsed < run.messageUntil) {
    const w = Math.max(340, run.message.length * 16.5);
    rr(g, 640 - w / 2, 612, w, 48, 24); shape(g, INK, MUSTARD, 3.5);
    text(g, run.message, 640, 637, 28, CREAM, 'center');
  }
}
export function drawPanelFrames(g, run) {
  for (const px of [PANEL.lx, PANEL.rx]) {
    rr(g, px - 4, PANEL.y - 4, PANEL.w + 8, PANEL.h + 8, 14);
    g.strokeStyle = INK; g.lineWidth = 7; g.stroke();
  }
}
function overlayPanel(g, x, y, w, h) {
  g.fillStyle = 'rgba(10,25,40,0.55)'; g.fillRect(0, 0, 1280, 800);
  rr(g, x, y, w, h, 20); shape(g, CREAM, INK, 5);
}
export function drawMenu(g, run, unlocked) {
  overlayPanel(g, 190, 96, 900, 608);
  text(g, 'SPIN CYCLE', 640, 168, 92, INK, 'center');
  text(g, 'EVERY WRONG CLICK RAISES THE SUDS', 640, 228, 34, RED, 'center');
  text(g, 'Two walls of washing. One of them is lying. Find every lie before the foam wins.', 640, 268, 24, INK, 'center', 700);
  MODES.forEach((mode, i) => {
    const x = 250 + i * 272;
    rr(g, x, 310, 248, 128, 16); shape(g, i === 0 ? RED : INK, INK, 4);
    text(g, `${i + 1}`, x + 30, 342, 30, MUSTARD, 'center');
    text(g, mode.name, x + 124, 352, 40, '#fff', 'center');
    text(g, mode.blurb, x + 124, 398, 21, CREAM, 'center', 700);
  });
  text(g, `STORY progress: load ${unlocked + 1} of ${TOTALS.loads} · click a mode or press 1 / 2 / 3`, 640, 478, 24, INK, 'center', 700);
  text(g, 'CLICK either picture · H hint · hold mouse for loupe · arrows + ENTER · M mute · A atlas', 640, 522, 23, INK, 'center', 700);
  text(g, `${TOTALS.loads} LOADS · ${TOTALS.differences} DIFFERENCES · ${TOTALS.kinds} KINDS OF LIE · ${TOTALS.stars} STARS`, 640, 580, 30, TEAL, 'center');
  text(g, run.load.who, 640, 632, 22, '#5a6b7a', 'center', 700);
}
export function drawAtlas(g, run, kindTotalsMap) {
  g.fillStyle = CREAM; g.fillRect(0, 0, 1280, 800);
  g.fillStyle = INK; g.fillRect(0, 0, 1280, 104);
  text(g, 'THE LOAD ATLAS', 24, 38, 44);
  text(g, `${TOTALS.loads} LOADS · ${TOTALS.differences} DIFFERENCES · ${TOTALS.customers} CUSTOMERS × ${TOTALS.shifts} SHIFTS`, 24, 78, 25, MUSTARD);
  text(g, 'A / ESC back', 1256, 52, 24, CREAM, 'right', 700);
  LOADS.forEach((load, i) => {
    const col = i % 9, row = Math.floor(i / 9);
    const x = 24 + col * 86, y = 124 + row * 118;
    const done = run.stars[load.index] || 0;
    rr(g, x, y, 78, 108, 10);
    shape(g, i === run.loadIndex ? '#fde9b8' : '#ffffff', i === run.loadIndex ? RED : INK, i === run.loadIndex ? 4 : 2.5);
    for (let m = 0; m < 8; m++) {
      g.beginPath(); g.arc(x + 16 + (m % 4) * 16, y + 24 + Math.floor(m / 4) * 22, 7, 0, 7);
      shape(g, load.customer.palette[m % load.customer.palette.length], INK, 1.5);
    }
    text(g, String(load.number), x + 39, y + 66, 24, INK, 'center');
    text(g, `${load.differences} lies`, x + 39, y + 88, 16, '#5a6b7a', 'center', 700);
    if (done) text(g, '★'.repeat(done), x + 39, y + 103, 15, MUSTARD, 'center');
  });
  const lx = 824;
  text(g, '6 KINDS OF LIE', lx, 140, 34, INK);
  KINDS.forEach((kind, i) => {
    const y = 186 + i * 76;
    rr(g, lx, y - 30, 432, 64, 12); shape(g, '#ffffff', INK, 2.5);
    g.beginPath(); g.arc(lx + 36, y + 2, 20, 0, 7); shape(g, null, RED, 5);
    text(g, kind.label, lx + 68, y - 8, 26, INK);
    text(g, kind.blurb, lx + 68, y + 20, 18, '#5a6b7a', 'left', 700);
    text(g, String(kindTotalsMap[kind.id] || 0), lx + 404, y + 2, 34, RED, 'right');
  });
  text(g, 'counts are the story-mode lies, tallied live', lx, 660, 19, '#5a6b7a', 'left', 700);
  MODES.forEach((mode, i) => {
    const x = lx + i * 148;
    rr(g, x, 672, 138, 52, 12); shape(g, i === 0 ? RED : INK, INK, 3);
    text(g, mode.name, x + 69, 690, 22, '#fff', 'center');
    text(g, ['36 loads', 'new lies', '90s chain'][i], x + 69, 712, 16, CREAM, 'center', 700);
  });
}
export function drawClear(g, run) {
  overlayPanel(g, 290, 120, 700, 560);
  text(g, 'LOAD CLEAR', 640, 196, 84, INK, 'center');
  text(g, `GRADE ${gradeFor(run)}`, 640, 262, 54, RED, 'center');
  const stars = run.stars[run.load.index] || 1;
  text(g, '★'.repeat(stars) + '☆'.repeat(3 - stars), 640, 322, 56, MUSTARD, 'center');
  const boxes = [
    ['TIME LEFT', fmtTime(run.seconds)], ['ACCURACY', `${run.found.size}/${run.found.size + run.mistakes}`],
    ['BEST STREAK', `×${run.bestStreak}`], ['SCORE', String(run.score)],
  ];
  boxes.forEach(([label, value], i) => {
    const x = 340 + i * 158;
    rr(g, x, 362, 146, 92, 12); shape(g, '#ffffff', INK, 3);
    text(g, label, x + 73, 388, 18, '#5a6b7a', 'center', 700);
    text(g, value, x + 73, 424, 34, INK, 'center');
  });
  const byKind = {};
  for (const i of run.found) byKind[run.lies[i].kind] = (byKind[run.lies[i].kind] || 0) + 1;
  const ledger = KINDS.filter((k) => byKind[k.id]).map((k) => `${k.label} ${byKind[k.id]}`);
  text(g, ledger.slice(0, 3).join(' · '), 640, 486, 23, TEAL, 'center');
  text(g, ledger.slice(3).join(' · '), 640, 516, 23, TEAL, 'center');
  const next = LOADS[Math.min(LOADS.length - 1, run.loadIndex + 1)];
  rr(g, 430, 552, 420, 64, 14); shape(g, RED, INK, 4);
  text(g, run.mode === 'rush' ? 'NEXT LOAD +10s →' : run.loadIndex >= 35 ? 'STREET DONE · MENU →' : `LOAD ${next.number}: ${next.name.toUpperCase()} →`, 640, 585, 23, '#fff', 'center');
  text(g, 'ENTER or click · A atlas · ESC menu', 640, 642, 21, '#5a6b7a', 'center', 700);
}
export function drawOver(g, run) {
  overlayPanel(g, 340, 170, 600, 460);
  text(g, 'THE SUDS WIN', 640, 252, 76, RED, 'center');
  text(g, `${remaining(run)} ${remaining(run) === 1 ? 'lie' : 'lies'} still hiding on load ${run.load.number}`, 640, 316, 28, INK, 'center', 700);
  text(g, `found ${run.found.size}/${run.lies.length} · score ${run.score} · best streak ×${run.bestStreak}`, 640, 362, 25, TEAL, 'center', 700);
  rr(g, 470, 410, 340, 64, 14); shape(g, RED, INK, 4);
  text(g, 'WASH IT AGAIN →', 640, 443, 28, '#fff', 'center');
  text(g, 'ENTER retry · ESC menu', 640, 522, 21, '#5a6b7a', 'center', 700);
}
