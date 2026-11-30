// Enemy captain behaviour: each captain manoeuvres, closes distance, keeps a
// firing bearing, and fires back. A crippled ship stops firing and can be boarded.
import { enemyFire } from './cannons.js';

export function enemiesTick(s, dt) {
  for (const e of s.enemies) {
    if (e.sunk || e.crippled) continue;
    const dx = s.player.x - e.x, dy = s.player.y - e.y;
    const dist = Math.hypot(dx, dy);
    const want = Math.atan2(dy, dx);
    // Steer toward the player, with a personal offset so captains do not stack.
    const offset = e.id === 'tide' ? 0.7 : e.id === 'gale' ? -0.6 : 0.15;
    let diff = want + offset - e.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    e.angle += Math.max(-0.7 * dt, Math.min(0.7 * dt, diff));
    const spd = dist > 260 ? e.speed * 7 : dist > 140 ? e.speed * 4 : e.speed * 2;
    e.x += Math.cos(e.angle) * spd * dt;
    e.y += Math.sin(e.angle) * spd * dt;
    e.x = Math.max(80, Math.min(1220, e.x));
    e.y = Math.max(150, Math.min(450, e.y));
    e.fireCd -= dt;
    if (e.fireCd <= 0 && dist < 380) enemyFire(s, e);
  }
}

export function tryBoard(s) {
  const near = s.enemies.find(e => e.crippled && !e.sunk &&
    Math.hypot(e.x - s.player.x, e.y - s.player.y) < 170);
  if (!near) return false;
  near.sunk = true;
  s.sunk += 1;
  s.prizes += 1;
  const prize = 140;
  s.gold += prize;
  s.loot = s.gold;
  s.boarded = near.id;
  s.message = `BOARDING! Prize crew over the rail — +${prize} GOLD from the ${near.name}.`;
  s.footer = 'Grapples away — prize crew over the rail!';
  s.commissions.find(c => c.id === 'eel' && near.id === 'eel').state = 'DONE';
  s.commissions.find(c => c.id === 'tide' && near.id === 'tide').state = 'DONE';
  const feat = s.feats.find(f => f.name === 'PRIZE TAKER');
  if (feat) feat.got = true;
  return true;
}

export function enemyBar(ctx, e) {
  // Hull bar drawn above an enemy ship, below its name label.
  const w = 74, x = e.x - w / 2, y = e.y - 116;
  ctx.save();
  ctx.fillStyle = 'rgba(8,16,28,0.85)';
  ctx.fillRect(x - 2, y - 2, w + 4, 7);
  ctx.fillStyle = '#2c5a2c';
  ctx.fillRect(x, y, w * Math.max(0, e.hull / e.maxHull), 3);
  ctx.restore();
}
