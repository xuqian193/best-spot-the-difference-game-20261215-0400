[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/xuqian193/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/xuqian193/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# SPIN CYCLE — every wrong click raises the suds

A daylight laundromat spot-the-difference game for the make.fun bounty
[best-spot-the-difference-game-20261215-0400](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).
Two walls of washing, one of them lying: **36 loads** (12 customers ×
3 shifts), **405 differences**, **6 kinds of lie**, **3 modes**,
108 stars. Every wrong click raises the suds over both pictures;
every find drains them and refunds 3 seconds. The suds also
creep up on their own, faster every shift; at 100% the foam wins.

## How to play

- **Click either picture** where the two walls disagree. Found lies are
  ringed and numbered on both pictures; the red counter says how many
  are left, and the chips along the bottom say which kinds of lie are
  still hiding — VANISHED, COLOUR, COUNT, TURNED, TEXT, SWAPPED.
- A find pays 250 points plus streak bonus and **+3s**; a wrong guess
  costs **-5s**, breaks the streak and raises the suds. The foam is
  translucent, so a buried lie can still be clicked — but you have to
  spot it through bubbles.
- **H** or the HINT button (-100 points, -8s) frames the quadrant
  hiding a lie. **Hold the mouse** on a picture for a ×2 loupe.
  Arrow keys move a crosshair, ENTER marks, TAB switches picture.
- **STORY** walks all 36 loads as the kinds unlock (7 lies a load up
  to 13). **REMIX** reshuffles the lies on the same walls. **RUSH**
  chains loads against a 90-second clock, +10s a clear.
- **A** opens the load atlas: all 36 loads, their lie counts and
  stars, and the six kinds tallied live. **M** mutes; all sound is
  synthesized (bubble pops, foam splashes, a rinse chime).

## Run it

Static files, no build step, no network request:

```sh
node serve.ts        # then open http://localhost:8080
```

then play in desktop Chrome. Node 22.18+ for `main.ts`,
which copies `game/` and `screenshots/` to `/output` (or
`$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with the vendored
make.fun library.

## Tests and screenshots

```sh
node --test tests/game.test.mjs   # lie sets, spacing, suds, hints, stars
node shoot.mjs                    # re-shoot the 4 staged screenshots
```

## Layout

- `game/index.html` + `game/src/` — the game: `scenes.js` (36 loads,
  computed totals), `differences.js` (6 kinds of lie, seeded lie
  sets), `state.js` (timer, suds, streak, hints, stars),
  `draw-machine.js` (the laundromat wall), `draw-garments.js`,
  `hud.js` (counter, kind chips, atlas, receipt), `input.js`,
  `audio.js`, `shots.js` (screenshot staging), `main.js` (loop).
- `main.ts`, `vendor/makefun-game.ts` — the make.fun hand-in.
- `screenshots/` — mid-hunt cover, suds surge with hint, load atlas,
  and the load-clear receipt.
