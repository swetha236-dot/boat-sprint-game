"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const core = require("../game-core.js");

test("starts a race with a full timer and boat at the start", () => {
  const state = core.startRace(core.createInitialState());

  assert.equal(state.status, "racing");
  assert.equal(state.remaining, core.CONFIG.raceTime);
  assert.equal(state.worldY, core.CONFIG.startWorldY);
  assert.equal(state.x, core.CONFIG.canvasWidth / 2);
});

test("accelerates smoothly and respects the boost speed limit", () => {
  const initial = core.startRace(core.createInitialState());
  let state = initial;

  for (let frame = 0; frame < 100; frame += 1) {
    state = core.updateRace(state, { up: true }, 0.1);
  }

  assert.ok(state.speed > initial.speed);
  assert.ok(state.speed <= core.CONFIG.boostSpeed);
  assert.equal(state.speed, core.CONFIG.boostSpeed);
  assert.ok(state.worldY < initial.worldY);
});

test("uses smooth turning and preserves lateral momentum", () => {
  const initial = core.startRace(core.createInitialState());
  const turning = core.updateRace(initial, { right: true }, 0.1);

  assert.ok(turning.steering > 0);
  assert.ok(turning.steering < 1);
  assert.ok(turning.velocityX > 0);

  const released = core.updateRace(turning, {}, 0.1);
  assert.ok(released.steering < turning.steering);
  assert.ok(released.velocityX > 0);
  assert.ok(released.x > turning.x);
});

test("keeps the boat hull inside river boundaries", () => {
  const initial = core.startRace(core.createInitialState());
  const nearRightEdge = {
    ...initial,
    x: core.CONFIG.trackRight - core.CONFIG.boatRadius - 0.1,
    velocityX: core.CONFIG.maxLateralSpeed,
  };
  const moved = core.updateRace(nearRightEdge, { right: true }, 0.1);

  assert.equal(moved.x, core.CONFIG.trackRight - core.CONFIG.boatRadius);
  assert.equal(moved.velocityX, 0);
});

test("brakes smoothly to a complete stop", () => {
  let state = {
    ...core.startRace(core.createInitialState()),
    speed: core.CONFIG.baseSpeed,
  };

  for (let frame = 0; frame < 100; frame += 1) {
    state = core.updateRace(state, { down: true }, 0.1);
  }

  assert.equal(state.speed, core.CONFIG.minSpeed);
});

test("detects weak and strong current zones", () => {
  const weak = core.getCurrentAt(-1000);
  const strong = core.getCurrentAt(-2300);

  assert.equal(weak.type, "weak");
  assert.equal(weak.direction, 1);
  assert.equal(strong.type, "strong");
  assert.equal(strong.direction, -1);
  assert.equal(core.getCurrentAt(-1800), null);
});

test("physically pushes the boat with the active current", () => {
  const initial = {
    ...core.startRace(core.createInitialState()),
    worldY: -1000,
  };
  const pushed = core.updateRace(initial, {}, 0.1);

  assert.equal(pushed.currentVelocityX, 55);
  assert.ok(pushed.x > initial.x);
});

test("opposite steering can counteract a current", () => {
  let withoutCounter = {
    ...core.startRace(core.createInitialState()),
    worldY: -2300,
  };
  let withCounter = {
    ...core.startRace(core.createInitialState()),
    worldY: -2300,
  };

  for (let frame = 0; frame < 30; frame += 1) {
    withoutCounter = core.updateRace(withoutCounter, {}, 0.1);
    withCounter = core.updateRace(withCounter, { right: true }, 0.1);
  }

  assert.ok(withCounter.x > withoutCounter.x);
  assert.ok(withCounter.x > 480);
});

