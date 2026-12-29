// Auxiliary mechanical door powered by a linked thermopile
export class AuxiliaryDoor {
  constructor(data) {
    this.id = data.id;
    this.x = data.x;
    this.y = data.y;
    this.baseY = data.y;
    this.w = data.w;
    this.h = data.h;
    this.open = false;
    this.openProgress = 0; // 0 = closed, 1 = fully retracted
  }

  activate() {
    this.open = true;
  }

  update(dt) {
    if (this.open && this.openProgress < 1) {
      this.openProgress = Math.min(1, this.openProgress + dt * 1.8);
      this.y = this.baseY - this.h * 0.92 * this.openProgress;
    }
  }

  draw(ctx) {
    ctx.save();
    // Recessed brass bulkhead gate
    ctx.fillStyle = this.open ? 'rgba(62, 47, 29, 0.72)' : '#3d2d1d';
    ctx.fillRect(this.x, this.y, this.w, this.h);

    ctx.strokeStyle = this.open ? '#ff9d52' : '#c99a49';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(this.x, this.y, this.w, this.h);

    // Diagonal lock bars
    ctx.strokeStyle = this.open ? 'rgba(255, 162, 74, 0.55)' : 'rgba(201, 154, 73, 0.45)';
    ctx.lineWidth = 2;
    for (let y = this.y + 18; y < this.y + this.h - 10; y += 26) {
      ctx.beginPath();
      ctx.moveTo(this.x + 6, y);
      ctx.lineTo(this.x + this.w - 6, y + 12);
      ctx.stroke();
    }
    ctx.restore();
  }
}
