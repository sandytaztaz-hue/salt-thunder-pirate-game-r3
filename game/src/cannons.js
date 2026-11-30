// Cannon aiming, firing and damage: mouse arc preview, ball flight, hits.
import { SHOT_TYPES } from './config.js';

export function aimAngle(s) {
  // Aim from the Kestrel toward the mouse, in world space.
  const dx = s.mouse.x - s.player.x, dy = s.mouse.y - s.player.y;
  return Math.atan2(dy, dx);
}

// Dotted arc preview drawn on the water from the Kestrel toward the aim point.
export function drawArc(ctx, s) {
  const px = s.player.x, py = s.player.y - 6;
  const a = aimAngle(s);
  const shot = SHOT_TYPES[s.shotType];
  const range = 330 * shot.range;
  const dist = Math.min(range, Math.hypot(s.mouse.x - px, s.mouse.y - py));
  const tx = px + Math.cos(a) * dist, ty = py + Math.sin(a) * dist;
  const midx = (px + tx) / 2, midy = (py + ty) / 2 - 34; // arc bulge
  ctx.save();
  ctx.strokeStyle = 'rgba(255,214,110,0.95)'; ctx.lineWidth = 2.4;
  ctx.setLineDash([2, 9]); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(px, py);
  ctx.quadraticCurveTo(midx, midy, tx, ty); ctx.stroke();
  ctx.setLineDash([]);
  // Impact ring at the target point.
  ctx.strokeStyle = '#ffd66e'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(tx, ty, 13, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(tx, ty, 5, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(tx - 20, ty); ctx.lineTo(tx - 8, ty);
  ctx.moveTo(tx + 8, ty); ctx.lineTo(tx + 20, ty);
  ctx.moveTo(tx, ty - 20); ctx.lineTo(tx, ty - 8);
  ctx.moveTo(tx, ty + 8); ctx.lineTo(tx, ty + 20); ctx.stroke();
  ctx.restore();
  return { tx, ty, dist };
}

export function fire(s) {
  if (s.reload > 0 || s.powder <= 0 || s.mode !== 'sail') return false;
  const a = aimAngle(s);
  const shot = SHOT_TYPES[s.shotType];
  const px = s.player.x, py = s.player.y - 6;
  const dist = Math.min(330 * shot.range, Math.hypot(s.mouse.x - px, s.mouse.y - py));
  const tx = px + Math.cos(a) * dist, ty = py + Math.sin(a) * dist;
  const flight = 0.7;
  s.balls.push({
    x: px, y: py, sx: px, sy: py, tx, ty,
    cx: (px + tx) / 2, cy: (py + ty) / 2 - 34,
    t: 0, flight, from: 'player', dmg: shot.dmg, shot: shot.id,
  });
  s.reload = s.reloadMax;
  s.powder -= 1;
  s.message = `${shot.name} away — ${Math.round(dist)} yards!`;
  return true;
}

export function enemyFire(s, e) {
  const dx = s.player.x - e.x, dy = s.player.y - e.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 380 || e.crippled || e.sunk) return;
  const tx = s.player.x + (Math.random() - 0.5) * 46;
  const ty = s.player.y + (Math.random() - 0.5) * 26;
  s.balls.push({
    x: e.x, y: e.y - 6, sx: e.x, sy: e.y - 6, tx, ty,
    cx: (e.x + tx) / 2, cy: (e.y + ty) / 2 - 30,
    t: 0, flight: 0.8, from: 'enemy', dmg: 9, shot: 'round',
  });
  e.fireCd = 2.6 + Math.random() * 1.4;
}

export function ballsTick(s, dt) {
  for (const b of s.balls) {
    b.t += dt / b.flight;
    const u = Math.min(1, b.t);
    const iu = 1 - u;
    b.x = iu * iu * b.sx + 2 * iu * u * b.cx + u * u * b.tx;
    b.y = iu * iu * b.sy + 2 * iu * u * b.cy + u * u * b.ty;
  }
  // Resolve landings.
  for (const b of s.balls) {
    if (b.t < 1 || b.done) continue;
    b.done = true;
    if (b.from === 'player') {
      for (const e of s.enemies) {
        if (e.sunk) continue;
        const d = Math.hypot(b.tx - e.x, b.ty - e.y);
        if (d < 70) {
          e.hull -= b.dmg;
          s.events.push({ kind: 'hit', x: e.x, y: e.y - 40, text: `HIT! −${b.dmg} HULL`, t: 0 });
          if (b.shot === 'chain') s.events.push({ kind: 'hit', x: e.x, y: e.y - 58, text: 'SAILS SHREDDED', t: 0 });
          if (e.hull <= 0 && !e.crippled) {
            e.crippled = true;
            s.message = `${e.name} is crippled — close in and board her! [B]`;
            s.footer = 'Grapples ready — board the prize for her gold.';
          }
          break;
        }
      }
      if (!s.events.some(ev => ev.kind === 'hit' && ev.t < 0.1)) {
        s.events.push({ kind: 'splash', x: b.tx, y: b.ty, t: 0 });
      }
    } else {
      const d = Math.hypot(b.tx - s.player.x, b.ty - s.player.y);
      if (d < 80) {
        s.hull -= b.dmg;
        s.events.push({ kind: 'hit', x: s.player.x, y: s.player.y - 46, text: `HIT! −${b.dmg} HULL`, t: 0 });
        if (s.hull <= 0) s.mode = 'lost';
      } else {
        s.events.push({ kind: 'splash', x: b.tx, y: b.ty, t: 0 });
      }
    }
  }
  s.balls = s.balls.filter(b => !b.done || b.t < 1.05);
  s.events = s.events.filter(e => (e.t += dt) < 1.6);
}

export function drawBalls(ctx, s) {
  for (const b of s.balls) {
    ctx.save();
    ctx.fillStyle = '#1a120a';
    ctx.shadowColor = '#ffb347'; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(b.x, b.y, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Splashes and hit bursts.
  for (const e of s.events) {
    const a = 1 - e.t / 1.6;
    if (e.kind === 'splash') {
      ctx.save(); ctx.globalAlpha = a;
      ctx.fillStyle = '#eef7f7';
      ctx.beginPath(); ctx.ellipse(e.x, e.y, 16 * (1 + e.t), 6 * (1 + e.t * 0.6), 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.6;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath(); ctx.moveTo(e.x - 10 + i * 5, e.y); ctx.lineTo(e.x - 12 + i * 5, e.y - 14 - i * 2); ctx.stroke();
      }
      ctx.restore();
    } else {
      ctx.save(); ctx.globalAlpha = a;
      ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd23e';
      ctx.shadowColor = '#ff7b00'; ctx.shadowBlur = 10;
      ctx.fillText(e.text, e.x, e.y - e.t * 22);
      ctx.restore();
    }
  }
}
