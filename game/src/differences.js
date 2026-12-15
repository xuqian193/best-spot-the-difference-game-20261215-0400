// Six kinds of lie. A load is a scene model plus a seeded set of
// mutations; the right panel is the same model with the lies applied,
// so every difference is fair, sized and spaced by construction.
import { makeRng, pick, shuffle, hashSeed } from './random.js';

export const KINDS = [
  { id: 'VANISH', label: 'VANISHED', blurb: 'a thing is gone, its hook stays' },
  { id: 'COLOUR', label: 'COLOUR', blurb: 'one thing changed its coat' },
  { id: 'COUNT', label: 'COUNT', blurb: 'one more, or one fewer' },
  { id: 'TURN', label: 'TURNED', blurb: 'a dial or arrow points elsewhere' },
  { id: 'TEXT', label: 'TEXT', blurb: 'a number or word was rewritten' },
  { id: 'SWAP', label: 'SWAPPED', blurb: 'two neighbours traded coats' },
];
export const MACHINE_X = [82, 228, 374, 520];
export const MACHINE_Y = [228, 368];
export const RAIL_X = [58, 156, 254, 352, 450, 548];
const BODY = ['#2e86ab', '#e4572e', '#7fb069', '#f2b705', '#9b5de5', '#e9e4d8', '#2a9d8f', '#f15bb5'];

export function buildScene(load, seed) {
  const rng = makeRng(seed);
  const pal = load.customer.palette;
  const machines = [];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
    const i = r * 4 + c;
    machines.push({
      x: MACHINE_X[c], y: MACHINE_Y[r], body: BODY[(i + load.index) % BODY.length],
      drum: pick(rng, pal), drum2: pick(rng, pal), knob: pick(rng, [0, 60, 120, 180, 240, 300]),
      num: i + 1, light: true, garment: true,
    });
  }
  return {
    load, machines,
    rail: RAIL_X.map((x, i) => ({ x, type: load.customer.garment, color: pal[i % pal.length], flip: false, gone: false })),
    bottles: [0, 1, 2, 3, 4, 5].map((i) => ({ x: 408 + i * 34, color: BODY[(i * 2 + load.index) % BODY.length], gone: false })),
    towels: [4, 5, 3], socks: 5, plant: true, basket: '#b5651d',
    posterArrow: 1, posterWord: 'WASH', clock: 7, price: 4, signWord: 'OPEN',
    detergent: [0, 1, 2, 3].map((i) => BODY[(i * 3 + 1) % BODY.length]),
  };
}
function cloneScene(s) { return JSON.parse(JSON.stringify({ ...s, load: undefined })); }

