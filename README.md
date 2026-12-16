# Seven Stations of the Night Train

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Auuuaa/best-spot-the-difference-game-20261216-0400-entry/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Auuuaa/best-spot-the-difference-game-20261216-0400-entry/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

**Ninety-one differences hide between dusk and dawn.** Ride a lamplit night
train through seven hand-painted carriages and stations; at every stop the
night has quietly rearranged thirteen things — a moon changed shape, a
teapot changed colour, a snowman's carrot points the other way. Find them
all before the train leaves.

Entered in the make.fun bounty
[Make the best spot the difference game](https://make.fun/c/best-spot-the-difference-game-20261216-0400).

## The seven stations

1. **Berth No. 9 — Sleeper Cabin** · the cat conductor dreams of timetables
2. **The Dining Car at Midnight** · fox serves; owl judges the cake
3. **The Observatory Dome** · a mouse maps the midnight sky
4. **The Luggage Van** · every suitcase keeps a secret
5. **The Signal Box** · an owl keeps the midnight line safe
6. **Snowfall Platform** · penguin, bear, and the last train home
7. **Dawn at the Terminus** · home again, ninety-one differences later

Each station hides **13 fair differences** (91 in total): colour swaps,
missing and extra objects, changed counts, flipped signs and signals,
re-patterned pillows and spectacles — drawn into the scene, never pasted on.

## How to play

- **Click either picture** to mark a difference. Found differences ring
  green with a check badge on both panels; the counter shows how many remain.
- **Combo streaks** pay more: each consecutive find is worth 100 + 25 per
  combo step. A wrong click breaks the combo and costs 25 points and
  3 seconds.
- **The departure clock** counts down per station (5:00 down to 3:30 as the
  night deepens) and turns red under 30 seconds. Leftover time pays a bonus.
- **Hints** (3 per station, −60 points) whisper a poetic clue and pulse a
  gold ring around the hiding place.
- **The brass lens**: hold `L` or right-click to magnify either picture.
- Keys: `H` hint · `L` lens · `P` pause · `R` restart · `M` mute ·
  `Esc` station gallery. Finished stations earn a gold star in the gallery.

## Craft

- **All art is procedural canvas painting** — layered gradients, lamplight
  glows, grain and vignette, animal passengers drawn path by path. There are
  no image assets. Both panels paint from one deterministic seed, so the twin
  differs *only* where a planned difference says so.
- **All sound is synthesised WebAudio**: a bell that climbs the pentatonic
  ladder with your combo, a soft thud for wrong guesses, a harp gliss for
  hints, a two-tone whistle at dawn, and the clickety-clack of the rails
  under it all.
- **Zero dependencies, zero network.** Static files under `game/`; open
  `game/index.html` in desktop Chrome and play offline.

## Layout

- `game/index.html`, `game/style.css` — brass-and-midnight poster UI
- `game/src/rng.js` — deterministic seeds shared by both panels
- `game/src/paint.js` — the paintbox: sky, lamplight, furniture, props
- `game/src/critters.js` — the animal passengers
- `game/src/cars.js` — sleeper, dining, observatory, luggage scenes
- `game/src/stations.js` — signal box, snowy platform, dawn terminus
- `game/src/audio.js` — synthesised chimes and train ambience
- `game/src/main.js` — hunt logic: clicking, combo, lens, hints, gallery
- `main.ts` — hands `game/` + `screenshots/` in and writes the dossier
- `screenshots/` — four real renders of the game mid-hunt

MIT licensed. All aboard.
