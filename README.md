[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![make.fun rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Auuuaa/best-spot-the-difference-game-20261216-0400-entry/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![make.fun reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Auuuaa/best-spot-the-difference-game-20261216-0400-entry/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

# The Midnight Bakery — Spot the Crumbs

Something changed after midnight. In six cosy, hand-painted bakery rooms, the
picture on the right is *almost* the picture on the left — a cherry turned
blue, a jar relabelled itself, Miso the cat fell asleep on her stool. Find
every difference before the morning bake.

A static, fully offline spot-the-difference game for desktop browsers. No
libraries, no image or audio assets, no network requests: every loaf, jar,
lamp and pigeon is painted procedurally on canvas, and every sound is
synthesized with WebAudio.

## The six rooms

1. **The Counter at Midnight** — glass display case, chalk menu, pendant
   lamps, a snowy window and Miso on her stool.
2. **The Pantry of a Hundred Jars** — three shelves of labelled jars, hanging
   herbs, a ladder, flour sacks and the old brass scale.
3. **The Oven Room** — the great brick oven with living flames, copper pots,
   cooling loaves and a wood pile.
4. **The Tea Salon** — teapot and cake stand by the fireplace, curtains,
   paintings and an armchair Miso has claimed.
5. **The Winter Market Stall** — striped awning, string lights, gingerbread,
   steaming cocoa and a snowman on duty.
6. **First Light Delivery** — dawn over the shopfront, a bicycle basket of
   baguettes, pigeons and the street lamp still lit.

Each room hides a pool of **14 possible changes**; every run deals a seeded
subset (7 on Casual, 10 on Baker, 12 on Master), so **Remix** reshuffles which
differences are on the tray. Changes are fair and readable: colours flip,
objects vanish or appear, counts change, labels rewrite themselves, the clock
leaps, the cat naps.

## How to play

- **Click either picture** to mark a difference. Found ones get a gold ring
  and a green tick on *both* panels, with a little story ("The cherry turned
  blue!") and a burst of crumbs.
- The big counter up top always shows how many differences remain, with
  progress pips underneath.
- **Wrong clicks** cost points, break your streak, and leave a red X.
- **Miso hint (H)** — the cat sniffs toward one remaining difference with a
  pulsing ring. Limited per run, and it costs score.
- **Magnifier** — hold **Shift** (or toggle **M**) for a 2× lens that follows
  the mouse, for the truly sneaky crumbs.
- Timer, score, streak combo and accuracy are tracked live; clearing a room
  earns stars and saves your best time/score per room and difficulty in
  `localStorage`.

## Controls

| Input | Action |
| --- | --- |
| Mouse click | Mark a difference in either panel |
| Arrows / WASD | Move the keyboard crosshair |
| Enter / Space | Mark at the crosshair |
| Tab | Switch crosshair to the other panel |
| H | Ask Miso for a hint |
| Shift (hold) / M | Magnifier lens |
| R | Remix — deal a fresh set |
| 1–6 | Jump to a room |
| P / Esc | Pause |

## Running it

Open `game/index.html` in a desktop browser, or serve the folder with any
static server. The entry hand-in program is `main.ts` (Node, standard library
only): it copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library in `vendor/`.

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are deterministic renders of the game itself via `?shot=1` …
`?shot=4` (see `shots.json`): fixed scene, fixed dealt set, some differences
already found, the rest still hiding.

## Layout

- `game/index.html`, `game/style.css` — page shell
- `game/src/main.js` — game state, input, HUD, overlays, particles
- `game/src/scenes.js` — the six rooms and their difference pools
- `game/src/paint.js` — painterly canvas helpers and bakery props
- `game/src/audio.js` — synthesized WebAudio sounds
- `game/src/rng.js` — seeded dealing

MIT licensed; see `LICENSE`.
