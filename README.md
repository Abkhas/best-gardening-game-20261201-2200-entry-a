[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/competitions/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Abkhas/best-gardening-game-20261201-2200-entry-a/rank.svg)](https://make.fun/competitions/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Abkhas/best-gardening-game-20261201-2200-entry-a/reward.svg)](https://make.fun/competitions/best-gardening-game-20261201-2200)

# EMBERGARDEN — a golden-hour gardening game

A 3D garden on a walled hillside above a valley town. You are the gardener
restoring it through a 28-day spring. Low sun, long shadows, drifting pollen,
and twelve beds to tend by hand.

## The game

- **Till, plant, water, harvest.** Click a bed, pick a seed (1–5), water with
  the can (W), harvest when ready (H). Soil moisture carries between days:
  a bed you watered today is still damp tomorrow, a dry bed stalls its crop.
- **A real choice.** Fast carrots pay safe coins. Strawberries only pay if
  you water them twice before the **Spring Festival on Day 16**, when their
  price doubles. Tomatoes are the slow money, ripe on festival day. Sunflowers
  are ready right now.
- **The season ends.** Day 28, unharvested spring crops wither. End the day
  at the cottage door (E) for the summary, then a new morning.
- **Upgrades.** Sell at the market stall, buy seeds, grow the garden from
  Level 5 upward.

## How to play

Serve it locally and open it in desktop Chrome:

```sh
node serve.ts
```

Then open http://localhost:8080. Mouse: click beds and panels. Keys: 1–5
select a seed, W water, P plant, H harvest, E end the day, ←/→ move between
beds.

## Screenshots

Four staged shots from the same Day 14 save state (Spring Day 14/28,
1,248 coins, Garden Level 5, 12 beds, 10 of 12 watered):

1. `1-cover.jpg` — the gardener mid-water, spray and rainbow over the ready
   sunflowers at golden hour.
2. `2-water.jpg` — close on a dry carrot bed, moisture rising.
3. `3-harvest.jpg` — sunflowers picked, basket full, +86 coins.
4. `4-proof.jpg` — the Day 14 summary: 47 harvested, 1,248 coins, 12/12
   planted, 10/12 watered, festival next.

## Structure

- `game/src/config.js` — crops, prices, season clock, palette
- `game/src/save.js` — the shared Day 14 save state
- `game/src/soil.js` — moisture carry-over between days
- `game/src/plants.js` — four growth stages, one shape per crop
- `game/src/gardener.js` — gardener, watering can, spray and rainbow
- `game/src/render.js` — light, fog, camera, garden, valley
- `game/src/hud.js` — inventories, calendar, day summary
- `game/src/input.js` — mouse and keyboard play
- `game/src/shots.js` — the `?shot=` camera presets
- `game/src/main.js` — boot, loop, day end
- `game/vendor/three.min.js` — vendored Three.js

Original art, names and palette. No network requests: everything the game
loads is a file under `game/`.
