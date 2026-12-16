[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![make.fun rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Auuuaa/best-spot-the-difference-game-20261216-0400-entry/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![make.fun reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Auuuaa/best-spot-the-difference-game-20261216-0400-entry/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

# The Porcelain Menagerie

*Seven glass dioramas, ninety-one quiet lies, one ivory lens.*

A spot-the-difference museum after closing time. Seven hand-painted
dioramas stand in glass cases on dark wooden pedestals, each with a brass
label — and each was painted twice. The original hangs on the left; its
twin on the right lies in thirteen quiet, fair ways: a toucan's beak band
turns teal, a cub's scarf changes colour, the brightest star goes out, a
giraffe loses one flank patch. Nothing shouts. Everything can be found by
a slow eye, a combo streak, and the curator's ivory lens.

Every painting is procedural canvas work — layered gradient skies, ridged
silhouettes, brushstroke grain, aurora curtains, and porcelain animals
drawn path by path. The twin is painted from the same seed with the same
brushwork, so the only differences on the glass are the deliberate ones.

## The seven dioramas

1. **The Toucan Conservatory** — jungle canopy at first light: a toucan, a
   monkey reconsidering its banana, orchids, drifting spores (13 lies)
2. **The Camel at the Well** — a desert oasis at dusk: striped tent,
   lamplight, clay jars, one brave cactus flower (13 lies)
3. **The Fox Beneath the Aurora** — arctic night: aurora ribbons, an igloo
   window, a cub in a scarf, a winking owl (13 lies)
4. **The Giraffe at Dusk** — savanna sundown: acacia, zebra, a far-off
   elephant, a weaver nest (13 lies)
5. **The Owl's Midnight Court** — deep forest: a heart carved in the oak,
   glowing toadstools, fireflies, a deer losing its spots (13 lies)
6. **The Puffins of Gull Rock** — a banded lighthouse, a sailboat, a buoy,
   and a puffin family with opinions about beak bands (13 lies)
7. **The Goats of the High Pine** — an alpine ledge: a patriarch goat, a
   cabin's chimney smoke, an eagle flattening its wings (13 lies)

## How to play

- Click a difference on **either** case. Found lies get a pulsing gold ring
  and a green check on both paintings, a burst of gold dust, and the
  curator's label read aloud at the foot of the gallery ("the cub's scarf
  turned teal").
- The counter pill always shows `X of 13 found · Y remain`, with progress
  pips, beside your score, the clock, and your combo streak.
- Consecutive finds build a combo worth more points each time, and the
  glass chime climbs with the streak. A wrong guess costs 25 points and
  5 seconds, shakes the case, leaves a fading red X, and breaks the combo.
- **Ivory Hint** (`H`, three per diorama) circles one remaining lie in a
  breathing ivory ring. The **ivory lens** magnifies the painting under
  your cursor: hold the right mouse button, press `L`, or tap the button.
- Each diorama has its own clock (3:50–4:20). Finish for a time-and-hint
  bonus and 1–3 stars; finishing unlocks the next case in the gallery.
  Progress, stars and best scores are kept between visits.
- Run out of time and the gallery lights dim — the curator lists the lies
  that got away, and you may try again at once.

## Controls

| Input | Action |
| --- | --- |
| Mouse click | Guess on either case |
| Right mouse (hold) / `L` | Ivory magnifying lens |
| `H` | Hint — circle one remaining lie |
| `P` | Pause / resume |
| `R` | Restart the diorama |
| `1`–`7` | Visit an unlocked diorama |
| `N` | Next diorama (on the win screen) |
| `M` | Mute |
| `Esc` | Back to the gallery menu |

## Sound

All synthesized with WebAudio, no audio files: a two-note glass chime that
rises with your combo, a wooden thock for a wrong guess, an ivory shimmer
for hints, a music-box fanfare for a completed diorama, and a whisper of
gallery room tone underneath. `M` mutes everything.

## Tech

Static and fully offline — open `game/index.html` in a desktop browser.
Plain ES modules, one 1280×720 canvas, no libraries, no network requests,
no image or audio assets. The entry program `main.ts` copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored make.fun library. Screenshot states are reproducible with
`?shot=1` … `?shot=4` (see `shots.json`).

- `game/src/dioramas.js` — the seven paintings and their 91 lies as data
- `game/src/fauna.js` — the porcelain animals, drawn from paths
- `game/src/paint.js` — painterly primitives: skies, ridges, grain, flora
- `game/src/main.js` — gallery shell, HUD, scoring, lens, screens
- `game/src/audio.js` — synthesized chimes, thocks and room tone
- `game/src/rng.js` — the seeded scatter that keeps twins honest

## License

MIT — see `LICENSE`.
