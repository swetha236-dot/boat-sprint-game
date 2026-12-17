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
    baseSpeed: 220,
    boostSpeed: 300,
    brakeSpeed: 145,
    steerSpeed: 270,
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
      speed: CONFIG.baseSpeed,
      steering: 0,
      finishTime: null,
    };
  }

  function startRace(state) {
    const next = createInitialState();
    next.status = "racing";
    return next;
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

    next.steering = left === right ? 0 : left ? -1 : 1;
    next.speed = up ? CONFIG.boostSpeed : down ? CONFIG.brakeSpeed : CONFIG.baseSpeed;
    next.x = clamp(
      next.x + next.steering * CONFIG.steerSpeed * dt,
      CONFIG.trackLeft,
      CONFIG.trackRight,
    );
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
    createInitialState,
    startRace,
    updateRace,
    getProgress,
    formatTime,
  };
});
