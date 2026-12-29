// Interactive azimuth-needle thermopile machine powered by collected heat
export class Thermopile {
  constructor(data) {
    this.id = data.id;
    this.x = data.x;
    this.y = data.y;
    this.w = 48;
    this.h = 64;
    this.cost = data.cost || 50;
    this.targetDoor = data.targetDoor;
    this.activated = false;
    this.needleAngle = -Math.PI * 0.75;
    this.spinSpeed = 0;
  }

  get centerX() {
    return this.x + this.w / 2;
  }

  get centerY() {
    return this.y + this.h / 2;
  }

  isNearPlayer(player) {
    return Math.hypot(player.centerX - this.centerX, player.centerY - this.centerY) < 86;
  }

  tryActivate(player) {
    if (this.activated) return false;
    if (player.heat < this.cost) return false;
    player.heat -= this.cost;
    this.activated = true;
    this.spinSpeed = 9;
    return true;
  }

  update(dt, time) {
    if (this.activated) {
      this.spinSpeed = Math.max(2.2, this.spinSpeed - dt * 2.5);
      this.needleAngle += this.spinSpeed * dt;
    } else {
      this.needleAngle = -Math.PI * 0.75 + Math.sin(time * 2.2) * 0.12;
    }
  }

  draw(ctx, player, time) {
    ctx.save();
    const cx = this.centerX;
    const dialY = this.y + 22;

    // Pedestal base
    ctx.fillStyle = '#3c3123';
    ctx.strokeStyle = '#c99a49';
    ctx.lineWidth = 2;
    ctx.fillRect(this.x + 8, this.y + 38, this.w - 16, 26);
    ctx.strokeRect(this.x + 8, this.y + 38, this.w - 16, 26);

    // Compass dial housing
    ctx.beginPath();
    ctx.arc(cx, dialY, 22, 0, Math.PI * 2);
    ctx.fillStyle = this.activated ? '#4a2511' : '#162836';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = this.activated ? '#ff9d52' : '#c99a49';
    ctx.stroke();

    // Inner glow when active
    if (this.activated) {
      const g = ctx.createRadialGradient(cx, dialY, 2, cx, dialY, 34);
      g.addColorStop(0, 'rgba(255, 162, 74, 0.75)');
      g.addColorStop(1, 'rgba(255, 107, 43, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, dialY, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    // Azimuth needle
    ctx.save();
    ctx.translate(cx, dialY);
    ctx.rotate(this.needleAngle);
    ctx.fillStyle = this.activated ? '#ffd28a' : '#ff6b2b';
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(-4, -5);
    ctx.lineTo(-4, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Interaction prompt when player is nearby
    if (!this.activated && this.isNearPlayer(player)) {
      const canPay = player.heat >= this.cost;
      const label = canPay ? `[E / Click] Ignite (${this.cost} Heat)` : `Need ${this.cost} Heat`;
      const bob = Math.sin(time * 5) * 3;
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(7, 21, 33, 0.85)';
      ctx.fillRect(cx - 88, this.y - 34 + bob, 176, 22);
      ctx.strokeStyle = canPay ? '#ff9d52' : '#7a5820';
      ctx.lineWidth = 1;
      ctx.strokeRect(cx - 88, this.y - 34 + bob, 176, 22);
      ctx.fillStyle = canPay ? '#ffe4b5' : '#d2b48c';
      ctx.fillText(label, cx, this.y - 19 + bob);
    }

    ctx.restore();
  }
}
