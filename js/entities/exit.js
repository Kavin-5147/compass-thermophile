// Compass exit portal marking the end of each sea chart
export class ExitPortal {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 36;
  }

  intersectsPlayer(player) {
    return Math.hypot(player.centerX - this.x, player.centerY - this.y) < this.radius + 18;
  }

  draw(ctx, time) {
    ctx.save();
    ctx.translate(this.x, this.y);

    // Radiant sea-chart glow
    const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, this.radius * 1.9);
    glow.addColorStop(0, 'rgba(255, 224, 150, 0.85)');
    glow.addColorStop(0.5, 'rgba(201, 154, 73, 0.35)');
    glow.addColorStop(1, 'rgba(201, 154, 73, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 1.9, 0, Math.PI * 2);
    ctx.fill();

    // Rotating outer astrolabe ring
    ctx.save();
    ctx.rotate(time * 0.7);
    ctx.strokeStyle = '#ffd584';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (this.radius - 8), Math.sin(a) * (this.radius - 8));
      ctx.lineTo(Math.cos(a) * (this.radius + 8), Math.sin(a) * (this.radius + 8));
      ctx.stroke();
    }
    ctx.restore();

    // Inner counter-rotating compass star
    ctx.save();
    ctx.rotate(-time * 1.2);
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? 22 : 8;
      const a = (i * Math.PI) / 4;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }
}