// Every slot a lie can live in, with its centre in panel coordinates.
// Centres are the click targets; radius is generous on purpose.
export function lieSlots(scene) {
  const slots = [];
  const add = (id, kind, x, y, r, apply, label, el) => slots.push({ id, kind, points: [{ x, y }], r, apply, label, els: [el || id] });
  scene.machines.forEach((m, i) => {
    add(`drum-colour-${i}`, 'COLOUR', m.x, m.y + 6, 40, (s) => { s.machines[i].drum = s.machines[i].drum === '#e63b2e' ? '#2e86ab' : '#e63b2e'; }, 'drum changed colour', `drum-${i}`);
    add(`drum-vanish-${i}`, 'VANISH', m.x, m.y + 6, 40, (s) => { s.machines[i].garment = false; }, 'the wash vanished', `drum-${i}`);
    add(`knob-turn-${i}`, 'TURN', m.x + 28, m.y - 46, 28, (s) => { s.machines[i].knob = (s.machines[i].knob + 150) % 360; }, 'dial turned', `knob-${i}`);
    add(`num-text-${i}`, 'TEXT', m.x - 46, m.y - 46, 30, (s) => { s.machines[i].num = s.machines[i].num === 8 ? 3 : 8; }, 'machine renumbered', `num-${i}`);
    add(`body-colour-${i}`, 'COLOUR', m.x - 44, m.y + 40, 34, (s) => { s.machines[i].body = s.machines[i].body === '#16324f' ? '#f2b705' : '#16324f'; }, 'machine repainted', `body-${i}`);
    add(`light-vanish-${i}`, 'VANISH', m.x + 52, m.y - 46, 26, (s) => { s.machines[i].light = false; }, 'ready light gone', `light-${i}`);
  });
  scene.rail.forEach((g, i) => {
    add(`rail-vanish-${i}`, 'VANISH', g.x, 112, 38, (s) => { s.rail[i].gone = true; }, 'garment vanished', `rail-${i}`);
    add(`rail-colour-${i}`, 'COLOUR', g.x, 112, 38, (s) => { s.rail[i].color = s.rail[i].color === '#e63b2e' ? '#2a9d8f' : '#e63b2e'; }, 'garment recoloured', `rail-${i}`);
    add(`rail-turn-${i}`, 'TURN', g.x, 112, 38, (s) => { s.rail[i].flip = !s.rail[i].flip; }, 'garment turned', `rail-${i}`);
    if (i < 5) slots.push({
      id: `rail-swap-${i}`, kind: 'SWAP', r: 38, label: 'neighbours swapped', els: [`rail-${i}`, `rail-${i + 1}`],
      points: [{ x: g.x, y: 112 }, { x: scene.rail[i + 1].x, y: 112 }],
      apply: (s) => { const t = s.rail[i].color; s.rail[i].color = s.rail[i + 1].color; s.rail[i + 1].color = t; },
    });
  });
  scene.bottles.forEach((b, i) => {
    add(`bottle-vanish-${i}`, 'VANISH', b.x, 462, 26, (s) => { s.bottles[i].gone = true; }, 'bottle vanished', `bottle-${i}`);
    add(`bottle-colour-${i}`, 'COLOUR', b.x, 462, 26, (s) => { s.bottles[i].color = s.bottles[i].color === '#f2b705' ? '#9b5de5' : '#f2b705'; }, 'bottle recoloured', `bottle-${i}`);
  });
  scene.towels.forEach((n, i) => {
    add(`towel-count-${i}`, 'COUNT', 66 + i * 74, 468, 36, (s) => { s.towels[i] += i % 2 ? -1 : 1; }, 'towel count changed', `towel-${i}`);
  });
  add('sock-count', 'COUNT', 316, 472, 38, (s) => { s.socks += 1; }, 'one sock too many');
  add('poster-turn', 'TURN', 352, 30, 30, (s) => { s.posterArrow = -s.posterArrow; }, 'poster arrow flipped', 'poster');
  add('poster-text', 'TEXT', 352, 30, 32, (s) => { s.posterWord = s.posterWord === 'WASH' ? 'DRY!' : 'WASH'; }, 'poster rewritten', 'poster');
  add('clock-text', 'TEXT', 556, 30, 30, (s) => { s.clock = s.clock === 7 ? 1 : 7; }, 'clock rewritten');
  add('price-text', 'TEXT', 466, 30, 32, (s) => { s.price = s.price === 4 ? 9 : 4; }, 'price rewritten');
  add('sign-text', 'TEXT', 50, 30, 36, (s) => { s.signWord = s.signWord === 'OPEN' ? 'SHUT' : 'OPEN'; }, 'sign rewritten');
  add('plant-vanish', 'VANISH', 566, 478, 34, (s) => { s.plant = false; }, 'plant vanished');
  add('basket-colour', 'COLOUR', 316, 492, 36, (s) => { s.basket = s.basket === '#2e86ab' ? '#b5651d' : '#2e86ab'; }, 'basket recoloured');
  scene.detergent.forEach((c, i) => {
    add(`detergent-colour-${i}`, 'COLOUR', MACHINE_X[i] - 38, 152, 26, (s) => { s.detergent[i] = s.detergent[i] === '#e63b2e' ? '#7fb069' : '#e63b2e'; }, 'detergent recoloured', `detergent-${i}`);
  });
  return slots;
}

// Pick a fair set: kinds unlocked for this load, centres >= 86px apart,
// no two lies on the same element. Deterministic in (load, seed).
export function buildLoad(load, seed) {
  const base = buildScene(load, hashSeed('scene', load.index));
  const rng = makeRng(seed);
  const slots = shuffle(rng, lieSlots(base).filter((s) => load.kinds.includes(s.kind)));
  // Round-robin by kind so the kind chips always have a spread to read.
  const order = ['COUNT', 'SWAP', 'TEXT', 'TURN', 'VANISH', 'COLOUR'].filter((k) => load.kinds.includes(k));
  const byKind = order.map((k) => slots.filter((s) => s.kind === k));
  const chosen = [];
  const farEnough = (slot) => slot.els.every((el) => chosen.every((c) => !c.els.includes(el))) &&
    slot.points.every((p) =>
      chosen.every((c) => c.points.every((q) => Math.hypot(p.x - q.x, p.y - q.y) >= 86)));
  let guard = 0;
  while (chosen.length < load.differences && guard++ < 400) {
    let progressed = false;
    for (const pool of byKind) {
      if (chosen.length >= load.differences) break;
      const idx = pool.findIndex(farEnough);
      if (idx >= 0) { chosen.push(pool.splice(idx, 1)[0]); progressed = true; }
    }
    if (!progressed) break;
  }
  const right = cloneScene(base); right.load = load;
  for (const lie of chosen) lie.apply(right);
  return { base, right, lies: chosen };
}
export function kindTotals(loads, seedFor) {
  const totals = Object.fromEntries(KINDS.map((k) => [k.id, 0]));
  for (const load of loads) for (const lie of buildLoad(load, seedFor(load)).lies) totals[lie.kind]++;
  return totals;
}
export function remainingKinds(lies, found) {
  const left = {};
  lies.forEach((lie, i) => { if (!found.has(i)) left[lie.kind] = (left[lie.kind] || 0) + 1; });
  return left;
}
