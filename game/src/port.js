// SALT & THUNDER — Port Saltquay screen.
// Draws the whole port screen on the 1280x480 canvas: header, refits list,
// the Kestrel centrepiece with stat bars and four detailed crew cards,
// the shipyard with six classes and the refit grid, and the bottom nav row.
// All art is drawn in code; no image assets, no network.
import { OFFICERS, PORTS, REFITS, SHIP_CLASSES } from './config.js';
import { refitList, shipClasses } from './refits.js';
import { stationEffect } from './crew.js';
import { drawShip, roundRect } from './ships.js';

const INK = '#3a2410';
const BROWN = '#5a4020';
const RED = '#a03028';
const GREEN = '#2c7a2c';
const GOLD = '#ffd977';
const PALE = '#cfe0e8';
const CREAM = '#fff6dd';
const PARCH = '#efe3bd';
const PANEL_LINE = '#8a6a34';
const SERIF = 'Georgia, serif';

function text(ctx, s, x, y, font, color, align) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  roundRect(ctx, x, y + 3, w, h, 8);
  ctx.fill();
  roundRect(ctx, x, y, w, h, 8);
  ctx.fillStyle = PARCH;
  ctx.fill();
  ctx.strokeStyle = PANEL_LINE;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function fmtSpeed(v) {
  return Number.isInteger(v) ? String(v) : v.toFixed(1);
}

function sailFor(name) {
  if (name === 'SLOOP') return '#e8dcc0';
  if (name === 'GALLEON') return '#c9b8e8';
  return '#bcd4e8';
}

function bar(ctx, y, label, value, frac, color) {
  text(ctx, label, 326, y, 'bold 10px ' + SERIF, INK, 'left');
  roundRect(ctx, 420, y - 8, 200, 8, 4);
  ctx.fillStyle = '#1c2a38';
  ctx.fill();
  const w = Math.max(8, Math.round(200 * Math.min(1, Math.max(0, frac))));
  roundRect(ctx, 420, y - 8, w, 8, 4);
  ctx.fillStyle = color;
  ctx.fill();
  text(ctx, value, 628, y, '10px ' + SERIF, BROWN, 'left');
}

