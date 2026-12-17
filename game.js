(function () {
  "use strict";

  const core = window.BoatSprintCore;
  const canvas = document.getElementById("game-canvas");
  const context = canvas.getContext("2d");
  const overlay = document.getElementById("game-overlay");
  const overlayKicker = document.getElementById("overlay-kicker");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayText = document.getElementById("overlay-text");
  const startButton = document.getElementById("start-button");
  const instructionsButton = document.getElementById("instructions-button");
  const highScoreButton = document.getElementById("high-score-button");
  const settingsButton = document.getElementById("settings-button");
  const menuPanel = document.getElementById("menu-panel");
  const menuPanelKicker = document.getElementById("menu-panel-kicker");
  const menuPanelTitle = document.getElementById("menu-panel-title");
  const menuPanelContent = document.getElementById("menu-panel-content");
  const menuPanelClose = document.getElementById("menu-panel-close");
  const pauseButton = document.getElementById("pause-button");
  const timerElement = document.getElementById("timer");
  const distanceElement = document.getElementById("distance");
  const currentElement = document.getElementById("current");
  const gatesElement = document.getElementById("gates");
  const hitsElement = document.getElementById("hits");
  const healthElement = document.getElementById("health");
  const checkpointsElement = document.getElementById("checkpoints");
  const scoreElement = document.getElementById("score");
  const personalBestElement = document.getElementById("personal-best");
  const powerUpStatusElement = document.getElementById("power-up-status");
  const positionElement = document.getElementById("position");
  const levelObjectiveElement = document.getElementById("level-objective");
  const levelButtons = Array.from(document.querySelectorAll("[data-level]"));
  const boatButtons = Array.from(document.querySelectorAll("[data-boat]"));
  const modeButtons = Array.from(document.querySelectorAll("[data-mode]"));
  const statusText = document.getElementById("status-text");
  const touchButtons = Array.from(document.querySelectorAll("[data-control]"));

  const input = {
    left: false,
    right: false,
    up: false,
    down: false,
  };

  let state = core.createInitialState();
  let lastFrameTime = 0;
  let animationFrame = 0;
  let audioContext = null;
  let engineOscillator = null;
  let engineGain = null;
  let musicOscillator = null;
  let musicGain = null;
  let particles = [];
  let trailParticles = [];
  let transitionAlpha = 0;
  let transitionDirection = 0;
  let personalBest = loadPersonalBest();
  let completedLevels = loadCompletedLevels();
  let selectedLevelId = "level-1";
  let selectedBoatId = "sprinter";
  let selectedModeId = "normal";
  let settings = loadSettings();

  function loadSettings() {
    try {
      const stored = JSON.parse(
        window.localStorage.getItem("boatSprintSettings") || "{}",
      );
      return {
        sound: stored.sound !== false,
        reducedMotion: stored.reducedMotion === true,
        hudScale: stored.hudScale === "compact" ? "compact" : "full",
      };
    } catch (error) {
      console.warn("Could not read Boat Sprint settings.", error);
      return { sound: true, reducedMotion: false, hudScale: "full" };
    }
  }

  function saveSettings() {
    try {
      window.localStorage.setItem(
        "boatSprintSettings",
        JSON.stringify(settings),
      );
    } catch (error) {
      console.warn("Could not save Boat Sprint settings.", error);
    }
  }

  function loadCompletedLevels() {
    try {
      const stored = JSON.parse(
        window.localStorage.getItem("boatSprintCompletedLevels") || "[]",
      );
      return Array.isArray(stored) ? stored : [];
    } catch (error) {
      console.warn("Could not read completed Boat Sprint levels.", error);
      return [];
    }
  }

  function updateBoatSelector() {
    boatButtons.forEach((button) => {
      const boatId = button.dataset.boat;
      const boat = core.getBoat(boatId);
      const unlocked = core.isBoatUnlocked(boatId, completedLevels);
      button.disabled = !unlocked;
      button.classList.toggle("active", boatId === selectedBoatId);
      button.classList.toggle("unlocked", unlocked);
      button.textContent = unlocked
        ? `${boat.name} · ${boat.description}`
        : `${boat.name} · Complete ${boat.unlockLevel}`;
    });
  }

  function saveCompletedLevels() {
    try {
      window.localStorage.setItem(
        "boatSprintCompletedLevels",
        JSON.stringify(completedLevels),
      );
    } catch (error) {
      console.warn("Could not save completed Boat Sprint levels.", error);
    }
  }

  function getActiveLevel() {
    return core.getLevel(state.levelId);
  }

  function updateLevelSelector() {
    levelButtons.forEach((button) => {
      const levelId = button.dataset.level;
      const level = core.getLevel(levelId);
      const unlocked = core.isLevelUnlocked(levelId, completedLevels);
      const complete = completedLevels.includes(levelId);
      button.disabled = !unlocked;
      button.classList.toggle("active", levelId === selectedLevelId);
      button.classList.toggle("completed", complete);
      button.textContent = complete
        ? `${level.name} ✓`
        : unlocked
          ? level.name
          : `${level.name} 🔒`;
    });

  }

  function updateModeSelector() {
    modeButtons.forEach((button) => {
      const modeId = button.dataset.mode;
      const mode = core.getMode(modeId);
      button.classList.toggle("active", modeId === selectedModeId);
      button.textContent = mode.name;
    });

    const level = core.getLevel(selectedLevelId);
    const mode = core.getMode(selectedModeId);
    levelObjectiveElement.textContent =
      `${level.layout} · ${mode.description} · ${mode.objective}`;
  }

  function loadPersonalBest() {
    try {
      const stored = Number(window.localStorage.getItem("boatSprintPersonalBest"));
      return Number.isFinite(stored) && stored > 0 ? stored : 0;
    } catch (error) {
      console.warn("Could not read Boat Sprint personal best.", error);
      return 0;
    }
  }

  function savePersonalBest(score) {
    try {
      window.localStorage.setItem("boatSprintPersonalBest", String(score));
    } catch (error) {
      console.warn("Could not save Boat Sprint personal best.", error);
    }
  }

  function ensureAudioContext() {
    if (!audioContext) {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioContext;
  }

  function playCollisionSound() {
    if (!settings.sound) {
      return;
    }

    function playTone(frequency, duration, type = "sine", volume = 0.08) {
      if (!settings.sound) {
        return;
      }
      const audio = ensureAudioContext();
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, audio.currentTime);
      gain.gain.setValueAtTime(volume, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        audio.currentTime + duration,
      );
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start();
      oscillator.stop(audio.currentTime + duration);
    }

    function playSplashSound() {
      playTone(260, 0.12, "triangle", 0.055);
    }

    function playCoinSound() {
      playTone(880, 0.12, "sine", 0.09);
      window.setTimeout(() => playTone(1320, 0.09, "sine", 0.07), 55);
    }

    function playGateSound() {
      playTone(520, 0.16, "square", 0.055);
    }

    function startEngineSound() {
      if (!settings.sound || engineOscillator) {
        return;
      }
      const audio = ensureAudioContext();
      engineOscillator = audio.createOscillator();
      engineGain = audio.createGain();
      engineOscillator.type = "sawtooth";
      engineOscillator.frequency.value = 62;
      engineGain.gain.value = 0.018;
      engineOscillator.connect(engineGain);
      engineGain.connect(audio.destination);
      engineOscillator.start();
    }

    function stopEngineSound() {
      if (!engineOscillator) {
        return;
      }
      engineOscillator.stop();
      engineOscillator.disconnect();
      engineGain.disconnect();
      engineOscillator = null;
      engineGain = null;
    }

    function updateEngineSound() {
      if (!engineOscillator || !engineGain) {
        return;
      }
      const audio = ensureAudioContext();
      const speedRatio = core.clamp(
        state.speed / core.CONFIG.powerUpBoostSpeed,
        0,
        1,
      );
      engineOscillator.frequency.setTargetAtTime(
        58 + speedRatio * 72,
        audio.currentTime,
        0.08,
      );
      engineGain.gain.setTargetAtTime(
        0.012 + speedRatio * 0.038,
        audio.currentTime,
        0.08,
      );
    }

    function startMusic() {
      if (!settings.sound || musicOscillator) {
        return;
      }
      const audio = ensureAudioContext();
      musicOscillator = audio.createOscillator();
      musicGain = audio.createGain();
      musicOscillator.type = "triangle";
      musicOscillator.frequency.value = 110;
      musicGain.gain.value = 0.012;
      musicOscillator.connect(musicGain);
      musicGain.connect(audio.destination);
      musicOscillator.start();
    }

    function stopMusic() {
      if (!musicOscillator) {
        return;
      }
      musicOscillator.stop();
      musicOscillator.disconnect();
      musicGain.disconnect();
      musicOscillator = null;
      musicGain = null;
    }
    const audio = ensureAudioContext();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = "sawtooth";
    oscillator.frequency.setValueAtTime(110, audio.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(
      48,
      audio.currentTime + 0.16,
    );
    gain.gain.setValueAtTime(0.12, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audio.currentTime + 0.18,
    );
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + 0.19);
  }

  function setOverlay(kicker, title, text, buttonText) {
    overlayKicker.textContent = kicker;
    overlayTitle.textContent = title;
    overlayText.textContent = text;
    startButton.textContent = buttonText;
    overlay.classList.remove("hidden");
  }

  function hideOverlay() {
    overlay.classList.add("hidden");
  }

  function showMenuPanel(kicker, title, content) {
    menuPanelKicker.textContent = kicker;
    menuPanelTitle.textContent = title;
    menuPanelContent.innerHTML = content;
    menuPanel.classList.remove("hidden");
  }

  function hideMenuPanel() {
    menuPanel.classList.add("hidden");
  }

  function showInstructions() {
    showMenuPanel(
      "GAME GUIDE",
      "How to Play",
      `
        <ul>
          <li>Steer with WASD or arrow keys; touch controls appear on mobile.</li>
          <li>Use W/Up to boost and S/Down to brake.</li>
          <li>Clear gates, checkpoints, and collectibles to earn points.</li>
          <li>Avoid obstacles and riverbanks to preserve health.</li>
          <li>Complete the selected level objective before the finish.</li>
        </ul>
      `,
    );
  }

  function showHighScores() {
    showMenuPanel(
      "PERSONAL RECORD",
      "High Scores",
      `
        <div class="setting-row">
          <span>Personal Best</span>
          <strong>${personalBest.toLocaleString()}</strong>
        </div>
        <div class="setting-row">
          <span>Completed Levels</span>
          <strong>${completedLevels.length}/5</strong>
        </div>
      `,
    );
  }

  function showSettings() {
    showMenuPanel(
      "PREFERENCES",
      "Settings",
      `
        <label class="setting-row">
          <span>Sound Effects</span>
          <input id="setting-sound" type="checkbox" ${settings.sound ? "checked" : ""}>
        </label>
        <label class="setting-row">
          <span>Reduced Motion</span>
          <input id="setting-motion" type="checkbox" ${settings.reducedMotion ? "checked" : ""}>
        </label>
        <label class="setting-row">
          <span>Compact HUD</span>
          <input id="setting-hud" type="checkbox" ${settings.hudScale === "compact" ? "checked" : ""}>
        </label>
      `,
    );

    document.getElementById("setting-sound").addEventListener("change", (event) => {
      settings.sound = event.target.checked;
      saveSettings();
    });
    document.getElementById("setting-motion").addEventListener("change", (event) => {
      settings.reducedMotion = event.target.checked;
      document.body.classList.toggle("reduced-motion", settings.reducedMotion);
      saveSettings();
    });
    document.getElementById("setting-hud").addEventListener("change", (event) => {
      settings.hudScale = event.target.checked ? "compact" : "full";
      document.body.classList.toggle("compact-hud", settings.hudScale === "compact");
      saveSettings();
    });
  }

  function pauseRace() {
    if (state.status !== "racing") {
      return;
    }
    state.status = "paused";
    showMenuPanel(
      "RACE PAUSED",
      "Paused",
      `<p>Take a breather. The river will wait for you.</p>
       <button id="resume-button" type="button">Resume Race</button>
       <button id="menu-button" type="button">Main Menu</button>`,
    );
    document.getElementById("resume-button").addEventListener("click", () => {
      state.status = "racing";
      hideMenuPanel();
      lastFrameTime = performance.now();
    });
    document.getElementById("menu-button").addEventListener("click", () => {
      state.status = "ready";
      hideMenuPanel();
      pauseButton.classList.remove("visible");
      overlay.classList.remove("hidden");
      updateLevelSelector();
      updateModeSelector();
      updateBoatSelector();
    });
  }

  function resumeRace() {
    if (state.status !== "paused") {
      return;
    }
    state.status = "racing";
    hideMenuPanel();
    lastFrameTime = performance.now();
  }

  function startRace() {
    ensureAudioContext();
    state = core.startRace(
      state,
      selectedLevelId,
      selectedBoatId,
      selectedModeId,
    );
    lastFrameTime = performance.now();
    hideOverlay();
    pauseButton.classList.add("visible");
    transitionDirection = 1;
    transitionAlpha = 0;
    startEngineSound();
    startMusic();
    statusText.textContent = "Race in progress";
    updateHud();
  }

  function showRaceResult() {
    pauseButton.classList.remove("visible");
    stopEngineSound();
    stopMusic();
    transitionDirection = -1;
    transitionAlpha = 1;
    const gameCard = document.querySelector(".game-card");
    gameCard.classList.remove("victory-flash", "defeat-shake");
    void gameCard.offsetWidth;
    gameCard.classList.add(
      state.status === "finished" ? "victory-flash" : "defeat-shake",
    );

    if (state.status === "objective_failed") {
      setOverlay(
        "OBJECTIVE NOT COMPLETE",
        "Objective failed!",
        `${core.getLevel(state.levelId).objective.text}.`,
        "Try Again",
      );
      statusText.textContent = "Level objective incomplete";
    } else if (state.status === "invalid_finish") {
      setOverlay(
        "CHECKPOINTS REQUIRED",
        "Finish invalid!",
        `You reached the finish without all checkpoints. Cleared ${state.checkpoints.length}/${getActiveLevel().checkpoints.length}.`,
        "Race Again",
      );
      statusText.textContent = "Required checkpoints missing";
    } else if (state.status === "wrecked") {
      setOverlay(
        "BOAT DAMAGED",
        "Boat wrecked!",
        `Your boat took too much damage. Health reached zero after ${core.formatTime(state.elapsed)} seconds.`,
        "Try Again",
      );
      statusText.textContent = "Boat wrecked";
    } else if (state.status === "finished") {
      if (!completedLevels.includes(state.levelId)) {
        completedLevels = [...completedLevels, state.levelId];
        saveCompletedLevels();
        updateLevelSelector();
        updateBoatSelector();
      }
      if (state.finalScore > personalBest) {
        personalBest = state.finalScore;
        savePersonalBest(personalBest);
      }
      const playerRank = state.ranking.findIndex(
        (entry) => entry.id === "player",
      ) + 1;
      setOverlay(
        "FINISH LINE",
        "Race complete!",
        `You reached the finish in ${core.formatTime(state.finishTime)} seconds. Final score: ${state.finalScore.toLocaleString()}. Race position: ${playerRank}/${state.ranking.length}.`,
        "Race Again",
      );
      statusText.textContent = "Race complete";
    } else {
      setOverlay(
        "TIME EXPIRED",
        "The river won!",
        "The timer reached zero. Boost your pace and try the race again.",
        "Try Again",
      );
      statusText.textContent = "Time expired";
    }
  }

  function updateHud() {
    const level = getActiveLevel();
    const mode = core.getMode(state.modeId);
    timerElement.textContent = core.formatTime(state.remaining);
    timerElement.parentElement.classList.toggle(
      "urgent",
      state.remaining < 10,
    );
    distanceElement.textContent = `${Math.round(core.getProgress(state) * 100)}%`;
    const current = core.getCurrentAt(state.worldY, state.levelId);
    currentElement.textContent = current
      ? `${current.type.toUpperCase()} ${current.direction > 0 ? "→" : "←"}`
      : "CALM";
    const clearedGates = Object.values(state.gateResults).filter(
      (result) => result === "success",
    ).length;
    gatesElement.textContent = `${clearedGates}/${level.gates.length}`;
    hitsElement.textContent = Object.keys(state.obstacleHits).length;
    healthElement.textContent =
      state.elapsed < state.recoveryUntil
        ? `${state.health}% REC`
        : `${state.health}%`;
    checkpointsElement.textContent =
      `${state.checkpoints.length}/${level.checkpoints.length}`;
    scoreElement.textContent = core.calculateFinalScore(state).toLocaleString();
    personalBestElement.textContent = personalBest.toLocaleString();
    const positions = core.getRacePositions(state);
    const playerPosition = positions.findIndex(
      (entry) => entry.id === "player",
    ) + 1;
    positionElement.textContent =
      mode.opponentCount === 0
        ? "SOLO"
        : `${playerPosition}/${positions.length}`;
    const speedStatus = core.getPowerUpStatus(
      state,
      "speedBoost",
      state.elapsed,
    );
    const resistanceStatus = core.getPowerUpStatus(
      state,
      "currentResistance",
      state.elapsed,
    );
    const statuses = [];
    if (speedStatus.active) {
      statuses.push(`BOOST ${speedStatus.remaining.toFixed(1)}s`);
    }

    if (resistanceStatus.active) {
      statuses.push(`RESIST ${resistanceStatus.remaining.toFixed(1)}s`);
    }

    powerUpStatusElement.textContent =
      statuses.length > 0 ? statuses.join(" · ") : "READY";

    if (state.checkpointFeedback) {
      statusText.textContent = state.checkpointFeedback.message;
    } else if (state.obstacleFeedback) {
      statusText.textContent = state.obstacleFeedback.message;
    } else if (state.gateFeedback) {
      statusText.textContent = state.gateFeedback.message;
    } else {
      statusText.textContent =
        state.status === "racing" ? "Race in progress" : statusText.textContent;
    }

  }

  function spawnSplashParticle() {
    const speedRatio = core.clamp(
      state.speed / core.CONFIG.baseSpeed,
      0,
      1.5,
    );
    if (speedRatio <= 0.15) {
      return;
    }

    particles.push({
      x: state.x + (Math.random() - 0.5) * 30,
      y: core.CONFIG.canvasHeight / 2 + 195,
      vx: (Math.random() - 0.5) * 90,
      vy: 45 + Math.random() * 90,
      life: 0.45 + Math.random() * 0.35,
      size: 2 + Math.random() * 4,
    });
  }

  function spawnTrailParticle() {
    if (state.speed < core.CONFIG.baseSpeed * 0.65) {
      return;
    }
    trailParticles.push({
      x: state.x + (Math.random() - 0.5) * 24,
      y: core.CONFIG.canvasHeight / 2 + 205,
      vx: (Math.random() - 0.5) * 35,
      vy: 35 + Math.random() * 50,
      life: 0.55 + Math.random() * 0.3,
      size: 2 + Math.random() * 3,
      color:
        core.getPowerUpStatus(state, "speedBoost", state.elapsed).active
          ? "#38bdf8"
          : "#e0f2fe",
    });
  }

  function updateParticles(deltaSeconds) {
    particles = particles.filter((particle) => {
      particle.life -= deltaSeconds;
      particle.x += particle.vx * deltaSeconds;
      particle.y += particle.vy * deltaSeconds;
      particle.vy += 80 * deltaSeconds;
      return particle.life > 0;
    });
    trailParticles = trailParticles.filter((particle) => {
      particle.life -= deltaSeconds;
      particle.x += particle.vx * deltaSeconds;
      particle.y += particle.vy * deltaSeconds;
      return particle.life > 0;
    });
  }

  function drawParticles() {
    particles.forEach((particle) => {
      context.save();
      context.globalAlpha = core.clamp(particle.life / 0.5, 0, 1);
      context.fillStyle = "#bae6fd";
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      context.fill();
      context.restore();
    });

    trailParticles.forEach((particle) => {
      context.save();
      context.globalAlpha = core.clamp(particle.life / 0.8, 0, 1);
      context.fillStyle = particle.color;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      context.fill();
      context.restore();
    });
  }

  function drawTransition() {
    if (transitionDirection === 0) {
      return;
    }
    context.save();
    context.fillStyle = `rgba(3, 18, 31, ${transitionAlpha})`;
    context.fillRect(0, 0, core.CONFIG.canvasWidth, core.CONFIG.canvasHeight);
    context.restore();
  }

  function updateInput(key, isPressed) {
    const mappings = {
      ArrowLeft: "left",
      a: "left",
      A: "left",
      ArrowRight: "right",
      d: "right",
      D: "right",
      ArrowUp: "up",
      w: "up",
      W: "up",
      ArrowDown: "down",
      s: "down",
      S: "down",
    };
    const control = mappings[key];
    if (control) {
      input[control] = isPressed;
      return true;
    }
    return false;
  }

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      if (state.status === "racing") {
        pauseRace();
      } else if (state.status === "paused") {
        resumeRace();
      }
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      if (state.status !== "racing") {
        event.preventDefault();
        startRace();
      }
      return;
    }

    if (updateInput(event.key, true)) {
      event.preventDefault();
    }
  }

  function handleKeyUp(event) {
    if (updateInput(event.key, false)) {
      event.preventDefault();
    }
  }

  function bindTouchControls() {
    touchButtons.forEach((button) => {
      const control = button.dataset.control;

      function press(event) {
        event.preventDefault();
        input[control] = true;
        button.classList.add("active");
      }

      function release(event) {
        event.preventDefault();
        input[control] = false;
        button.classList.remove("active");
      }

      button.addEventListener("pointerdown", press);
      button.addEventListener("pointerup", release);
      button.addEventListener("pointercancel", release);
      button.addEventListener("lostpointercapture", release);
    });
  }

  function worldToCanvasY(worldY, cameraY) {
    return worldY - cameraY + core.CONFIG.canvasHeight / 2;
  }

  function drawRiver(cameraY) {
    const width = core.CONFIG.canvasWidth;
    const height = core.CONFIG.canvasHeight;
    const level = getActiveLevel();
    const trackLeft = level.trackLeft;
    const trackRight = level.trackRight;

    context.fillStyle = "#075985";
    context.fillRect(0, 0, width, height);

    const bankGradient = context.createLinearGradient(0, 0, width, 0);
    bankGradient.addColorStop(0, "#14532d");
    bankGradient.addColorStop(0.18, "#166534");
    bankGradient.addColorStop(0.82, "#166534");
    bankGradient.addColorStop(1, "#14532d");
    context.fillStyle = bankGradient;
    context.fillRect(0, 0, trackLeft, height);
    context.fillRect(trackRight, 0, width - trackRight, height);

    context.fillStyle = "#0ea5e9";
    context.fillRect(trackLeft, 0, trackRight - trackLeft, height);

    const waterGradient = context.createLinearGradient(trackLeft, 0, trackRight, 0);
    waterGradient.addColorStop(0, "rgba(3, 105, 161, 0.16)");
    waterGradient.addColorStop(0.5, "rgba(125, 211, 252, 0.08)");
    waterGradient.addColorStop(1, "rgba(3, 105, 161, 0.16)");
    context.fillStyle = waterGradient;
    context.fillRect(trackLeft, 0, trackRight - trackLeft, height);

    context.strokeStyle = "rgba(186, 230, 253, 0.38)";
    context.lineWidth = 3;
    const waveOffset = ((-cameraY * 0.22) % 70 + 70) % 70;
    for (let y = waveOffset - 70; y < height + 70; y += 70) {
      context.beginPath();
      for (let x = trackLeft + 10; x <= trackRight - 10; x += 20) {
        const waveY = y + Math.sin((x + cameraY) * 0.035) * 5;
        if (x === trackLeft + 10) {
          context.moveTo(x, waveY);
        } else {
          context.lineTo(x, waveY);
        }

      }
      context.stroke();
    }

    context.strokeStyle = "rgba(255, 255, 255, 0.18)";
    context.lineWidth = 2;
    context.setLineDash([18, 28]);
    context.beginPath();
    context.moveTo(width / 2, 0);
    context.lineTo(width / 2, height);
    context.stroke();
    context.setLineDash([]);

    context.fillStyle = "#84cc16";
    for (let y = ((-cameraY * 0.4) % 110 + 110) % 110 - 110; y < height; y += 110) {
      context.beginPath();
      context.arc(trackLeft - 38, y, 18, 0, Math.PI * 2);
      context.arc(trackRight + 38, y + 28, 20, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawCurrentZones(cameraY, timestamp) {
    const level = getActiveLevel();
    const trackWidth = level.trackRight - level.trackLeft;
    const phase = timestamp * 0.002;

    level.currents.forEach((current) => {
      const top = worldToCanvasY(current.toY, cameraY);
      const bottom = worldToCanvasY(current.fromY, cameraY);
      const visibleTop = Math.max(-50, Math.min(core.CONFIG.canvasHeight + 50, top));
      const visibleBottom = Math.max(-50, Math.min(core.CONFIG.canvasHeight + 50, bottom));

      if (visibleBottom < 0 || visibleTop > core.CONFIG.canvasHeight) {
        return;
      }

      const zoneHeight = Math.max(0, visibleBottom - visibleTop);
      const danger = current.type === "strong";
      context.fillStyle = danger
        ? "rgba(249, 115, 22, 0.16)"
        : "rgba(56, 189, 248, 0.12)";
      context.fillRect(level.trackLeft, visibleTop, trackWidth, zoneHeight);

      context.strokeStyle = danger
        ? "rgba(253, 186, 116, 0.78)"
        : "rgba(186, 230, 253, 0.58)";
      context.lineWidth = danger ? 3 : 2;
      context.setLineDash([12, 10]);
      context.strokeRect(
        level.trackLeft + 8,
        visibleTop + 8,
        trackWidth - 16,
        Math.max(0, zoneHeight - 16),
      );
      context.setLineDash([]);

      const arrowDirection = current.direction;
      const arrowSpacing = 74;
      const arrowOffset =
        ((phase * current.strength * 0.18) % arrowSpacing + arrowSpacing) % arrowSpacing;
      context.fillStyle = danger ? "#fed7aa" : "#bae6fd";
      context.font = "900 28px system-ui";
      context.textAlign = "center";
      context.textBaseline = "middle";

      for (
        let y = visibleTop + arrowOffset;
        y < visibleBottom;
        y += arrowSpacing
      ) {
        context.fillText(
          arrowDirection > 0 ? "→" : "←",
          core.CONFIG.canvasWidth / 2,
          y,
        );
      }

      if (zoneHeight > 45) {
        context.fillStyle = danger ? "#ffedd5" : "#e0f2fe";
        context.font = "800 13px system-ui";
        context.textAlign = "center";
        context.textBaseline = "alphabetic";
        context.fillText(
          `${current.type.toUpperCase()} CURRENT`,
          core.CONFIG.canvasWidth / 2,
          visibleTop + 28,
        );
      }
    });
  }

  function drawRaceLine(worldY, cameraY, label, color) {
    const y = worldToCanvasY(worldY, cameraY);
    if (y < -30 || y > core.CONFIG.canvasHeight + 30) {
      return;
    }

    context.fillStyle = color;
    const level = getActiveLevel();
    context.fillRect(level.trackLeft, y - 8, level.trackRight - level.trackLeft, 16);

    context.fillStyle = "rgba(255, 255, 255, 0.9)";
    context.font = "800 18px system-ui";
    context.textAlign = "center";
    context.fillText(label, core.CONFIG.canvasWidth / 2, y - 18);
  }

  function drawCheckpoints(cameraY, timestamp) {
    getActiveLevel().checkpoints.forEach((checkpoint, index) => {
      const y = worldToCanvasY(checkpoint.worldY, cameraY);
      if (y < -80 || y > core.CONFIG.canvasHeight + 80) {
        return;
      }

      const complete = state.checkpoints.includes(checkpoint.id);
      const required = state.checkpoints.length === index;
      const pulse = 1 + Math.sin(timestamp * 0.006 + index) * 0.12;
      context.save();
      context.translate(checkpoint.center, y);
      context.scale(pulse, pulse);
      context.strokeStyle = complete
        ? "#4ade80"
        : required
          ? "#facc15"
          : "#94a3b8";
      context.lineWidth = complete ? 6 : 4;
      context.setLineDash(complete ? [] : [12, 10]);
      context.beginPath();
      context.arc(0, 0, core.CONFIG.checkpointRadius, 0, Math.PI * 2);
      context.stroke();
      context.setLineDash([]);
      context.fillStyle = complete
        ? "rgba(34, 197, 94, 0.16)"
        : "rgba(250, 204, 21, 0.10)";
      context.beginPath();
      context.arc(0, 0, core.CONFIG.checkpointRadius, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#f8fafc";
      context.font = "900 15px system-ui";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(
        complete ? "CLEARED" : `CHECKPOINT ${index + 1}`,
        0,
        0,
      );
      context.restore();
    });
  }

  function drawRewards(cameraY, timestamp) {
    getActiveLevel().rewards.forEach((reward) => {
      if (state.rewardsCollected[reward.id]) {
        return;
      }

      const y = worldToCanvasY(reward.worldY, cameraY);
      if (y < -60 || y > core.CONFIG.canvasHeight + 60) {
        return;
      }

      const pulse = 1 + Math.sin(timestamp * 0.008 + reward.worldY) * 0.16;
      context.save();
      context.translate(reward.center, y);
      context.scale(pulse, pulse);
      context.shadowColor = "#facc15";
      context.shadowBlur = 18;
      context.fillStyle = "#facc15";
      context.beginPath();
      context.arc(0, 0, reward.radius, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
      context.fillStyle = "#713f12";
      context.font = "900 18px system-ui";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText("★", 0, 1);
      context.restore();
    });
  }

  function drawCoins(cameraY, timestamp) {
    getActiveLevel().coins.forEach((coin) => {
      if (state.coinsCollected[coin.id]) {
        return;
      }

      const y = worldToCanvasY(coin.worldY, cameraY);
      if (y < -50 || y > core.CONFIG.canvasHeight + 50) {
        return;
      }

      const spin = Math.abs(Math.sin(timestamp * 0.008 + coin.worldY));
      context.save();
      context.translate(coin.center, y);
      context.scale(0.35 + spin * 0.65, 1);
      context.shadowColor = "#facc15";
      context.shadowBlur = 12;
      context.fillStyle = "#facc15";
      context.beginPath();
      context.arc(0, 0, coin.radius, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
      context.strokeStyle = "#713f12";
      context.lineWidth = 3;
      context.beginPath();
      context.arc(0, 0, coin.radius * 0.55, 0, Math.PI * 2);
      context.stroke();
      context.restore();
    });
  }

  function drawPowerUps(cameraY, timestamp) {
    getActiveLevel().powerUps.forEach((powerUp) => {
      if (state.powerUpsCollected[powerUp.id]) {
        return;
      }

      const y = worldToCanvasY(powerUp.worldY, cameraY);
      if (y < -70 || y > core.CONFIG.canvasHeight + 70) {
        return;
      }

      const pulse = 1 + Math.sin(timestamp * 0.006 + powerUp.worldY) * 0.14;
      context.save();
      context.translate(powerUp.center, y);
      context.scale(pulse, pulse);
      context.fillStyle =
        powerUp.type === "speedBoost" ? "#38bdf8" : "#a855f7";
      context.shadowColor = context.fillStyle;
      context.shadowBlur = 18;
      context.beginPath();
      context.arc(0, 0, powerUp.radius, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
      context.fillStyle = "#f8fafc";
      context.font = "900 19px system-ui";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(
        powerUp.type === "speedBoost" ? "⚡" : "◈",
        0,
        1,
      );
      context.restore();
    });
  }

  function drawCollectibleFeedback() {
    const feedback = state.collectibleFeedback;
    if (!feedback) {
      return;
    }

    const remaining = feedback.expiresAt - state.elapsed;
    const alpha = core.clamp(remaining / 0.35, 0, 1);
    context.save();
    context.globalAlpha = alpha;
    context.fillStyle =
      feedback.kind === "coin" ? "#facc15" : "#e0f2fe";
    context.font = "900 20px system-ui";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(
      feedback.message,
      state.x,
      core.CONFIG.canvasHeight / 2 + 125,
    );
    context.restore();
  }

  function drawScoreFeedback() {
    const feedback = state.scoreFeedback;
    if (!feedback) {
      return;
    }

    const remaining = feedback.expiresAt - state.elapsed;
    const alpha = core.clamp(remaining / 0.35, 0, 1);
    context.save();
    context.globalAlpha = alpha;
    context.fillStyle =
      feedback.message.includes("-") ? "#fb7185" : "#4ade80";
    context.font = "900 22px system-ui";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(
      feedback.message,
      state.x,
      core.CONFIG.canvasHeight / 2 + 95,
    );
    context.restore();
  }

  function drawObstacleWarning(x, y) {
    const warningY = y - 74;
    context.save();
    context.translate(x, warningY);
    context.fillStyle = "#facc15";
    context.shadowColor = "#facc15";
    context.shadowBlur = 14;
    context.beginPath();
    context.moveTo(0, -18);
    context.lineTo(18, 14);
    context.lineTo(-18, 14);
    context.closePath();
    context.fill();
    context.shadowBlur = 0;
    context.fillStyle = "#422006";
    context.font = "900 22px system-ui";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText("!", 0, 5);
    context.restore();
  }

  function drawObstacles(cameraY, timestamp) {
    getActiveLevel().obstacles.forEach((obstacle) => {
      const y = worldToCanvasY(obstacle.worldY, cameraY);
      if (y < -90 || y > core.CONFIG.canvasHeight + 90) {
        return;
      }

      const x = core.getObstaclePosition(obstacle, state.elapsed);
      const hit = state.obstacleHits[obstacle.id];
      const upcoming =
        !hit &&
        state.worldY > obstacle.worldY &&
        state.worldY - obstacle.worldY < 700;
      const bob = Math.sin(timestamp * 0.004 + obstacle.worldY) * 3;

      context.save();
      context.translate(x, y + bob);

      if (obstacle.type === "log") {
        context.rotate(-0.18);
        context.fillStyle = "#78350f";
        context.strokeStyle = "#451a03";
        context.lineWidth = 4;
        context.beginPath();
        context.roundRect(-34, -13, 68, 26, 12);
        context.fill();
        context.stroke();
        context.fillStyle = "#f59e0b";
        context.beginPath();
        context.arc(25, 0, 8, 0, Math.PI * 2);
        context.fill();
      } else if (obstacle.type === "rock") {
        context.fillStyle = "#64748b";
        context.strokeStyle = "#334155";
        context.lineWidth = 4;
        context.beginPath();
        context.moveTo(-35, 18);
        context.lineTo(-25, -25);
        context.lineTo(10, -34);
        context.lineTo(34, -8);
        context.lineTo(28, 28);
        context.closePath();
        context.fill();
        context.stroke();
      } else if (obstacle.type === "buoy") {
        context.fillStyle = boat.color;
        context.strokeStyle = "#fff7ed";
        context.lineWidth = 4;
        context.beginPath();
        context.arc(0, 0, obstacle.radius, 0, Math.PI * 2);
        context.fill();
        context.stroke();
        context.fillStyle = "#fff7ed";
        context.fillRect(-4, -34, 8, 24);
        context.beginPath();
        context.moveTo(0, -38);
        context.lineTo(13, -24);
        context.lineTo(-13, -24);
        context.closePath();
        context.fill();
      } else {
        context.fillStyle = "#ef4444";
        context.fillRect(
          -obstacle.width / 2,
          -obstacle.height / 2,
          obstacle.width,
          obstacle.height,
        );
        context.fillStyle = "#f8fafc";
        const stripeWidth = 22;
        for (
          let stripeX = -obstacle.width / 2;
          stripeX < obstacle.width / 2;
          stripeX += stripeWidth * 2
        ) {
          context.save();
          context.beginPath();
          context.rect(
            stripeX,
            -obstacle.height / 2,
            stripeWidth,
            obstacle.height,
          );
          context.clip();
          context.translate(stripeX, 0);
          context.rotate(-0.65);
          context.fillRect(-18, -34, 18, 68);
          context.restore();
        }
      }

      context.restore();
      if (upcoming) {
        drawObstacleWarning(x, y);
      }
    });
  }

  function drawObstacleFeedback() {
    const feedback = state.obstacleFeedback;
    if (!feedback) {
      return;
    }

    const remaining = feedback.expiresAt - state.elapsed;
    const alpha = core.clamp(remaining / 0.35, 0, 1);
    context.save();
    context.globalAlpha = alpha;
    context.fillStyle = "rgba(153, 27, 27, 0.94)";
    context.fillRect(
      core.CONFIG.canvasWidth / 2 - 130,
      52,
      260,
      54,
    );
    context.fillStyle = "#f8fafc";
    context.font = "900 20px system-ui";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(feedback.message, core.CONFIG.canvasWidth / 2, 79);
    context.restore();
  }

  function drawCollisionEffect(timestamp) {
    const feedback = state.collisionFeedback;
    if (!feedback) {
      return;
    }

    const pulse = 1 + Math.sin(timestamp * 0.03) * 0.12;
    context.save();
    context.translate(state.x, core.CONFIG.canvasHeight / 2 + 160);
    context.scale(pulse, pulse);
    context.strokeStyle = "rgba(254, 202, 202, 0.95)";
    context.lineWidth = 5;
    context.beginPath();
    context.arc(0, 0, 42, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = "rgba(251, 146, 60, 0.42)";
    context.beginPath();
    context.arc(0, 0, 31, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawGates(cameraY, timestamp) {
    getActiveLevel().gates.forEach((gate) => {
      const y = worldToCanvasY(gate.worldY, cameraY);
      if (y < -40 || y > core.CONFIG.canvasHeight + 40) {
        return;
      }

      const opening = core.getGateOpening(gate, state.elapsed);
      const result = state.gateResults[gate.id];
      let gateColor = "#f8fafc";
      if (result === "success") {
        gateColor = "#4ade80";
      } else if (result === "missed") {
        gateColor = "#fb7185";
      }

      context.save();
      context.fillStyle = gateColor;
      context.shadowColor = gateColor;
      context.shadowBlur = result ? 18 : 8;
      context.fillRect(
        getActiveLevel().trackLeft,
        y - 7,
        opening.left - getActiveLevel().trackLeft,
        14,
      );
      context.fillRect(
        opening.right,
        y - 7,
        getActiveLevel().trackRight - opening.right,
        14,
      );
      context.shadowBlur = 0;

      context.fillStyle = "rgba(15, 23, 42, 0.82)";
      context.fillRect(opening.left - 4, y - 14, 8, 28);
      context.fillRect(opening.right - 4, y - 14, 8, 28);

      context.strokeStyle = "rgba(255, 255, 255, 0.72)";
      context.lineWidth = 2;
      context.setLineDash([8, 8]);
      context.beginPath();
      context.moveTo(opening.left, y - 28);
      context.lineTo(opening.left, y + 28);
      context.moveTo(opening.right, y - 28);
      context.lineTo(opening.right, y + 28);
      context.stroke();
      context.setLineDash([]);

      context.fillStyle = "#f8fafc";
      context.font = "900 14px system-ui";
      context.textAlign = "center";
      context.textBaseline = "alphabetic";
      context.fillText(
        `GATE ${gate.id.slice(-1)} · ${Math.round(gate.speed * 100)}%`,
        core.CONFIG.canvasWidth / 2,
        y - 22,
      );
      context.restore();
    });
  }

  function drawGateFeedback(timestamp) {
    const feedback = state.gateFeedback;
    if (!feedback) {
      return;
    }

    const remaining = feedback.expiresAt - state.elapsed;
    const alpha = core.clamp(remaining / 0.35, 0, 1);
    context.save();
    context.globalAlpha = alpha;
    context.fillStyle =
      feedback.kind === "success"
        ? "rgba(22, 101, 52, 0.92)"
        : "rgba(153, 27, 27, 0.92)";
    context.fillRect(
      core.CONFIG.canvasWidth / 2 - 110,
      52,
      220,
      54,
    );
    context.fillStyle = "#f8fafc";
    context.font = "900 22px system-ui";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(feedback.message, core.CONFIG.canvasWidth / 2, 79);
    context.restore();
  }

  function drawWake(timestamp) {
    const speedRatio = core.clamp(state.speed / core.CONFIG.baseSpeed, 0, 1.5);
    const wakeLength = 34 + speedRatio * 42;
    const wakeSwing = state.velocityX * 0.035;
    const phase = timestamp * 0.006;

    context.save();
    context.translate(state.x, core.CONFIG.canvasHeight / 2 + 160);
    context.strokeStyle = `rgba(224, 242, 254, ${0.18 + speedRatio * 0.18})`;
    context.lineWidth = 3;
    context.lineCap = "round";

    for (const side of [-1, 1]) {
      context.beginPath();
      context.moveTo(side * 17, 28);
      context.bezierCurveTo(
        side * (20 + wakeSwing),
        48,
        side * (27 + wakeSwing),
        52 + wakeLength * 0.55,
        side * (22 + Math.sin(phase) * 5),
        28 + wakeLength,
      );
      context.stroke();
    }

    context.restore();
  }

  function drawBoat(timestamp) {
    const boat = core.getBoat(state.boatId);
    const x = state.x;
    const bob = Math.sin(timestamp * 0.006) * (1.5 + state.speed * 0.003);
    const y = core.CONFIG.canvasHeight / 2 + 160 + bob;
    const turnRatio = state.velocityX / core.CONFIG.maxLateralSpeed;
    const tilt = turnRatio * 0.16 + state.steering * 0.035;

    context.save();
    context.translate(x, y);
    context.rotate(tilt);

    context.fillStyle = "rgba(0, 0, 0, 0.22)";
    context.beginPath();
    context.ellipse(5, 10, 28, 48, 0, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#f97316";
    context.beginPath();
    context.moveTo(0, -50);
    context.lineTo(25, -24);
    context.lineTo(22, 38);
    context.lineTo(0, 50);
    context.lineTo(-22, 38);
    context.lineTo(-25, -24);
    context.closePath();
    context.fill();

    context.fillStyle = boat.accent;
    context.beginPath();
    context.moveTo(0, -38);
    context.lineTo(15, -14);
    context.lineTo(13, 24);
    context.lineTo(0, 34);
    context.lineTo(-13, 24);
    context.lineTo(-15, -14);
    context.closePath();
    context.fill();

    context.fillStyle = "#0f172a";
    context.fillRect(-7, -10, 14, 28);
    context.fillStyle = "#38bdf8";
    context.fillRect(-5, -8, 10, 10);

    context.restore();
  }

  function drawBoostEffect(timestamp) {
    const speedStatus = core.getPowerUpStatus(
      state,
      "speedBoost",
      state.elapsed,
    );
    if (!speedStatus.active) {
      return;
    }

    context.save();
    context.translate(state.x, core.CONFIG.canvasHeight / 2 + 160);
    context.strokeStyle = "rgba(56, 189, 248, 0.75)";
    context.lineWidth = 3;
    for (let index = 0; index < 5; index += 1) {
      const offset = ((timestamp * 0.16 + index * 40) % 180);
      context.beginPath();
      context.moveTo(-24 + index * 12, 35 + offset);
      context.lineTo(-24 + index * 12, 65 + offset);
      context.stroke();
    }
    context.restore();
  }

  function drawOpponents(cameraY, timestamp) {
    state.opponents.forEach((opponent, index) => {
      const y = worldToCanvasY(opponent.worldY, cameraY);
      if (y < -80 || y > core.CONFIG.canvasHeight + 80) {
        return;
      }

      const bob = Math.sin(timestamp * 0.006 + index) * 2;
      context.save();
      context.translate(opponent.x, y + bob);
      context.fillStyle = opponent.color;
      context.beginPath();
      context.moveTo(0, -42);
      context.lineTo(21, -18);
      context.lineTo(18, 32);
      context.lineTo(0, 44);
      context.lineTo(-18, 32);
      context.lineTo(-21, -18);
      context.closePath();
      context.fill();
      context.fillStyle = "#f8fafc";
      context.font = "800 11px system-ui";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(opponent.name, 0, 0);
      context.restore();
    });
  }

  function draw(timestamp) {
    const cameraY = state.worldY - 160;
    drawRiver(cameraY);
    drawCurrentZones(cameraY, timestamp);
    drawRaceLine(core.CONFIG.startWorldY, cameraY, "START", "#f8fafc");
    drawRaceLine(getActiveLevel().finishWorldY, cameraY, "FINISH", "#facc15");
    drawCheckpoints(cameraY, timestamp);
    drawRewards(cameraY, timestamp);
    drawCoins(cameraY, timestamp);
    drawPowerUps(cameraY, timestamp);
    drawObstacles(cameraY, timestamp);
    drawGates(cameraY, timestamp);
    drawWake(timestamp);
    drawBoat(timestamp);
    drawBoostEffect(timestamp);
    drawParticles();
    drawTransition();
    drawOpponents(cameraY, timestamp);
    drawGateFeedback(timestamp);
    drawObstacleFeedback();
    drawCollisionEffect(timestamp);
    drawScoreFeedback();
    drawCollectibleFeedback();
  }

  function frame(timestamp) {
    if (!lastFrameTime) {
      lastFrameTime = timestamp;
    }

    const deltaSeconds = Math.min((timestamp - lastFrameTime) / 1000, 0.1);
    lastFrameTime = timestamp;

    if (state.status === "racing") {
      const previousHealth = state.health;
      const previousCoins = Object.keys(state.coinsCollected).length;
      const previousGates = Object.values(state.gateResults).filter(
        (result) => result === "success",
      ).length;
      state = core.updateRace(state, input, deltaSeconds);
      updateEngineSound();
      spawnSplashParticle();
      spawnTrailParticle();
      updateParticles(deltaSeconds);
      if (state.health < previousHealth) {
        playCollisionSound();
      }
      if (Object.keys(state.coinsCollected).length > previousCoins) {
        playCoinSound();
      }
      if (
        Object.values(state.gateResults).filter(
          (result) => result === "success",
        ).length > previousGates
      ) {
        playGateSound();
      }
      updateHud();

      if (
        state.status === "finished" ||
        state.status === "timeout" ||
        state.status === "wrecked" ||
        state.status === "invalid_finish" ||
        state.status === "objective_failed"
      ) {
        showRaceResult();
      }

      if (transitionDirection > 0) {
        transitionAlpha = Math.max(0, transitionAlpha - deltaSeconds * 2.5);
        if (transitionAlpha <= 0) {
          transitionDirection = 0;
        }
      } else if (transitionDirection < 0) {
        transitionAlpha = Math.min(1, transitionAlpha + deltaSeconds * 2.5);
      }
    }

    draw(timestamp);
    animationFrame = requestAnimationFrame(frame);
  }

  startButton.addEventListener("click", startRace);
  instructionsButton.addEventListener("click", showInstructions);
  highScoreButton.addEventListener("click", showHighScores);
  settingsButton.addEventListener("click", showSettings);
  menuPanelClose.addEventListener("click", () => {
    if (state.status === "paused") {
      resumeRace();
    } else {
      hideMenuPanel();
    }
  });
  pauseButton.addEventListener("click", pauseRace);
  levelButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (button.disabled) {
        return;
      }
      selectedLevelId = button.dataset.level;
      updateLevelSelector();
      updateModeSelector();
    });
  });
  boatButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (button.disabled) {
        return;
      }
      selectedBoatId = button.dataset.boat;
      updateBoatSelector();
    });
  });
  modeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      selectedModeId = button.dataset.mode;
      updateModeSelector();
    });
  });
  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("keyup", handleKeyUp);
  window.addEventListener("blur", () => {
    input.left = false;
    input.right = false;
    input.up = false;
    input.down = false;
  });
  document.addEventListener("visibilitychange", () => {
    lastFrameTime = performance.now();
  });

  bindTouchControls();
  document.body.classList.toggle("reduced-motion", settings.reducedMotion);
  document.body.classList.toggle(
    "compact-hud",
    settings.hudScale === "compact",
  );
  updateLevelSelector();
  updateModeSelector();
  updateBoatSelector();
  updateHud();
  draw(performance.now());
  animationFrame = requestAnimationFrame(frame);

  window.addEventListener("beforeunload", () => {
    cancelAnimationFrame(animationFrame);
  });
})();
