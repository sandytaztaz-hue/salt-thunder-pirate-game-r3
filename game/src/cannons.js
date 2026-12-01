// cannons.js — broadside guns: aim arc, player and enemy fire, ball flight
// and damage, the four shot types, and muzzle smoke. A shot is a quadratic
// arc from a muzzle (just above the firing ship) to a range-clamped target.
// Smoke hangs on the water: live puffs bloom at each muzzle when a gun
// fires, and the broadside that crippled a prize still hangs along the
// player's gun side while she lies alongside, even with no ball in flight.

import { SHOT_TYPES } from './config.js';

// Shot keys in the order the 1-4 keys select them.
const SHOT_ORDER = ['round', 'chain', 'grape', 'glass'];

// Firing constants.
const MAX_RANGE = 330; // longest shot, in pixels, before range clamps it
const HIT_RADIUS = 70; // a ball must land this close to a ship to strike her
const PLAYER_FLIGHT = 0.7; // seconds a player ball spends in the air
const ENEMY_FLIGHT = 0.8; // seconds an enemy ball spends in the air
const PLAYER_ARC = 34; // how high a player ball's arc rises, in pixels
const ENEMY_ARC = 27; // how high an enemy ball's arc rises
const ENEMY_DMG = 9; // hull an enemy ball takes off the player
const ENEMY_RANGE = 380; // an enemy only fires inside this range
const ENEMY_SPREAD = 25; // enemy aim wanders this far off the player
const EVENT_LIFE = 1.6; // seconds a hit or splash marker stays on screen
const BALL_LINGER = 1.05; // a ball hangs at its target this long after landing

// Smoke constants.
const SMOKE_RISE = 22; // pixels per second a fresh puff climbs
const SMOKE_GROWTH = 9; // pixels per second a puff swells as it thins
const BOARDING_RANGE = 260; // a crippled prize this close still shows smoke

// The boarding row: five puffs strung along the player's gun side, nearest
// the muzzles first. Each entry is [offset along the hull, rise, radius,
// opacity] — largest and densest at the muzzles, smaller and fainter as the
// bank drifts away downwind.
const BOARDING_ROW = [
  [-62, 12, 26, 0.72],
  [-30, 19, 23, 0.66],
  [2, 26, 20, 0.6],
  [34, 33, 17, 0.54],
  [62, 40, 14, 0.48],
];

// Live muzzle puffs, born when a gun fires, aged out in ballsTick.
let puffs = [];

