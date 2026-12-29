// Smooth camera tracking clamped to world bounds
export class Camera {
  constructor(viewWidth, viewHeight) {
    this.viewWidth = viewWidth;
    this.viewHeight = viewHeight;
    this.x = 0;
    this.y = 0;
  }

  snap(targetX, targetY, worldWidth, worldHeight) {
    this.x = this.clamp(targetX - this.viewWidth / 2, 0, Math.max(0, worldWidth - this.viewWidth));
    this.y = this.clamp(targetY - this.viewHeight / 2, 0, Math.max(0, worldHeight - this.viewHeight));
  }

  follow(targetX, targetY, worldWidth, worldHeight, dt) {
    const desiredX = this.clamp(targetX - this.viewWidth / 2, 0, Math.max(0, worldWidth - this.viewWidth));
    const desiredY = this.clamp(targetY - this.viewHeight / 2, 0, Math.max(0, worldHeight - this.viewHeight));
    const t = 1 - Math.exp(-7 * dt);
    this.x += (desiredX - this.x) * t;
    this.y += (desiredY - this.y) * t;
  }

  clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }
}
