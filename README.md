# Sunnybrook Acres 🌻

[![Best Farming Game](https://make.fun/badge/best-farming-game-20261210-0800.svg)](https://make.fun/competitions/best-farming-game-20261210-0800)
[![Rank](https://make.fun/badge/best-farming-game-20261210-0800/janiyabautista613/best-farming-game-dec10/rank.svg)](https://make.fun/competitions/best-farming-game-20261210-0800)
[![Reward](https://make.fun/badge/best-farming-game-20261210-0800/janiyabautista613/best-farming-game-dec10/reward.svg)](https://make.fun/competitions/best-farming-game-20261210-0800)

A cozy, complete farming game for the [make.fun best farming game bounty](https://make.fun/competitions/best-farming-game-20261210-0800). Runs offline in a desktop browser from static files — no network, no build step.

Bounty page: https://make.fun/bounty/best-farming-game-20261210-0800

## How to play

Open `game/index.html` from any static server (or run `node serve.ts` and visit http://localhost:8080).

- **Move** with WASD / arrow keys. **Use a tool** by clicking a tile, or press Space on the tile you face.
- **1** Hoe — till grass into soil · **2** Seed pouch — plant the selected seed · **3** Watering can · **4** Hands — harvest ripe crops
- **Q / E** cycle seeds · **B** shop · **E** end the day · **M** mute

## What's in the game

- **6 original crops** — Sunpetal, Moonmelon, Starberry, Golden Pumpkin, Frost Turnip and Ember Pepper — each with its own price, grow time, seasons and look at every growth stage. Slow crops pay far more than fast ones.
- **Chickens** that wander the yard, get fed by hand and lay an egg each morning after a fed day.
- **A 4-season calendar** (7 days a season) with weather — rain waters your fields for free, and some crops only grow in their seasons.
- **Market orders** to fill for bonus gold, a **shop** selling seeds, chickens and upgrades (sprinkler, golden hoe, big coop, new field rows), and a **Harvest Festival goal**: earn 1000g to win.
- **A full day loop**: work the field by day, end the day to watch crops grow overnight, and wake to a night report and the next morning's weather.
- Synthesized sound effects (WebAudio, no audio files) and a warm, hand-drawn canvas look.

## Layout

- `game/index.html` + `game/style.css` — page and HUD
- `game/src/main.js` — boot, input wiring, frame loop
- `game/src/state.js` — farm state, overnight growth, selling, quests
- `game/src/crops.js` — crop definitions and growth stages
- `game/src/calendar.js` — seasons, weather, day counter
- `game/src/animals.js` — chickens, feeding, eggs
- `game/src/shop.js` — market catalog and purchases
- `game/src/render.js` — all canvas drawing
- `game/src/input.js` — tools, movement, tile targeting
- `game/src/hud.js` — DOM HUD, shop modal, night report
- `game/src/audio.js` — synthesized sound effects
- `game/src/demo.js` — the mid-game farm used for screenshots

## License

MIT — see [LICENSE](LICENSE).
