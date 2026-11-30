// Scene rendering: the sunset sky, the sea, the ships, the hazards, the
// leviathan — composed so no corner of the frame is ever empty.
import { WORLD } from './config.js';
import { drawShip, drawDistantSail, drawGlitter, roundRect } from './ships.js';
import { drawSeaBase, drawWhirlpool, drawReef, drawWreck, drawDebris, drawSquall, drawRain, drawLightning, label } from './sea.js';
import { drawGorm } from './gorm.js';
import { drawArc, drawBalls } from './cannons.js';
import { enemyBar } from './enemies.js';
import { drawCompass, drawShipPanel, drawTopBar, drawOrders, drawCrewCargo, drawBottomBar, drawWinLose } from './hud.js';
import { drawChart } from './chart.js';
import { drawPort } from './port.js';

const SEA_TOP = 148;

function drawSky(ctx, s, storm) {
  const W = 1280;
  const g = ctx.createLinearGradient(0, 0, 0, SEA_TOP);
  if (storm) {
    g.addColorStop(0, '#120e28');
    g.addColorStop(0.55, '#3a1e3a');
    g.addColorStop(1, '#c65a20');
  } else {
    g.addColorStop(0, '#3a2358');
    g.addColorStop(0.45, '#a34a24');
    g.addColorStop(0.8, '#ff9a3c');
    g.addColorStop(1, '#ffd977');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, SEA_TOP);
  // Low sun with a wide glow, sitting just below the top bar.
  const sunX = storm ? 300 : 560, sunY = storm ? 60 : 92;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 90);
  glow.addColorStop(0, 'rgba(255,240,190,0.95)');
  glow.addColorStop(0.35, 'rgba(255,190,100,0.5)');
  glow.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 90, sunY - 90, 180, 180);
  ctx.fillStyle = storm ? '#e8c890' : '#fff3c8';
  ctx.beginPath(); ctx.arc(sunX, sunY, storm ? 18 : 24, 0, Math.PI * 2); ctx.fill();
  // Cloud bands: warm-lit tops, purple undersides.
  const bands = storm
    ? [[180, 40, 260, 14], [620, 26, 300, 12], [1000, 52, 280, 16], [420, 78, 320, 12]]
    : [[120, 34, 220, 10], [760, 26, 260, 11], [1040, 60, 220, 12], [330, 66, 200, 9], [880, 96, 240, 10]];
  for (const [cx, cy, w, h] of bands) {
    ctx.fillStyle = storm ? 'rgba(40,26,52,0.85)' : 'rgba(255,190,120,0.55)';
    ctx.beginPath(); ctx.ellipse(cx, cy, w / 2, h, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = storm ? 'rgba(70,44,80,0.7)' : 'rgba(120,60,110,0.35)';
    ctx.beginPath(); ctx.ellipse(cx, cy + h * 0.5, w / 2, h * 0.7, 0, 0, Math.PI); ctx.fill();
  }
  // Gulls.
  ctx.strokeStyle = 'rgba(20,12,20,0.8)'; ctx.lineWidth = 1.6;
  const gulls = storm ? [[420, 44], [700, 30]] : [[220, 52], [700, 44], [980, 36], [420, 84], [1120, 70]];
  for (const [gx, gy] of gulls) {
    ctx.beginPath(); ctx.moveTo(gx - 8, gy); ctx.quadraticCurveTo(gx - 3, gy - 5, gx, gy);
    ctx.quadraticCurveTo(gx + 3, gy - 5, gx + 8, gy); ctx.stroke();
  }
  // Distant sails on the horizon.
  if (!storm) {
    drawDistantSail(ctx, 420, SEA_TOP - 4, 0.9, '#e8dcc0');
    drawDistantSail(ctx, 770, SEA_TOP - 6, 1.1, '#d8c8a8');
  } else {
    drawDistantSail(ctx, 620, SEA_TOP - 4, 0.8, '#c8b898');
  }
  // Storm front: a dark wall at the right edge (cover) or across the sky (storm).
  ctx.save();
  const wall = ctx.createLinearGradient(storm ? 0 : 1080, 0, 1280, 0);
  wall.addColorStop(0, 'rgba(30,20,48,0)');
  wall.addColorStop(1, storm ? 'rgba(24,16,40,0.95)' : 'rgba(30,20,48,0.9)');
  ctx.fillStyle = wall;
  ctx.fillRect(storm ? 0 : 1080, 0, storm ? 1280 : 200, SEA_TOP);
  if (!storm) {
    ctx.strokeStyle = 'rgba(200,215,230,0.5)'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 6; i++) {
      const rx = 1130 + i * 22;
      ctx.beginPath(); ctx.moveTo(rx, 20); ctx.lineTo(rx - 5, 70); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawIsland(ctx, x, y, name, lighthouse) {
  ctx.save(); ctx.translate(x, y);
  const g = ctx.createLinearGradient(0, -16, 0, 12);
  g.addColorStop(0, '#5a7a4a'); g.addColorStop(1, '#2c4426');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(0, 0, 52, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3c5a30';
  ctx.beginPath(); ctx.ellipse(-14, -8, 22, 8, 0, 0, Math.PI * 2); ctx.fill();
  if (lighthouse) {
    ctx.fillStyle = '#e8e0c8'; ctx.fillRect(-4, -34, 8, 22);
    ctx.fillStyle = '#a03028'; ctx.fillRect(-4, -34, 8, 5);
    ctx.fillStyle = '#ffd977';
    ctx.beginPath(); ctx.arc(0, -36, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,217,119,0.25)';
    ctx.beginPath(); ctx.moveTo(0, -36); ctx.lineTo(34, -46); ctx.lineTo(34, -26); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(235,245,245,0.6)';
  ctx.beginPath(); ctx.ellipse(0, 10, 58, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  label(ctx, x, y - 44, name);
}

function drawGormWake(ctx, seed) {
  ctx.save();
  ctx.strokeStyle = 'rgba(230,244,244,0.55)'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(860, 180);
  ctx.quadraticCurveTo(960, 230, 1030, 300);
  ctx.quadraticCurveTo(1080, 350, 1120, 410);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(230,244,244,0.3)'; ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(860, 180); ctx.quadraticCurveTo(960, 230, 1030, 300); ctx.stroke();
  ctx.restore();
  label(ctx, 930, 290, "GORM'S WAKE");
}

export function drawScene(ctx, s, t) {
  const W = 1280, H = 480;
  if (s.mode === 'port') { drawPort(ctx, s); return; }
  const storm = s.stormHere;
  drawSky(ctx, s, storm);
  drawSeaBase(ctx, W, H, SEA_TOP, storm
    ? { top: '#1a3a44', mid: '#0c2430', deep: '#050f18' }
    : { top: '#2a6a72', mid: '#0e3a4a', deep: '#071e2c' }, storm ? 300 : 560);
  drawGlitter(ctx, s.seed, storm ? 300 : 560, SEA_TOP + 4, H - 20, storm ? 40 : 150);

  // Hazards and landmarks (never overlapping a ship).
  drawWhirlpool(ctx, s.whirlpool.x, s.whirlpool.y, s.whirlpool.r, t);
  drawReef(ctx, s.reef.x, s.reef.y, s.reef.w, s.reef.h);
  drawWreck(ctx, s.wreck.x, s.wreck.y);
  drawDebris(ctx, s.seed + 3);
  drawSquall(ctx, 130, 260, 46, 18);
  drawSquall(ctx, 540, 420, 52, 20);
  drawIsland(ctx, 92, 336, 'SALTQUAY', true);
  if (!storm) drawGormWake(ctx, s.seed);
  if (storm) {
    drawRain(ctx, W, H, s.seed + 9, t);
    drawLightning(ctx, 250, 150, s.seed + 5);
    drawLightning(ctx, 960, 150, s.seed + 6);
  }

  // Ships, back to front.
  for (const e of s.enemies) {
    if (e.sunk && s.shot !== 'boarding') continue;
    if (e.sunk && s.shot === 'boarding' && e.id !== 'eel') continue;
    const scale = e.cls === 'GALLEON' ? 1.15 : 1.0;
    drawShip(ctx, {
      x: e.x, y: e.y, scale, sail: e.sail, sailDark: '#5a3a4a',
      angle: e.angle, heel: 0.07, torn: e.crippled, flag: '#1a1a1a',
      name: `${e.name} · ${e.cls}`, nameY: -138, showName: true,
    });
    enemyBar(ctx, e);
    if (e.crippled) label(ctx, e.x, e.y - 152, 'CRIPPLED — BOARD [B]');
  }
  // The Kestrel, centre stage.
  drawShip(ctx, {
    x: s.player.x, y: s.player.y, scale: 1.18, sail: '#e8dcc0', sailDark: '#b89a6a',
    angle: s.player.angle, heel: s.player.heel, flag: '#c0392b',
    name: 'KESTREL · SLOOP', nameY: -138, showName: true,
  });
  // Kestrel hull bar.
  ctx.save();
  ctx.fillStyle = 'rgba(8,16,28,0.85)';
  ctx.fillRect(s.player.x - 39, s.player.y - 128, 78, 7);
  ctx.fillStyle = '#4caf6d';
  ctx.fillRect(s.player.x - 37, s.player.y - 126, 74 * (s.hull / s.maxHull), 3);
  ctx.restore();

  // Grapple lines when boarding.
  if (s.shot === 'boarding') {
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(s.player.x + 40 + i * 12, s.player.y - 30);
      ctx.quadraticCurveTo(s.player.x + 90, s.player.y - 60, s.player.x + 130 + i * 8, s.player.y - 34);
      ctx.stroke();
    }
  }

  // Cannon arc + balls (not in the port shot).
  if (s.mode === 'sail') {
    drawArc(ctx, s);
    drawBalls(ctx, s);
  }

  // Gorm, when the storm is here.
  if (storm) drawGorm(ctx, s.gorm, t);

  // HUD over everything.
  drawCompass(ctx, s);
  drawShipPanel(ctx, s);
  drawTopBar(ctx, s);
  drawOrders(ctx, s);
  drawCrewCargo(ctx, s);
  drawBottomBar(ctx, s);

  if (s.mode === 'chart') drawChart(ctx, s, W, H);
  if (s.mode === 'won' || s.mode === 'lost') drawWinLose(ctx, s);
}
