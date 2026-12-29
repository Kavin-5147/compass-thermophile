// Nautical cartographer sea-chart background and compass rose renderer
export class Renderer {
  constructor(width, height) {
    this.width = width;
    this.height = height;
  }

  drawBackground(ctx, time, cameraX = 0, cameraY = 0) {
    // Deep ocean gradient
    const grad = ctx.createLinearGradient(0, 0, 0, this.height);
    grad.addColorStop(0, '#0c273b');
    grad.addColorStop(0.55, '#123852');
    grad.addColorStop(1, '#091d2c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle parchment sea-chart rhumb lines & grid
    ctx.save();
    ctx.strokeStyle = 'rgba(232, 216, 183, 0.08)';
    ctx.lineWidth = 1;
    const gridSize = 80;
    const offsetX = -(cameraX * 0.25) % gridSize;
    const offsetY = -(cameraY * 0.25) % gridSize;

    for (let x = offsetX; x < this.width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
      ctx.stroke();
    }
    for (let y = offsetY; y < this.height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
      ctx.stroke();
    }

    // Distant rotating compass rose watermark
    this.drawCompassRose(
      ctx,
      this.width * 0.5 - (cameraX * 0.08) % 200,
      this.height * 0.45,
      190,
      time * 0.03
    );

    // Layered ocean wave crests along bottom
    this.drawWaves(ctx, time, cameraX);
    ctx.restore();
  }

  drawCompassRose(ctx, cx, cy, radius, rotation) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation);
    ctx.strokeStyle = 'rgba(201, 154, 73, 0.14)';
    ctx.fillStyle = 'rgba(201, 154, 73, 0.07)';
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.88, 0, Math.PI * 2);
    ctx.stroke();

    // 8-point star
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4;
      const len = i % 2 === 0 ? radius * 0.96 : radius * 0.62;
      ctx.save();
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(0, -len);
      ctx.lineTo(14, 0);
      ctx.lineTo(0, -14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -len);
      ctx.lineTo(-14, 0);
      ctx.lineTo(0, -14);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  drawWaves(ctx, time, cameraX) {
    for (let layer = 0; layer < 2; layer++) {
      const baseY = this.height - 48 + layer * 20;
      const speed = layer === 0 ? 1.0 : 1.45;
      const amp = layer === 0 ? 8 : 11;
      ctx.beginPath();
      ctx.moveTo(0, this.height);
      for (let x = 0; x <= this.width; x += 24) {
        const y =
          baseY +
          Math.sin((x + cameraX * (0.2 + layer * 0.15)) * 0.012 + time * speed) * amp;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(this.width, this.height);
      ctx.closePath();
      ctx.fillStyle = layer === 0 ? 'rgba(9, 28, 44, 0.55)' : 'rgba(6, 19, 31, 0.8)';
      ctx.fill();
    }
  }
}
