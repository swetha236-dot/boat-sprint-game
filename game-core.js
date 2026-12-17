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
      gateResults: {},
      gateFeedback: null,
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

  function updateRace(state, input, deltaSeconds) {
    if (state.status !== "racing") {
      return state;
    }

    const dt = clamp(Number(deltaSeconds) || 0, 0, 0.1);
    const next = { ...state };
    const previousWorldY = next.worldY;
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

    if (next.gateFeedback && next.elapsed >= next.gateFeedback.expiresAt) {
      next.gateFeedback = null;
    }

    CONFIG.gates.forEach((gate) => {
      if (
        next.gateResults[gate.id] ||
        previousWorldY < gate.worldY ||
        next.worldY > gate.worldY
      ) {
        return;
      }

      const opening = getGateOpening(gate, next.elapsed);
      const success =
        Math.abs(next.x - opening.center) <=
        opening.width / 2 - CONFIG.boatRadius;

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
      }
    });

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
    getGateOpening,
    createInitialState,
    startRace,
    updateRace,
    getProgress,
    formatTime,
  };
});
