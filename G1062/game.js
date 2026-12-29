(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlayTitle");
  const overlayDesc = document.getElementById("overlayDesc");
  const startBtn = document.getElementById("startBtn");
  const retryBtn = document.getElementById("retryBtn");
  const muteBtn = document.getElementById("muteBtn");
  const frictionBtn = document.getElementById("frictionBtn");
  const pointerReadout = document.getElementById("pointerReadout");

  const hudChart = document.getElementById("hudChart");
  const hudThermalBar = document.getElementById("hudThermalBar");
  const hudThermal = document.getElementById("hudThermal");
  const hudDoors = document.getElementById("hudDoors");
  const hudTimeLabel = document.getElementById("hudTimeLabel");
  const hudStorm = document.getElementById("hudStorm");

  const W = 960;
  const H = 540;
  const GRAVITY = 1520;
  const PLAYER_W = 24;
  const PLAYER_H = 34;

  const CHARTS = [
    {
      numeral: "I / III",
      name: "Calm Anchorage",
      stormTime: 36,
      stormActive: false,
      constraints: null,
      spawn: { x: 80, y: 420 },
      exit: { x: 882, y: 158, r: 22 },
      platforms: [
        { x: 0, y: 472, w: 960, h: 68 },
        { x: 140, y: 382, w: 190, h: 20 },
        { x: 390, y: 318, w: 200, h: 20 },
        { x: 650, y: 248, w: 170, h: 20 },
        { x: 780, y: 186, w: 180, h: 20 },
        { x: 70, y: 256, w: 165, h: 20 },
      ],
      rigs: [
        { x: 235, y: 382, charge: 100, needle: -0.6 },
        { x: 490, y: 318, charge: 100, needle: 0.4 },
        { x: 152, y: 256, charge: 100, needle: 1.1 },
      ],
      doors: [
        { x: 790, y: 86, w: 20, h: 100, relayX: 715, relayY: 248, required: 60, progress: 0, open: false },
      ],
      storm: { dir: 1, x: -160, speed: 30 },
    },
    {
      numeral: "II / III",
      name: "Boreal Rhumbline",
      stormTime: 44,
      stormActive: true,
      constraints: {
        stormDrainRate: 18,
        emberCoolRate: 2.0,
        stormWarning: 2.2,
        stormActiveDur: 3.2,
        stormRecovery: 2.8,
      },
      spawn: { x: 72, y: 420 },
      exit: { x: 884, y: 120, r: 22 },
      platforms: [
        { x: 0, y: 472, w: 960, h: 68 },
        { x: 120, y: 392, w: 155, h: 20 },
        { x: 340, y: 356, w: 160, h: 20 },
        { x: 560, y: 316, w: 165, h: 20 },
        { x: 215, y: 254, w: 160, h: 20 },
        { x: 460, y: 212, w: 170, h: 20 },
        { x: 725, y: 152, w: 235, h: 20 },
      ],
      rigs: [
        { x: 196, y: 392, charge: 100, needle: 0.3 },
        { x: 642, y: 316, charge: 100, needle: -0.8 },
        { x: 295, y: 254, charge: 100, needle: 0.9 },
      ],
      doors: [
        { x: 735, y: 52, w: 20, h: 100, relayX: 545, relayY: 212, required: 80, progress: 0, open: false },
        { x: 830, y: 52, w: 20, h: 100, relayX: 420, relayY: 356, required: 60, progress: 0, open: false },
      ],
      storm: { dir: -1, x: 1120, speed: 34 },
    },
    {
      numeral: "III / III",
      name: "Declination Spire",
      stormTime: 44,
      stormActive: true,
      constraints: { stormDrainRate: 22, emberCoolRate: 2.6 },
      spawn: { x: 480, y: 420 },
      exit: { x: 480, y: 104, r: 22 },
      platforms: [
        { x: 0, y: 472, w: 960, h: 68 },
        { x: 80, y: 386, w: 190, h: 20 },
        { x: 690, y: 386, w: 190, h: 20 },
        { x: 250, y: 300, w: 170, h: 20 },
        { x: 540, y: 300, w: 170, h: 20 },
        { x: 375, y: 216, w: 210, h: 20 },
        { x: 395, y: 134, w: 170, h: 20 },
      ],
      rigs: [
        { x: 175, y: 386, charge: 100, needle: -1.2 },
        { x: 785, y: 386, charge: 100, needle: 1.2 },
        { x: 335, y: 300, charge: 100, needle: 0.2 },
        { x: 625, y: 300, charge: 100, needle: -0.2 },
      ],
      doors: [
        { x: 395, y: 34, w: 20, h: 100, relayX: 420, relayY: 216, required: 70, progress: 0, open: false },
        { x: 545, y: 34, w: 20, h: 100, relayX: 540, relayY: 216, required: 70, progress: 0, open: false },
      ],
      storm: { dir: 1, x: -160, speed: 36 },
    },
  ];

  const keys = new Set();
  let mode = "title"; // title | playing | won | lost
  let chartIndex = 0;
  let frictionMode = "high"; // high | zero
  let stormTimer = 36;
  let runElapsed = 0;
  let elapsed = 0;
  let lastTs = 0;

  let player = null;
  let level = null;
  let embers = [];
  let windLines = [];
  let firstHarvestDone = false;
  let invalidCueTimer = 0;
  let invalidCuePos = { x: W * 0.5, y: H * 0.5 };
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: W * 0.5, y: H * 0.5, active: false };

  let audioCtx = null;
  let muted = false;

  function unlockAudio() {
    if (audioCtx) {
      if (audioCtx.state === "suspended") audioCtx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }

  function playCue(type) {
    if (muted || !audioCtx || audioCtx.state !== "running") return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    if (type === "valid") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.09);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (type === "warning") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.linearRampToValueAtTime(175, now + 0.14);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.start(now);
      osc.stop(now + 0.16);
    } else if (type === "complete") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.09);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.start(now);
      osc.stop(now + 0.28);
    }
  }

  function toCanvasCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: 0, y: 0 };
    const x = Math.max(0, Math.min(W, ((clientX - rect.left) / rect.width) * W));
    const y = Math.max(0, Math.min(H, ((clientY - rect.top) / rect.height) * H));
    return { x, y };
  }

  function initWindLines() {
    windLines = Array.from({ length: 18 }, (_, i) => ({
      x: (i / 18) * W,
      y: ((i * 67) % (H - 80)) + 30,
      len: 40 + (i % 4) * 26,
      speed: 140 + (i % 5) * 40,
    }));
  }

  function cloneChart(idx) {
    const src = CHARTS[idx];
    return {
      numeral: src.numeral,
      name: src.name,
      stormTime: src.stormTime,
      stormActive: src.stormActive !== false,
      constraints: src.constraints ? { ...src.constraints } : null,
      spawn: { ...src.spawn },
      exit: { ...src.exit },
      platforms: src.platforms.map((p) => ({ ...p })),
      rigs: src.rigs.map((r) => ({ ...r, tempDiff: 1.0, state: "idle" })),
      doors: src.doors.map((d) => ({ ...d, spent: false, state: "idle" })),
      storm: {
        ...src.storm,
        baseSpeed: src.storm.speed,
        phase: "warning",
        phaseTimer: src.constraints?.stormWarning ?? 2.0,
      },
    };
  }

  function loadChart(idx) {
    chartIndex = idx;
    level = cloneChart(idx);
    player = {
      x: level.spawn.x,
      y: level.spawn.y,
      vx: 0,
      vy: 0,
      w: PLAYER_W,
      h: PLAYER_H,
      onGround: false,
      facing: 1,
      thermal: 0,
      maxThermal: 100,
      coyote: 0,
    };
    embers = [];
    firstHarvestDone = idx > 0;
    stormTimer = level.stormTime;
    if (idx === 0) runElapsed = 0;
    frictionMode = "high";
    syncFrictionUI();
    updateHud();
  }

  function syncFrictionUI() {
    if (frictionMode === "high") {
      frictionBtn.textContent = "HIGH-FRICTION";
      frictionBtn.classList.remove("zero");
      frictionBtn.classList.add("high");
    } else {
      frictionBtn.textContent = "ZERO-FRICTION";
      frictionBtn.classList.remove("high");
      frictionBtn.classList.add("zero");
    }
  }

  function toggleFriction() {
    if (mode !== "playing") return;
    unlockAudio();
    frictionMode = frictionMode === "high" ? "zero" : "high";
    playCue("valid");
    syncFrictionUI();
  }

  function spawnEmber(x, y, vx, vy, color = "#e06d2c") {
    embers.push({ x, y, vx, vy, life: 0.7 + Math.random() * 0.4, maxLife: 1.1, color });
  }

  function setOverlay(title, desc, btnLabel) {
    overlayTitle.textContent = title;
    overlayDesc.innerHTML = desc;
    startBtn.textContent = btnLabel;
    overlay.classList.remove("hidden");
  }

  function startGame(fromBeginning = false) {
    if (mode === "chart_clear") {
      loadChart(chartIndex + 1);
    } else if (fromBeginning || mode === "won") {
      loadChart(0);
    } else {
      loadChart(chartIndex);
    }
    mode = "playing";
    overlay.classList.add("hidden");
  }

  function updateHud() {
    hudChart.textContent = level.numeral;
    const pct = Math.round((player.thermal / player.maxThermal) * 100);
    hudThermal.textContent = `${pct}%`;
    hudThermalBar.style.width = `${pct}%`;
    const openCount = level.doors.filter((d) => d.open).length;
    hudDoors.textContent = `${openCount} / ${level.doors.length}`;
    if (level.stormActive) {
      hudTimeLabel.textContent = "STORM";
      hudStorm.textContent = `${Math.max(0, Math.ceil(stormTimer))}s`;
    } else {
      hudTimeLabel.textContent = "TIME";
      hudStorm.textContent = `${runElapsed.toFixed(1)}s`;
    }
  }

  function rectOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function update(dt) {
    elapsed += dt;

    for (const w of windLines) {
      w.x += w.speed * dt * level.storm.dir;
      if (w.x > W + 120) w.x = -120;
      if (w.x < -120) w.x = W + 120;
    }

    if (mode !== "playing") return;
    runElapsed += dt;
    if (invalidCueTimer > 0) invalidCueTimer = Math.max(0, invalidCueTimer - dt);

    // Input
    const left = keys.has("ArrowLeft") || keys.has("KeyA");
    const right = keys.has("ArrowRight") || keys.has("KeyD");
    const jumpPressed = keys.has("ArrowUp") || keys.has("KeyW") || keys.has("Space");
    const boostHarvest = keys.has("KeyE");
    const moveDir = (right ? 1 : 0) - (left ? 1 : 0);

    if (moveDir !== 0) player.facing = moveDir;

    // High-friction vs Zero-friction physics
    const maxSpeed = frictionMode === "high" ? 280 : 395;
    const accel = frictionMode === "high" ? 2100 : 620;
    const drag = frictionMode === "high" ? 1850 : 110;

    if (moveDir !== 0) {
      player.vx += moveDir * accel * dt;
      if (Math.abs(player.vx) > maxSpeed) {
        player.vx = Math.sign(player.vx) * maxSpeed;
      }
    } else if (player.onGround) {
      const decel = drag * dt;
      if (Math.abs(player.vx) <= decel) player.vx = 0;
      else player.vx -= Math.sign(player.vx) * decel;
    } else {
      player.vx *= Math.pow(frictionMode === "high" ? 0.5 : 0.92, dt);
    }

    if (player.onGround) player.coyote = 0.1;
    else player.coyote = Math.max(0, player.coyote - dt);

    if (jumpPressed && player.coyote > 0) {
      player.vy = -590;
      player.onGround = false;
      player.coyote = 0;
    }

    // Gravity
    player.vy += GRAVITY * dt;
    if (player.vy > 860) player.vy = 860;

    const solids = [
      ...level.platforms,
      ...level.doors.filter((d) => !d.open).map((d) => ({ x: d.x, y: d.y, w: d.w, h: d.h })),
    ];

    // Horizontal step
    player.x += player.vx * dt;
    if (player.x < 0) {
      player.x = 0;
      player.vx = 0;
    } else if (player.x + player.w > W) {
      player.x = W - player.w;
      player.vx = 0;
    }
    for (const s of solids) {
      if (rectOverlap(player, s)) {
        if (player.vx > 0) player.x = s.x - player.w;
        else if (player.vx < 0) player.x = s.x + s.w;
        player.vx = frictionMode === "zero" ? -player.vx * 0.28 : 0;
      }
    }

    // Vertical step
    player.y += player.vy * dt;
    player.onGround = false;
    for (const s of solids) {
      if (rectOverlap(player, s)) {
        if (player.vy > 0) {
          player.y = s.y - player.h;
          player.vy = 0;
          player.onGround = true;
        } else if (player.vy < 0) {
          player.y = s.y + s.h;
          player.vy = 0;
        }
      }
    }

    const px = player.x + player.w * 0.5;
    const py = player.y + player.h * 0.5;

    // Harvest heat gradients from azimuth-needle thermopile rigs
    for (const rig of level.rigs) {
      rig.needle += dt * (0.9 + (rig.charge / 100) * 1.4);
      const dist = Math.hypot(px - rig.x, py - (rig.y - 26));
      const ptrHover = pointer.active && Math.hypot(pointer.x - rig.x, pointer.y - (rig.y - 26)) < 36;
      if (rig.charge <= 0.1) {
        rig.charge = 0;
        rig.state = "completed";
      } else if (dist < 64 || ptrHover) {
        rig.state = "selected";
      } else {
        rig.state = "idle";
      }

      // Integrate energy from the temperature difference across the rig
      rig.tempDiff = rig.charge / 100;
      if (dist < 64 && rig.charge > 0 && player.thermal < player.maxThermal) {
        const baseRate = boostHarvest ? 68 : 42;
        const rate = baseRate * (0.35 + 0.65 * rig.tempDiff);
        const delta = Math.min(rate * dt, rig.charge, player.maxThermal - player.thermal);
        rig.charge -= delta;
        player.thermal += delta;
        if (delta > 0) firstHarvestDone = true;
        if (Math.random() < 0.45) {
          spawnEmber(
            rig.x + (Math.random() - 0.5) * 16,
            rig.y - 26,
            (px - rig.x) * 1.8,
            (py - (rig.y - 26)) * 1.8 - 25,
            "#d95d2b"
          );
        }
      }
    }

    // Power auxiliary door relays from cooling embers (spend charge once per door)
    for (const door of level.doors) {
      if (door.open || door.spent) {
        door.state = "completed";
        continue;
      }
      const dist = Math.hypot(px - door.relayX, py - (door.relayY - 18));
      const ptrHover = pointer.active && Math.hypot(pointer.x - door.relayX, pointer.y - (door.relayY - 18)) < 36;
      door.state = (dist < 56 || ptrHover) ? "selected" : "idle";
      if (dist < 56 && player.thermal >= door.required) {
        player.thermal -= door.required;
        door.progress = door.required;
        door.spent = true;
        door.open = true;
        door.state = "completed";
        playCue("complete");
        for (let i = 0; i < 12; i++) {
          const ang = (i / 12) * Math.PI * 2;
          spawnEmber(door.relayX, door.relayY - 18, Math.cos(ang) * 90, Math.sin(ang) * 90, "#e0b254");
        }
      }
    }

    // Update embers
    for (let i = embers.length - 1; i >= 0; i--) {
      const e = embers[i];
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.vy += 60 * dt;
      e.life -= dt;
      if (e.life <= 0) embers.splice(i, 1);
    }

    // Separate Level 2+ constraint: carried embers cool slowly if lingering in high-friction
    if (level.constraints && player.thermal > 0 && Math.abs(player.vx) < 20) {
      player.thermal = Math.max(0, player.thermal - level.constraints.emberCoolRate * dt);
    }

    // Shifting declination storm with warning -> active -> recovery phases
    if (level.stormActive) {
      stormTimer -= dt;
      level.storm.phaseTimer -= dt;
      if (level.storm.phaseTimer <= 0) {
        if (level.storm.phase === "warning") {
          level.storm.phase = "active";
          level.storm.phaseTimer = level.constraints?.stormActiveDur ?? 3.5;
        } else if (level.storm.phase === "active") {
          level.storm.phase = "recovery";
          level.storm.phaseTimer = level.constraints?.stormRecovery ?? 2.5;
        } else {
          level.storm.phase = "warning";
          level.storm.phaseTimer = level.constraints?.stormWarning ?? 2.0;
          playCue("warning");
        }
      }

      if (level.storm.phase === "active") {
        level.storm.x += level.storm.dir * level.storm.speed * dt;
        if (level.storm.dir > 0 && level.storm.x > W - 160) {
          level.storm.x = W - 160;
          level.storm.dir = -1;
        } else if (level.storm.dir < 0 && level.storm.x < 160) {
          level.storm.x = 160;
          level.storm.dir = 1;
        }

        // Check storm hazard band only during active interval
        const stormHalf = 28;
        if (Math.abs(px - level.storm.x) < stormHalf) {
          player.vx += level.storm.dir * 420 * dt;
          const drain = level.constraints ? level.constraints.stormDrainRate : 16;
          player.thermal = Math.max(0, player.thermal - drain * dt);
        }
      }

      if (stormTimer <= 0) {
        mode = "lost";
        setOverlay(
          "Declination Storm Sealed the Route",
          `The storm front closed across <strong>${level.name}</strong>. Toggle friction states to cross faster and power the auxiliary relays in time.`,
          "Retry Chart"
        );
        updateHud();
        return;
      }
    }

    // Check exit beacon
    const allOpen = level.doors.every((d) => d.open);
    const exitDist = Math.hypot(px - level.exit.x, py - level.exit.y);
    if (allOpen && exitDist < level.exit.r + 22) {
      updateHud();
      if (chartIndex + 1 < CHARTS.length) {
        mode = "chart_clear";
        setOverlay(
          `${level.name} Cleared`,
          `Auxiliary doors powered from cooling embers in <strong>${runElapsed.toFixed(1)}s</strong>. Ready for the next sea chart?`,
          "Next Chart"
        );
      } else {
        mode = "won";
        setOverlay(
          "Voyage Complete",
          `All three cartographer sea charts cleared in <strong>${runElapsed.toFixed(1)}s</strong>. Press R or Sail Again for a clean reset.`,
          "Sail Again"
        );
      }
      return;
    }

    updateHud();
  }

  function drawBackground() {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    if (frictionMode === "high") {
      grad.addColorStop(0, "#f5ead1");
      grad.addColorStop(1, "#e2cfa8");
    } else {
      grad.addColorStop(0, "#d7eaee");
      grad.addColorStop(1, "#b4d4dc");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Latitude / longitude grid
    ctx.strokeStyle = frictionMode === "high" ? "rgba(92, 73, 54, 0.14)" : "rgba(26, 78, 88, 0.18)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y += 60) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Compass rose watermark
    const cx = W * 0.5;
    const cy = H * 0.48;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = frictionMode === "high" ? "rgba(92, 73, 54, 0.18)" : "rgba(26, 78, 88, 0.2)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 128, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 102, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 140, Math.sin(a) * 140);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPlatforms() {
    for (const p of level.platforms) {
      ctx.fillStyle = frictionMode === "high" ? "#6d4f28" : "#245c67";
      ctx.fillRect(p.x, p.y, p.w, p.h);

      // Top friction surface strip
      ctx.fillStyle = frictionMode === "high" ? "#c9973e" : "#74c2d1";
      ctx.fillRect(p.x, p.y, p.w, 6);

      ctx.strokeStyle = "#2b2118";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(p.x, p.y, p.w, p.h);
    }
  }

  function drawRigs() {
    for (const rig of level.rigs) {
      const rx = rig.x;
      const ry = rig.y;

      // Brass pedestal
      ctx.fillStyle = rig.state === "completed" ? "#435356" : "#5c4223";
      ctx.fillRect(rx - 10, ry - 12, 20, 12);

      // Azimuth dial
      ctx.save();
      ctx.translate(rx, ry - 26);

      // Selected halo
      if (rig.state === "selected") {
        ctx.strokeStyle = "#f2c14e";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 27 + Math.sin(elapsed * 7) * 2, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle =
        rig.state === "completed" ? "#b7cfc9" : rig.state === "selected" ? "#fff1cc" : "#f5e3b8";
      ctx.strokeStyle =
        rig.state === "completed" ? "#246a73" : rig.state === "selected" ? "#c84b28" : "#4d3418";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Heat gradient glow ring
      if (rig.charge > 0) {
        const frac = rig.charge / 100;
        ctx.strokeStyle = rig.state === "selected" ? "#ff6b35" : "#d95626";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
        ctx.stroke();
      } else {
        // Completed seal checkmark
        ctx.strokeStyle = "#246a73";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-6, 1);
        ctx.lineTo(-1, 6);
        ctx.lineTo(7, -5);
        ctx.stroke();
      }

      // Rotating azimuth needle (hidden once completed for clean silhouette)
      if (rig.charge > 0) {
        ctx.rotate(rig.needle);
        ctx.beginPath();
        ctx.moveTo(0, -13);
        ctx.lineTo(4, 0);
        ctx.lineTo(0, 13);
        ctx.lineTo(-4, 0);
        ctx.closePath();
        ctx.fillStyle = rig.state === "selected" ? "#ff4e1f" : "#c84b28";
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawDoorsAndRelays() {
    for (const door of level.doors) {
      // Relay socket (idle / selected / completed)
      const pct = Math.min(1, door.progress / door.required);
      if (door.state === "selected") {
        ctx.strokeStyle = "#f2c14e";
        ctx.lineWidth = 2;
        ctx.strokeRect(door.relayX - 15, door.relayY - 32, 30, 34);
      }
      ctx.fillStyle = door.state === "completed" ? "#1d4a46" : "#2b2118";
      ctx.fillRect(door.relayX - 11, door.relayY - 28, 22, 28);
      ctx.fillStyle = door.state === "completed" ? "#4fd1b5" : door.state === "selected" ? "#6ec4cf" : "#246a73";
      ctx.fillRect(door.relayX - 7, door.relayY - 24 + (1 - pct) * 20, 14, pct * 20);
      ctx.strokeStyle = door.state === "selected" ? "#ffdb70" : "#e0b254";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(door.relayX - 11, door.relayY - 28, 22, 28);

      // Door barrier
      if (!door.open) {
        ctx.fillStyle = "#244d54";
        ctx.fillRect(door.x, door.y, door.w, door.h);
        ctx.strokeStyle = "#e0b254";
        ctx.lineWidth = 2;
        ctx.strokeRect(door.x, door.y, door.w, door.h);
      } else {
        ctx.strokeStyle = "rgba(36, 106, 115, 0.35)";
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(door.x, door.y, door.w, door.h);
        ctx.setLineDash([]);
      }
    }
  }

  function drawExit() {
    const allOpen = level.doors.every((d) => d.open);
    const pulse = 1 + Math.sin(elapsed * 5) * 0.1;
    ctx.save();
    ctx.translate(level.exit.x, level.exit.y);
    ctx.strokeStyle = allOpen ? "#246a73" : "#7c6d5c";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, level.exit.r * pulse, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = allOpen ? "#45b3a8" : "#9c8e7c";
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawPlayer() {
    const x = player.x;
    const y = player.y;

    // Cloak / hull body
    ctx.fillStyle = "#2b2118";
    ctx.fillRect(x, y + 8, player.w, player.h - 8);

    // Brass helmet
    ctx.fillStyle = "#e0b254";
    ctx.beginPath();
    ctx.arc(x + player.w * 0.5, y + 9, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#2b2118";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Glowing thermal visor
    ctx.fillStyle = player.thermal > 5 ? "#e06d2c" : "#6ea8b3";
    const vx = player.facing > 0 ? x + 13 : x + 5;
    ctx.fillRect(vx, y + 6, 6, 5);
  }

  function drawStorm() {
    // Ambient wind ribbons
    ctx.strokeStyle = "rgba(180, 72, 40, 0.22)";
    ctx.lineWidth = 1.5;
    for (const w of windLines) {
      ctx.beginPath();
      ctx.moveTo(w.x, w.y);
      ctx.lineTo(w.x + w.len, w.y + 8);
      ctx.stroke();
    }

    // Declination storm front band (warning / active / recovery)
    const sx = level.storm.x;
    const phase = level.storm.phase || "active";
    const grad = ctx.createLinearGradient(sx - 34, 0, sx + 34, 0);
    if (phase === "warning") {
      const pulse = 0.16 + 0.12 * Math.sin(elapsed * 12);
      grad.addColorStop(0, "rgba(224, 178, 84, 0)");
      grad.addColorStop(0.5, `rgba(224, 178, 84, ${pulse.toFixed(2)})`);
      grad.addColorStop(1, "rgba(224, 178, 84, 0)");
      ctx.strokeStyle = "rgba(196, 139, 44, 0.85)";
    } else if (phase === "recovery") {
      grad.addColorStop(0, "rgba(78, 154, 168, 0)");
      grad.addColorStop(0.5, "rgba(78, 154, 168, 0.14)");
      grad.addColorStop(1, "rgba(78, 154, 168, 0)");
      ctx.strokeStyle = "rgba(36, 106, 115, 0.45)";
    } else {
      grad.addColorStop(0, "rgba(200, 75, 40, 0)");
      grad.addColorStop(0.5, "rgba(200, 75, 40, 0.36)");
      grad.addColorStop(1, "rgba(200, 75, 40, 0)");
      ctx.strokeStyle = "rgba(160, 48, 22, 0.8)";
    }
    ctx.fillStyle = grad;
    ctx.fillRect(sx - 34, 0, 68, H);

    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx, H);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawEmbers() {
    for (const e of embers) {
      const alpha = Math.max(0, e.life / e.maxLife);
      ctx.fillStyle = e.color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(e.x, e.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawPointerReticle() {
    if (!pointer.active) return;
    const x = pointer.x;
    const y = pointer.y;
    ctx.save();
    ctx.strokeStyle = "rgba(36, 106, 115, 0.55)";
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.moveTo(x - 13, y);
    ctx.lineTo(x + 13, y);
    ctx.moveTo(x, y - 13);
    ctx.lineTo(x, y + 13);
    ctx.stroke();
    ctx.restore();
  }

  function drawFirstHint() {
    if (chartIndex !== 0 || mode !== "playing") return;
    if (!firstHarvestDone && level.rigs.length > 0) {
      const rig = level.rigs[0];
      const bx = rig.x;
      const by = rig.y - 68 + Math.sin(elapsed * 3.2) * 3;
      ctx.save();
      ctx.font = "bold 12px Georgia, serif";
      const label = "Harvest heat here";
      const tw = ctx.measureText(label).width;
      ctx.fillStyle = "rgba(43, 33, 24, 0.9)";
      ctx.strokeStyle = "#e0b254";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx - tw * 0.5 - 10, by - 14, tw + 20, 24, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f6eed9";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, bx, by - 2);
      ctx.restore();
    }
  }

  function drawInvalidCue() {
    if (invalidCueTimer <= 0) return;
    const alpha = Math.min(1, invalidCueTimer / 0.25);
    const offset = reducedMotion ? 0 : Math.sin(invalidCueTimer * 60) * 4;
    ctx.save();
    ctx.strokeStyle = `rgba(200, 75, 40, ${alpha.toFixed(2)})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(invalidCuePos.x + offset, invalidCuePos.y, 16, 0, Math.PI * 2);
    ctx.moveTo(invalidCuePos.x + offset - 6, invalidCuePos.y - 6);
    ctx.lineTo(invalidCuePos.x + offset + 6, invalidCuePos.y + 6);
    ctx.moveTo(invalidCuePos.x + offset + 6, invalidCuePos.y - 6);
    ctx.lineTo(invalidCuePos.x + offset - 6, invalidCuePos.y + 6);
    ctx.stroke();
    ctx.restore();
  }

  function render() {
    drawBackground();
    drawPlatforms();
    drawDoorsAndRelays();
    drawRigs();
    drawExit();
    drawPlayer();
    drawEmbers();
    if (level.stormActive) drawStorm();
    drawFirstHint();
    drawInvalidCue();
    drawPointerReticle();
  }

  function tick(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    update(dt);
    render();
    requestAnimationFrame(tick);
  }

  const PULSE_AMOUNT = 15;

  function triggerPulseAction(targetPoint = null) {
    if (mode !== "playing" || !player || !level) return false;
    const px = player.x + player.w * 0.5;
    const py = player.y + player.h * 0.5;

    // 1. Check if harvesting from a thermopile rig
    let bestRig = null;
    let bestRigDist = Infinity;
    for (const rig of level.rigs) {
      if (rig.charge <= 0) continue;
      const d = targetPoint
        ? Math.hypot(targetPoint.x - rig.x, targetPoint.y - (rig.y - 26))
        : Math.hypot(px - rig.x, py - (rig.y - 26));
      const limit = targetPoint ? 48 : 88;
      if (d < limit && d < bestRigDist) {
        bestRigDist = d;
        bestRig = rig;
      }
    }

    if (bestRig && player.thermal < player.maxThermal) {
      unlockAudio();
      const delta = Math.min(PULSE_AMOUNT, bestRig.charge, player.maxThermal - player.thermal);
      bestRig.charge -= delta;
      player.thermal += delta;
      firstHarvestDone = true;
      playCue("valid");
      if (bestRig.charge <= 0.1) {
        bestRig.charge = 0;
        bestRig.state = "completed";
      }
      for (let i = 0; i < 6; i++) {
        spawnEmber(bestRig.x, bestRig.y - 26, (px - bestRig.x) * 1.6 + (Math.random() - 0.5) * 40, -60 - Math.random() * 40, "#e06d2c");
      }
      updateHud();
      return true;
    }

    // 2. Otherwise check if routing cooling embers to an auxiliary door relay (collector)
    let bestDoor = null;
    let bestDoorDist = Infinity;
    for (const door of level.doors) {
      if (door.open) continue;
      const d = targetPoint
        ? Math.hypot(targetPoint.x - door.relayX, targetPoint.y - (door.relayY - 18))
        : Math.hypot(px - door.relayX, py - (door.relayY - 18));
      const limit = targetPoint ? 48 : 88;
      if (d < limit && d < bestDoorDist) {
        bestDoorDist = d;
        bestDoor = door;
      }
    }

    if (bestDoor && player.thermal > 0) {
      const transfer = Math.min(PULSE_AMOUNT, player.thermal, bestDoor.required - bestDoor.progress);
      player.thermal -= transfer;
      bestDoor.progress += transfer;
      for (let i = 0; i < 6; i++) {
        spawnEmber(px, py, (bestDoor.relayX - px) * 1.8 + (Math.random() - 0.5) * 30, (bestDoor.relayY - 18 - py) * 1.8 - 20, "#2a8c98");
      }
      if (bestDoor.progress >= bestDoor.required) {
        bestDoor.open = true;
        bestDoor.state = "completed";
      }
      updateHud();
      return true;
    }

    invalidCuePos = targetPoint ? { x: targetPoint.x, y: targetPoint.y } : { x: px, y: py };
    invalidCueTimer = 0.25;
    return false;
  }

  // Events
  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      e.preventDefault();
    }
    if ((e.code === "KeyF" || e.code === "ShiftLeft" || e.code === "ShiftRight") && !e.repeat) {
      toggleFriction();
    }
    if (e.code === "KeyE" && !e.repeat) {
      triggerPulseAction(null);
    }
    if (e.code === "KeyR" && !e.repeat) {
      loadChart(chartIndex);
      mode = "playing";
      overlay.classList.add("hidden");
    }
    if (e.code === "Enter" && mode !== "playing") {
      startGame(mode === "won");
    }
    keys.add(e.code);
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.code);
  });

  window.addEventListener("blur", () => {
    keys.clear();
    pointer.active = false;
  });

  startBtn.addEventListener("click", () => { unlockAudio(); startGame(mode === "won"); });
  retryBtn.addEventListener("click", () => { unlockAudio(); startGame(false); });
  muteBtn.addEventListener("click", () => {
    muted = !muted;
    muteBtn.textContent = muted ? "SOUND: OFF" : "SOUND: ON";
    muteBtn.setAttribute("aria-pressed", String(muted));
  });
  frictionBtn.addEventListener("click", toggleFriction);

  canvas.addEventListener("pointermove", (e) => {
    const pt = toCanvasCoords(e.clientX, e.clientY);
    pointer.x = pt.x;
    pointer.y = pt.y;
    pointer.active = true;
    pointerReadout.textContent = `PTR: ${Math.round(pt.x)}, ${Math.round(pt.y)}`;
  });

  canvas.addEventListener("pointerleave", () => {
    pointer.active = false;
  });

  canvas.addEventListener("pointerdown", (e) => {
    const pt = toCanvasCoords(e.clientX, e.clientY);
    pointer.x = pt.x;
    pointer.y = pt.y;
    pointer.active = true;
    pointerReadout.textContent = `PTR: ${Math.round(pt.x)}, ${Math.round(pt.y)}`;
    if (mode === "playing") {
      triggerPulseAction(pt);
    }
  });

  // Boot
  initWindLines();
  loadChart(0);
  requestAnimationFrame(tick);
})();
