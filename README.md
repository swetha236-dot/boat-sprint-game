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

## Phase 2: Improved Boat Physics

The movement model now adds:

- Smooth acceleration, deceleration, and boost response
- Minimum and maximum speed limits
- A brake-to-stop control
- Smooth steering response
- Lateral inertia and momentum after releasing a turn
- River-safe hull boundaries
- Animated boat bobbing and speed-responsive wake trails

## Phase 3: Water Current Mechanics

The river now adds:

- Animated, direction-aware flowing water
- Weak and strong current zones
- Different current strengths and directions
- Physical lateral current influence on the boat
- Opposite steering as a way to counteract currents
- Dashed orange/blue current indicators and directional arrows
- A live current-strength HUD readout

## Phase 4: Moving Gate System

The race now includes:

- Four horizontal moving gates with different speeds
- Oscillating gate openings that require timing
- Success detection for boats inside a moving opening
- A three-second time penalty for missed gates
- Gate clear/missed visual feedback
- Gate state and cleared-gate HUD tracking

## Phase 5: Obstacle System

The river now includes:

- Floating logs, rocks, buoys, and barriers
- Static and moving obstacle placements
- A narrow two-barrier river passage
- Moving obstacle trajectories
- Hull collision detection
- One-time collision time penalties and speed loss
- Yellow warning markers for upcoming dangerous obstacles
- Obstacle hit tracking and visual collision feedback

## Phase 6: Advanced Collision Mechanics

The collision model now adds:

- Hull-accurate boat-to-obstacle collision checks
- Riverbank collision detection
- Moving gate-bar collision checks
- Boat health and damage
- Temporary post-hit recovery and collision cooldown
- Repeated-hit prevention
- Reduced speed after collisions
- Collision pulse animations
- Web Audio collision sound effects

## Phase 7: Checkpoints and Race Progress

The race now includes:

- Three ordered required checkpoints
- Sequential checkpoint activation
- Skip prevention
- Checkpoint activation animation
- Four-second checkpoint time bonuses
- Checkpoint progress HUD
- Finish-line validation requiring every checkpoint
- Invalid-finish feedback

## Phase 8: Scoring and Reward System

The race now includes:

- Gate-crossing score awards
- Collectible reward pickups
- Distance-based score calculation
- Remaining-time bonuses
- Finish bonuses
- Collision score penalties
- Final race score calculation
- Animated score feedback
- Persistent personal best scores via localStorage

## Phase 9: Collectibles and Power-ups

The race now includes:

- Coins placed along the river
- Speed boost power-ups
- Current resistance power-ups
- Animated coin and power-up collectibles
- Collection detection and one-time pickup tracking
- Active power-up duration and cooldown timing
- A live power-up status HUD
- Speed boost movement effects
- Reduced current influence while resistance is active

## Phase 10: Multiple Racing Levels

The race now includes:

- Five distinct racing levels
- Progressive current strength and complexity
- Different river widths and layouts
- Level-specific obstacle and gate placements
- More complex gates on later levels
- Level-specific objectives
- Sequential level unlocking
- Completed-level persistence via localStorage
- A level selection interface

## Phase 11: Different Boat Types

The race now includes:

- Five visually distinct boat designs
- Different top speeds and acceleration values
- Distinct handling and turning characteristics
- Boat-specific colors and accents
- A pre-race boat selection interface
- Sequential boat unlocking
- Completed-level-based boat unlock persistence

## Phase 12: Opponent Racing System

The race now includes:

- Three AI-controlled racing boats
- Easy, medium, and hard opponent difficulties
- Gate/checkpoint waypoint navigation
- Current-aware opponent movement
- Obstacle avoidance behavior
- Opponent gate passage tracking
- Live race-position HUD
- Final race ranking calculation

## Phase 13: Game Modes

The race now includes:

- Normal Race mode with AI opponents
- Solo Time Trial mode
- Checkpoint Challenge mode
- Coin Collection mode
- Survival mode
- Mode-specific timers and objectives
- Mode selection interface

## Phase 14: Main Menu and Complete UI Enhancement

The interface now includes:

- A polished animated main menu and game logo
- Level, boat, and game-mode selection
- Enhanced responsive in-game HUD
- Pause/resume menu
- Persistent settings menu
- High-score screen
- Game instructions screen
- Animated menu and HUD feedback

## Phase 15: Sound and Visual Effects

The game now includes:

- Procedural boat engine sound
- Water splash and movement trail effects
- Collision sound effects
- Coin and gate activation sounds
- Background music loop
- Canvas water particles
- Speed boost visual trails
- Screen transitions
- Victory and defeat animations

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