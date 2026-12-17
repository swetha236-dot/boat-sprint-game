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

test("moves forward and steers within track bounds", () => {
  const initial = core.startRace(core.createInitialState());
  const moved = core.updateRace(initial, { right: true, up: true }, 0.1);

  assert.ok(moved.worldY < initial.worldY);
  assert.ok(moved.x > initial.x);
  assert.equal(moved.speed, core.CONFIG.boostSpeed);

  const atRightEdge = core.updateRace(
    { ...moved, x: core.CONFIG.trackRight },
    { right: true },
    1,
  );
  assert.equal(atRightEdge.x, core.CONFIG.trackRight);
});

test("finishes when the boat reaches the finish world position", () => {
  const almostFinished = {
    ...core.startRace(core.createInitialState()),
    worldY: core.CONFIG.finishWorldY + 1,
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
