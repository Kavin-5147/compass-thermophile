// Cooling ember collectible that restores heat energy and awards score
export class Ember {
  constructor(x, y, value = 25) {
    this.x = x;
    this.y = y;
    this.baseY = y;
    this.value = value;
    this.radius = 12;
    this.collected = false;
    this.bobOffset = Math.random() * Math.PI * 2;
  }

  update(time) {
    if (this.collected) return;
    this.y = this.baseY + Math.sin(time * 3.2 + this.bobOffset) * 6;
  }

  intersectsPlayer(player) {
    if (this.collected) return false;
    const dx = player.centerX - this.x;
    const dy = player.centerY - this.y;
    return Math.hypot(dx, dy) < this.radius + 22;
  }

  draw(ctx, time) {
    if (this.collected) return;
    const pulse = 1 + Math.sin(time * 5 + this.bobOffset) * 0.14;
    ctx.save();
    ctx.translate(this.x, this.y);

    // Outer ember halo
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, this.radius * 2.4 * pulse);
    glow.addColorStop(0, 'rgba(255, 190, 92, 0.85)');
    glow.addColorStop(0.45, 'rgba(255, 107, 43, 0.45)');
    glow.addColorStop(1, 'rgba(255, 107, 43, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 2.4 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Diamond ember core
    ctx.fillStyle = '#ff6b2b';
    ctx.strokeStyle = '#ffd59a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -this.radius * pulse);
    ctx.lineTo(this.radius * 0.78 * pulse, 0);
    ctx.lineTo(0, this.radius * pulse);
    ctx.lineTo(-this.radius * 0.78 * pulse, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner white-hot spark
    ctx.fillStyle = '#fff0c9';
    ctx.beginPath();
    ctx.arc(0, 0, 4 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