test("moving gate openings change position and width over time", () => {
  const gate = core.CONFIG.gates[0];
  const openingAtStart = core.getGateOpening(gate, 0);
  const openingLater = core.getGateOpening(gate, 1);

  assert.notEqual(openingLater.center, openingAtStart.center);
  assert.notEqual(openingLater.width, openingAtStart.width);
  assert.ok(
    Math.abs(openingLater.right - openingLater.left - openingLater.width) <
      0.000001,
  );
  assert.notEqual(
    core.getGateOpening(core.CONFIG.gates[1], 1).center,
    core.getGateOpening(core.CONFIG.gates[0], 1).center,
  );
});

test("records a successful gate crossing inside the moving opening", () => {
  const gate = core.CONFIG.gates[0];
  const opening = core.getGateOpening(gate, 0.1);
  const initial = {
    ...core.startRace(core.createInitialState()),
    worldY: gate.worldY + 1,
    x: opening.center,
    speed: core.CONFIG.baseSpeed,
  };
  const crossed = core.updateRace(initial, {}, 0.1);

  assert.equal(crossed.gateResults[gate.id], "success");
  assert.equal(crossed.gateFeedback.kind, "success");
  assert.equal(crossed.remaining, core.CONFIG.raceTime - 0.1);
});

test("penalizes a missed gate and reports the feedback", () => {
  const gate = core.CONFIG.gates[0];
  const initial = {
    ...core.startRace(core.createInitialState()),
    worldY: gate.worldY + 1,
    x: core.CONFIG.trackLeft + core.CONFIG.boatRadius,
    speed: core.CONFIG.baseSpeed,
  };
  const crossed = core.updateRace(initial, {}, 0.1);

  assert.equal(crossed.gateResults[gate.id], "missed");
  assert.equal(crossed.gateFeedback.kind, "missed");
  assert.ok(
    crossed.remaining <
      core.CONFIG.raceTime - 0.1 - core.CONFIG.gateMissPenalty + 0.001,
  );
});

test("detects static and moving obstacle positions", () => {
  const staticObstacle = core.CONFIG.obstacles.find(
    (obstacle) => obstacle.id === "rock-1",
  );
  const movingObstacle = core.CONFIG.obstacles.find(
    (obstacle) => obstacle.id === "buoy-1",
  );

  assert.equal(core.getObstaclePosition(staticObstacle, 8), staticObstacle.center);
  assert.notEqual(
    core.getObstaclePosition(movingObstacle, 0),
    core.getObstaclePosition(movingObstacle, 1),
  );
});

test("uses circle-accurate obstacle collision geometry", () => {
  const log = core.CONFIG.obstacles.find(
    (obstacle) => obstacle.id === "log-1",
  );

  assert.equal(
    core.isObstacleCollision(log, log.center, log.worldY, 0),
    true,
  );
  assert.equal(
    core.isObstacleCollision(
      log,
      log.center + log.radius + core.CONFIG.boatRadius + 1,
      log.worldY,
      0,
    ),
    false,
  );
});

test("collides with a floating log and applies a one-time penalty", () => {
  const log = core.CONFIG.obstacles.find(
    (obstacle) => obstacle.id === "log-1",
  );
  const initial = {
    ...core.startRace(core.createInitialState()),
    worldY: log.worldY + 1,
    x: log.center,
    speed: core.CONFIG.baseSpeed,
  };
  const hit = core.updateRace(initial, {}, 0.1);

  assert.equal(hit.obstacleHits[log.id], true);
  assert.equal(hit.obstacleFeedback.kind, "collision");
  assert.equal(hit.speed, core.CONFIG.collisionSpeed);
  assert.ok(
    hit.remaining <
      core.CONFIG.raceTime - 0.1 - core.CONFIG.obstaclePenalty + 0.001,
  );

  const secondHit = core.updateRace(hit, {}, 0.1);
  assert.equal(Object.keys(secondHit.obstacleHits).length, 1);
});

test("includes a narrow passage made from paired barriers", () => {
  const passage = core.CONFIG.obstacles.filter(
    (obstacle) => obstacle.passageId === "narrow-passage",
  );

  assert.equal(passage.length, 2);
  assert.ok(passage[0].center < passage[1].center);
  assert.ok(passage[1].center - passage[0].center < 400);
});

