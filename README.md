# Boat Sprint

A lightweight HTML Canvas boat racing game built for modern desktop and mobile browsers.

## Phase 1: Basic Boat Racing

The first playable phase includes:

- A responsive river racing canvas
- One player-controlled boat
- Automatic forward movement with boost and brake controls
- Left/right steering
- Keyboard and touch controls
- A visible start line and finish line
- A 45-second race timer
- Basic finish and timeout states

## Run locally

Serve the repository with any static web server. For example:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Controls

- `A` / `Left Arrow`: steer left
- `D` / `Right Arrow`: steer right
- `W` / `Up Arrow`: boost
- `S` / `Down Arrow`: brake
- `Enter` / `Space`: start or restart

Touch controls appear automatically on touch devices.

## Test

Run the engine tests with Node.js:

```bash
node --test test/game-core.test.js
```