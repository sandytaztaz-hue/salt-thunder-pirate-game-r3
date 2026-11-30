// The HUD: compass and wind, ship panel, orders, crew-and-cargo, balance bars,
// controls bar, message line. Every corner carries a readable system.
import { GOODS } from './config.js';
import { roundRect } from './ships.js';
import { pointOfSail } from './wind.js';

const PANEL = 'rgba(8,16,28,0.88)';
const GOLD = '#e8b64c';
const INK = '#f5e9c8';

function panel(ctx, x, y, w, h, r = 6) {
  ctx.fillStyle = PANEL;
  roundRect(ctx, x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 1.4;
  roundRect(ctx, x, y, w, h, r); ctx.stroke();
}

function bar(ctx, x, y, w, h, frac, color, bg = '#1c2a38') {
  ctx.fillStyle = bg; roundRect(ctx, x, y, w, h, 3); ctx.fill();
  ctx.fillStyle = color; roundRect(ctx, x, y, Math.max(3, w * Math.max(0, Math.min(1, frac))), h, 3); ctx.fill();
}

function fmtTime(sec) {
  const m = Math.floor(Math.max(0, sec) / 60), s = Math.floor(Math.max(0, sec) % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function drawCompass(ctx, s) {
  const cx = 52, cy = 50, r = 38;
  const g = ctx.createRadialGradient(cx - 10, cy - 12, 4, cx, cy, r);
  g.addColorStop(0, '#2c3e55'); g.addColorStop(1, '#0c1622');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = INK; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('N', cx, cy - r + 13);
  ctx.fillText('S', cx, cy + r - 4);
  ctx.fillText('E', cx + r - 8, cy + 4);
  ctx.fillText('W', cx - r + 8, cy + 4);
  // Needle: points where the wind blows FROM (windDir) — red tip, pale tail.
  const a = s.windDir;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
  ctx.fillStyle = '#d64545';
  ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(5, 0); ctx.lineTo(-5, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#cfe0e8';
  ctx.beginPath(); ctx.moveTo(0, 26); ctx.lineTo(5, 0); ctx.lineTo(-5, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ffd977'; ctx.font = 'bold 9px Georgia, serif';
  ctx.fillText('WIND 15 KTS', cx, cy + r + 12);
  ctx.fillStyle = INK; ctx.font = '9px Georgia, serif';
  ctx.fillText(pointOfSail(s.heading, s.windDir), cx, cy + r + 23);
}

export function drawShipPanel(ctx, s) {
  panel(ctx, 96, 8, 252, 92);
  ctx.textAlign = 'left';
  ctx.fillStyle = INK; ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('THE KESTREL', 106, 26);
  ctx.font = '10px Georgia, serif'; ctx.fillStyle = '#cfe0e8';
  ctx.fillText('ADM. MARA VOSS · SLOOP', 106, 41);
  ctx.fillStyle = '#ffd977'; ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText(`${s.speed.toFixed(1)} KTS`, 106, 58);
  ctx.fillStyle = '#7fd4c8'; ctx.font = 'bold 10px Georgia, serif';
  ctx.fillText(s.sailSet ? 'FULL CANVAS' : 'SAILS FURLED', 168, 58);
  ctx.fillStyle = '#ffd977'; ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(`GOLD ${s.gold}`, 268, 58);
  ctx.fillStyle = INK; ctx.font = 'bold 10px Georgia, serif';
  ctx.fillText('HULL', 106, 76);
  bar(ctx, 140, 68, 120, 9, s.hull / s.maxHull, s.hull > 80 ? '#4caf6d' : '#d64545');
  ctx.fillStyle = INK; ctx.font = '10px Georgia, serif';
  ctx.fillText(`${s.hull}/${s.maxHull}`, 266, 76);
  ctx.fillStyle = '#cfe0e8'; ctx.font = '10px Georgia, serif';
  ctx.fillText(`HOSTILES: ${s.enemies.filter(e => !e.sunk).length} · SUNK: ${s.sunk} · CREW ${s.crew}/${s.maxCrew}`, 106, 92);
}

export function drawTopBar(ctx, s) {
  const labels = ['[M] Chart', '[Tab] Crew', s.soundOn ? 'Sound: On' : 'Sound: Off'];
  let x = 356;
  ctx.textAlign = 'center';
  for (const l of labels) {
    const w = 86;
    panel(ctx, x, 8, w, 24, 5);
    ctx.fillStyle = INK; ctx.font = 'bold 11px Georgia, serif';
    ctx.fillText(l, x + w / 2, 24);
    x += w + 6;
  }
  const stormW = 132;
  panel(ctx, x, 8, stormW, 24, 5);
  ctx.fillStyle = s.stormHere ? '#ff6b5e' : '#ffd977';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText(s.stormHere ? 'STORM HERE!' : `STORM IN ${fmtTime(s.stormIn)}`, x + stormW / 2, 24);
  // Message line.
  panel(ctx, 356, 38, 636, 24, 5);
  ctx.fillStyle = '#ffd977'; ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText(s.message, 356 + 318, 54);
}

export function drawOrders(ctx, s) {
  panel(ctx, 8, 118, 192, 100);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ff9a3c'; ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText("CAPTAIN'S ORDERS", 18, 134);
  const orders = [
    ['SINK GORM', '0/1'],
    ['LOOT 800 GOLD', `${s.loot}/800`],
    ['REACH THE ISLE', '2 LEAGUES'],
  ];
  ctx.font = '11px Georgia, serif';
  orders.forEach(([o, v], i) => {
    const y = 152 + i * 18;
    ctx.fillStyle = INK;
    ctx.fillText('○  ' + o, 18, y);
    ctx.fillStyle = '#ffd977'; ctx.textAlign = 'right';
    ctx.fillText(v, 192, y); ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#cfe0e8'; ctx.font = '10px Georgia, serif';
  ctx.fillText('VOYAGE DAY 4 · 7 BELLS', 18, 210);
}

export function drawCrewCargo(ctx, s) {
  const x = 1000, w = 272;
  panel(ctx, x, 8, w, 424);
  ctx.textAlign = 'left';
  ctx.fillStyle = INK; ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('CREW & CARGO', x + 12, 28);
  // Ship / Trade tabs.
  ctx.fillStyle = '#ff9a3c'; roundRect(ctx, x + 180, 14, 40, 20, 4); ctx.fill();
  ctx.fillStyle = '#1c2a38'; ctx.font = 'bold 10px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('Ship', x + 200, 28);
  ctx.fillStyle = '#31435a'; roundRect(ctx, x + 224, 14, 40, 20, 4); ctx.fill();
  ctx.fillStyle = INK; ctx.fillText('Trade', x + 244, 28);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#cfe0e8'; ctx.font = '11px Georgia, serif';
  ctx.fillText('Sloop · 6 Guns', x + 12, 52);
  ctx.fillStyle = '#7fd4c8'; ctx.font = 'bold 10px Georgia, serif';
  ctx.fillText('SALTQUAY — HOME PORT', x + 12, 68);
  ctx.fillStyle = '#ffd977'; ctx.textAlign = 'right';
  ctx.fillText('DOCKED · OPEN', x + w - 12, 68); ctx.textAlign = 'left';
  ctx.fillStyle = '#8a9aa8'; ctx.font = '10px Georgia, serif';
  ctx.fillText('Cheap salt & rum here — sell powder high', x + 12, 82);
  // Commodity table.
  ctx.fillStyle = INK; ctx.font = 'bold 10px Georgia, serif';
  ctx.fillText('COMMODITY', x + 12, 100);
  ctx.fillText('PRICE', x + 130, 100);
  ctx.fillText('HOLD', x + 180, 100);
  ctx.fillText('TRADE', x + 222, 100);
  ctx.font = '11px Georgia, serif';
  GOODS.forEach((g, i) => {
    const y = 118 + i * 20;
    ctx.fillStyle = INK; ctx.fillText(g.name, x + 12, y);
    ctx.fillStyle = '#ffd977'; ctx.fillText(`${s.prices.saltquay[g.name]}g`, x + 130, y);
    ctx.fillStyle = INK; ctx.fillText(String(s.cargo[g.name] || 0), x + 180, y);
    ctx.fillStyle = '#ff9a3c'; roundRect(ctx, x + 214, y - 11, 24, 14, 3); ctx.fill();
    ctx.fillStyle = '#1c2a38'; ctx.fillStyle = '#ffd977'; ctx.font = 'bold 9px Georgia, serif';
    ctx.fillText('Buy', x + 226, y);
    ctx.fillStyle = '#31435a'; roundRect(ctx, x + 240, y - 11, 24, 14, 3); ctx.fill();
    ctx.fillStyle = INK; ctx.fillText('Sell', x + 252, y);
    ctx.font = '11px Georgia, serif';
  });
  // Crew stations.
  let y = 206;
  ctx.fillStyle = '#ff9a3c'; ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('CREW STATIONS', x + 12, y);
  ctx.fillStyle = INK; ctx.textAlign = 'right';
  ctx.fillText('12 / 12 HANDS', x + w - 12, y); ctx.textAlign = 'left';
  const stations = [
    ['Gunners', s.stations.gunners, '6 guns · faster reload'],
    ['Sailors', s.stations.sailors, '+ sail and tack speed'],
    ['Carpenters', s.stations.carpenters, '+ hull knit over time'],
  ];
  stations.forEach(([name, n, note], i) => {
    const sy = y + 16 + i * 26;
    ctx.fillStyle = INK; ctx.font = 'bold 11px Georgia, serif';
    ctx.fillText(name, x + 12, sy);
    ctx.fillStyle = '#8a9aa8'; ctx.font = '10px Georgia, serif';
    ctx.fillText(note, x + 12, sy + 12);
    ctx.fillStyle = '#31435a'; roundRect(ctx, x + 196, sy - 10, 16, 14, 3); ctx.fill();
    ctx.fillStyle = '#31435a'; roundRect(ctx, x + 236, sy - 10, 16, 14, 3); ctx.fill();
    ctx.fillStyle = INK; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('−', x + 204, sy + 1); ctx.fillText('+', x + 244, sy + 1);
    ctx.fillText(String(n), x + 224, sy + 1); ctx.textAlign = 'left';
  });
  y = 300;
  ctx.fillStyle = '#ff9a3c'; ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('CARGO HOLD', x + 12, y);
  ctx.fillStyle = INK; ctx.textAlign = 'right';
  ctx.fillText(`${s.cargoTons}/32T`, x + w - 12, y); ctx.textAlign = 'left';
  ctx.fillStyle = INK; ctx.font = '11px Georgia, serif';
  ctx.fillText(`Sea ${s.cargo['Sea Salt']}  Dark ${s.cargo['Dark Rum']}  Powder ${s.cargo['Powder Kegs']}  Sunken ${s.cargo['Sunken Relics']}`, x + 12, y + 18);
  y = 334;
  ctx.fillStyle = '#ff9a3c'; ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('SPEED VS GUNS BALANCE', x + 12, y);
  ctx.fillStyle = INK; ctx.font = '10px Georgia, serif';
  ctx.fillText('SAILING SPEED', x + 12, y + 18);
  bar(ctx, x + 110, y + 10, 110, 8, s.speed / 22, '#7fd4c8');
  ctx.textAlign = 'right'; ctx.fillText(`${s.speed.toFixed(1)} KTS`, x + w - 12, y + 18); ctx.textAlign = 'left';
  ctx.fillText('BROADSIDE GUNS', x + 12, y + 34);
  bar(ctx, x + 110, y + 26, 110, 8, 6 / 10, '#ff9a3c');
  ctx.textAlign = 'right'; ctx.fillText('6x', x + w - 12, y + 34); ctx.textAlign = 'left';
  ctx.fillStyle = '#cfe0e8'; ctx.font = '10px Georgia, serif';
  ctx.fillText(s.reload > 0 ? `Reload ${s.reload.toFixed(1)}s · Powder ${s.powder}` : `Reload READY · Powder ${s.powder}`, x + 12, y + 50);
  ctx.fillStyle = '#ffd977'; ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText(`TREASURY: ${s.gold} GOLD`, x + 12, y + 68);
  ctx.textAlign = 'right'; ctx.fillText(`PRIZES SUNK: ${s.sunk}`, x + w - 12, y + 68); ctx.textAlign = 'left';
  ctx.fillStyle = '#8a9aa8'; ctx.font = '10px Georgia, serif';
  ctx.fillText('SHOT: ROUND · CHAIN · GRAPE · GLASS [1-4]', x + 12, y + 84);
}

export function drawBottomBar(ctx, s) {
  panel(ctx, 8, 448, 640, 24, 5);
  ctx.fillStyle = INK; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('A/D Helm · W/S Sails · Hold/Click Mouse: Cannon Arc · Tab Crew · M Chart · E Trade · Q Tide Surge', 18, 464);
  // Reload button.
  const rw = 130, rx = 656;
  ctx.fillStyle = s.reload > 0 ? '#5a4020' : '#2c5a2c';
  roundRect(ctx, rx, 448, rw, 24, 5); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 1.2; roundRect(ctx, rx, 448, rw, 24, 5); ctx.stroke();
  ctx.fillStyle = '#ffd977'; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(s.reload > 0 ? `RELOAD ${s.reload.toFixed(1)}s` : 'GUNS READY — FIRE!', rx + rw / 2, 464);
  // Tide surge button.
  const sx = 794;
  ctx.fillStyle = s.surgeReady ? '#1f4a5a' : '#31435a';
  roundRect(ctx, sx, 448, 150, 24, 5); ctx.fill();
  ctx.strokeStyle = '#7fd4c8'; ctx.lineWidth = 1.2; roundRect(ctx, sx, 448, 150, 24, 5); ctx.stroke();
  ctx.fillStyle = '#bfefff';
  ctx.fillText(s.surgeReady ? 'TIDE SURGE [Q] READY' : `SURGE ${Math.ceil(s.surgeCd)}s`, sx + 75, 464);
  ctx.textAlign = 'left';
  // Footer message line.
  ctx.fillStyle = INK; ctx.font = '11px Georgia, serif';
  ctx.fillText(s.footer, 10, 440);
}

export function drawWinLose(ctx, s) {
  ctx.fillStyle = 'rgba(4,10,18,0.78)';
  ctx.fillRect(0, 0, 1280, 480);
  ctx.textAlign = 'center';
  if (s.mode === 'won') {
    ctx.fillStyle = '#ffd977'; ctx.font = 'bold 44px Georgia, serif';
    ctx.fillText('TREASURE ISLE REACHED!', 640, 190);
    ctx.fillStyle = INK; ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText(`${s.gold} GOLD PLUNDERED — THE KESTREL IS LEGEND`, 640, 230);
  } else {
    ctx.fillStyle = '#ff6b5e'; ctx.font = 'bold 44px Georgia, serif';
    ctx.fillText('THE KESTREL GOES DOWN', 640, 190);
    ctx.fillStyle = INK; ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText('Hull or crew spent — the sea keeps the gold. Press R to sail again.', 640, 230);
  }
  ctx.fillStyle = '#cfe0e8'; ctx.font = '14px Georgia, serif';
  ctx.fillText(`Sunk ${s.sunk} · Prizes ${s.prizes} · Feats ${s.feats.filter(f => f.got).length} of 20 · Score ${s.gold + s.sunk * 60}`, 640, 266);
}
