// Core game loop controller with delta clamping
export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = canvas.width;
    this.height = canvas.height;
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
    ctx.fillStyle = '#0b2233';
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.fillStyle = '#e8d8b7';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Compass Thermopile', this.width / 2, this.height / 2);
  }
}
