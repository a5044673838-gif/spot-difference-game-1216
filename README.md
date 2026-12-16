# spot-difference-game-1216

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/a5044673838-gif/spot-difference-game-1216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/a5044673838-gif/spot-difference-game-1216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

## Twin Conservatory

A spot-the-difference game set in a lush glasshouse, drawn entirely with
Canvas 2D code — no images, no network, no external fonts. Two near-identical
conservatories sit side by side under an arched glass roof: hanging vines and
lanterns, shelves of potted plants, big monstera leaves, a fountain with a
frog and a bird, butterflies, a birdcage, a wall clock, a tea table and a
watering can. The twin on the right quietly changes a handful of details.
Find them all before the clock runs out.

## How to play

- Click either picture where the two differ. A correct find rings the spot
  in green on **both** panels with a satisfying pop.
- The big counter up top always shows `FOUND n / total · m REMAINING`.
- Each find scores +100. A wrong click costs −25 points and −5 seconds and
  flashes a red X. Clearing a level pays a time bonus of 5 points per
  second left.
- You get 3 hints per level (a pulsing dashed ring, −50 points each).
- Differences are fair but sneaky: a bloom changes colour, a butterfly
  vanishes, the clock hands move, a lantern goes dark, an extra mushroom
  sprouts, the watering can disappears, a sign letter flips, and more.

## Levels

1. **Spring Morning** — 8 differences, 180 seconds
2. **Summer Noon** — 8 differences, 170 seconds
3. **Autumn Dusk** — 9 differences, 160 seconds
4. **Winter Moonlight** — 9 differences, 150 seconds

Each level repaints the glasshouse in its own palette and hides a fresh
set of changes.

## Controls

- Mouse / touch: click either panel
- Arrow keys or WASD: move the crosshair (shown on both panels)
- Enter or Space: mark at the crosshair
- H: hint · P or Esc: pause · R: restart · M: mute · N: next level
- 1–4: jump straight to a level

Sound effects are synthesized with WebAudio — no audio files.

## Run it

Open `game/index.html` in a browser, or serve it:

```sh
node serve.ts
# then open http://localhost:8080/
```

Build the entry dossier (copies `game/` and `screenshots/` to the output
directory and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshot states: `?shot=1` … `?shot=4` load that level with exactly three
differences already ringed, the rest still hiding, and the timer frozen at
2:14 — the four renders in `screenshots/`.
