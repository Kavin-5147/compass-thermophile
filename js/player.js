// Player entity: nautical cartographer automaton
export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.w = 34;
    this.h = 46;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.grounded = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.currentSurface = 'normal';
    this.aimAngle = 0;

    // Gameplay stats
    this.maxHealth = 100;
    this.health = 100;
    this.heat = 0;
    this.maxHeat = 100;
    this.invulnTimer = 0;
    this.pulseTimer = 0;
    this.walkCycle = 0;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.grounded = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.health = this.maxHealth;
    this.invulnTimer = 0;
    this.pulseTimer = 0;
  }

  update(dt, input) {
    const accel = this.currentSurface === 'high_friction' ? 2400 : this.currentSurface === 'zero_friction' ? 750 : 1750;
    const maxSpeed = this.currentSurface === 'high_friction' ? 250 : 320;
    const friction = this.currentSurface === 'high_friction' ? 14 : this.currentSurface === 'zero_friction' ? 0.35 : 8.5;
    const gravity = 1480;
    const jumpVel = -585;

    let moveDir = 0;
    if (input.moveLeft) moveDir -= 1;
    if (input.moveRight) moveDir += 1;

    if (moveDir !== 0) {
      this.facing = moveDir;
      this.vx += moveDir * accel * dt;
      this.vx = Math.max(-maxSpeed, Math.min(maxSpeed, this.vx));
      if (this.grounded) {
        this.walkCycle += dt * 10;
      }
    } else if (this.grounded) {
      const damping = Math.exp(-friction * dt);
      this.vx *= damping;
      if (Math.abs(this.vx) < 2) this.vx = 0;
    } else {
      // Gentle air drag
      this.vx *= Math.exp(-1.5 * dt);
    }

    // Coyote time & jump buffering for crisp platforming feel
    if (this.grounded) {
      this.coyoteTimer = 0.11;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (input.jumpPressed) {
      this.jumpBufferTimer = 0.12;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = jumpVel;
      this.grounded = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
    }

    // Apply gravity
    this.vy += gravity * dt;
    this.vy = Math.min(this.vy, 900);

    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.pulseTimer > 0) this.pulseTimer = Math.max(0, this.pulseTimer - dt);
  }

  takeDamage(amount, knockbackX = 0, knockbackY = -200) {
    if (this.invulnTimer > 0) return false;
    this.health = Math.max(0, this.health - amount);
    this.invulnTimer = 0.85;
    this.vx = knockbackX;
    this.vy = knockbackY;
    return true;
  }

  get centerX() {
    return this.x + this.w / 2;
  }

  get centerY() {
    return this.y + this.h / 2;
  }

  draw(ctx, time) {
    ctx.save();
    if (this.invulnTimer > 0 && Math.floor(time * 18) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    const cx = this.centerX;
    const cy = this.centerY;
    const bob = this.grounded && Math.abs(this.vx) > 20 ? Math.sin(this.walkCycle) * 2.5 : 0;

    // Subtle ember glow aura when carrying heat
    if (this.heat > 0) {
      const ratio = Math.min(1, this.heat / 100);
      const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 34 + ratio * 16);
      glow.addColorStop(0, `rgba(255, 118, 48, ${0.22 * ratio})`);
      glow.addColorStop(1, 'rgba(255, 118, 48, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, 34 + ratio * 16, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cloak / body
    ctx.fillStyle = '#1f3b4d';
    ctx.strokeStyle = '#c99a49';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(this.x + 3, this.y + 16 + bob, this.w - 6, this.h - 16, 6);
    ctx.fill();
    ctx.stroke();

    // Brass collar
    ctx.fillStyle = '#c99a49';
    ctx.fillRect(this.x + 6, this.y + 14 + bob, this.w - 12, 5);

    // Cartographer hood/head
    ctx.fillStyle = '#e8d8b7';
    ctx.beginPath();
    ctx.arc(cx, this.y + 10 + bob, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a5820';
    ctx.stroke();

    // Goggle / visor eye
    ctx.fillStyle = this.heat > 0 ? '#ff7c3a' : '#73c2e1';
    ctx.beginPath();
    ctx.arc(cx + this.facing * 4, this.y + 9 + bob, 3, 0, Math.PI * 2);
    ctx.fill();

    // Tricorne / compass brim
    ctx.fillStyle = '#162836';
    ctx.beginPath();
    ctx.moveTo(cx - 14, this.y + 5 + bob);
    ctx.lineTo(cx, this.y - 6 + bob);
    ctx.lineTo(cx + 14, this.y + 5 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c99a49';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Aimed brass compass needle
    ctx.save();
    ctx.translate(cx, cy + 2 + bob);
    if (this.pulseTimer > 0) {
      const p = 1 - this.pulseTimer / 0.25;
      ctx.strokeStyle = `rgba(255, 194, 102, ${1 - p})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 18 + p * 66, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.rotate(this.aimAngle);
    ctx.strokeStyle = '#ff9d52';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(26, 0);
    ctx.stroke();
    ctx.fillStyle = '#ffd194';
    ctx.beginPath();
    ctx.moveTo(30, 0);
    ctx.lineTo(22, -4);
    ctx.lineTo(22, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }
}
