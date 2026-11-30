// The chart and the ports: the Admiralty folio — six ports, the route, trade
// winds, prices, and how much of the sea is inked.
import { PORTS } from './config.js';
import { roundRect } from './ships.js';

export function drawChart(ctx, s, W, H) {
  // Dim the sea behind the folio.
  ctx.fillStyle = 'rgba(4,10,18,0.72)';
  ctx.fillRect(0, 0, W, H);
  const px = 150, py = 46, pw = 780, ph = 380;
  // Parchment.
  const pg = ctx.createLinearGradient(px, py, px, py + ph);
  pg.addColorStop(0, '#e8d9ac'); pg.addColorStop(1, '#d3bd8a');
  ctx.fillStyle = pg;
  roundRect(ctx, px, py, pw, ph, 8); ctx.fill();
  ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 2.4;
  roundRect(ctx, px, py, pw, ph, 8); ctx.stroke();
  // Grid.
  ctx.strokeStyle = 'rgba(120,90,40,0.25)'; ctx.lineWidth = 1;
  for (let x = px + 60; x < px + pw; x += 60) { ctx.beginPath(); ctx.moveTo(x, py); ctx.lineTo(x, py + ph); ctx.stroke(); }
  for (let y = py + 48; y < py + ph; y += 48) { ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px + pw, y); ctx.stroke(); }
  // Compass roses.
  for (const [cx, cy] of [[px + 46, py + ph - 46], [px + pw - 46, py + 46]]) {
    ctx.strokeStyle = '#6a4a20'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 12, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy - 26); ctx.lineTo(cx, cy + 26); ctx.moveTo(cx - 26, cy); ctx.lineTo(cx + 26, cy); ctx.stroke();
    ctx.fillStyle = '#6a4a20'; ctx.font = 'bold 10px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('N', cx, cy - 30);
  }
  // Trade-wind arrows.
  ctx.strokeStyle = '#7a4a1a'; ctx.lineWidth = 1.8;
  for (let i = 0; i < 7; i++) {
    const ax = px + 90 + i * 100, ay = py + 60 + (i % 2) * 90;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + 26, ay - 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ax + 26, ay - 8); ctx.lineTo(ax + 18, ay - 2); ctx.lineTo(ax + 22, ay - 12); ctx.closePath();
    ctx.fillStyle = '#7a4a1a'; ctx.fill();
  }
  // Route: Saltquay to Treasure Isle through the wreck.
  const route = [[196, 360], [330, 300], [560, 250], [760, 190], [1000, 140], [1150, 110]];
  ctx.strokeStyle = '#a03028'; ctx.lineWidth = 2; ctx.setLineDash([7, 6]);
  ctx.beginPath();
  route.forEach(([rx, ry], i) => i === 0 ? ctx.moveTo(rx, ry) : ctx.lineTo(rx, ry));
  ctx.stroke(); ctx.setLineDash([]);
  // Ports on the chart (mapped into the folio box).
  ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'left';
  for (const p of PORTS) {
    const cx = px + 40 + (p.x / 1280) * (pw - 80);
    const cy = py + 30 + ((p.y - 90) / 380) * (ph - 60);
    ctx.fillStyle = p.id === 'treasure' ? '#a03028' : '#3a2410';
    ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2410';
    ctx.fillText(p.name, cx + 9, cy + 4);
    if (p.id === 'treasure') {
      ctx.strokeStyle = '#a03028'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - 8, cy - 8); ctx.lineTo(cx + 8, cy + 8);
      ctx.moveTo(cx + 8, cy - 8); ctx.lineTo(cx - 8, cy + 8); ctx.stroke();
    }
  }
  ctx.fillStyle = '#3a2410'; ctx.font = 'italic 11px Georgia, serif';
  ctx.fillText('SALT CHEAP HERE · 12g', px + 90, py + ph - 60);
  ctx.fillText('RUM SELLS HIGH · 18g', px + 480, py + 120);
  ctx.fillText('SHALLOWS — SLOW GOING', px + 420, py + ph - 90);
  // Folio title and footer.
  ctx.fillStyle = '#3a2410'; ctx.textAlign = 'center';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('CHARTED SEA & TRADE WINDS', px + pw / 2, py - 14);
  ctx.font = '11px Georgia, serif';
  ctx.fillText(`COURSE SET: SALTQUAY TO TREASURE ISLE · ${s.charted} OF ${s.chartMax} SQUARES INKED`, px + pw / 2, py + ph + 22);
  // Side ledger: seas and trade.
  const lx = px + pw + 16, lw = W - lx - 24;
  ctx.fillStyle = '#efe3bd'; roundRect(ctx, lx, py, lw, ph, 8); ctx.fill();
  ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 2; roundRect(ctx, lx, py, lw, ph, 8); ctx.stroke();
  ctx.fillStyle = '#3a2410'; ctx.textAlign = 'left'; ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('SEAS & TRADE', lx + 12, py + 24);
  const seas = [
    ['THE SALT SEA', 'SELLS SEA SALT, DARK RUM · BUYS POWDER KEGS', 'HOME WATERS'],
    ['THE MERIDIAN DEEP', 'SELLS SUNKEN RELICS · BUYS DARK RUM', "GORM'S WAKE"],
    ['THE SHALLOW ROADS', 'SELLS POWDER KEGS · BUYS SEA SALT', 'REEFS AND SHOALS'],
    ['THE FREE PORTS', 'SELLS DARK RUM, SEA SALT · BUYS SUNKEN RELICS', 'OPEN TRADE'],
  ];
  ctx.font = '11px Georgia, serif';
  seas.forEach(([n, d, tag], i) => {
    const y = py + 52 + i * 44;
    ctx.fillStyle = '#3a2410'; ctx.font = 'bold 11px Georgia, serif'; ctx.fillText(n, lx + 12, y);
    ctx.fillStyle = '#a03028'; ctx.textAlign = 'right'; ctx.fillText(tag, lx + lw - 12, y); ctx.textAlign = 'left';
    ctx.fillStyle = '#5a4020'; ctx.font = '10px Georgia, serif'; ctx.fillText(d, lx + 12, y + 14);
  });
  ctx.fillStyle = '#a03028'; ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText(`COURSE SET: SALTQUAY TO TREASURE ISLE`, lx + 12, py + 240);
  ctx.fillStyle = '#3a2410'; ctx.font = '11px Georgia, serif';
  ctx.fillText(`${Math.max(0, 800 - s.gold)} GOLD SHORT OF THE PRIZE`, lx + 12, py + 260);
  ctx.fillText('4 DAYS LEFT · STORM CLOSES IN', lx + 12, py + 278);
  // Count chips.
  const chips = [[6, 'PORTS'], [4, 'GOODS'], [6, 'SHIPS'], [1, 'SEA'], [6, 'COMMISSIONS'], [`${s.charted} OF ${s.chartMax}`, 'SQUARES INKED']];
  chips.forEach(([n, l], i) => {
    const cx = lx + (i % 3) * (lw / 3), cy = py + 300 + Math.floor(i / 3) * 40;
    ctx.fillStyle = '#e8d9ac'; roundRect(ctx, cx + 4, cy, lw / 3 - 8, 32, 5); ctx.fill();
    ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 1.4; roundRect(ctx, cx + 4, cy, lw / 3 - 8, 32, 5); ctx.stroke();
    ctx.fillStyle = '#a03028'; ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(String(n), cx + lw / 6, cy + 14);
    ctx.fillStyle = '#3a2410'; ctx.font = '9px Georgia, serif';
    ctx.fillText(l, cx + lw / 6, cy + 26);
  });
  ctx.fillStyle = '#f5e9c8'; ctx.textAlign = 'center'; ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('[M] CLOSE CHART — 6 PORTS, 4 GOODS, 6 SHIPS, 1 SEA, 6 COMMISSIONS, 12 REFITS, 4 SHOT TYPES', W / 2, H - 8);
}
