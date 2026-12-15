import test from 'node:test';
import assert from 'node:assert/strict';
import { LOADS, TOTALS, differencesInLoad } from '../game/src/scenes.js';
import { buildLoad, kindTotals, KINDS } from '../game/src/differences.js';
import { newRun, clickPanel, useHint, tick, remaining, kindsLeft, starsFor } from '../game/src/state.js';
import { hashSeed } from '../game/src/random.js';
import { stagedRun } from '../game/src/shots.js';

test('36 loads, 405 differences, totals computed from the table', () => {
  assert.equal(LOADS.length, 36);
  assert.equal(TOTALS.differences, 405);
  assert.equal(LOADS.reduce((a, l) => a + l.differences, 0), 405);
  assert.equal(differencesInLoad(0), 7);
  assert.equal(differencesInLoad(35), 13);
});
test('every load builds its full lie set, spaced and in unlocked kinds', () => {
  for (const load of LOADS) {
    const { lies } = buildLoad(load, hashSeed('story', load.index, 1, 0));
    assert.equal(lies.length, load.differences, `load ${load.number}`);
    for (const lie of lies) assert.ok(load.kinds.includes(lie.kind), lie.kind);
    for (let i = 0; i < lies.length; i++) for (let j = i + 1; j < lies.length; j++) {
      for (const p of lies[i].points) for (const q of lies[j].points) {
        assert.ok(Math.hypot(p.x - q.x, p.y - q.y) >= 86, `load ${load.number} spacing`);
      }
    }
  }
});
test('all six kinds appear across the story, swap is the rarest', () => {
  const totals = kindTotals(LOADS, (l) => hashSeed('story', l.index, 1, 0));
  for (const kind of KINDS) assert.ok(totals[kind.id] > 0, kind.id);
  assert.equal(Object.values(totals).reduce((a, b) => a + b, 0), 405);
  assert.ok(totals.SWAP < totals.VANISH);
});
test('remix reshuffles the lies on the same wall', () => {
  const a = buildLoad(LOADS[20], hashSeed('remix', 20, 1, 0)).lies.map((l) => l.id).join();
  const b = buildLoad(LOADS[20], hashSeed('remix', 20, 2, 0)).lies.map((l) => l.id).join();
  assert.notEqual(a, b);
});
test('find drains suds and refunds time; wrong click raises suds', () => {
  const run = newRun('story', 16);
  run.phase = 'play';
  const suds0 = run.suds, sec0 = run.seconds;
  const p = run.lies[0].points[0];
  assert.equal(clickPanel(run, p.x, p.y), 'found');
  assert.ok(run.suds < suds0 && run.seconds > sec0);
  assert.equal(remaining(run), run.lies.length - 1);
  const suds1 = run.suds, sec1 = run.seconds;
  let wrong = null;
  outer: for (let y = 90; y < 500; y += 20) for (let x = 30; x < 590; x += 20) {
    if (run.lies.every((lie) => lie.points.every((q) => Math.hypot(q.x - x, q.y - y) > lie.r + 30))) { wrong = { x, y }; break outer; }
  }
  assert.equal(clickPanel(run, wrong.x, wrong.y), 'wrong');
  assert.ok(run.suds > suds1 && run.seconds < sec1);
  assert.equal(run.streak, 0);
});
test('kind chips track what is still hiding', () => {
  const run = newRun('story', 16);
  run.phase = 'play';
  const before = kindsLeft(run);
  const p = run.lies[0].points[0];
  clickPanel(run, p.x, p.y);
  const after = kindsLeft(run);
  assert.equal((after[run.lies[0].kind] || 0), (before[run.lies[0].kind] || 0) - 1);
});
test('hint names a quadrant and costs score and time', () => {
  const run = newRun('story', 16);
  run.phase = 'play'; run.score = 1000;
  const sec = run.seconds;
  assert.equal(useHint(run), true);
  assert.ok(run.hintQuadrant >= 0 && run.hintQuadrant <= 3);
  assert.equal(run.score, 900);
  assert.equal(run.seconds, sec - 8);
});
test('timer and suds advance; timeout ends the load', () => {
  const run = newRun('story', 0);
  run.phase = 'play';
  const suds = run.suds;
  tick(run, 5);
  assert.ok(run.suds > suds);
  run.seconds = 0.5;
  tick(run, 1);
  assert.equal(run.phase, 'over');
});
test('clearing a load awards stars and score', () => {
  const run = newRun('story', 0);
  run.phase = 'play';
  for (const lie of run.lies) clickPanel(run, lie.points[0].x, lie.points[0].y);
  assert.equal(run.phase, 'clear');
  assert.ok(run.stars[0] >= 1 && run.score > 0);
  assert.ok(starsFor(run) >= 1);
});
test('staged cover is a mid-hunt: 7 found, 5 left, timer running', () => {
  const run = stagedRun('cover');
  assert.equal(run.found.size, 7);
  assert.equal(remaining(run), 5);
  assert.equal(run.seconds, 47);
  assert.equal(run.load.number, 17);
  assert.equal(run.streak, 4);
  assert.equal(run.mistakes, 1);
  const last = run.lies[run.foundOrder[run.foundOrder.length - 1]];
  assert.ok(run.message.includes(last.kind), run.message);
});
test('no two lies share an element; every unlocked kind appears', () => {
  for (const load of LOADS) {
    const { lies } = buildLoad(load, hashSeed('story', load.index, 1, 0));
    const els = lies.flatMap((l) => l.els);
    assert.equal(new Set(els).size, els.length, `load ${load.number} element clash`);
    for (const kind of load.kinds) assert.ok(lies.some((l) => l.kind === kind), `load ${load.number} ${kind}`);
  }
});
test('clicking a found ring again is not a penalty', () => {
  const run = newRun('story', 16);
  run.phase = 'play';
  const p = run.lies[0].points[0];
  clickPanel(run, p.x, p.y);
  const sec = run.seconds;
  assert.equal(clickPanel(run, p.x, p.y), 'idle');
  assert.equal(run.mistakes, 0);
  assert.equal(run.seconds, sec);
});
test('staged clear numbers agree with each other', () => {
  const run = stagedRun('clear');
  assert.equal(run.phase, 'clear');
  assert.equal(run.found.size, run.lies.length);
  assert.ok(run.bestStreak >= run.streak);
  assert.equal(run.mistakes, 1);
});
test('staged foam shot has a wrong guess and a lit hint', () => {
  const run = stagedRun('foam');
  assert.ok(run.mistakes >= 1);
  assert.ok(run.hintQuadrant >= 0);
  assert.ok(run.suds >= 60);
});