test("applies health damage with cooldown and recovery", () => {
  const initial = {
    ...core.startRace(core.createInitialState()),
    speed: core.CONFIG.baseSpeed,
  };
  const hit = core.applyCollision(initial, "test", 10, 0);
  const repeated = core.applyCollision(hit, "test", 10, 0.2);
  const recovered = core.applyCollision(hit, "test", 10, 2);

  assert.equal(hit.health, 90);
  assert.equal(repeated.health, 90);
  assert.equal(recovered.health, 80);
  assert.ok(hit.recoveryUntil > hit.collisionCooldownUntil);
});

test("detects riverbank collisions and applies bank damage", () => {
  const initial = {
    ...core.startRace(core.createInitialState()),
    x: core.CONFIG.trackRight - core.CONFIG.boatRadius - 0.1,
    velocityX: core.CONFIG.maxLateralSpeed,
  };
  const hit = core.updateRace(initial, { right: true }, 0.1);

  assert.equal(hit.health, core.CONFIG.maxHealth - core.CONFIG.bankDamage);
  assert.equal(hit.collisionFeedback.source, "riverbank");
});

test("detects a moving gate collision outside the opening", () => {
  const gate = core.CONFIG.gates[0];
  const initial = {
    ...core.startRace(core.createInitialState()),
    worldY: gate.worldY + 1,
    x: core.CONFIG.trackLeft + core.CONFIG.boatRadius,
    speed: core.CONFIG.baseSpeed,
  };
  const hit = core.updateRace(initial, {}, 0.1);

  assert.equal(hit.gateResults[gate.id], "missed");
  assert.equal(hit.health, core.CONFIG.maxHealth - core.CONFIG.gateDamage);
  assert.equal(hit.collisionFeedback.source, gate.id);
});

test("wrecked boats end the race", () => {
  const initial = {
    ...core.startRace(core.createInitialState()),
    health: 5,
  };
  const wrecked = core.applyCollision(initial, "test", 10, 0);

  assert.equal(wrecked.status, "wrecked");
  assert.equal(wrecked.health, 0);
});

test("activates checkpoints in required order", () => {
  const first = core.CONFIG.checkpoints[0];
  const second = core.CONFIG.checkpoints[1];
  const initial = core.startRace(core.createInitialState());

  assert.equal(core.getCheckpointState(initial, first.id).isRequired, true);
  assert.equal(core.getCheckpointState(initial, second.id).isRequired, false);
  assert.equal(
    core.getCheckpointState(
      { ...initial, checkpoints: [first.id] },
      second.id,
    ).isRequired,
    true,
  );
});

test("awards a checkpoint bonus and prevents skipping", () => {
  const first = core.CONFIG.checkpoints[0];
  const second = core.CONFIG.checkpoints[1];
  const initial = {
    ...core.startRace(core.createInitialState()),
    worldY: first.worldY + 1,
    x: first.center,
    speed: core.CONFIG.baseSpeed,
  };
  const activated = core.updateRace(initial, {}, 0.1);
  const skipped = core.updateRace(
    {
      ...core.startRace(core.createInitialState()),
      worldY: second.worldY + 1,
      x: second.center,
      speed: core.CONFIG.baseSpeed,
    },
    {},
    0.1,
  );

  assert.deepEqual(activated.checkpoints, [first.id]);
  assert.ok(activated.remaining > core.CONFIG.raceTime - 0.1);
  assert.equal(skipped.checkpoints.length, 0);
});

test("invalidates finish without all required checkpoints", () => {
  const initial = {
    ...core.startRace(core.createInitialState()),
    worldY: core.CONFIG.finishWorldY + 1,
  };
  const invalid = core.updateRace(initial, {}, 0.1);

  assert.equal(invalid.status, "invalid_finish");
  assert.equal(invalid.checkpoints.length, 0);
});

