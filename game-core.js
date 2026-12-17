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
    currents: Object.freeze([
      Object.freeze({ fromY: -850, toY: -1450, direction: 1, strength: 55, type: "weak" }),
      Object.freeze({ fromY: -2050, toY: -2750, direction: -1, strength: 125, type: "strong" }),
      Object.freeze({ fromY: -3400, toY: -4100, direction: -1, strength: 70, type: "weak" }),
      Object.freeze({ fromY: -5000, toY: -5800, direction: 1, strength: 140, type: "strong" }),
    ]),
  });

  function clamp(value, minimum, maximum) {
    return Math.min(maximum, Math.max(minimum, value));
  }

  function createInitialState() {
    return {
      status: "ready",
      elapsed: 0,
      remaining: CONFIG.raceTime,
      worldY: CONFIG.startWorldY,
      x: CONFIG.canvasWidth / 2,
      speed: CONFIG.minSpeed,
      velocityX: 0,
      currentVelocityX: 0,
      steering: 0,
      finishTime: null,
    };
  }

  function startRace(state) {
    const next = createInitialState();
    next.status = "racing";
    return next;
  }

  function moveToward(value, target, maximumDelta) {
    if (value < target) {
      return Math.min(value + maximumDelta, target);
    }
    return Math.max(value - maximumDelta, target);
  }

  function getCurrentAt(worldY) {
    return CONFIG.currents.find(
      (current) => worldY <= current.fromY && worldY >= current.toY,
    ) || null;
  }

  function updateRace(state, input, deltaSeconds) {
    if (state.status !== "racing") {
      return state;
    }

    const dt = clamp(Number(deltaSeconds) || 0, 0, 0.1);
    const next = { ...state };
    const left = Boolean(input && input.left);
    const right = Boolean(input && input.right);
    const up = Boolean(input && input.up);
    const down = Boolean(input && input.down);

    const targetSteering = left === right ? 0 : left ? -1 : 1;
    const targetSpeed = up
      ? CONFIG.boostSpeed
      : down
        ? CONFIG.brakeSpeed
        : CONFIG.baseSpeed;
    const speedDifference = targetSpeed - next.speed;
    let speedRate;

    if (speedDifference > 0) {
      speedRate = up ? CONFIG.boostAcceleration : CONFIG.speedAcceleration;
    } else if (down) {
      speedRate = CONFIG.brakeDeceleration;
    } else {
      speedRate = CONFIG.speedDeceleration;
    }

    next.steering = moveToward(
      next.steering,
      targetSteering,
      CONFIG.turnResponse * dt,
    );
    next.speed = clamp(
      moveToward(next.speed, targetSpeed, speedRate * dt),
      CONFIG.minSpeed,
      CONFIG.boostSpeed,
    );

    const targetVelocityX = next.steering * CONFIG.maxLateralSpeed;
    const lateralRate =
      targetSteering === 0 ? CONFIG.lateralDeceleration : CONFIG.lateralAcceleration;
    next.velocityX = moveToward(
      next.velocityX,
      targetVelocityX,
      lateralRate * dt,
    );

    const current = getCurrentAt(next.worldY);
    next.currentVelocityX = current
      ? current.direction * current.strength
      : 0;

    const boundaryLeft = CONFIG.trackLeft + CONFIG.boatRadius;
    const boundaryRight = CONFIG.trackRight - CONFIG.boatRadius;
    next.x = clamp(
      next.x + (next.velocityX + next.currentVelocityX) * dt,
      boundaryLeft,
      boundaryRight,
    );
    if (next.x === boundaryLeft || next.x === boundaryRight) {
      next.velocityX = 0;
    }

    next.worldY -= next.speed * dt;
    next.elapsed += dt;
    next.remaining = Math.max(0, CONFIG.raceTime - next.elapsed);

    if (next.worldY <= CONFIG.finishWorldY) {
      next.worldY = CONFIG.finishWorldY;
      next.status = "finished";
      next.finishTime = next.elapsed;
    } else if (next.remaining <= 0) {
      next.remaining = 0;
      next.status = "timeout";
    }

    return next;
  }

  function getProgress(state) {
    const distance = CONFIG.startWorldY - CONFIG.finishWorldY;
    return clamp(-state.worldY / distance, 0, 1);
  }

  function formatTime(seconds) {
    return Math.max(0, seconds).toFixed(1);
  }

  return {
    CONFIG,
    clamp,
    moveToward,
    getCurrentAt,
    createInitialState,
    startRace,
    updateRace,
    getProgress,
    formatTime,
  };
});
