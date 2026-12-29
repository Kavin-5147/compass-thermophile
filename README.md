# Compass Thermopile

A 2D HTML5 Canvas platformer set in mysterious nautical cartographer sea-chart environments.

## Features
- **3 Playable Levels**: *Harbor of Cooling Embers*, *Azimuth Crossing*, and *Declination Spire*.
- **Controls**: Move with `A`/`D` or Arrow Keys, jump with `W`/`Up`/`Space`, aim the compass needle with the Mouse, ignite thermopiles with `E` or Click, and pause with `P`/`Esc`.
- **Core Mechanics**:
  - Cooling ember collectibles that build heat energy and score.
  - Interactive azimuth-needle thermopile machines that consume heat to open linked auxiliary doors.
  - High-friction ribbed brass decks and zero-friction glazed ice-chart platforms.
  - Periodic declination storms that push and damage the player.
  - Health, heat energy, score, level progression, pause, win, lose, and restart states.
  - Subtle procedural Web Audio sound effects and responsive layout.

## Running Locally
Serve the folder with any static HTTP server (required for ES modules) and open `index.html` in a modern browser:
```bash
npx serve .
```
Or use the VS Code Live Server extension.
