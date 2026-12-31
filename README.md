# Ember Crypt

A retro 16-bit pixel-art, top-down action roguelike set in a torch-lit dungeon.

**[Play it in your browser](https://amh-falizi.github.io/Ember-Crypt/)**
or [download the offline version](https://github.com/Amh-Falizi/Ember-Crypt/releases/latest)

![A knight fights a charging ram and a bat in a frozen room, a rogue fights a stone colossus in a mossy one, then a mage defeats the Frost Warden boss](docs/gameplay.gif)

## About

Fight through waves of enemies in procedurally arranged chambers, defeat elite
enemies and bosses, and stack upgrades with synergies to survive deeper runs.
Progress, unlocks, and high scores are saved locally, and a new seeded daily
run is available every day.

## Features

- **Action roguelike combat** — melee attacks, dashes, finishers, and combo
  tiers, plus a special move for each hero that is charged by fighting and grows with
  upgrades, among lava pools, spike traps, shifting blocks, and environmental
  hazards.
- **Vibration** — controllers and Android phones shake on heavy hits; it can be
  turned off in Options.
- **Two weapons per hero** — a warhammer, a katana, a flame staff and a crossbow
  join the first four weapons, each unlocked by a feat with that hero.
- **Builds and progression** — character classes, upgrade synergies, eight curses,
  relics won from bosses, merchant pedestals, and 21 feats that unlock classes,
  weapons and starting upgrades.
- **Trials** — eight harder levels for Standard runs. Each win opens the next one;
  their rules add up, and so does the score bonus.
- **My Runs** — your last 20 runs with what ended them and what you carried, plus
  the best solo run of each hero.
- **Surprise rooms** — a door marked ??? may hide a cursed chest, a trapped soul,
  a fight you only have to survive, your own shadow in a dark mirror, a gambler
  with a pair of dice, or a room with the lights out.
- **Bosses and a true ending** — five wardens guard the crypt and tougher
  enemies join from wave 10. Each warden holds an Ember stone, kept between runs.
  Win all five and the Ember Tyrant wakes from wave 20 on.
- **Daily runs and leaderboards** — seeded daily runs with daily and
  modifier-based high-score boards, plus saved solo-run progress.
- **Easy mode** — more hearts and softer hits, with its own high-score board.
- **Local couch co-op** — play with multiple local players on remappable
  keyboards and gamepads;
  unfinished runs are saved and can be resumed.
- **Play anywhere** — keyboard, gamepad, and on-screen touch controls;
  installable as a PWA; retro sound effects and a dark synth soundtrack.
- **Your progress is yours** — save everything to a file from Options → Data and
  load it on another device or in the offline version, or reset it to start over.
- **Offline and desktop builds** — play from a single standalone HTML file or
  build a Windows desktop app. See [PACKAGING.md](./PACKAGING.md).

## Controls

| Action | Keyboard | Gamepad |
| --- | --- | --- |
| Move | WASD / Arrow keys | Left stick / D-pad |
| Attack | Space / Z / J | A / X |
| Dash | Shift / X / K | B / RB |
| Aim (hold) | C / L | LB |
| Special move (when charged) | V / E / I | Y |
| Pause | Esc / P | Start |
| Restart (while paused) | R | |
| Toggle sound effects | M | |
| Toggle music | N | |

In menus, a gamepad moves with the stick or D-pad, confirms with A and goes back
with B. The game pauses by itself when its window loses focus.

Keys and gamepad buttons can be changed from the in-game options, both for
playing alone and for couch co-op.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS 4
- **Game engine:** Custom canvas engine (`src/game/`) with seeded RNG,
  progression saving, and per-mode high-score boards
- **Server:** Node.js + Express (`server.ts`)
- **Desktop:** Electron + electron-builder (optional, installed separately)

## Run Locally

```bash
npm install
npm run dev
```

Then open <http://localhost:3000> (set `PORT` to use a different port, or
`DISABLE_HMR=false npm run dev` to enable Vite hot reload locally).

## Build

```bash
npm run build          # production web build
npm run preview        # preview the production build
npm start              # serve the production build with Express (build first)
npm run build:standalone  # single-file offline build (see PACKAGING.md)
npm run dist:win       # Windows desktop builds (install electron + electron-builder first; see PACKAGING.md)
npm run lint           # type-check with tsc --noEmit
npm test               # run unit tests
```

## Deployment

Every push to `main` that passes the type-check, tests and build is published to
GitHub Pages by `.github/workflows/ci.yml`.

## License

Copyright (c) 2026 Amir Hossein Falizi. All rights reserved. See
[LICENSE](./LICENSE).

The font and libraries included in the game have their own licenses, listed in
[THIRD_PARTY_LICENSES.txt](./public/THIRD_PARTY_LICENSES.txt). Update that file
when adding a library or asset that ships with the game.
