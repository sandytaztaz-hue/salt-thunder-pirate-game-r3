// Port Saltquay — the densest information shot: twelve refits, six ship
// classes, the Kestrel as a 3D centrepiece, officers, and the bottom nav.
import { REFITS, SHIP_CLASSES, OFFICERS } from './config.js';
import { refitCount } from './state.js';
import { drawShip, roundRect } from './ships.js';

const NAVY = 'rgba(8,16,28,0.94)';
const PARCH = '#efe3bd';
const GOLD = '#e8b64c';

function parchment(ctx, x, y, w, h) {
  ctx.fillStyle = PARCH;
  roundRect(ctx, x, y, w, h, 6); ctx.fill();
  ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 1.6;
  roundRect(ctx, x, y, w, h, 6); ctx.stroke();
}

function bar(ctx, x, y, w, h, frac, color) {
  ctx.fillStyle = '#1c2a38'; roundRect(ctx, x, y, w, h, 3); ctx.fill();
  ctx.fillStyle = color; roundRect(ctx, x, y, Math.max(3, w * frac), h, 3); ctx.fill();
}

function fitText(ctx, text, maxW) {
  // Shorten with an ellipsis so no line ever clips at a panel edge.
  if (ctx.measureText(text).width <= maxW) return text;
  let t = text;
  while (t.length > 4 && ctx.measureText(t + '…').width > maxW) t = t.slice(0, -1);
  return t + '…';
}