test("finishes only after all checkpoints are complete", () => {
  const initial = {
    ...core.startRace(core.createInitialState()),
    worldY: core.CONFIG.finishWorldY + 1,
    checkpoints: core.CONFIG.checkpoints.map(
      (checkpoint) => checkpoint.id,
    ),
  };
  const finished = core.updateRace(initial, {}, 0.1);

  assert.equal(finished.status, "finished");
});

test("awards gate and reward points", () => {
  const gate = core.CONFIG.gates[0];
  const reward = core.CONFIG.rewards[0];
  const gateOpening = core.getGateOpening(gate, 0.1);
  const initial = {
    ...core.startRace(core.createInitialState()),
    worldY: gate.worldY + 1,
    x: gateOpening.center,
    speed: core.CONFIG.baseSpeed,
  };
  const gateResult = core.updateRace(initial, {}, 0.1);
  const rewardResult = core.updateRace(
    {
      ...gateResult,
      worldY: reward.worldY + 1,
      x: reward.center,
    },
    {},
    0.1,
  );

  assert.equal(gateResult.score, core.CONFIG.gatePoints);
  assert.equal(rewardResult.score, core.CONFIG.gatePoints + core.CONFIG.rewardPoints);
  assert.equal(rewardResult.rewardsCollected[reward.id], true);
});

test("applies collision score penalties once", () => {
  const log = core.CONFIG.obstacles.find(
    (obstacle) => obstacle.id === "log-1",
  );
  const initial = {
    ...core.startRace(core.createInitialState()),
    worldY: log.worldY + 1,
    x: log.center,
    speed: core.CONFIG.baseSpeed,
    score: 500,
  };
  const hit = core.updateRace(initial, {}, 0.1);
  const repeat = core.updateRace(hit, {}, 0.1);

  assert.equal(hit.score, 500 - core.CONFIG.collisionScorePenalty);
  assert.equal(repeat.score, hit.score);
});

test("applies collision score penalties to bank and gate impacts", () => {
  const initial = {
    ...core.startRace(core.createInitialState()),
    score: 500,
  };
  const bankHit = core.applyCollision(initial, "riverbank", 8, 0);
  const gateHit = core.applyCollision(
    { ...initial, collisionCooldownUntil: 0, recoveryUntil: 0 },
    "gate-1",
    15,
    0,
  );

  assert.equal(bankHit.score, 500 - core.CONFIG.collisionScorePenalty);
  assert.equal(gateHit.score, 500 - core.CONFIG.collisionScorePenalty);
});

test("calculates distance, time, and finish final score", () => {
  const state = {
    ...core.startRace(core.createInitialState()),
    status: "finished",
    worldY: core.CONFIG.finishWorldY,
    remaining: 10,
    score: 500,
  };
  const finalScore = core.calculateFinalScore(state);

  assert.equal(
    finalScore,
    500 +
      100 * core.CONFIG.distancePointsPerPercent +
      10 * core.CONFIG.timeBonusPerSecond +
      core.CONFIG.finishBonus,
  );
});

test("collects coins and awards coin points", () => {
  const coin = core.CONFIG.coins[0];
  const initial = {
    ...core.startRace(core.createInitialState()),
    worldY: coin.worldY + 1,
    x: coin.center,
    speed: core.CONFIG.baseSpeed,
  };
  const collected = core.updateRace(initial, {}, 0.1);

  assert.equal(collected.coinsCollected[coin.id], true);
  assert.equal(collected.score, core.CONFIG.coinPoints);
  assert.equal(collected.collectibleFeedback.kind, "coin");
});

