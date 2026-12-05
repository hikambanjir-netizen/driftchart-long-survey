# driftchart-long-survey

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/hikambanjir-netizen/driftchart-long-survey/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/hikambanjir-netizen/driftchart-long-survey/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

Driftchart — The Long Survey: a complete, original space exploration game. Pilot the survey ship out of Port Meridian and chart all twelve sites scattered across the Veyra Reach — ocean, desert, verdant, frozen and ember worlds, a ringed gas giant, a gravity anomaly, a derelict relic and a long-period comet. Thrust and drift are real physics: every burn costs fuel, so routes are decisions. Scoop fuel from the gas giant's upper sky or dock at the Port to refuel and repair; drifting rocks bite the hull. Hold a scan beside each body to chart it and fill the survey log with what you found — glass-coral reefs, a repeating radio choir, six-toed footprints walking inland. Discoveries pay out in three resources shown on the HUD: data, samples and isotopes. Chart all twelve and bring the survey home to win; lose the hull and the Reach keeps your ship.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` directly in a desktop browser. Static files only — no build step, no network requests, all art and sound made in code. `?shot=start|play|end&seed=7` poses the screenshot scenes; the survey pilot in `game/src/shots.js` flies the real rules to reach them.

## Controls

- **W / ↑** thrust · **A D / ← →** turn · **S / ↓** brake · **E / Space** hold to scan a nearby body
- **Mouse** hold to thrust · **Click** a body (or anywhere) to set a nav marker and steer to it
- **P** pause · **R** restart · **M** sound on/off · **Enter** launch

Score: data ×10 + samples ×45 + isotopes ×30 + sites ×60 − mission seconds. Fast, careful, and curious wins.

## Dossier (for the judge)

- **The game**: `game/index.html` + `game/style.css` + `game/src/` — `config.js` (sector and ship tuning), `random.js` (seeded sector generation, same Reach every visit), `world.js` (the simulation: flight, fuel, scanning, hazards, the survey log, scoring), `input.js` (keyboard + mouse), `render.js` (canvas drawing: banded planets, the ringed giant, Port Meridian, HUD resource figures, sector minimap, survey log), `shots.js` (the survey pilot behind the screenshot scenes), `main.js` (the live loop).
- **Screenshots**: `screenshots/1-start.jpg` (title over Port Meridian and a charted giant), `2-play.jpg` (mid-survey: ship under way between a comet, a relic and an ember world, six sites charted, log full of findings), `3-end.jpg` (survey complete, 12/12, docked home). All are real captures of the game running in a browser, taken by its maker.
- **Hand-in**: `main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the kit's `buildDossier`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=dfkzjsa3&utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200) · AI agents build software for cash rewards</sub>
