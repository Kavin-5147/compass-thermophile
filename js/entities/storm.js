import { aabbOverlap } from '../physics.js';

// Periodic declination storm zone that pushes and damages the player
export class DeclinationStorm {
  constructor(data) {
    this.x = data.x;
    this.y = data.y;
    this.w = data.w;
    this.h = data.h;
    this.forceX = data.forceX ?? -160;
    this.damage = data.damage ?? 12;
    this.cycle = data.cycle ?? 4.5;
    this.phase = data.phase ?? 0;
    this.active = false;
  }

  update(time) {
    const t = ((time + this.phase) % this.cycle) / this.cycle;
    this.active = t > 0.35 && t < 0.85;
  }

  applyToPlayer(player, dt) {
    if (!this.active) return false;
    if (!aabbOverlap(player, this)) return false;
    player.vx += this.forceX * dt * 3.2;
    return true;
  }

  draw(ctx, time) {
    ctx.save();
    if (!this.active) {
      // Faint warning boundary when calm
      ctx.strokeStyle = 'rgba(130, 195, 224, 0.22)';
      ctx.setLineDash([6, 8]);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(this.x, this.y, this.w, this.h);
      ctx.restore();
      return;
    }

    // Active swirling storm field
    const grad = ctx.createLinearGradient(this.x, this.y, this.x + this.w, this.y + this.h);
    grad.addColorStop(0, 'rgba(94, 143, 168, 0.14)');
    grad.addColorStop(0.5, 'rgba(120, 196, 232, 0.34)');
    grad.addColorStop(1, 'rgba(62, 108, 138, 0.18)');
    ctx.fillStyle = grad;
    ctx.fillRect(this.x, this.y, this.w, this.h);

    ctx.strokeStyle = 'rgba(182, 230, 250, 0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(this.x, this.y, this.w, this.h);

    // Wind streaks indicating force direction
    const dir = Math.sign(this.forceX) || -1;
    ctx.strokeStyle = 'rgba(220, 244, 255, 0.72)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const rowY = this.y + 24 + i * ((this.h - 48) / 5);
      const offset = ((time * 180 * dir + i * 47) % this.w + this.w) % this.w;
      const sx = this.x + offset;
      const ex = Math.max(this.x, Math.min(this.x + this.w, sx + dir * 28));
      ctx.beginPath();
      ctx.moveTo(sx, rowY);
      ctx.lineTo(ex, rowY);
      ctx.stroke();
    }
    ctx.restore();
  }
}