test("activates speed boost and respects duration and cooldown", () => {
  const powerUp = core.CONFIG.powerUps.find(
    (item) => item.type === "speedBoost",
  );
  const initial = {
    ...core.startRace(core.createInitialState()),
    worldY: powerUp.worldY + 1,
    x: powerUp.center,
    speed: core.CONFIG.baseSpeed,
  };
  const collected = core.updateRace(initial, {}, 0.1);
  const status = core.getPowerUpStatus(
    collected,
    "speedBoost",
    collected.elapsed,
  );

  assert.equal(status.active, true);
  assert.equal(
    collected.activePowerUps.speedBoost.activeUntil,
    collected.elapsed + core.CONFIG.powerUpDuration,
  );
  assert.equal(
    collected.activePowerUps.speedBoost.cooldownUntil,
    collected.elapsed +
      core.CONFIG.powerUpDuration +
      core.CONFIG.powerUpCooldown,
  );
});

test("speed boost raises the target speed and resistance reduces currents", () => {
  const boosted = {
    ...core.startRace(core.createInitialState()),
    activePowerUps: {
      ...core.createInitialState().activePowerUps,
      speedBoost: {
        activeUntil: 20,
        cooldownUntil: 30,
      },
    },
  };
  let speedResult = boosted;
  for (let frame = 0; frame < 25; frame += 1) {
    speedResult = core.updateRace(speedResult, {}, 0.1);
  }
  const resistant = {
    ...core.startRace(core.createInitialState()),
    worldY: -1000,
    activePowerUps: {
      ...core.createInitialState().activePowerUps,
      currentResistance: {
        activeUntil: 20,
        cooldownUntil: 30,
      },
    },
  };
  const resistanceResult = core.updateRace(resistant, {}, 0.1);

  assert.equal(speedResult.speed, core.CONFIG.powerUpBoostSpeed);
  assert.ok(
    resistanceResult.currentVelocityX <
      core.CONFIG.currents[0].strength,
  );
});

test("creates five progressively stronger levels", () => {
  assert.equal(core.LEVELS.length, 5);
  assert.ok(
    core.LEVELS[4].currents[0].strength >
      core.LEVELS[0].currents[0].strength,
  );
  assert.ok(
    core.LEVELS[4].gates.length >
      core.LEVELS[0].gates.length,
  );
  assert.ok(
    core.LEVELS[4].trackRight - core.LEVELS[4].trackLeft <
      core.LEVELS[0].trackRight - core.LEVELS[0].trackLeft,
  );
});

test("unlocks levels only after the previous level is completed", () => {
  assert.equal(core.isLevelUnlocked("level-1", []), true);
  assert.equal(core.isLevelUnlocked("level-2", []), false);
  assert.equal(
    core.isLevelUnlocked("level-2", ["level-1"]),
    true,
  );
  assert.equal(
    core.isLevelUnlocked("level-3", ["level-1"]),
    false,
  );
});

test("uses level-specific objectives", () => {
  const coinLevel = core.getLevel("level-2");
  const gateLevel = core.getLevel("level-3");
  const hitLevel = core.getLevel("level-4");
  const combinedLevel = core.getLevel("level-5");

  assert.equal(
    core.isObjectiveComplete(
      {
        ...core.createInitialState("level-2"),
        coinsCollected: Object.fromEntries(
          coinLevel.coins.slice(0, 5).map((coin) => [coin.id, true]),
        ),
      },
      coinLevel,
    ),
    true,
  );
  assert.equal(
    core.isObjectiveComplete(
      {
        ...core.createInitialState("level-3"),
        gateResults: Object.fromEntries(
          gateLevel.gates.slice(0, 3).map((gate) => [gate.id, "success"]),
        ),
      },
      gateLevel,
    ),
    true,
  );
  assert.equal(
    core.isObjectiveComplete(
      {
        ...core.createInitialState("level-4"),
        obstacleHits: { "level-4-log-1": true, "level-4-rock-1": true },
      },
      hitLevel,
    ),
    true,
  );
  assert.equal(
    core.isObjectiveComplete(
      {
        ...core.createInitialState("level-5"),
        gateResults: Object.fromEntries(
          combinedLevel.gates.slice(0, 5).map((gate) => [gate.id, "success"]),
        ),
        coinsCollected: Object.fromEntries(
          combinedLevel.coins.slice(0, 6).map((coin) => [coin.id, true]),
        ),
      },
      combinedLevel,
    ),
    true,
  );
});

