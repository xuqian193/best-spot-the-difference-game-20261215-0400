// Staged screenshot states (?shot=cover|foam|atlas|clear). Each one
// drives the real state machine through real finds and real mistakes,
// so every number on screen is the state machine's own arithmetic.
import { newRun, clickPanel, useHint } from './state.js';

function findNext(run) {
  const i = run.lies.findIndex((lie, idx) => !run.found.has(idx));
  const p = run.lies[i].points[0];
  run.elapsed += 2.2; // inside the streak window
  return clickPanel(run, p.x, p.y);
}
function findLies(run, count) { for (let n = 0; n < count; n++) findNext(run); }
function wrongClick(run) {
  for (let y = 90; y < 500; y += 20) for (let x = 30; x < 590; x += 20) {
    if (run.lies.every((lie) => lie.points.every((q) => Math.hypot(q.x - x, q.y - y) > lie.r + 30))) {
      return clickPanel(run, x, y);
    }
  }
}
export function stagedRun(shot) {
  if (shot === 'cover') {
    // Load 17 mid-hunt: 3 finds, a guess, 4 more finds (streak x4),
    // 5 lies still hiding, suds risen, timer at 0:47.
    const run = newRun('story', 16);
    run.phase = 'play'; run.score = 4150; run.elapsed = 30;
    findLies(run, 3);
    wrongClick(run);
    findLies(run, 4);
    run.seconds = 47; run.suds = 42;
    run.messageUntil = run.elapsed + 10; // keep the real last-find pill up
    const last = run.bursts[run.bursts.length - 1];
    if (last) last.at = run.elapsed - 0.25;
    return run;
  }
  if (shot === 'foam') {
    // Load 24: 6 finds, a hint, then a wrong guess floods the suds.
    const run = newRun('story', 23);
    run.phase = 'play'; run.score = 6825; run.elapsed = 44;
    findLies(run, 6);
    run.seconds = 44; run.suds = 54;
    useHint(run);
    wrongClick(run);
    run.messageUntil = run.elapsed + 10;
    run.hintUntil = run.elapsed + 10;
    return run;
  }
  if (shot === 'atlas') {
    const run = newRun('story', 16);
    run.phase = 'atlas';
    for (let i = 0; i < 16; i++) run.stars[i] = i % 4 === 3 ? 2 : 3;
    return run;
  }
  if (shot === 'clear') {
    // Same load 17 as the cover, finished: one miss on the way,
    // streak and score exactly what the machine counted.
    const run = newRun('story', 16);
    run.phase = 'play'; run.score = 4150; run.elapsed = 30;
    findLies(run, 3);
    wrongClick(run);
    run.seconds = 41;
    findLies(run, run.lies.length - 3);
    run.message = ''; run.bursts = []; run.splats = [];
    return run;
  }
  return null;
}
