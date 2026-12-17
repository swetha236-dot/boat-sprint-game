(function (root, factory) {
  const api = factory();

  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }

  root.BoatSprintCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const CONFIG = Object.freeze({
    canvasWidth: 960,
    canvasHeight: 540,
    trackLeft: 180,
    trackRight: 780,
    startWorldY: 0,
    finishWorldY: -6800,
    raceTime: 45,
    minSpeed: 0,
    baseSpeed: 220,
    boostSpeed: 300,
    brakeSpeed: 0,
    speedAcceleration: 115,
    speedDeceleration: 90,
    boostAcceleration: 155,
    brakeDeceleration: 210,
    maxLateralSpeed: 230,
    lateralAcceleration: 470,
    lateralDeceleration: 285,
    turnResponse: 7,
    boatRadius: 28,
    obstaclePenalty: 2,
    collisionSpeed: 95,
    maxHealth: 100,
    collisionCooldown: 0.8,
    recoveryDuration: 1.2,
    obstacleDamage: 10,
    bankDamage: 8,
    gateDamage: 15,
    checkpointBonus: 4,
    checkpointRadius: 58,
    gatePoints: 250,
    rewardPoints: 100,
    collisionScorePenalty: 150,
    distancePointsPerPercent: 10,
    timeBonusPerSecond: 30,
    finishBonus: 1000,
    coinPoints: 25,
    powerUpDuration: 5,
    powerUpCooldown: 8,
    powerUpBoostSpeed: 360,
    currentResistanceMultiplier: 0.25,
    coins: Object.freeze([
      Object.freeze({ id: "coin-1", worldY: -450, center: 390, radius: 16 }),
      Object.freeze({ id: "coin-2", worldY: -900, center: 590, radius: 16 }),
      Object.freeze({ id: "coin-3", worldY: -1350, center: 360, radius: 16 }),
      Object.freeze({ id: "coin-4", worldY: -2200, center: 620, radius: 16 }),
      Object.freeze({ id: "coin-5", worldY: -2850, center: 410, radius: 16 }),
      Object.freeze({ id: "coin-6", worldY: -3750, center: 590, radius: 16 }),
      Object.freeze({ id: "coin-7", worldY: -4600, center: 350, radius: 16 }),
      Object.freeze({ id: "coin-8", worldY: -5700, center: 610, radius: 16 }),
    ]),
    powerUps: Object.freeze([
      Object.freeze({
        id: "speed-1",
        type: "speedBoost",
        worldY: -1720,
        center: 560,
        radius: 24,
      }),
      Object.freeze({
        id: "resistance-1",
        type: "currentResistance",
        worldY: -3180,
        center: 390,
        radius: 24,
      }),
      Object.freeze({
        id: "speed-2",
        type: "speedBoost",
        worldY: -5220,
        center: 380,
        radius: 24,
      }),
      Object.freeze({
        id: "resistance-2",
        type: "currentResistance",
        worldY: -6080,
        center: 590,
        radius: 24,
      }),
    ]),
    rewards: Object.freeze([
      Object.freeze({ id: "reward-1", worldY: -780, center: 560, radius: 20 }),
      Object.freeze({ id: "reward-2", worldY: -1850, center: 380, radius: 20 }),
      Object.freeze({ id: "reward-3", worldY: -3650, center: 610, radius: 20 }),
      Object.freeze({ id: "reward-4", worldY: -4750, center: 410, radius: 20 }),
      Object.freeze({ id: "reward-5", worldY: -5950, center: 550, radius: 20 }),
    ]),
    checkpoints: Object.freeze([
      Object.freeze({ id: "checkpoint-1", worldY: -1600, center: 480 }),
      Object.freeze({ id: "checkpoint-2", worldY: -3300, center: 480 }),
      Object.freeze({ id: "checkpoint-3", worldY: -5100, center: 480 }),
    ]),
    obstacles: Object.freeze([
      Object.freeze({
        id: "log-1",
        type: "log",
        worldY: -620,
        center: 335,
        radius: 30,
        motion: "static",
      }),
      Object.freeze({
        id: "rock-1",
        type: "rock",
        worldY: -1650,
        center: 625,
        radius: 34,
        motion: "static",
      }),
      Object.freeze({
        id: "buoy-1",
        type: "buoy",
        worldY: -3050,
        center: 480,
        amplitude: 130,
        speed: 1.2,
        phase: 0.4,
        radius: 24,
        motion: "moving",
      }),
      Object.freeze({
        id: "barrier-1",
        type: "barrier",
        worldY: -4450,
        center: 320,
        width: 155,
        height: 38,
        motion: "static",
      }),
      Object.freeze({
        id: "barrier-2",
        type: "barrier",
        worldY: -4900,
        center: 620,
        amplitude: 135,
        speed: 1.6,
        phase: 1.8,
        width: 150,
        height: 38,
        motion: "moving",
      }),
      Object.freeze({
        id: "passage-left",
        type: "barrier",
        worldY: -6250,
        center: 300,
        width: 180,
        height: 42,
        motion: "static",
        passageId: "narrow-passage",
      }),
      Object.freeze({
        id: "passage-right",
        type: "barrier",
        worldY: -6250,
        center: 660,
        width: 180,
        height: 42,
        motion: "static",
        passageId: "narrow-passage",
      }),
    ]),
    gateMissPenalty: 3,
    gates: Object.freeze([
      Object.freeze({
        id: "gate-1",
        worldY: -1150,
        center: 480,
        amplitude: 120,
        speed: 0.9,
        phase: 0,
        openingWidth: 170,
        openCloseSpeed: 2,
        openCloseAmplitude: 10,
      }),
      Object.freeze({
        id: "gate-2",
        worldY: -2550,
        center: 480,
        amplitude: 145,
        speed: 1.35,
        phase: 1.4,
        openingWidth: 160,
        openCloseSpeed: 2.5,
        openCloseAmplitude: 12,
      }),
      Object.freeze({
        id: "gate-3",
        worldY: -3950,
        center: 480,
        amplitude: 165,
        speed: 1.8,
        phase: 2.8,
        openingWidth: 150,
        openCloseSpeed: 3.1,
        openCloseAmplitude: 14,
      }),
      Object.freeze({
        id: "gate-4",
        worldY: -5450,
        center: 480,
        amplitude: 185,
        speed: 2.25,
        phase: 4.2,
        openingWidth: 140,
        openCloseSpeed: 3.7,
        openCloseAmplitude: 16,
      }),
    ]),
    currents: Object.freeze([
      Object.freeze({ fromY: -850, toY: -1450, direction: 1, strength: 55, type: "weak" }),
      Object.freeze({ fromY: -2050, toY: -2750, direction: -1, strength: 125, type: "strong" }),
      Object.freeze({ fromY: -3400, toY: -4100, direction: -1, strength: 70, type: "weak" }),
      Object.freeze({ fromY: -5000, toY: -5800, direction: 1, strength: 140, type: "strong" }),
    ]),
  });

  const BOATS = Object.freeze([
    Object.freeze({
      id: "sprinter",
      name: "River Sprinter",
      design: "balanced",
      description: "Balanced speed and handling.",
      unlockLevel: null,
      baseSpeed: CONFIG.baseSpeed,
      boostSpeed: CONFIG.boostSpeed,
      acceleration: CONFIG.speedAcceleration,
      boostAcceleration: CONFIG.boostAcceleration,
      maxLateralSpeed: CONFIG.maxLateralSpeed,
      lateralAcceleration: CONFIG.lateralAcceleration,
      lateralDeceleration: CONFIG.lateralDeceleration,
      turnResponse: CONFIG.turnResponse,
      color: "#f97316",
      accent: "#fde68a",
    }),
    Object.freeze({
      id: "swift",
      name: "Swift Arrow",
      design: "speed",
      description: "Fastest boat with lighter handling.",
      unlockLevel: "level-2",
      baseSpeed: 235,
      boostSpeed: 325,
      acceleration: 135,
      boostAcceleration: 175,
      maxLateralSpeed: 210,
      lateralAcceleration: 425,
      lateralDeceleration: 250,
      turnResponse: 6,
      color: "#38bdf8",
      accent: "#e0f2fe",
    }),
    Object.freeze({
      id: "charger",
      name: "Current Charger",
      design: "acceleration",
      description: "Rapid acceleration with strong braking.",
      unlockLevel: "level-3",
      baseSpeed: 215,
      boostSpeed: 310,
      acceleration: 165,
      boostAcceleration: 210,
      maxLateralSpeed: 225,
      lateralAcceleration: 500,
      lateralDeceleration: 330,
      turnResponse: 7.5,
      color: "#a855f7",
      accent: "#e9d5ff",
    }),
    Object.freeze({
      id: "drifter",
      name: "Precision Drifter",
      design: "handling",
      description: "Excellent turning and momentum control.",
      unlockLevel: "level-4",
      baseSpeed: 205,
      boostSpeed: 295,
      acceleration: 110,
      boostAcceleration: 150,
      maxLateralSpeed: 260,
      lateralAcceleration: 560,
      lateralDeceleration: 355,
      turnResponse: 9,
      color: "#22c55e",
      accent: "#bbf7d0",
    }),
    Object.freeze({
      id: "legend",
      name: "Legend Hull",
      design: "elite",
      description: "Elite speed, acceleration, and handling.",
      unlockLevel: "level-5",
      baseSpeed: 245,
      boostSpeed: 345,
      acceleration: 155,
      boostAcceleration: 205,
      maxLateralSpeed: 270,
      lateralAcceleration: 590,
      lateralDeceleration: 375,
      turnResponse: 9.5,
      color: "#facc15",
      accent: "#fef3c7",
    }),
  ]);

  const OPPONENT_DIFFICULTIES = Object.freeze([
    Object.freeze({
      id: "easy",
      name: "Easy",
      speedMultiplier: 0.82,
      steeringSkill: 0.65,
      avoidanceRange: 130,
    }),
    Object.freeze({
      id: "medium",
      name: "Medium",
      speedMultiplier: 0.94,
      steeringSkill: 0.82,
      avoidanceRange: 170,
    }),
    Object.freeze({
      id: "hard",
      name: "Hard",
      speedMultiplier: 1.08,
      steeringSkill: 1,
      avoidanceRange: 220,
    }),
  ]);

  const GAME_MODES = Object.freeze([
    Object.freeze({
      id: "normal",
      name: "Normal Race",
      description: "Race opponents and complete all checkpoints.",
      opponentCount: 3,
      timeBonus: 0,
      requiresCheckpoints: true,
      objective: "Complete the race and all checkpoints",
    }),
    Object.freeze({
      id: "time-trial",
      name: "Time Trial",
      description: "Finish as quickly as possible without rivals.",
      opponentCount: 0,
      timeBonus: -5,
      requiresCheckpoints: false,
      objective: "Finish the track in the shortest time",
    }),
    Object.freeze({
      id: "checkpoint-challenge",
      name: "Checkpoint Challenge",
      description: "Clear every checkpoint with a longer timer.",
      opponentCount: 0,
      timeBonus: 10,
      requiresCheckpoints: true,
      objective: "Clear every checkpoint",
    }),
    Object.freeze({
      id: "coin-collection",
      name: "Coin Collection",
      description: "Collect six coins before crossing the finish.",
      opponentCount: 0,
      timeBonus: 5,
      requiresCheckpoints: false,
      targetCoins: 6,
      objective: "Collect 6 coins and finish",
    }),
    Object.freeze({
      id: "survival",
      name: "Survival",
      description: "Reach the finish while keeping the boat alive.",
      opponentCount: 0,
      timeBonus: 10,
      requiresCheckpoints: false,
      objective: "Survive to the finish",
    }),
  ]);

  function createGate(id, worldY, center, amplitude, speed, phase, width) {
    return Object.freeze({
      id,
      worldY,
      center,
      amplitude,
      speed,
      phase,
      openingWidth: width,
      openCloseSpeed: 2 + speed * 0.55,
      openCloseAmplitude: Math.max(8, width * 0.07),
    });
  }

  function getBoat(boatId) {
    return BOATS.find((boat) => boat.id === boatId) || BOATS[0];
  }

  function isBoatUnlocked(boatId, completedLevels) {
    const boat = getBoat(boatId);
    if (!boat.unlockLevel) {
      return true;
    }
    return (
      Array.isArray(completedLevels) &&
      completedLevels.includes(boat.unlockLevel)
    );
  }

  function createLevel(
    id,
    name,
    layout,
    description,
    trackLeft,
    trackRight,
    currentMultiplier,
    gateCount,
    gateSpeedMultiplier,
    centerOffset,
    objective,
  ) {
    const gateWorldYs = [-1050, -2200, -3500, -4800, -5850, -6400];
    const gates = gateWorldYs.slice(0, gateCount).map((worldY, index) =>
      createGate(
        `${id}-gate-${index + 1}`,
        worldY,
        480 + (index % 2 === 0 ? centerOffset : -centerOffset),
        95 + index * 18,
        (0.9 + index * 0.28) * gateSpeedMultiplier,
        index * 1.15,
        Math.max(120, 170 - index * 7),
      ),
    );

    return Object.freeze({
      id,
      name,
      layout,
      description,
      trackLeft,
      trackRight,
      finishWorldY: CONFIG.finishWorldY,
      raceTime: CONFIG.raceTime + (Number(id.slice(-1)) - 1) * 2,
      objective: Object.freeze(objective),
      currents: Object.freeze(
        CONFIG.currents.map((current, index) =>
          Object.freeze({
            ...current,
            direction: index % 2 === 0 ? current.direction : -current.direction,
            strength: Math.round(current.strength * currentMultiplier),
          }),
        ),
      ),
      gates: Object.freeze(gates),
      obstacles: Object.freeze(
        CONFIG.obstacles.map((obstacle, index) =>
          Object.freeze({
            ...obstacle,
            id: `${id}-${obstacle.id}`,
            center:
              obstacle.center +
              (index % 2 === 0 ? centerOffset : -centerOffset),
          }),
        ),
      ),
      checkpoints: Object.freeze(
        CONFIG.checkpoints.map((checkpoint, index) =>
          Object.freeze({
            ...checkpoint,
            id: `${id}-${checkpoint.id}`,
            center:
              checkpoint.center +
              (index % 2 === 0 ? centerOffset : -centerOffset),
          }),
        ),
      ),
      coins: Object.freeze(
        CONFIG.coins.map((coin, index) =>
          Object.freeze({
            ...coin,
            id: `${id}-${coin.id}`,
            center:
              coin.center +
              (index % 2 === 0 ? centerOffset : -centerOffset),
          }),
        ),
      ),
      powerUps: Object.freeze(
        CONFIG.powerUps.map((powerUp, index) =>
          Object.freeze({
            ...powerUp,
            id: `${id}-${powerUp.id}`,
            center:
              powerUp.center +
              (index % 2 === 0 ? centerOffset : -centerOffset),
          }),
        ),
      ),
      rewards: Object.freeze(
        CONFIG.rewards.map((reward, index) =>
          Object.freeze({
            ...reward,
            id: `${id}-${reward.id}`,
            center:
              reward.center +
              (index % 2 === 0 ? centerOffset : -centerOffset),
          }),
        ),
      ),
    });
  }

  const LEVELS = Object.freeze([
    Object.freeze({
      id: "level-1",
      name: "Clear Current",
      layout: "Wide river",
      description: "Learn the river and clear every checkpoint.",
      trackLeft: CONFIG.trackLeft,
      trackRight: CONFIG.trackRight,
      finishWorldY: CONFIG.finishWorldY,
      raceTime: CONFIG.raceTime,
      objective: Object.freeze({
        type: "checkpoints",
        target: CONFIG.checkpoints.length,
        text: "Clear all 3 checkpoints",
      }),
      currents: CONFIG.currents,
      gates: CONFIG.gates,
      obstacles: CONFIG.obstacles,
      checkpoints: CONFIG.checkpoints,
      coins: CONFIG.coins,
      powerUps: CONFIG.powerUps,
      rewards: CONFIG.rewards,
    }),
    createLevel(
      "level-2",
      "Coin Current",
      "Winding channel",
      "A narrower route with stronger currents and coin collection.",
      160,
      800,
      1.25,
      4,
      1.15,
      70,
      Object.freeze({ type: "coins", target: 5, text: "Collect 5 coins" }),
    ),
    createLevel(
      "level-3",
      "Gate Rush",
      "Twin bends",
      "Five faster gates demand precise timing.",
      190,
      770,
      1.45,
      5,
      1.35,
      -65,
      Object.freeze({ type: "gates", target: 3, text: "Clear 3 gates" }),
    ),
    createLevel(
      "level-4",
      "Hazard Run",
      "Narrow rapids",
      "A tight river with heavy obstacles and limited collision tolerance.",
      220,
      740,
      1.7,
      5,
      1.55,
      95,
      Object.freeze({ type: "hits", target: 2, text: "Take no more than 2 hits" }),
    ),
    createLevel(
      "level-5",
      "Sprint Master",
      "Expert canyon",
      "The fastest, tightest course with a combined objective.",
      240,
      720,
      2,
      6,
      1.8,
      -90,
      Object.freeze({
        type: "combined",
        target: Object.freeze({ gates: 5, coins: 6 }),
        text: "Clear 5 gates and collect 6 coins",
      }),
    ),
  ]);

  function getLevel(levelId) {
    return (
      LEVELS.find((level) => level.id === levelId) ||
      LEVELS[0]
    );
  }

  function isLevelUnlocked(levelId, completedLevels) {
    const levelIndex = LEVELS.findIndex((level) => level.id === levelId);
    if (levelIndex <= 0) {
      return true;
    }
    const previousLevel = LEVELS[levelIndex - 1];
    return (
      Array.isArray(completedLevels) &&
      completedLevels.includes(previousLevel.id)
    );
  }

  function getMode(modeId) {
    return GAME_MODES.find((mode) => mode.id === modeId) || GAME_MODES[0];
  }

  function isObjectiveComplete(state, level, modeId) {
    const mode = getMode(modeId || state.modeId);
    if (mode.id === "time-trial") {
      return true;
    }
    if (mode.id === "checkpoint-challenge") {
      return state.checkpoints.length >= level.checkpoints.length;
    }
    if (mode.id === "coin-collection") {
      return Object.keys(state.coinsCollected).length >= mode.targetCoins;
    }
    if (mode.id === "survival") {
      return state.health > 0;
    }

    const objective = level.objective;
    const clearedGates = Object.values(state.gateResults).filter(
      (result) => result === "success",
    ).length;
    const collectedCoins = Object.keys(state.coinsCollected).length;
    const hitCount = Object.keys(state.obstacleHits).length;

    if (objective.type === "checkpoints") {
      return state.checkpoints.length >= objective.target;
    }
    if (objective.type === "coins") {
      return collectedCoins >= objective.target;
    }
    if (objective.type === "gates") {
      return clearedGates >= objective.target;
    }
    if (objective.type === "hits") {
      return hitCount <= objective.target;
    }
    if (objective.type === "combined") {
      return (
        clearedGates >= objective.target.gates &&
        collectedCoins >= objective.target.coins
      );
    }
    return true;
  }

  function clamp(value, minimum, maximum) {
    return Math.min(maximum, Math.max(minimum, value));
  }

  function createInitialState(levelId, boatId, modeId) {
    const level = getLevel(levelId);
    const boat = getBoat(boatId);
    const mode = getMode(modeId);
    return {
      status: "ready",
      elapsed: 0,
      remaining: Math.max(0, level.raceTime + mode.timeBonus),
      worldY: CONFIG.startWorldY,
      x: CONFIG.canvasWidth / 2,
      speed: CONFIG.minSpeed,
      velocityX: 0,
      currentVelocityX: 0,
      steering: 0,
      gateResults: {},
      gateFeedback: null,
      obstacleHits: {},
      obstacleFeedback: null,
      health: CONFIG.maxHealth,
      collisionCooldownUntil: 0,
      recoveryUntil: 0,
      collisionFeedback: null,
      checkpoints: [],
      checkpointFeedback: null,
      score: 0,
      finalScore: 0,
      scoreFeedback: null,
      rewardsCollected: {},
      levelId: level.id,
      boatId: boat.id,
      modeId: mode.id,
      coinsCollected: {},
      powerUpsCollected: {},
      activePowerUps: {
        speedBoost: { activeUntil: 0, cooldownUntil: 0 },
        currentResistance: { activeUntil: 0, cooldownUntil: 0 },
      },
      collectibleFeedback: null,
      opponents: [],
      ranking: [],
      finishTime: null,
    };
  }

  function startRace(state, levelId, boatId, modeId) {
    const selectedLevel = getLevel(levelId || state.levelId);
    const selectedMode = getMode(modeId || state.modeId);
    const selected = createInitialState(
      selectedLevel.id,
      boatId || state.boatId,
      selectedMode.id,
    );
    selected.status = "racing";
    selected.opponents = createOpponents(
      selectedLevel.id,
      selectedMode.id,
    );
    return selected;
  }

  function createOpponents(levelId, modeId) {
    const level = getLevel(levelId);
    const mode = getMode(modeId);
    const trackWidth = level.trackRight - level.trackLeft;
    return OPPONENT_DIFFICULTIES.slice(0, mode.opponentCount).map((difficulty, index) =>
      Object.freeze({
        id: `opponent-${difficulty.id}`,
        name: `${difficulty.name} Rival`,
        difficulty: difficulty.id,
        speedMultiplier: difficulty.speedMultiplier,
        steeringSkill: difficulty.steeringSkill,
        avoidanceRange: difficulty.avoidanceRange,
        color: ["#f87171", "#c084fc", "#4ade80"][index],
        x:
          level.trackLeft +
          trackWidth * (0.28 + index * 0.22),
        worldY: 0,
        speed: CONFIG.baseSpeed * difficulty.speedMultiplier,
        finishedAt: null,
        gateResults: {},
      }),
    );
  }

  function moveToward(value, target, maximumDelta) {
    if (value < target) {
      return Math.min(value + maximumDelta, target);
    }
    return Math.max(value - maximumDelta, target);
  }

  function getCurrentAt(worldY, levelId) {
    return getLevel(levelId).currents.find(
      (current) => worldY <= current.fromY && worldY >= current.toY,
    ) || null;
  }

  function getGateOpening(gate, elapsed) {
    const center =
      gate.center +
      Math.sin(elapsed * gate.speed + gate.phase) * gate.amplitude;
    const width =
      gate.openingWidth +
      Math.sin(elapsed * gate.openCloseSpeed + gate.phase) *
        gate.openCloseAmplitude;
    const halfWidth = width / 2;
    return {
      center,
      left: center - halfWidth,
      right: center + halfWidth,
      width,
    };
  }

  function getObstaclePosition(obstacle, elapsed) {
    if (obstacle.motion === "static") {
      return obstacle.center;
    }
    return (
      obstacle.center +
      Math.sin(elapsed * obstacle.speed + obstacle.phase) * obstacle.amplitude
    );
  }

  function isObstacleCollision(obstacle, boatX, boatWorldY, elapsed) {
    const obstacleX = getObstaclePosition(obstacle, elapsed);

    if (obstacle.type === "barrier") {
      return isCircleRectCollision(
        boatX,
        boatWorldY,
        CONFIG.boatRadius,
        obstacleX,
        obstacle.worldY,
        obstacle.width,
        obstacle.height,
      );
    }

    const distanceX = boatX - obstacleX;
    const distanceY = boatWorldY - obstacle.worldY;
    const collisionDistance = obstacle.radius + CONFIG.boatRadius;
    return (
      distanceX * distanceX + distanceY * distanceY <=
      collisionDistance * collisionDistance
    );
  }

  function isCircleRectCollision(
    circleX,
    circleY,
    radius,
    rectX,
    rectY,
    rectWidth,
    rectHeight,
  ) {
    const nearestX = clamp(
      circleX,
      rectX - rectWidth / 2,
      rectX + rectWidth / 2,
    );
    const nearestY = clamp(
      circleY,
      rectY - rectHeight / 2,
      rectY + rectHeight / 2,
    );
    const distanceX = circleX - nearestX;
    const distanceY = circleY - nearestY;
    return distanceX * distanceX + distanceY * distanceY <= radius * radius;
  }

  function applyCollision(state, source, damage, now) {
    if (now < state.collisionCooldownUntil || now < state.recoveryUntil) {
      return state;
    }

    const next = {
      ...state,
      health: Math.max(0, state.health - damage),
      collisionCooldownUntil: now + CONFIG.collisionCooldown,
      recoveryUntil: now + CONFIG.recoveryDuration,
      speed: Math.min(state.speed, CONFIG.collisionSpeed),
      score: Math.max(
        0,
        (state.score || 0) - CONFIG.collisionScorePenalty,
      ),
      collisionFeedback: {
        source,
        damage,
        expiresAt: now + 0.7,
      },
      scoreFeedback: {
        message: `COLLISION -${CONFIG.collisionScorePenalty}`,
        expiresAt: now + 1.2,
      },
    };

    if (next.health <= 0) {
      next.status = "wrecked";
    }

    return next;
  }

  function isGateCollision(gate, boatX, boatWorldY, elapsed, level) {
    const activeLevel = level || getLevel("level-1");
    const opening = getGateOpening(gate, elapsed);
    const leftWidth = opening.left - activeLevel.trackLeft;
    const rightWidth = activeLevel.trackRight - opening.right;
    const leftCenter = (activeLevel.trackLeft + opening.left) / 2;
    const rightCenter = (opening.right + activeLevel.trackRight) / 2;
    const barHeight = 14;

    return (
      isCircleRectCollision(
        boatX,
        boatWorldY,
        CONFIG.boatRadius,
        leftCenter,
        gate.worldY,
        leftWidth,
        barHeight,
      ) ||
      isCircleRectCollision(
        boatX,
        boatWorldY,
        CONFIG.boatRadius,
        rightCenter,
        gate.worldY,
        rightWidth,
        barHeight,
      )
    );
  }

  function getCheckpointState(state, checkpointId) {
    const index = getLevel(state.levelId).checkpoints.findIndex(
      (checkpoint) => checkpoint.id === checkpointId,
    );
    return {
      index,
      isRequired:
        index >= 0 &&
        state.checkpoints.length === index,
      isComplete: state.checkpoints.includes(checkpointId),
    };
  }

  function isCheckpointReached(checkpoint, boatX, boatWorldY) {
    const distanceX = boatX - checkpoint.center;
    const distanceY = boatWorldY - checkpoint.worldY;
    return (
      distanceX * distanceX + distanceY * distanceY <=
      CONFIG.checkpointRadius * CONFIG.checkpointRadius
    );
  }

  function isRewardCollected(reward, boatX, boatWorldY) {
    const distanceX = boatX - reward.center;
    const distanceY = boatWorldY - reward.worldY;
    const collectDistance = reward.radius + CONFIG.boatRadius;
    return (
      distanceX * distanceX + distanceY * distanceY <=
      collectDistance * collectDistance
    );
  }

  function isCollectibleReached(collectible, boatX, boatWorldY) {
    const distanceX = boatX - collectible.center;
    const distanceY = boatWorldY - collectible.worldY;
    const collectDistance = collectible.radius + CONFIG.boatRadius;
    return (
      distanceX * distanceX + distanceY * distanceY <=
      collectDistance * collectDistance
    );
  }

  function getPowerUpStatus(state, type, elapsed) {
    const powerUp = state.activePowerUps[type];
    if (!powerUp) {
      return { active: false, cooldown: false, remaining: 0 };
    }

    if (elapsed < powerUp.activeUntil) {
      return {
        active: true,
        cooldown: false,
        remaining: powerUp.activeUntil - elapsed,
      };
    }

    if (elapsed < powerUp.cooldownUntil) {
      return {
        active: false,
        cooldown: true,
        remaining: powerUp.cooldownUntil - elapsed,
      };
    }

    return { active: false, cooldown: false, remaining: 0 };
  }

  function calculateFinalScore(state) {
    const distanceScore =
      Math.floor(getProgress(state) * 100) *
      CONFIG.distancePointsPerPercent;
    const timeScore =
      state.status === "finished"
        ? Math.floor(state.remaining * CONFIG.timeBonusPerSecond)
        : 0;
    const finishScore = state.status === "finished" ? CONFIG.finishBonus : 0;
    return Math.max(
      0,
      state.score + distanceScore + timeScore + finishScore,
    );
  }

  function getOpponentTarget(opponent, level, elapsed) {
    const nextGate = level.gates.find(
      (gate) =>
        gate.worldY < opponent.worldY &&
        !opponent.gateResults[gate.id],
    );
    if (nextGate) {
      return getGateOpening(nextGate, elapsed).center;
    }

    const nextCheckpoint = level.checkpoints.find(
      (checkpoint) => checkpoint.worldY < opponent.worldY,
    );
    return nextCheckpoint ? nextCheckpoint.center : CONFIG.canvasWidth / 2;
  }

  function updateOpponents(state, deltaSeconds) {
    const level = getLevel(state.levelId);
    const dt = clamp(Number(deltaSeconds) || 0, 0, 0.1);

    return state.opponents.map((opponent) => {
      if (opponent.finishedAt !== null) {
        return opponent;
      }

      const next = { ...opponent };
      const current = level.currents.find(
        (zone) =>
          next.worldY <= zone.fromY && next.worldY >= zone.toY,
      );
      const currentPush = current
        ? current.direction * current.strength * 0.45
        : 0;
      let targetX = getOpponentTarget(next, level, state.elapsed);

      const hazard = level.obstacles.find((obstacle) => {
        const distanceY = next.worldY - obstacle.worldY;
        return (
          distanceY > 0 &&
          distanceY < next.avoidanceRange &&
          Math.abs(next.x - getObstaclePosition(obstacle, state.elapsed)) <
            obstacle.radius + 90
        );
      });
      if (hazard) {
        const hazardX = getObstaclePosition(hazard, state.elapsed);
        targetX = next.x < hazardX ? level.trackLeft + 60 : level.trackRight - 60;
      }

      const direction = clamp(
        (targetX - next.x) / 120,
        -1,
        1,
      );
      const steeringRate = 90 * next.steeringSkill;
      next.x = clamp(
        next.x +
          (direction * steeringRate + currentPush) * dt,
        level.trackLeft + CONFIG.boatRadius,
        level.trackRight - CONFIG.boatRadius,
      );
      next.speed = CONFIG.baseSpeed * next.speedMultiplier;
      next.worldY -= next.speed * dt;

      level.gates.forEach((gate) => {
        if (
          !next.gateResults[gate.id] &&
          next.worldY <= gate.worldY
        ) {
          const opening = getGateOpening(gate, state.elapsed);
          next.gateResults = {
            ...next.gateResults,
            [gate.id]:
              Math.abs(next.x - opening.center) <
              opening.width / 2
                ? "success"
                : "missed",
          };
        }
      });

      const collision = level.obstacles.find((obstacle) =>
        isObstacleCollision(obstacle, next.x, next.worldY, state.elapsed),
      );
      if (collision) {
        next.speed *= 0.68;
      }

      if (next.worldY <= level.finishWorldY) {
        next.worldY = level.finishWorldY;
        next.finishedAt = state.elapsed + dt;
      }

      return next;
    });
  }

  function getRacePositions(state) {
    const playerProgress = getProgress(state);
    const entries = [
      {
        id: "player",
        name: "You",
        progress: playerProgress,
        finishedAt: state.status === "finished" ? state.finishTime : null,
      },
      ...state.opponents.map((opponent) => ({
        id: opponent.id,
        name: opponent.name,
        progress: clamp(-opponent.worldY / (CONFIG.startWorldY - getLevel(state.levelId).finishWorldY), 0, 1),
        finishedAt: opponent.finishedAt,
      })),
    ];

    entries.sort((a, b) => {
      if (a.finishedAt !== null && b.finishedAt !== null) {
        return a.finishedAt - b.finishedAt;
      }
      if (a.finishedAt !== null) {
        return -1;
      }
      if (b.finishedAt !== null) {
        return 1;
      }
      return b.progress - a.progress;
    });

    return entries;
  }

  function updateRace(state, input, deltaSeconds) {
    if (state.status !== "racing") {
      return state;
    }

    const dt = clamp(Number(deltaSeconds) || 0, 0, 0.1);
    const next = { ...state };
    const level = getLevel(next.levelId);
    const mode = getMode(next.modeId);
    const boat = getBoat(next.boatId);
    const previousWorldY = next.worldY;
    const left = Boolean(input && input.left);
    const right = Boolean(input && input.right);
    const up = Boolean(input && input.up);
    const down = Boolean(input && input.down);
    const previousX = next.x;
    next.opponents = updateOpponents(next, dt);

    const targetSteering = left === right ? 0 : left ? -1 : 1;
    const speedBoostActive = getPowerUpStatus(
      next,
      "speedBoost",
      next.elapsed,
    ).active;
    const targetSpeed = speedBoostActive
      ? CONFIG.powerUpBoostSpeed
      : up
        ? boat.boostSpeed
        : down
          ? CONFIG.brakeSpeed
          : boat.baseSpeed;
    const speedDifference = targetSpeed - next.speed;
    let speedRate;

    if (speedDifference > 0) {
      speedRate = up
        ? boat.boostAcceleration
        : boat.acceleration;
    } else if (down) {
      speedRate = CONFIG.brakeDeceleration;
    } else {
      speedRate = CONFIG.speedDeceleration;
    }

    next.steering = moveToward(
      next.steering,
      targetSteering,
      boat.turnResponse * dt,
    );
    const selectedSpeedRate =
      speedBoostActive && speedDifference > 0
        ? boat.boostAcceleration
        : speedRate;
    next.speed = clamp(
      moveToward(next.speed, targetSpeed, selectedSpeedRate * dt),
      CONFIG.minSpeed,
      CONFIG.powerUpBoostSpeed,
    );

    const targetVelocityX = next.steering * boat.maxLateralSpeed;
    const lateralRate =
      targetSteering === 0
        ? boat.lateralDeceleration
        : boat.lateralAcceleration;
    next.velocityX = moveToward(
      next.velocityX,
      targetVelocityX,
      lateralRate * dt,
    );

    const current = getCurrentAt(next.worldY, next.levelId);
    const currentResistanceActive = getPowerUpStatus(
      next,
      "currentResistance",
      next.elapsed,
    ).active;
    next.currentVelocityX = current
      ? current.direction *
        current.strength *
        (currentResistanceActive
          ? CONFIG.currentResistanceMultiplier
          : 1)
      : 0;

    const boundaryLeft = level.trackLeft + CONFIG.boatRadius;
    const boundaryRight = level.trackRight - CONFIG.boatRadius;
    next.x = clamp(
      next.x + (next.velocityX + next.currentVelocityX) * dt,
      boundaryLeft,
      boundaryRight,
    );
    if (next.x === boundaryLeft || next.x === boundaryRight) {
      next.velocityX = 0;
    }

    if (
      previousX !== next.x &&
      (next.x === boundaryLeft || next.x === boundaryRight)
    ) {
      const bankCollision = applyCollision(
        next,
        "riverbank",
        CONFIG.bankDamage,
        next.elapsed,
      );
      Object.assign(next, bankCollision);
    }

    next.worldY -= next.speed * dt;
    next.elapsed += dt;
    next.remaining = Math.max(0, next.remaining - dt);

    if (next.gateFeedback && next.elapsed >= next.gateFeedback.expiresAt) {
      next.gateFeedback = null;
    }
    if (
      next.obstacleFeedback &&
      next.elapsed >= next.obstacleFeedback.expiresAt
    ) {
      next.obstacleFeedback = null;
    }
    if (
      next.collisionFeedback &&
      next.elapsed >= next.collisionFeedback.expiresAt
    ) {
      next.collisionFeedback = null;
    }
    if (
      next.checkpointFeedback &&
      next.elapsed >= next.checkpointFeedback.expiresAt
    ) {
      next.checkpointFeedback = null;
    }
    if (
      next.scoreFeedback &&
      next.elapsed >= next.scoreFeedback.expiresAt
    ) {
      next.scoreFeedback = null;
    }
    if (
      next.collectibleFeedback &&
      next.elapsed >= next.collectibleFeedback.expiresAt
    ) {
      next.collectibleFeedback = null;
    }

    level.checkpoints.forEach((checkpoint) => {
      const checkpointState = getCheckpointState(next, checkpoint.id);
      if (
        checkpointState.isComplete ||
        !checkpointState.isRequired ||
        !isCheckpointReached(checkpoint, next.x, next.worldY)
      ) {
        return;
      }

      next.checkpoints = [...next.checkpoints, checkpoint.id];
      next.remaining = Math.min(
        level.raceTime + mode.timeBonus,
        next.remaining + CONFIG.checkpointBonus,
      );
      next.checkpointFeedback = {
        id: checkpoint.id,
        message: `CHECKPOINT! +${CONFIG.checkpointBonus} SEC`,
        expiresAt: next.elapsed + 1.4,
      };
    });

    level.gates.forEach((gate) => {
      if (
        next.gateResults[gate.id] ||
        previousWorldY < gate.worldY ||
        next.worldY > gate.worldY
      ) {
        return;
      }

      const gateCollision = isGateCollision(
        gate,
        next.x,
        next.worldY,
        next.elapsed,
        level,
      );
      const success = !gateCollision;

      next.gateResults = {
        ...next.gateResults,
        [gate.id]: success ? "success" : "missed",
      };
      next.gateFeedback = {
        kind: success ? "success" : "missed",
        message: success
          ? "GATE CLEAR!"
          : `MISSED! -${CONFIG.gateMissPenalty} SEC`,
        expiresAt: next.elapsed + 1.2,
      };

      if (!success) {
        next.remaining = Math.max(
          0,
          next.remaining - CONFIG.gateMissPenalty,
        );

        const gateCollision = applyCollision(
          next,
          gate.id,
          CONFIG.gateDamage,
          next.elapsed,
        );
        Object.assign(next, gateCollision);
      } else {
        next.score += CONFIG.gatePoints;
        next.scoreFeedback = {
          message: `GATE +${CONFIG.gatePoints}`,
          expiresAt: next.elapsed + 1.2,
        };
      }
    });

    level.obstacles.forEach((obstacle) => {
      if (
        next.obstacleHits[obstacle.id] ||
        !isObstacleCollision(obstacle, next.x, next.worldY, next.elapsed)
      ) {
        return;
      }

      next.obstacleHits = {
        ...next.obstacleHits,
        [obstacle.id]: true,
      };
      next.speed = Math.min(next.speed, CONFIG.collisionSpeed);
      next.remaining = Math.max(
        0,
        next.remaining - CONFIG.obstaclePenalty,
      );
      next.obstacleFeedback = {
        kind: "collision",
        message: `OBSTACLE HIT! -${CONFIG.obstaclePenalty} SEC`,
        expiresAt: next.elapsed + 1.2,
      };

      const obstacleCollision = applyCollision(
        next,
        obstacle.id,
        CONFIG.obstacleDamage,
        next.elapsed,
      );
      Object.assign(next, obstacleCollision);
    });

    level.rewards.forEach((reward) => {
      if (
        next.rewardsCollected[reward.id] ||
        !isRewardCollected(reward, next.x, next.worldY)
      ) {
        return;
      }

      next.rewardsCollected = {
        ...next.rewardsCollected,
        [reward.id]: true,
      };
      next.score += CONFIG.rewardPoints;
      next.scoreFeedback = {
        message: `REWARD +${CONFIG.rewardPoints}`,
        expiresAt: next.elapsed + 1.2,
      };
    });

    level.coins.forEach((coin) => {
      if (
        next.coinsCollected[coin.id] ||
        !isCollectibleReached(coin, next.x, next.worldY)
      ) {
        return;
      }

      next.coinsCollected = {
        ...next.coinsCollected,
        [coin.id]: true,
      };
      next.score += CONFIG.coinPoints;
      next.collectibleFeedback = {
        kind: "coin",
        message: `COIN +${CONFIG.coinPoints}`,
        expiresAt: next.elapsed + 1,
      };
    });

    level.powerUps.forEach((powerUp) => {
      const status = getPowerUpStatus(
        next,
        powerUp.type,
        next.elapsed,
      );
      if (
        next.powerUpsCollected[powerUp.id] ||
        status.active ||
        status.cooldown ||
        !isCollectibleReached(powerUp, next.x, next.worldY)
      ) {
        return;
      }

      next.powerUpsCollected = {
        ...next.powerUpsCollected,
        [powerUp.id]: true,
      };
      const activeUntil = next.elapsed + CONFIG.powerUpDuration;
      next.activePowerUps = {
        ...next.activePowerUps,
        [powerUp.type]: {
          activeUntil,
          cooldownUntil: activeUntil + CONFIG.powerUpCooldown,
        },
      };
      next.collectibleFeedback = {
        kind: powerUp.type,
        message:
          powerUp.type === "speedBoost"
            ? "SPEED BOOST!"
            : "CURRENT RESISTANCE!",
        expiresAt: next.elapsed + 1.2,
      };
    });

    if (next.status === "wrecked") {
      return next;
    }

    if (next.worldY <= level.finishWorldY) {
      if (
        mode.requiresCheckpoints &&
        next.checkpoints.length < level.checkpoints.length
      ) {
        next.worldY = level.finishWorldY;
        next.status = "invalid_finish";
        next.finishTime = next.elapsed;
        return next;
      }

      if (!isObjectiveComplete(next, level, next.modeId)) {
        next.worldY = level.finishWorldY;
        next.status = "objective_failed";
        next.finishTime = next.elapsed;
        return next;
      }

      next.worldY = level.finishWorldY;
      next.status = "finished";
      next.finishTime = next.elapsed;
      next.finalScore = calculateFinalScore(next);
      next.ranking = getRacePositions(next);
    } else if (next.remaining <= 0) {
      next.remaining = 0;
      next.status = "timeout";
    }

    return next;
  }

  function getProgress(state) {
    const level = getLevel(state.levelId);
    const distance = CONFIG.startWorldY - level.finishWorldY;
    return clamp(-state.worldY / distance, 0, 1);
  }

  function formatTime(seconds) {
    return Math.max(0, seconds).toFixed(1);
  }

  return {
    CONFIG,
    GAME_MODES,
    getMode,
    OPPONENT_DIFFICULTIES,
    BOATS,
    getBoat,
    isBoatUnlocked,
    LEVELS,
    getLevel,
    isLevelUnlocked,
    isObjectiveComplete,
    clamp,
    moveToward,
    getCurrentAt,
    getGateOpening,
    getObstaclePosition,
    isObstacleCollision,
    isCircleRectCollision,
    applyCollision,
    isGateCollision,
    getCheckpointState,
    isCheckpointReached,
    isRewardCollected,
    isCollectibleReached,
    getPowerUpStatus,
    calculateFinalScore,
    createInitialState,
    startRace,
    updateRace,
    getProgress,
    createOpponents,
    updateOpponents,
    getRacePositions,
    formatTime,
  };
});