function dist(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

function quad(a, c, b, t) {
  const u = 1 - t;
  return u * u * a + 2 * u * t * c + t * t * b;
}

function shotOf(state) {
  const key =
    typeof state.shotType === 'number'
      ? SHOT_ORDER[state.shotType] || 'round'
      : state.shotType || 'round';
  return { key, type: SHOT_TYPES[key] || SHOT_TYPES[state.shotType] || SHOT_TYPES.round };
}

function shotName(shot) {
  if (shot.type && typeof shot.type.name === 'string') return shot.type.name;
  return shot.key.toUpperCase() + ' SHOT';
}

// The muzzle sits just above the firing ship's centre.
function muzzle(x, y) {
  return { x, y: y - 6 };
}

function windVec(state) {
  const dir = state && typeof state.windDir === 'number' ? state.windDir : 0.9;
  return { x: Math.cos(dir), y: Math.sin(dir) };
}

function windSpeed(state) {
  const kts = state && typeof state.windKts === 'number' ? state.windKts : 15;
  return kts * 1.1;
}

// A soft shaded-3D billow: pale body, warm lit top, cool shadowed underside.
function drawPuff(ctx, x, y, r, alpha) {
  ctx.save();
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';
  ctx.globalAlpha = alpha;
  let g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
  g.addColorStop(0, 'rgba(238, 236, 228, 0.9)');
  g.addColorStop(0.55, 'rgba(214, 212, 204, 0.65)');
  g.addColorStop(1, 'rgba(190, 192, 196, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.05, x - r * 0.3, y - r * 0.35, r * 0.75);
  g.addColorStop(0, 'rgba(255, 244, 214, 0.55)');
  g.addColorStop(1, 'rgba(255, 244, 214, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.35, r * 0.75, 0, Math.PI * 2);
  ctx.fill();
  g = ctx.createRadialGradient(x + r * 0.2, y + r * 0.4, r * 0.05, x + r * 0.2, y + r * 0.4, r * 0.7);
  g.addColorStop(0, 'rgba(120, 130, 150, 0.35)');
  g.addColorStop(1, 'rgba(120, 130, 150, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x + r * 0.2, y + r * 0.4, r * 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function spawnPuffs(x, y, n, baseR) {
  for (let i = 0; i < n; i++) {
    puffs.push({
      x: x + (Math.random() * 14 - 7),
      y: y + (Math.random() * 8 - 4),
      r: baseR * (0.7 + Math.random() * 0.6),
      a: 0.55 + Math.random() * 0.15,
      age: 0,
      life: 2.2 + Math.random() * 0.8,
    });
  }
}

// True when the broadside that crippled a prize should still be hanging in
// the air: the player has boarded her, or a crippled enemy lies alongside.
function boardingSmoke(state) {
  if (!state || !state.player) return false;
  if (state.boarded != null) return true;
  const foes = state.enemies || [];
  for (const e of foes) {
    if (e && e.crippled && !e.sunk) {
      if (dist(e.x, e.y, state.player.x, state.player.y) <= BOARDING_RANGE) return true;
    }
  }
  return false;
}

// The deterministic boarding row, drawn from state alone: the muzzles run
// along the player's gun side (the lower edge of the hull as she lies),
// each puff rising off its muzzle and drifting downwind, thinning as it goes.
function drawBoardingSmoke(ctx, state) {
  const w = windVec(state);
  const kts = (state && typeof state.windKts === 'number' ? state.windKts : 15) / 15;
  for (let j = 0; j < BOARDING_ROW.length; j++) {
    const [along, rise, r, a] = BOARDING_ROW[j];
    const mx = state.player.x + along;
    const my = state.player.y + 14 + along * 0.08;
    const drift = 8 + j * 12;
    const px = mx + w.x * drift * kts;
    const py = my + w.y * drift * kts - rise;
    drawPuff(ctx, px, py, r, a);
  }
}

// The angle from the player to the mouse.
export function aimAngle(state) {
  return Math.atan2(state.mouse.y - state.player.y, state.mouse.x - state.player.x);
}

// Fire the selected shot at the mouse. Returns false while the guns are
// still reloading or the powder is spent; otherwise the ball flies, the
// reload timer resets and a keg of powder is spent.
export function fire(state) {
  if (state.reload > 0 || state.powder <= 0) return false;
  const shot = shotOf(state);
  const a = aimAngle(state);
  const m = muzzle(state.player.x, state.player.y);
  const reach = Math.min(dist(state.mouse.x, state.mouse.y, m.x, m.y), MAX_RANGE * shot.type.range);
  const tx = m.x + Math.cos(a) * reach;
  const ty = m.y + Math.sin(a) * reach;
  const ball = {
    x: m.x,
    y: m.y,
    sx: m.x,
    sy: m.y,
    tx,
    ty,
    cx: (m.x + tx) / 2,
    cy: (m.y + ty) / 2 - PLAYER_ARC,
    t: 0,
    flight: PLAYER_FLIGHT,
    from: 'player',
    dmg: shot.type.dmg,
    shot: shot.key,
  };
  state.balls.push(ball);
  state.reload = state.reloadMax;
  state.powder -= 1;
  state.message = shotName(shot) + ' away — ' + Math.floor(reach) + ' yards!';
  spawnPuffs(m.x, m.y, 4, 16);
  return true;
}

// An enemy broadside at the player. Only a fighting ship inside range
// fires, and her aim wanders a little off the player's hull.
export function enemyFire(state, enemy) {
  if (!enemy || enemy.crippled || enemy.sunk) return;
  if (dist(enemy.x, enemy.y, state.player.x, state.player.y) > ENEMY_RANGE) return;
  enemy.fireCd = 2.5 + Math.random() * 1.5;
  const tx = state.player.x + (Math.random() * 2 - 1) * ENEMY_SPREAD;
  const ty = state.player.y + (Math.random() * 2 - 1) * ENEMY_SPREAD;
  const m = muzzle(enemy.x, enemy.y);
  const ball = {
    x: m.x,
    y: m.y,
    sx: m.x,
    sy: m.y,
    tx,
    ty,
    cx: (m.x + tx) / 2,
    cy: (m.y + ty) / 2 - ENEMY_ARC,
    t: 0,
    flight: ENEMY_FLIGHT,
    from: 'enemy',
    dmg: ENEMY_DMG,
    shot: 'round',
  };
  state.balls.push(ball);
  spawnPuffs(m.x, m.y, 2, 12);
}

// Fly every ball one step. A ball resolves the moment its flight ends — a
// strike on a ship in range, otherwise a splash — and hangs at its target
// a breath longer before it is cleared. Hit and splash markers fade away.
export function ballsTick(state, dt) {
  const balls = state.balls;
  for (let i = balls.length - 1; i >= 0; i--) {
    const b = balls[i];
    b.t += dt / b.flight;
    const tt = Math.min(b.t, 1);
    b.x = quad(b.sx, b.cx, b.tx, tt);
    b.y = quad(b.sy, b.cy, b.ty, tt);
    if (b.t >= 1 && !b.done) {
      b.done = true;
      resolveBall(state, b);
    }
    if (b.t > BALL_LINGER) balls.splice(i, 1);
  }
  const events = state.events || [];
  for (let i = events.length - 1; i >= 0; i--) {
    events[i].t += dt;
    if (events[i].t > EVENT_LIFE) events.splice(i, 1);
  }
  const w = windVec(state);
  const ws = windSpeed(state);
  for (const p of puffs) {
    p.age += dt;
    p.x += w.x * ws * dt;
    p.y += (w.y * ws - SMOKE_RISE) * dt;
    p.r += SMOKE_GROWTH * dt;
  }
  puffs = puffs.filter((p) => p.age < p.life);
}

function resolveBall(state, b) {
  const events = (state.events = state.events || []);
  if (b.from === 'player') {
    let victim = null;
    let best = HIT_RADIUS;
    for (const e of state.enemies || []) {
      const d = dist(b.tx, b.ty, e.x, e.y);
      if (d <= best) {
        best = d;
        victim = e;
      }
    }
    if (victim) {
      victim.hull -= b.dmg;
      if (victim.hull <= 0) victim.crippled = true;
      events.push({ kind: 'hit', x: victim.x, y: victim.y - 40, text: 'HIT! −' + b.dmg + ' HULL', t: 0 });
      if (b.shot === 'chain') {
        events.push({ kind: 'hit', x: victim.x, y: victim.y - 58, text: 'SAILS SHREDDED', t: 0 });
      }
    } else {
      events.push({ kind: 'splash', x: b.tx, y: b.ty, t: 0 });
    }
  } else {
    if (dist(b.tx, b.ty, state.player.x, state.player.y) <= HIT_RADIUS) {
      state.hull -= b.dmg;
      events.push({ kind: 'hit', x: state.player.x, y: state.player.y - 46, text: 'HIT! −' + b.dmg + ' HULL', t: 0 });
    } else {
      events.push({ kind: 'splash', x: b.tx, y: b.ty, t: 0 });
    }
  }
}

// The dotted aim arc from the muzzle to the landing point, with its ring,
// dot and crosshair. Returns the landing point and its range, which the
// frame uses to place the crosshair and read the shot.
export function drawArc(ctx, state) {
  const shot = shotOf(state);
  const a = aimAngle(state);
  const m = muzzle(state.player.x, state.player.y);
  const reach = Math.min(dist(state.mouse.x, state.mouse.y, m.x, m.y), MAX_RANGE * shot.type.range);
  const tx = m.x + Math.cos(a) * reach;
  const ty = m.y + Math.sin(a) * reach;
  const cx = (m.x + tx) / 2;
  const cy = (m.y + ty) / 2 - PLAYER_ARC;
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 214, 110, 0.95)';
  ctx.lineWidth = 2.4;
  ctx.setLineDash([2, 9]);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(m.x, m.y);
  ctx.quadraticCurveTo(cx, cy, tx, ty);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = '#ffd66e';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(tx, ty, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(tx, ty, 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(tx - 20, ty);
  ctx.lineTo(tx - 8, ty);
  ctx.moveTo(tx + 8, ty);
  ctx.lineTo(tx + 20, ty);
  ctx.moveTo(tx, ty - 20);
  ctx.lineTo(tx, ty - 8);
  ctx.moveTo(tx, ty + 8);
  ctx.lineTo(tx, ty + 20);
  ctx.stroke();
  ctx.restore();
  return { tx, ty, dist: reach };
}

// Balls in flight, over the smoke that hangs beneath them, then the
// splash / hit-burst events that ride along with them. A splash is a pale
// foam ellipse with spray strokes, fading as it ages. A hit is bold gold
// floating text that rises and fades as it ages.
export function drawBalls(ctx, state) {
  ctx.save();
  if (boardingSmoke(state)) drawBoardingSmoke(ctx, state);
  for (const p of puffs) {
    const fade = 1 - p.age / p.life;
    drawPuff(ctx, p.x, p.y, p.r, p.a * fade);
  }
  ctx.restore();
  for (const b of state.balls || []) {
    ctx.save();
    ctx.fillStyle = '#1a120a';
    ctx.shadowColor = '#ffb347';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  for (const e of state.events || []) {
    const a = 1 - e.t / EVENT_LIFE;
    if (e.kind === 'splash') {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = '#eef7f7';
      ctx.beginPath();
      ctx.ellipse(e.x, e.y, 16 * (1 + e.t), 6 * (1 + e.t * 0.6), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(e.x - 10 + i * 5, e.y);
        ctx.lineTo(e.x - 12 + i * 5, e.y - 14 - i * 2);
        ctx.stroke();
      }
      ctx.restore();
    } else {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = 'bold 17px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd23e';
      ctx.shadowColor = '#ff7b00';
      ctx.shadowBlur = 10;
      ctx.fillText(e.text, e.x, e.y - e.t * 22);
      ctx.restore();
    }
  }
}