// ---- crew portraits: small shaded-3D faces, warm light left, cool shadow right ----
function portrait(ctx, cx, top, kind) {
  const x = cx - 15;
  const y = top;
  const s = 30;
  ctx.save();
  roundRect(ctx, x, y, s, s, 7);
  ctx.clip();
  // backdrop: deep teal night, warm lamp glow upper-left
  const bg = ctx.createRadialGradient(x + 9, y + 8, 2, x + 15, y + 15, 24);
  bg.addColorStop(0, '#33505c');
  bg.addColorStop(0.55, '#1b303a');
  bg.addColorStop(1, '#0a161c');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, s, s);
  const glow = ctx.createRadialGradient(x + 7, y + 6, 1, x + 7, y + 6, 16);
  glow.addColorStop(0, 'rgba(255, 210, 130, 0.4)');
  glow.addColorStop(1, 'rgba(255, 210, 130, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x, y, s, s);

  // shoulders / clothing
  const cloth = {
    bosun: '#4a4a3c', gunner: '#5e2a22', navigator: '#27395e', carpenter: '#5a3d22',
  }[kind] || '#4a4a3c';
  ctx.fillStyle = cloth;
  ctx.beginPath();
  ctx.moveTo(x + 1, y + 30);
  ctx.lineTo(x + 4, y + 22);
  ctx.quadraticCurveTo(x + 15, y + 18, x + 26, y + 22);
  ctx.lineTo(x + 29, y + 30);
  ctx.closePath();
  ctx.fill();
  // shoulder shadow on the right
  ctx.fillStyle = 'rgba(10, 8, 4, 0.35)';
  ctx.beginPath();
  ctx.moveTo(x + 20, y + 20);
  ctx.quadraticCurveTo(x + 26, y + 22, x + 29, y + 30);
  ctx.lineTo(x + 29, y + 30);
  ctx.lineTo(x + 20, y + 30);
  ctx.closePath();
  ctx.fill();
  // shoulder rim light on the left
  ctx.strokeStyle = 'rgba(255, 220, 150, 0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 4, y + 27);
  ctx.quadraticCurveTo(x + 6, y + 22, x + 11, y + 20);
  ctx.stroke();

  // neck
  ctx.fillStyle = '#a8763f';
  ctx.fillRect(x + 12, y + 19, 6, 4);

  // face: warm-lit radial skin, light from upper-left
  const skin = ctx.createRadialGradient(x + 11, y + 9, 1, x + 15, y + 13, 12);
  skin.addColorStop(0, '#f7d09c');
  skin.addColorStop(0.5, '#dda468');
  skin.addColorStop(1, '#96602e');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(x + 15, y + 13, 8.5, 9.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // cool shadow crescent on the right side of the face
  ctx.fillStyle = 'rgba(52, 26, 8, 0.38)';
  ctx.beginPath();
  ctx.ellipse(x + 19, y + 14, 5, 8, 0.25, -Math.PI * 0.45, Math.PI * 0.55);
  ctx.fill();
  // warm rim light on the lit cheek edge
  ctx.strokeStyle = 'rgba(255, 232, 180, 0.85)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(x + 15, y + 13, 8.5, 9.5, 0, Math.PI * 0.55, Math.PI * 1.15);
  ctx.stroke();

  // eyes with glints
  ctx.fillStyle = '#1c0f06';
  ctx.beginPath(); ctx.arc(x + 11.5, y + 12, 1.35, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 18.5, y + 12, 1.35, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath(); ctx.arc(x + 11, y + 11.5, 0.45, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 18, y + 11.5, 0.45, 0, Math.PI * 2); ctx.fill();
  // brows
  ctx.strokeStyle = 'rgba(40, 20, 6, 0.8)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x + 10, y + 9.5); ctx.lineTo(x + 13.5, y + 9); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 16.5, y + 9); ctx.lineTo(x + 20, y + 9.5); ctx.stroke();
  // nose shading + mouth
  ctx.strokeStyle = 'rgba(90, 45, 15, 0.7)';
  ctx.beginPath(); ctx.moveTo(x + 15, y + 13); ctx.lineTo(x + 14.2, y + 16.5); ctx.lineTo(x + 15.5, y + 17); ctx.stroke();
  ctx.strokeStyle = 'rgba(60, 20, 8, 0.85)';
  ctx.beginPath(); ctx.moveTo(x + 12.5, y + 19.5); ctx.quadraticCurveTo(x + 15, y + 20.5, x + 17.5, y + 19.5); ctx.stroke();

  if (kind === 'bosun') {
    // grey stubble on jaw + moustache
    ctx.fillStyle = 'rgba(210, 205, 195, 0.3)';
    ctx.beginPath();
    ctx.ellipse(x + 15, y + 19.5, 6.5, 3.6, 0, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120, 115, 105, 0.9)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x + 12, y + 18.2); ctx.quadraticCurveTo(x + 15, y + 17.2, x + 18, y + 18.2); ctx.stroke();
    // weathered flat cap
    ctx.fillStyle = '#4a4436';
    ctx.beginPath();
    ctx.moveTo(x + 6.5, y + 8);
    ctx.quadraticCurveTo(x + 7, y + 1.5, x + 15, y + 1.5);
    ctx.quadraticCurveTo(x + 23, y + 1.5, x + 23.5, y + 8);
    ctx.quadraticCurveTo(x + 15, y + 5.5, x + 6.5, y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 230, 170, 0.35)';
    ctx.beginPath();
    ctx.ellipse(x + 12, y + 3.5, 5, 1.6, -0.15, 0, Math.PI * 2);
    ctx.fill();
    // cap brim
    ctx.fillStyle = '#332e24';
    ctx.fillRect(x + 6, y + 7.5, 18, 1.6);
    // rope coil over the right shoulder
    ctx.strokeStyle = '#c8a86a';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(x + 24.5, y + 24.5, 2.6, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 24.5, y + 24.5, 1.2, 0, Math.PI * 2); ctx.stroke();
  } else if (kind === 'gunner') {
    // dark moustache
    ctx.strokeStyle = '#241207';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x + 11.5, y + 18); ctx.quadraticCurveTo(x + 15, y + 17, x + 18.5, y + 18); ctx.stroke();
    // red bandana with knot and tails
    ctx.fillStyle = '#a03028';
    ctx.beginPath();
    ctx.moveTo(x + 6.5, y + 9);
    ctx.quadraticCurveTo(x + 7.5, y + 2.5, x + 15, y + 2.5);
    ctx.quadraticCurveTo(x + 22.5, y + 2.5, x + 23.5, y + 9);
    ctx.lineTo(x + 21.5, y + 7);
    ctx.quadraticCurveTo(x + 15, y + 4.5, x + 8.5, y + 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 190, 150, 0.35)';
    ctx.beginPath(); ctx.ellipse(x + 12, y + 4.5, 4.5, 1.4, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7e2018';
    ctx.beginPath(); ctx.arc(x + 23.5, y + 9, 2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7e2018';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x + 24, y + 10); ctx.lineTo(x + 26.5, y + 14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 22.5, y + 10.5); ctx.lineTo(x + 24, y + 14.5); ctx.stroke();
    // powder horn at the belt, bottom-right
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath();
    ctx.moveTo(x + 21, y + 29);
    ctx.quadraticCurveTo(x + 26, y + 26, x + 28, y + 21);
    ctx.quadraticCurveTo(x + 25.5, y + 26, x + 23, y + 29);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6a4a22';
    ctx.fillRect(x + 27, y + 20, 2, 2.5);
  } else if (kind === 'navigator') {
    // brass-rimmed spectacles
    ctx.strokeStyle = '#2a1c10';
    ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.arc(x + 11.5, y + 12, 2.4, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 18.5, y + 12, 2.4, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 13.9, y + 12); ctx.lineTo(x + 16.1, y + 12); ctx.stroke();
    // dark hair swept back
    ctx.fillStyle = '#2e2018';
    ctx.beginPath();
    ctx.moveTo(x + 6.5, y + 9);
    ctx.quadraticCurveTo(x + 7, y + 2, x + 15, y + 2);
    ctx.quadraticCurveTo(x + 23, y + 2, x + 23.5, y + 9);
    ctx.quadraticCurveTo(x + 21, y + 5, x + 15, y + 5);
    ctx.quadraticCurveTo(x + 9, y + 5, x + 6.5, y + 9);
    ctx.closePath();
    ctx.fill();
    // rolled chart bottom-left
    ctx.fillStyle = '#efe3bd';
    ctx.beginPath();
    ctx.ellipse(x + 6, y + 26, 3.4, 2.2, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a6a34';
    ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.ellipse(x + 6, y + 26, 3.4, 2.2, 0.5, 0, Math.PI * 2); ctx.stroke();
    // brass spyglass diagonal lower-right
    ctx.save();
    ctx.translate(x + 22, y + 25);
    ctx.rotate(-0.6);
    ctx.fillStyle = '#c98a2a';
    ctx.fillRect(-5, -1.4, 10, 2.8);
    ctx.fillStyle = '#8a5a1c';
    ctx.fillRect(3.5, -1.4, 1.6, 2.8);
    ctx.fillRect(-5, -1.4, 1.2, 2.8);
    ctx.restore();
  } else {
    // carpenter: full brown beard
    ctx.fillStyle = '#5a3a1c';
    ctx.beginPath();
    ctx.moveTo(x + 8.5, y + 15);
    ctx.quadraticCurveTo(x + 9, y + 22.5, x + 15, y + 23);
    ctx.quadraticCurveTo(x + 21, y + 22.5, x + 21.5, y + 15);
    ctx.quadraticCurveTo(x + 19, y + 19, x + 15, y + 19);
    ctx.quadraticCurveTo(x + 11, y + 19, x + 8.5, y + 15);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 220, 160, 0.25)';
    ctx.beginPath(); ctx.ellipse(x + 12, y + 20.5, 2.5, 1.2, -0.3, 0, Math.PI * 2); ctx.fill();
    // brown hair
    ctx.fillStyle = '#3a2410';
    ctx.beginPath();
    ctx.moveTo(x + 6.5, y + 9);
    ctx.quadraticCurveTo(x + 7, y + 2, x + 15, y + 2);
    ctx.quadraticCurveTo(x + 23, y + 2, x + 23.5, y + 9);
    ctx.quadraticCurveTo(x + 21, y + 5, x + 15, y + 5);
    ctx.quadraticCurveTo(x + 9, y + 5, x + 6.5, y + 9);
    ctx.closePath();
    ctx.fill();
    // leather apron strap over the left shoulder
    ctx.strokeStyle = '#3a2410';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + 9, y + 21); ctx.lineTo(x + 13, y + 29); ctx.stroke();
    // hand plane bottom-right
    ctx.fillStyle = '#241a10';
    ctx.fillRect(x + 21, y + 26, 7, 3);
    ctx.fillStyle = '#6a4a22';
    ctx.fillRect(x + 22.5, y + 24.5, 2.5, 2);
  }
  ctx.restore();
  // portrait frame
  roundRect(ctx, x, y, s, s, 7);
  ctx.strokeStyle = 'rgba(20, 12, 4, 0.55)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

export function drawPort(ctx, state) {
  const s = state || {};
  const gold = typeof s.gold === 'number' ? s.gold : 512;
  const reloadMax = typeof s.reloadMax === 'number' ? s.reloadMax : 1.9;
  const list = refitList(s);
  const fitted = list.filter((r) => r.owned).length;
  const classes = shipClasses(s);
  const mine = classes.find((c) => c.yours) || classes[1] || { name: 'SLOOP', speed: 13.5, guns: 6, tons: 32 };
  const repair = stationEffect(s).repair;
  const homePort = (PORTS[0] && PORTS[0].name) || 'SALTQUAY';

  // background: deep navy, warm lamp glow top-centre, faint glow low
  const lg = ctx.createLinearGradient(0, 0, 0, 480);
  lg.addColorStop(0, '#0d1828');
  lg.addColorStop(0.5, '#122239');
  lg.addColorStop(1, '#0b1424');
  ctx.fillStyle = lg;
  ctx.fillRect(0, 0, 1280, 480);
  const rg = ctx.createRadialGradient(640, 30, 10, 640, 30, 480);
  rg.addColorStop(0, 'rgba(255, 196, 110, 0.13)');
  rg.addColorStop(1, 'rgba(255, 196, 110, 0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 1280, 480);

  // header
  text(ctx, 'PORT: ' + homePort, 16, 40, 'bold 30px ' + SERIF, GOLD, 'left');
  text(ctx, 'The Red Eel sails two days south. Fit the Kestrel for the chase.', 16, 58, 'italic 12px ' + SERIF, PALE, 'left');
  text(ctx, gold + ' GOLD', 1264, 40, 'bold 22px ' + SERIF, GOLD, 'right');
  text(ctx, 'DOCKED · MARKET OPEN · ' + PORTS.length + ' PORTS IN THE SEA', 1264, 58, '11px ' + SERIF, PALE, 'right');

  // ---- left panel: refits ----
  panel(ctx, 8, 68, 296, 336);
  text(ctx, 'REFITS', 20, 88, 'bold 13px ' + SERIF, INK, 'left');
  text(ctx, fitted + ' OF ' + REFITS.length + ' REFITS FITTED', 292, 88, 'bold 13px ' + SERIF, INK, 'right');
  list.forEach((r, i) => {
    const ny = 100 + 24 * i;
    text(ctx, r.name, 20, ny, 'bold 10px ' + SERIF, INK, 'left');
    text(ctx, r.owned ? 'FITTED' : r.price + ' GOLD', 236, ny, 'bold 10px ' + SERIF, RED, 'right');
    text(ctx, r.desc + ' — ' + r.sub, 20, ny + 11, '9px ' + SERIF, BROWN, 'left');
    roundRect(ctx, 244, ny - 9, 48, 14, 3);
    ctx.fillStyle = r.owned ? '#7a8a3a' : '#c98a2a';
    ctx.fill();
    text(ctx, r.owned ? 'REMOVE' : 'FIT', 268, ny + 1, 'bold 9px ' + SERIF, CREAM, 'center');
  });

  // ---- centre panel: the Kestrel, stat bars, crew cards ----
  panel(ctx, 314, 68, 448, 336);
  text(ctx, 'YOUR ' + mine.name + ' — KESTREL', 326, 88, 'bold 13px ' + SERIF, INK, 'left');
  text(ctx, fitted + ' OF ' + REFITS.length + ' REFITS', 750, 88, 'bold 13px ' + SERIF, INK, 'right');
  drawShip(ctx, { x: 540, y: 236, scale: 1.35, sail: '#e8dcc0', heel: 0.05 });
  text(ctx, mine.name + ' · KESTREL · ' + fitted + ' OF ' + REFITS.length + ' REFITS', 326, 282, 'bold 11px ' + SERIF, INK, 'left');
  text(ctx, 'COSTS 2.6 KN', 750, 282, 'bold 11px ' + SERIF, RED, 'right');
  bar(ctx, 300, 'SAILS 10', '97', 0.97, '#4caf6d');
  bar(ctx, 316, 'GUNS ' + mine.guns, String(mine.guns), mine.guns / 10, '#c98a2a');
  bar(ctx, 332, 'REPAIR ' + repair, String(repair), repair / 10, '#7fd4c8');

  // four detailed crew cards
  const kinds = { BOSUN: 'bosun', GUNNER: 'gunner', NAVIGATOR: 'navigator', CARPENTER: 'carpenter' };
  const detailFor = (role) => {
    if (role === 'BOSUN') return 'VICTUALS 7 DAYS, EAGER';
    if (role === 'GUNNER') return 'RELOAD ' + reloadMax.toFixed(1) + ' S';
    if (role === 'NAVIGATOR') return 'TRIM 97 PERCENT';
    if (role === 'CARPENTER') return 'PUMPS ' + repair + ' / MIN';
    return '';
  };
  const cards = OFFICERS.map((o) => {
    const detail = detailFor(o.role);
    ctx.font = '9px ' + SERIF;
    const rw = ctx.measureText(o.role).width;
    ctx.font = 'bold 10px ' + SERIF;
    const nw = ctx.measureText(o.name).width;
    ctx.font = '11px ' + SERIF;
    const dw = ctx.measureText(detail).width;
    return { role: o.role, name: o.name, detail, kind: kinds[o.role] || 'bosun', w: Math.max(80, Math.ceil(Math.max(rw, nw, dw)) + 8) };
  });
  const totalW = cards.reduce((a, c) => a + c.w, 0);
  let gap = 3;
  if (totalW + gap * 3 > 424) gap = 2;
  const slack = Math.max(0, 424 - totalW - gap * 3);
  if (slack > 0) {
    const wi = cards.reduce((bi, c, i) => (c.w > cards[bi].w ? i : bi), 0);
    cards[wi].w += slack;
  }
  let cx = 326 + Math.max(0, Math.floor((424 - totalW - slack - gap * 3) / 2));
  const cardTop = 334;
  const cardH = 66;
  for (const c of cards) {
    const ccx = cx + c.w / 2;
    roundRect(ctx, cx, cardTop, c.w, cardH, 5);
    ctx.fillStyle = '#e6d4a6';
    ctx.fill();
    ctx.strokeStyle = '#a8894e';
    ctx.lineWidth = 1;
    ctx.stroke();
    portrait(ctx, ccx, cardTop + 3, c.kind);
    text(ctx, c.role, ccx, cardTop + 42, '9px ' + SERIF, BROWN, 'center');
    text(ctx, c.name, ccx, cardTop + 52, 'bold 10px ' + SERIF, RED, 'center');
    text(ctx, c.detail, ccx, cardTop + 61, '11px ' + SERIF, INK, 'center');
    cx += c.w + gap;
  }

  // ---- right panel: shipyard + refit grid ----
  panel(ctx, 774, 68, 498, 336);
  text(ctx, 'SHIPYARD', 786, 88, 'bold 13px ' + SERIF, INK, 'left');
  text(ctx, SHIP_CLASSES.length + ' CLASSES', 1258, 88, 'bold 13px ' + SERIF, INK, 'right');
  classes.forEach((c, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const ccx = 878 + 162 * col;
    const sy = 130 + 90 * row;
    drawShip(ctx, { x: ccx, y: sy, scale: 0.36, sail: sailFor(c.name), heel: 0.025 });
    text(ctx, c.name, ccx, 150 + 90 * row, 'bold 10px ' + SERIF, INK, 'center');
    text(ctx, c.note, ccx, 162 + 90 * row, 'bold 10px ' + SERIF, c.yours ? GREEN : RED, 'center');
    text(ctx, fmtSpeed(c.speed) + ' KN · ' + c.guns + ' GUNS · ' + c.tons + ' T', ccx, 174 + 90 * row, '9px ' + SERIF, BROWN, 'center');
  });
  text(ctx, 'REFITS', 786, 296, 'bold 13px ' + SERIF, INK, 'left');
  text(ctx, fitted + ' OF ' + REFITS.length + ' REFITS', 1258, 296, 'bold 13px ' + SERIF, INK, 'right');
  const grid = [
    ['HULL', ['CB', 'OD', 'IK']],
    ['RIG', ['SS', 'TT', 'PB']],
    ['GUNS', ['LN', 'CA', 'FG']],
    ['QUARTERS', ['HD', 'CG', 'SB']],
  ];
  grid.forEach((row, r) => {
    const by = 312 + 20 * r;
    text(ctx, row[0], 786, by, 'bold 10px ' + SERIF, INK, 'left');
    row[1].forEach((code, k) => {
      const ccx = 917 + 110 * k;
      const goldChip = r === 2 && (k === 0 || k === 2);
      roundRect(ctx, ccx - 24, by - 12, 48, 15, 3);
      ctx.fillStyle = goldChip ? '#ffd977' : '#d3bd8a';
      ctx.fill();
      ctx.strokeStyle = PANEL_LINE;
      ctx.lineWidth = 1;
      ctx.stroke();
      text(ctx, code, ccx, by - 1, 'bold 9px ' + SERIF, INK, 'center');
    });
  });

  // ---- bottom nav + footer ----
  const nav = ['MARKET', 'CREW', 'SHIPYARD', 'REFITS', 'CHARTS', 'TAVERN'];
  nav.forEach((label, i) => {
    roundRect(ctx, 9 + 148 * i, 410, 138, 33, 6);
    ctx.fillStyle = '#e8d9ac';
    ctx.fill();
    ctx.strokeStyle = PANEL_LINE;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(ctx, label, 78 + 148 * i, 432, 'bold 12px ' + SERIF, INK, 'center');
  });
  roundRect(ctx, 959, 410, 312, 33, 6);
  ctx.fillStyle = '#c98a2a';
  ctx.fill();
  ctx.strokeStyle = PANEL_LINE;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, 'SET SAIL [ENTER]', 1115, 432, 'bold 12px ' + SERIF, INK, 'center');
  text(
    ctx,
    REFITS.length + ' REFITS · ' + SHIP_CLASSES.length + ' SHIP CLASSES · ' + OFFICERS.length +
      ' OFFICERS · MARKET OPEN · COMMISSIONS POSTED AT THE TAVERN',
    640, 466, '11px ' + SERIF, PALE, 'center'
  );
}
