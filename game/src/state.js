// The hunt itself: timer, suds, streak, hints, score, stars.
// Every wrong click raises the suds; every find drains them and
// refunds time. Pure logic — the renderer only reads this state.
import { LOADS } from './scenes.js';
import { buildLoad, remainingKinds } from './differences.js';
import { hashSeed } from './random.js';

export const FIND_POINTS = 250, HINT_COST = 100, WRONG_SECONDS = 5, FIND_SECONDS = 3;

export function newRun(mode = 'story', startLoad = 0, remixRound = 1) {
  return {
    mode, loadIndex: startLoad, remixRound, score: 0, cleared: 0,
    stars: {}, bestStreak: 0, totalFound: 0, totalWrong: 0, chain: 0,
    phase: 'menu', // menu | play | clear | over | atlas
    ...startLoadState(mode, startLoad, remixRound),
  };
}
export function seedFor(mode, loadIndex, remixRound = 1, chain = 0) {
  return hashSeed(mode, loadIndex, remixRound, chain);
}
export function startLoadState(mode, loadIndex, remixRound = 1, chain = 0) {
  const load = LOADS[loadIndex % LOADS.length];
  const built = buildLoad(load, seedFor(mode, load.index, remixRound, chain));
  return {
    load, base: built.base, right: built.right, lies: built.lies,
    found: new Set(), foundOrder: [], mistakes: 0, hintsLeft: load.hints,
    seconds: mode === 'rush' ? 90 : load.seconds, secondsTotal: mode === 'rush' ? 90 : load.seconds,
    suds: 16, streak: 0, lastFindAt: -99, elapsed: 0, hintQuadrant: -1, hintUntil: 0,
    message: '', messageUntil: 0, floaters: [], splats: [], bursts: [],
  };
}
export function remaining(run) { return run.lies.length - run.found.size; }
export function kindsLeft(run) { return remainingKinds(run.lies, run.found); }

export function clickPanel(run, x, y) {
  if (run.phase !== 'play') return 'idle';
  // clicking an already-ringed lie is a no-op, never a penalty
  for (const i of run.found) {
    if (run.lies[i].points.some((p) => Math.hypot(p.x - x, p.y - y) <= run.lies[i].r + 8)) return 'idle';
  }
  let best = -1, bestDist = Infinity;
  for (let i = 0; i < run.lies.length; i++) {
    if (run.found.has(i)) continue;
    const d = Math.min(...run.lies[i].points.map((p) => Math.hypot(p.x - x, p.y - y)));
    if (d <= run.lies[i].r + 8 && d < bestDist) { best = i; bestDist = d; }
  }
  if (best >= 0) {
    const i = best;
    const lie = run.lies[i];
    {
      run.found.add(i); run.foundOrder.push(i); run.totalFound++;
      run.streak = run.elapsed - run.lastFindAt <= 6 ? run.streak + 1 : 1;
      run.lastFindAt = run.elapsed;
      run.bestStreak = Math.max(run.bestStreak, run.streak);
      const points = FIND_POINTS + (run.streak - 1) * 50;
      run.score += points;
      run.seconds += FIND_SECONDS;
      run.suds = Math.max(0, run.suds - 14);
      run.hintQuadrant = -1;
      run.message = `+${points} · ${lie.kind} LIE · +${FIND_SECONDS}s`;
      run.messageUntil = run.elapsed + 1.6;
      run.bursts.push({ x: lie.points[0].x, y: lie.points[0].y, at: run.elapsed, kind: lie.kind, points });
      if (remaining(run) === 0) finishLoad(run);
      return 'found';
    }
  }
  run.mistakes++; run.totalWrong++; run.streak = 0;
  run.seconds -= WRONG_SECONDS;
  run.suds = Math.min(100, run.suds + 18);
  run.message = `-${WRONG_SECONDS}s · THAT ONE'S REAL · SUDS UP`;
  run.messageUntil = run.elapsed + 1.6;
  run.splats.push({ x, y, at: run.elapsed });
  if (run.seconds <= 0 || run.suds >= 100) { run.seconds = Math.max(0, run.seconds); run.phase = 'over'; }
  return 'wrong';
}
export function useHint(run) {
  if (run.phase !== 'play' || run.hintsLeft <= 0) return false;
  const left = run.lies.map((l, i) => i).filter((i) => !run.found.has(i));
  if (!left.length) return false;
  const lie = run.lies[left[(run.load.hints - run.hintsLeft) % left.length]];
  const p = lie.points[0];
  run.hintQuadrant = (p.y >= 260 ? 2 : 0) + (p.x >= 304 ? 1 : 0);
  run.hintUntil = run.elapsed + 4;
  run.hintsLeft--; run.score = Math.max(0, run.score - HINT_COST);
  run.seconds -= Math.min(8, Math.max(0, run.seconds - 1));
  run.message = `HINT -${HINT_COST} · ${['NW', 'NE', 'SW', 'SE'][run.hintQuadrant]} QUADRANT · -8s`;
  run.messageUntil = run.elapsed + 1.6;
  if (run.seconds <= 0) { run.seconds = 0; run.phase = 'over'; }
  return true;
}
export function tick(run, dt) {
  if (run.phase !== 'play') return;
  run.elapsed += dt;
  run.seconds -= dt;
  run.suds = Math.min(100, run.suds + dt * (0.3 + run.load.index * 0.02));
  if (run.elapsed > run.hintUntil) run.hintQuadrant = -1;
  run.splats = run.splats.filter((sp) => run.elapsed - sp.at < 1);
  run.bursts = run.bursts.filter((b) => run.elapsed - b.at < 1.6);
  if (run.suds >= 100) { run.phase = 'over'; run.message = 'THE SUDS WIN'; }
  if (run.seconds <= 0) { run.seconds = 0; run.phase = 'over'; }
}
export function starsFor(run) {
  const frac = run.seconds / run.secondsTotal;
  if (frac >= 0.25 && run.mistakes <= 1) return 3;
  if (frac >= 0.1 && run.mistakes <= 4) return 2;
  return 1;
}
export function finishLoad(run) {
  run.phase = 'clear';
  run.cleared++;
  const stars = starsFor(run);
  run.stars[run.load.index] = Math.max(run.stars[run.load.index] || 0, stars);
  run.score += Math.round(run.seconds) * 10;
  return stars;
}
export function nextLoad(run) {
  if (run.mode === 'rush') {
    run.chain++;
    run.loadIndex = run.chain % LOADS.length;
    const carry = Math.min(120, run.seconds + 10);
    Object.assign(run, startLoadState('rush', run.loadIndex, 1, run.chain));
    run.seconds = carry; run.secondsTotal = Math.max(run.secondsTotal, carry);
  } else {
    run.loadIndex = Math.min(LOADS.length - 1, run.loadIndex + 1);
    Object.assign(run, startLoadState(run.mode, run.loadIndex, run.remixRound));
  }
  run.phase = 'play';
}
export function gradeFor(run) {
  const acc = run.totalFound + run.totalWrong === 0 ? 1 : run.totalFound / (run.totalFound + run.totalWrong);
  if (acc >= 0.9 && run.mistakes <= 1) return 'S';
  if (acc >= 0.8) return 'A';
  if (acc >= 0.65) return 'B';
  return 'C';
}