export function drawPort(ctx, s) {
  const W = 1280, H = 480;
  // Deep navy backdrop with a warm harbour glow at the horizon.
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0a1424'); bg.addColorStop(0.55, '#12233a'); bg.addColorStop(1, '#0a1424');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(640, 120, 10, 640, 120, 420);
  glow.addColorStop(0, 'rgba(255,180,90,0.20)'); glow.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);

  // Header.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd977'; ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('PORT: SALTQUAY', 16, 40);
  ctx.fillStyle = '#cfe0e8'; ctx.font = 'italic 12px Georgia, serif';
  ctx.fillText('The Red Eel sails two days south. Fit the Kestrel for the chase.', 16, 58);
  ctx.fillStyle = '#ffd977'; ctx.font = 'bold 22px Georgia, serif'; ctx.textAlign = 'right';
  ctx.fillText(`${s.gold} GOLD`, W - 16, 40);
  ctx.fillStyle = '#cfe0e8'; ctx.font = '11px Georgia, serif';
  ctx.fillText('DOCKED · MARKET OPEN · 6 PORTS IN THE SEA', W - 16, 58);
  ctx.textAlign = 'left';

  // ---- Left: twelve refits ----
  parchment(ctx, 8, 68, 296, 330);
  ctx.fillStyle = '#3a2410'; ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('REFITS', 20, 88);
  ctx.textAlign = 'right'; ctx.fillText(`${refitCount(s)} OF 12 REFITS FITTED`, 292, 88); ctx.textAlign = 'left';
  REFITS.forEach((r, i) => {
    const y = 100 + i * 24;
    const owned = !!s.refitsOwned[r.id];
    ctx.fillStyle = '#3a2410'; ctx.font = 'bold 10px Georgia, serif';
    ctx.fillText(r.name, 20, y);
    ctx.fillStyle = '#a03028'; ctx.textAlign = 'right';
    ctx.fillText(owned ? 'FITTED' : `${r.price} GOLD`, 236, y); ctx.textAlign = 'left';
    ctx.fillStyle = '#5a4020'; ctx.font = '9px Georgia, serif';
    ctx.fillText(fitText(ctx, r.desc + ' — ' + r.sub, 268), 20, y + 11);
    ctx.fillStyle = owned ? '#7a8a3a' : '#c98a2a';
    roundRect(ctx, 244, y - 9, 48, 14, 3); ctx.fill();
    ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 9px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(owned ? 'REMOVE' : 'FIT', 268, y + 1); ctx.textAlign = 'left';
  });

  // ---- Centre: the Kestrel as a 3D model ----
  parchment(ctx, 312, 68, 452, 336);
  ctx.fillStyle = '#3a2410'; ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('YOUR SLOOP — KESTREL', 326, 88);
  ctx.textAlign = 'right'; ctx.fillText('2 OF 12 REFITS', 750, 88); ctx.textAlign = 'left';
  drawShip(ctx, { x: 540, y: 250, scale: 1.55, sail: '#e8dcc0', sailDark: '#b89a6a', heel: 0.05, showName: false });
  ctx.fillStyle = '#3a2410'; ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('SLOOP · KESTREL · 2 OF 12 REFITS', 326, 300);
  ctx.fillStyle = '#a03028'; ctx.textAlign = 'right';
  ctx.fillText('COSTS 2.6 KN', 750, 300); ctx.textAlign = 'left';
  const bars = [
    ['SAILS 10', 0.97, '#4caf6d'], ['GUNS 6', 0.6, '#c98a2a'], ['REPAIR 2', 0.2, '#7fd4c8'],
  ];
  bars.forEach(([label, frac, color], i) => {
    const y = 318 + i * 16;
    ctx.fillStyle = '#3a2410'; ctx.font = 'bold 10px Georgia, serif';
    ctx.fillText(label, 326, y);
    bar(ctx, 420, y - 8, 200, 8, frac, color);
    ctx.fillStyle = '#5a4020'; ctx.font = '10px Georgia, serif';
    ctx.fillText(i === 0 ? '97' : i === 1 ? '6' : '2', 628, y);
  });
  ctx.fillStyle = '#3a2410'; ctx.font = '11px Georgia, serif';
  ctx.fillText('TRIM 97 PERCENT · RELOAD 1.9 S', 326, 370);
  ctx.fillText('VICTUALS 7 DAYS, EAGER', 560, 370);
  // Officers.
  OFFICERS.forEach((o, i) => {
    const ox = 340 + i * 106;
    ctx.fillStyle = '#5a4020'; ctx.font = '9px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(o.role, ox, 386);
    ctx.fillStyle = '#a03028'; ctx.font = 'bold 10px Georgia, serif';
    ctx.fillText(o.name, ox, 399);
    ctx.textAlign = 'left';
  });

  // ---- Right: shipyard, six classes ----
  parchment(ctx, 772, 68, 500, 200);
  ctx.fillStyle = '#3a2410'; ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('SHIPYARD', 786, 88);
  ctx.textAlign = 'right'; ctx.fillText('6 CLASSES', 1258, 88); ctx.textAlign = 'left';
  const classes = SHIP_CLASSES;
  classes.forEach((c, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    // Rows spaced so the lower row's sails can never cover the upper row's
    // stat line: ship top (cy-9) stays clear of the stat baseline above.
    const cx = 800 + col * 162, cy = row === 0 ? 102 : 192;
    drawShip(ctx, {
      x: cx + 78, y: cy + 28, scale: 0.36,
      sail: c.name === 'SLOOP' ? '#e8dcc0' : c.name === 'GALLEON' ? '#c9b8e8' : '#bcd4e8',
      sailDark: '#8a9aa8', heel: 0.04, showName: false,
    });
    ctx.fillStyle = '#3a2410'; ctx.font = 'bold 10px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(c.name, cx + 78, cy + 48);
    ctx.fillStyle = c.name === 'SLOOP' ? '#2c7a2c' : '#a03028';
    ctx.fillText(c.note, cx + 78, cy + 60);
    ctx.fillStyle = '#5a4020'; ctx.font = '9px Georgia, serif';
    ctx.fillText(`${c.speed} KN · ${c.guns} GUNS · ${c.tons} T`, cx + 78, cy + 72);
    ctx.textAlign = 'left';
  });
  // Refits grid.
  parchment(ctx, 772, 276, 500, 122);
  ctx.fillStyle = '#3a2410'; ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('REFITS', 786, 296);
  ctx.textAlign = 'right'; ctx.fillText('2 OF 12 REFITS', 1258, 296); ctx.textAlign = 'left';
  const abbr = [
    ['HULL', 'CB', 'OD', 'IK'], ['RIG', 'SS', 'TT', 'PB'],
    ['GUNS', 'LN', 'CA', 'FG'], ['QUARTERS', 'HD', 'CG', 'SB'],
  ];
  abbr.forEach(([row, a, b, c], i) => {
    const y = 312 + i * 20;
    ctx.fillStyle = '#3a2410'; ctx.font = 'bold 10px Georgia, serif';
    ctx.fillText(row, 786, y);
    [a, b, c].forEach((code, j) => {
      const bx = 900 + j * 110;
      const hot = (i === 2 && j === 0) || (i === 2 && j === 2);
      ctx.fillStyle = hot ? '#ffd977' : '#d3bd8a';
      roundRect(ctx, bx, y - 11, 34, 14, 3); ctx.fill();
      ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 1; roundRect(ctx, bx, y - 11, 34, 14, 3); ctx.stroke();
      ctx.fillStyle = '#3a2410'; ctx.font = 'bold 9px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(code, bx + 17, y - 1); ctx.textAlign = 'left';
    });
  });

  // ---- Bottom nav ----
  const nav = ['MARKET', 'CREW', 'SHIPYARD', 'REFITS', 'CHARTS', 'TAVERN', 'SET SAIL [ENTER]'];
  nav.forEach((n, i) => {
    const bw = i === 6 ? 314 : 140;
    const x = i === 6 ? 958 : 8 + i * 148;
    ctx.fillStyle = i === 6 ? '#c98a2a' : '#e8d9ac';
    roundRect(ctx, x, 410, bw, 34, 5); ctx.fill();
    ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 1.6; roundRect(ctx, x, 410, bw, 34, 5); ctx.stroke();
    ctx.fillStyle = '#3a2410'; ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(n, x + bw / 2, 432); ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#cfe0e8'; ctx.font = '11px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('12 REFITS · 6 SHIP CLASSES · 4 OFFICERS · MARKET OPEN · COMMISSIONS POSTED AT THE TAVERN', 640, 466);
  ctx.textAlign = 'left';
}