test("starts a race on the selected level configuration", () => {
  const levelThree = core.startRace(
    core.createInitialState(),
    "level-3",
  );

  assert.equal(levelThree.levelId, "level-3");
  assert.equal(levelThree.remaining, core.getLevel("level-3").raceTime);
  assert.equal(levelThree.worldY, core.CONFIG.startWorldY);
});

test("creates five boats with distinct attributes", () => {
  assert.equal(core.BOATS.length, 5);
  assert.ok(core.getBoat("swift").baseSpeed > core.getBoat("sprinter").baseSpeed);
  assert.ok(
    core.getBoat("charger").acceleration >
      core.getBoat("sprinter").acceleration,
  );
  assert.ok(
    core.getBoat("drifter").maxLateralSpeed >
      core.getBoat("sprinter").maxLateralSpeed,
  );
});

test("unlocks boats after required levels are completed", () => {
  assert.equal(core.isBoatUnlocked("sprinter", []), true);
  assert.equal(core.isBoatUnlocked("swift", []), false);
  assert.equal(core.isBoatUnlocked("swift", ["level-2"]), true);
  assert.equal(core.isBoatUnlocked("legend", ["level-4"]), false);
  assert.equal(core.isBoatUnlocked("legend", ["level-5"]), true);
});

test("starts a race with selected boat attributes", () => {
  const race = core.startRace(
    core.createInitialState(),
    "level-1",
    "swift",
  );

  assert.equal(race.boatId, "swift");
  assert.equal(race.speed, 0);
});

test("creates three opponents with different difficulty settings", () => {
  const opponents = core.createOpponents("level-1");

  assert.equal(opponents.length, 3);
  assert.equal(opponents[0].difficulty, "easy");
  assert.ok(opponents[2].speedMultiplier > opponents[0].speedMultiplier);
  assert.ok(opponents[2].steeringSkill > opponents[0].steeringSkill);
});

test("moves opponents through current-aware waypoint navigation", () => {
  const race = core.startRace(
    core.createInitialState(),
    "level-1",
    "sprinter",
  );
  const initialOpponent = race.opponents[0];
  const updated = core.updateOpponents(race, 0.1);
  const opponent = updated[0];

  assert.ok(opponent.worldY < initialOpponent.worldY);
  assert.ok(opponent.x !== initialOpponent.x);
  assert.ok(opponent.speed > 0);
});

test("calculates live race positions and final ranking", () => {
  const race = {
    ...core.startRace(
      core.createInitialState(),
      "level-1",
      "sprinter",
    ),
    worldY: -1000,
  };
  race.opponents = race.opponents.map((opponent, index) => ({
    ...opponent,
    worldY: -500 - index * 100,
  }));

  const positions = core.getRacePositions(race);
  assert.equal(positions.length, 4);
  assert.equal(positions[0].id, "player");

  const finished = {
    ...race,
    status: "finished",
    finishTime: 20,
  };
  const finalPositions = core.getRacePositions(finished);
  assert.equal(finalPositions[0].id, "player");
});

test("creates five game modes with distinct rules", () => {
  assert.equal(core.GAME_MODES.length, 5);
  assert.equal(core.getMode("normal").opponentCount, 3);
  assert.equal(core.getMode("time-trial").opponentCount, 0);
  assert.equal(core.getMode("checkpoint-challenge").requiresCheckpoints, true);
  assert.equal(core.getMode("coin-collection").targetCoins, 6);
});

