import { Renderer } from './renderer.js';

// Core game loop controller with delta clamping
export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = canvas.width;
    this.height = canvas.height;
    this.renderer = new Renderer(this.width, this.height);
    this.running = false;
    this.lastTime = 0;
    this.elapsed = 0;
    this.state = 'playing'; // menu | playing | paused | level_complete | win | lose
    this.rafId = null;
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
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(rawDt, 0.05); // clamp delta to prevent tunneling

    if (this.state === 'playing') {
      this.elapsed += dt;
      this.update(dt);
    }

    this.render();
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  update(_dt) {
    // Subsystems plugged in subsequent commits
  }

  render() {
    const ctx = this.ctx;
    this.renderer.drawBackground(ctx, this.elapsed, 0, 0);
  }
}
