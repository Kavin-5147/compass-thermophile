// AABB collision detection and platform resolution utilities
export function aabbOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

export function resolvePlayerCollisions(player, solids, dt) {
  player.grounded = false;
  player.currentSurface = 'normal';

  // Horizontal pass
  player.x += player.vx * dt;
  for (const s of solids) {
    if (s.open) continue;
    if (!aabbOverlap(player, s)) continue;
    if (player.vx > 0) {
      player.x = s.x - player.w;
      player.vx = 0;
    } else if (player.vx < 0) {
      player.x = s.x + s.w;
      player.vx = 0;
    }
  }

  // Vertical pass
  player.y += player.vy * dt;
  for (const s of solids) {
    if (s.open) continue;
    if (!aabbOverlap(player, s)) continue;
    if (player.vy > 0) {
      player.y = s.y - player.h;
      player.vy = 0;
      player.grounded = true;
      player.currentSurface = s.type || 'normal';
    } else if (player.vy < 0) {
      player.y = s.y + s.h;
      player.vy = 0;
    }
  }
}