test("starts mode-specific races without opponents in solo modes", () => {
  const timeTrial = core.startRace(
    core.createInitialState(),
    "level-1",
    "sprinter",
    "time-trial",
  );
  const normal = core.startRace(
    core.createInitialState(),
    "level-1",
    "sprinter",
    "normal",
  );

  assert.equal(timeTrial.modeId, "time-trial");
  assert.equal(timeTrial.opponents.length, 0);
  assert.equal(normal.opponents.length, 3);
});

test("applies mode-specific race timers", () => {
  const timeTrial = core.startRace(
    core.createInitialState(),
    "level-1",
    "sprinter",
    "time-trial",
  );
  const checkpointChallenge = core.startRace(
    core.createInitialState(),
    "level-1",
    "sprinter",
    "checkpoint-challenge",
  );

  assert.equal(
    timeTrial.remaining,
    core.getLevel("level-1").raceTime +
      core.getMode("time-trial").timeBonus,
  );
  assert.equal(
    checkpointChallenge.remaining,
    core.getLevel("level-1").raceTime +
      core.getMode("checkpoint-challenge").timeBonus,
  );
});

test("evaluates mode-specific objectives", () => {
  const level = core.getLevel("level-1");
  const checkpointState = {
    ...core.createInitialState("level-1", "sprinter", "checkpoint-challenge"),
    checkpoints: level.checkpoints.map((checkpoint) => checkpoint.id),
  };
  const coinState = {
    ...core.createInitialState("level-1", "sprinter", "coin-collection"),
    coinsCollected: Object.fromEntries(
      level.coins.slice(0, 6).map((coin) => [coin.id, true]),
    ),
  };
  const survivalState = {
    ...core.createInitialState("level-1", "sprinter", "survival"),
    health: 1,
  };

  assert.equal(
    core.isObjectiveComplete(checkpointState, level, "checkpoint-challenge"),
    true,
  );
  assert.equal(
    core.isObjectiveComplete(coinState, level, "coin-collection"),
    true,
  );
  assert.equal(
    core.isObjectiveComplete(survivalState, level, "survival"),
    true,
  );
});

test("finishes coin collection mode after the target is collected", () => {
  const level = core.getLevel("level-1");
  const initial = {
    ...core.createInitialState("level-1", "sprinter", "coin-collection"),
    status: "racing",
    worldY: level.finishWorldY + 1,
    coinsCollected: Object.fromEntries(
      level.coins.slice(0, 6).map((coin) => [coin.id, true]),
    ),
  };
  const finished = core.updateRace(initial, {}, 0.1);

  assert.equal(finished.status, "finished");
  assert.equal(finished.modeId, "coin-collection");
});

test("fails a level when its objective is incomplete", () => {
  const level = core.getLevel("level-2");
  const initial = {
    ...core.createInitialState("level-2"),
    status: "racing",
    worldY: level.finishWorldY + 1,
    checkpoints: level.checkpoints.map(
      (checkpoint) => checkpoint.id,
    ),
  };
  const failed = core.updateRace(initial, {}, 0.1);

  assert.equal(failed.status, "objective_failed");
  assert.equal(failed.checkpoints.length, level.checkpoints.length);
});

test("finishes when the boat reaches the finish world position", () => {
  const almostFinished = {
    ...core.startRace(core.createInitialState()),
    worldY: core.CONFIG.finishWorldY + 1,
    checkpoints: core.CONFIG.checkpoints.map(
      (checkpoint) => checkpoint.id,
    ),
  };
  const finished = core.updateRace(almostFinished, {}, 0.1);

  assert.equal(finished.status, "finished");
  assert.equal(finished.worldY, core.CONFIG.finishWorldY);
  assert.equal(core.getProgress(finished), 1);
});

test("times out when the race timer expires", () => {
  const almostExpired = {
    ...core.startRace(core.createInitialState()),
    elapsed: core.CONFIG.raceTime - 0.01,
    remaining: 0.01,
  };
  const timedOut = core.updateRace(almostExpired, {}, 0.1);

  assert.equal(timedOut.status, "timeout");
  assert.equal(timedOut.remaining, 0);
});
