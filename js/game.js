import { Renderer } from './renderer.js';
import { InputHandler } from './input.js';
import { Player } from './player.js';
import { Camera } from './camera.js';
import { resolvePlayerCollisions } from './physics.js';
import { createLevels } from './levels.js';
import { Ember } from './entities/ember.js';
import { Thermopile } from './entities/thermopile.js';
import { AuxiliaryDoor } from './entities/door.js';
import { DeclinationStorm } from './entities/storm.js';
import { ExitPortal } from './entities/exit.js';
import { ParticleSystem } from './particles.js';
import { SoundFX } from './audio.js';

// Core game controller orchestrating levels, entities, states, and rendering
export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = canvas.width;
    this.height = canvas.height;
    this.renderer = new Renderer(this.width, this.height);
    this.input = new InputHandler(canvas);
    this.camera = new Camera(this.width, this.height);
    this.particles = new ParticleSystem();
    this.sfx = new SoundFX();
    this.levels = createLevels();

    this.levelIndex = 0;
    this.score = 0;
    this.state = 'menu'; // menu | playing | paused | level_complete | win | lose
    this.elapsed = 0;
    this.running = false;
    this.lastTime = 0;
    this.rafId = null;

    this.player = new Player(100, 560);
    this.platforms = [];
    this.embers = [];
    this.thermopiles = [];
    this.doors = [];
    this.storms = [];
    this.exit = null;
    this.currentLevel = this.levels[0];

    this.onStateChange = null;
    this.onHudUpdate = null;

    this.loadLevel(0, false);
  }

  loadLevel(index, keepScore = true) {
    this.levelIndex = index;
    this.currentLevel = this.levels[index];
    if (!keepScore) this.score = 0;

    this.platforms = this.currentLevel.platforms.map((p) => ({ ...p }));
    this.embers = this.currentLevel.embers.map((e) => new Ember(e.x, e.y, e.value));
    this.thermopiles = this.currentLevel.thermopiles.map((t) => new Thermopile(t));
    this.doors = this.currentLevel.doors.map((d) => new AuxiliaryDoor(d));
    this.storms = this.currentLevel.storms.map((s) => new DeclinationStorm(s));
    this.exit = new ExitPortal(this.currentLevel.exit.x, this.currentLevel.exit.y);
    this.particles.clear();

    this.player.reset(this.currentLevel.spawn.x, this.currentLevel.spawn.y);
    this.player.heat = 0;
    this.camera.snap(this.player.centerX, this.player.centerY, this.currentLevel.worldWidth, this.currentLevel.worldHeight);
    this.emitHud();
  }

  startGame() {
    this.loadLevel(0, false);
    this.setState('playing');
  }

  restartLevel() {
    this.loadLevel(this.levelIndex, true);
    this.setState('playing');
  }

  nextLevel() {
    if (this.levelIndex + 1 < this.levels.length) {
      this.loadLevel(this.levelIndex + 1, true);
      this.setState('playing');
    } else {
      this.setState('win');
    }
  }

  togglePause() {
    if (this.state === 'playing') this.setState('paused');
    else if (this.state === 'paused') this.setState('playing');
  }

  setState(newState) {
    this.state = newState;
    if (this.onStateChange) this.onStateChange(newState);
  }

  emitHud() {
    if (this.onHudUpdate) {
      this.onHudUpdate({
        health: Math.ceil(this.player.health),
        maxHealth: this.player.maxHealth,
        heat: Math.floor(this.player.heat),
        maxHeat: this.player.maxHeat,
        score: this.score,
        level: this.levelIndex + 1,
        totalLevels: this.levels.length,
        levelName: this.currentLevel.name
      });
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  stop() {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  loop(now) {
    if (!this.running) return;
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    if (this.input.pausePressed && (this.state === 'playing' || this.state === 'paused')) {
      this.togglePause();
    }

    if (this.state === 'playing') {
      this.elapsed += dt;
      this.update(dt);
    } else {
      this.elapsed += dt * 0.4;
    }

    this.render();
    this.input.endFrame();
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  update(dt) {
    // Mouse-directed compass needle aiming
    const worldMouseX = this.input.mouse.x + this.camera.x;
    const worldMouseY = this.input.mouse.y + this.camera.y;
    this.player.aimAngle = Math.atan2(worldMouseY - this.player.centerY, worldMouseX - this.player.centerX);

    this.player.update(dt, this.input);

    // Combine platforms and closed doors for collision
    const solids = this.platforms.concat(this.doors);
    resolvePlayerCollisions(this.player, solids, dt);

    // Keep player inside horizontal world bounds
    this.player.x = Math.max(0, Math.min(this.currentLevel.worldWidth - this.player.w, this.player.x));

    // Fall into deep sea
    if (this.player.y > this.currentLevel.worldHeight + 120) {
      this.player.health = 0;
      this.setState('lose');
      this.emitHud();
      return;
    }

    // Collect embers
    for (const ember of this.embers) {
      ember.update(this.elapsed);
      if (ember.intersectsPlayer(this.player)) {
        ember.collected = true;
        this.player.heat = Math.min(this.player.maxHeat, this.player.heat + ember.value);
        this.score += 100;
        this.sfx.collectEmber();
        this.particles.emit(ember.x, ember.y, 14, '#ff9d52', 160, 0.55);
      }
    }

    // Update thermopiles and doors
    if (this.input.interactPressed) {
      this.player.pulseTimer = 0.25;
    }
    for (const tp of this.thermopiles) {
      tp.update(dt, this.elapsed);
      if (!tp.activated && tp.isNearPlayer(this.player) && this.input.interactPressed) {
        if (tp.tryActivate(this.player)) {
          this.score += 250;
          this.sfx.activateThermopile();
          this.particles.emit(tp.centerX, tp.centerY - 10, 22, '#ffd28a', 200, 0.7);
          const door = this.doors.find((d) => d.id === tp.targetDoor);
          if (door) door.activate();
        }
      }
    }
    for (const door of this.doors) {
      door.update(dt);
    }

    // Declination storms
    for (const storm of this.storms) {
      storm.update(this.elapsed);
      if (storm.applyToPlayer(this.player, dt)) {
        const hit = this.player.takeDamage(storm.damage, Math.sign(storm.forceX) * 180, -180);
        if (hit) {
          this.sfx.stormHit();
          this.particles.emit(this.player.centerX, this.player.centerY, 10, '#8ad5f0', 140, 0.45);
          if (this.player.health <= 0) {
            this.setState('lose');
            this.emitHud();
            return;
          }
        }
      }
    }

    // Check exit portal
    if (this.exit.intersectsPlayer(this.player)) {
      this.score += 500 + Math.floor(this.player.health * 2);
      this.sfx.levelComplete();
      if (this.levelIndex + 1 < this.levels.length) {
        this.setState('level_complete');
      } else {
        this.setState('win');
      }
    }

    this.particles.update(dt);
    this.camera.follow(
      this.player.centerX,
      this.player.centerY,
      this.currentLevel.worldWidth,
      this.currentLevel.worldHeight,
      dt
    );
    this.emitHud();
  }

  render() {
    const ctx = this.ctx;
    this.renderer.drawBackground(ctx, this.elapsed, this.camera.x, this.camera.y);

    ctx.save();
    ctx.translate(-Math.round(this.camera.x), -Math.round(this.camera.y));

    for (const storm of this.storms) storm.draw(ctx, this.elapsed);
    for (const p of this.platforms) this.renderer.drawPlatform(ctx, p, this.elapsed);
    for (const door of this.doors) door.draw(ctx);
    for (const tp of this.thermopiles) tp.draw(ctx, this.player, this.elapsed);
    for (const ember of this.embers) ember.draw(ctx, this.elapsed);
    this.exit.draw(ctx, this.elapsed);
    this.player.draw(ctx, this.elapsed);
    this.particles.draw(ctx);

    ctx.restore();
    this.renderer.drawVignette(ctx);
  }
}
