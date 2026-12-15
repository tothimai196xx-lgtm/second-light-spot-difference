# second-light-spot-difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/tothimai196xx-lgtm/second-light-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/tothimai196xx-lgtm/second-light-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**SECOND LIGHT — Anchor the Drift.** A spot-the-difference campaign of **36 scenes** across
**6 chapters** (The Glasshouse, The Night Market, The Alpine Observatory, The Clocktower
Library, The Desert Caravan, The Coral Workshop) with **360 drifts to anchor**, **7 kinds of
drift**, and **32 hand-drawn canvas motifs** — about 62 motifs painted into every scene.

Every painting exists twice: the **Present** on the left, and the way it is **Remembered** on
the right. Memory drifts — things vanish, appear, change colour, move, grow or shrink, swap
places and mirror themselves. **Anchor the Drift** is the signature mechanic: each difference
you find anchors a fragment of the keeper's journal in the strip below the paintings and grows
a combo streak that multiplies your score (×2, ×3, ×4, ×5). A wrong click raises the **Fog**
over both paintings, breaks the combo and costs 5 seconds; anchoring a drift pushes the Fog
back. Limited **Echo Pulses** ring the quadrant hiding a drift, and holding **Z** (or holding
the mouse) opens a ×2.1 **Zoom Lens** over either painting.

## What's inside

- **36 scenes / 6 chapters**, each chapter with its own palette, backdrop painter and motif
  pool; scenes unlock in campaign order and award 1–3 stars.
- **360 differences** total (8–12 per scene), spread over **7 drift types**: vanished,
  appeared, recolored, moved, resized, swapped, mirrored.
- **32 procedural motif painters** (pines, lanterns, telescopes, teapots, boats, coral,
  windmills, snowmen…) layered over painted backdrops with sky gradients, distant
  silhouettes, textured ground and foreground framing — no image files, everything is code.
- **Anchor the Drift**: journal fragments per find, combo-streak scoring, rising Fog on
  mistakes, Echo Pulse quadrant hints, hold-to-zoom Lens.
- **Modes**: campaign with chapter map, Daily Drift (date-seeded), Endless Drift (reshuffled
  scenes forever), and 3 difficulties (Gentle / Standard / Archivist) trading time for hints.
- Timer, score, progress dots, numbered anchor rings mirrored on both paintings, pause,
  restart, synthesized WebAudio chimes that climb with your combo. Fully offline, no
  libraries, no network requests.

## How to play

Compare the two paintings and click **either** panel where they disagree. The big counter
shows how many drifts remain; anchored drifts get a numbered gold ring on both paintings.
Chain finds without a mistake to raise the combo multiplier. Spend an Echo Pulse when stuck,
and hold the Zoom Lens over busy corners before committing a click — wrong clicks feed the Fog.

| Input | Action |
| --- | --- |
| Mouse click | Anchor a drift (either painting) |
| Hold mouse / hold `Z` | Zoom Lens ×2.1 |
| `←↑↓→` / `WASD` | Move the keyboard reticle |
| `Tab` | Switch reticle between paintings |
| `Enter` / `Space` | Anchor at the reticle |
| `H` | Echo Pulse hint |
| `P` / `Esc` | Pause |
| `R` | Restart scene |

Deterministic screenshot staging is built in: `?shot=play|map|zoom|complete&seed=7`.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Hand-in build (copies `game/` + `screenshots/` out and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — menu/map, HUD, twin panels, journal strip, overlays
- `game/css/style.css` — glasshouse-at-dusk theme
- `game/js/data-scenes.js` — 6 chapters, 36 scenes, 360 drifts, journal fragments, difficulties
- `game/js/art-objects.js` — 32 hand-drawn motif painters
- `game/js/art-scenes.js` — backdrop painters, seeded layout, the 7 drift transforms
- `game/js/engine.js` — Anchor-the-Drift engine: input, combo, Fog, Echo Pulse, Zoom Lens, timer, stars
- `game/js/audio.js` — synthesized WebAudio (combo chime ladder, fog thud, hint ripple)
- `game/js/main.js` — campaign map, Daily/Endless modes, screenshot staging
- `main.ts` / `serve.ts` / `shots.json` — hand-in, local server, screenshot plan
- `vendor/makefun-game.ts` — vendored make.fun dossier library

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
