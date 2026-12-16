# Neon Harbor Night Market — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Auuuaa/best-spot-the-difference-game-20261216-0400-entry/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Auuuaa/best-spot-the-difference-game-20261216-0400-entry/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Rain is drumming on the awnings, neon signs are bleeding into the wet
pavement, and somewhere between the ramen steam and the harbour bells,
**104 differences** are hiding. Eight stalls, thirteen secrets each —
can you find them all before the last ferry leaves?

## How to play

Two near-identical pictures of a stall sit side by side. **Click either
picture** where they differ and the find is ringed on both, with a big
counter ticking down how many are left. A wrong tap costs 5 seconds and
breaks your combo; quick finds chain into combo multipliers and rising
chimes. Spend a limited stock of hints to make one hiding spot glimmer,
toggle the magnifier lens to inspect the clutter, and clear each stall
before its clock runs out to earn stars and unlock the next.

Keyboard hunting works too: arrow keys move the crosshair, Enter marks,
**H** hints, **L** toggles the lens, **1–8** jump between stalls,
**P** pauses, **R** restarts, **M** mutes the rain.

## The eight stalls

1. **Ramen Stall** — steam, bowls and a cat in a changing hat
2. **Lantern Alley** — paper moons, kites and a festival mask
3. **Fish Market** — crabs, shells and straight-off-the-boat colour swaps
4. **Arcade Pier** — pixel cabinets, prize tickets and a brass key
5. **Tea House** — teapots, moon tags and quiet green neon
6. **Umbrella Repair** — patterns that swap while the rain keeps falling
7. **Ferry Dock** — tickets, model sails and the last harbour bell
8. **Rooftop Shrine Market** — drums, wishes and the hardest hunt of the night

Differences are woven into the scene itself: lantern colours, sign-tag
letters, umbrella patterns, clock hands, kite-tail bow counts, ticket
numbers, critter hats and paper boats adrift in the puddles.

## Running it

The game is plain static files — serve `game/` with any static server and
open `index.html` in a desktop browser. No build step, no network, no
assets: every stall is painted in code and every sound is synthesised
with WebAudio. Progress (unlocks, stars, best score) is kept in
localStorage.

`node main.ts` hands the entry in: it copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` via the vendored
make.fun library.

## Source layout

- `game/src/levels.js` — the eight stall specs and their 104 differences
- `game/src/painters.js` — one painter per hunted object kind
- `game/src/scene.js` — renders a stall panel (skyline, awning, shelves, rain)
- `game/src/main.js` — game state, markers, lens, hint pulse, screenshot mode
- `game/src/hud.js` — remaining counter, timer bar, level rail
- `game/src/input.js` — pointer and keyboard hunting
- `game/src/audio.js` — synthesised chimes, buzzes and rain ambience

MIT licensed — see `LICENSE`.
