// The sea, storm and whirlpool: depth, glitter, foam, hazards, rain, lightning.
import { mulberry32 } from './rng.js';
import { roundRect } from './ships.js';

export function drawSeaBase(ctx, W, H, seaTop, palette, sunX = 560) {
  const g = ctx.createLinearGradient(0, seaTop, 0, H);
  g.addColorStop(0, palette.top);
  g.addColorStop(0.5, palette.mid);
  g.addColorStop(1, palette.deep);
  ctx.fillStyle = g;
  ctx.fillRect(0, seaTop, W, H - seaTop);
  // The sun's path on the water: a warm column of light under the low sun,
  // wide at the horizon and narrowing toward the viewer.
  const path = ctx.createLinearGradient(sunX - 170, 0, sunX + 170, 0);
  path.addColorStop(0, 'rgba(255,190,100,0)');
  path.addColorStop(0.5, 'rgba(255,190,100,0.20)');
  path.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = path;
  ctx.beginPath();
  ctx.moveTo(sunX - 150, seaTop); ctx.lineTo(sunX + 150, seaTop);
  ctx.lineTo(sunX + 70, H); ctx.lineTo(sunX - 70, H);
  ctx.closePath(); ctx.fill();
  // Long swell bands: bright sunlit crests, dark troughs — real depth.
  for (let i = 0; i < 9; i++) {
    const y = seaTop + 14 + i * 40;
    if (i % 2) {
      ctx.strokeStyle = 'rgba(190,235,240,0.34)'; ctx.lineWidth = 2.4;
    } else {
      ctx.strokeStyle = 'rgba(4,18,30,0.42)'; ctx.lineWidth = 6;
    }
    ctx.beginPath();
    for (let x = 0; x <= W; x += 32) ctx.lineTo(x, y + Math.sin((x + i * 90) * 0.012) * 3);
    ctx.stroke();
  }
  // Whitecaps: short bright dashes riding the crests, denser in the sun path.
  const rng = mulberry32(11);
  for (let i = 0; i < 46; i++) {
    const cx = rng() * W, cy = seaTop + 10 + rng() * (H - seaTop - 20);
    const inPath = Math.abs(cx - sunX) < 160;
    ctx.fillStyle = `rgba(235,248,248,${(inPath ? 0.5 : 0.22) + rng() * 0.25})`;
    ctx.fillRect(cx, cy, 6 + rng() * 16, 1.6);
  }
  // Chart grid: faint latitude lines, so the sea never reads empty.
  ctx.strokeStyle = 'rgba(180,220,225,0.07)'; ctx.lineWidth = 1;
  for (let x = 80; x < W; x += 160) { ctx.beginPath(); ctx.moveTo(x, seaTop); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = seaTop + 40; y < H; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
}

export function drawWhirlpool(ctx, x, y, r, t) {
  ctx.save(); ctx.translate(x, y);
  for (let i = 0; i < 4; i++) {
    ctx.strokeStyle = `rgba(220,240,240,${0.75 - i * 0.16})`;
    ctx.lineWidth = 3 - i * 0.5;
    ctx.beginPath();
    const rr = r - i * 7;
    ctx.ellipse(0, 0, rr, rr * 0.42, 0, t * 0.6 + i, t * 0.6 + i + 4.6);
    ctx.stroke();
  }
  ctx.fillStyle = '#06121d';
  ctx.beginPath(); ctx.ellipse(0, 0, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  label(ctx, x, y - r - 14, 'WHIRLPOOL');
}

export function drawReef(ctx, x, y, w, h) {
  ctx.save(); ctx.translate(x, y);
  const g = ctx.createLinearGradient(0, -h, 0, h);
  g.addColorStop(0, '#6a6f66'); g.addColorStop(0.6, '#3c423c'); g.addColorStop(1, '#1c241f');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-w / 2, h / 2);
  ctx.quadraticCurveTo(-w * 0.3, -h, -w * 0.1, -h * 0.7);
  ctx.quadraticCurveTo(0, -h * 1.1, w * 0.15, -h * 0.6);
  ctx.quadraticCurveTo(w * 0.35, -h * 0.9, w / 2, h / 2);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(235,245,245,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, h / 2 - 2, w / 2, 5, 0, 0, Math.PI); ctx.stroke();
  ctx.restore();
  label(ctx, x, y - h - 12, 'SHATTER REEF');
}

export function drawWreck(ctx, x, y) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.28);
  const g = ctx.createLinearGradient(0, -14, 0, 14);
  g.addColorStop(0, '#7a5a34'); g.addColorStop(1, '#33200f');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(-46, -6); ctx.lineTo(40, -10); ctx.lineTo(46, 2); ctx.lineTo(-40, 12); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#241505'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-20, -8); ctx.lineTo(-26, -34); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -9); ctx.lineTo(16, -28); ctx.stroke();
  ctx.fillStyle = 'rgba(240,230,200,0.85)';
  ctx.beginPath(); ctx.moveTo(-26, -34); ctx.lineTo(-8, -20); ctx.lineTo(-26, -18); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(235,245,245,0.7)';
  ctx.beginPath(); ctx.ellipse(x, y + 12, 52, 4, 0, 0, Math.PI * 2); ctx.fill();
  label(ctx, x, y - 52, 'WRECK OF THE MERIDIAN');
}

export function drawDebris(ctx, seed) {
  const rng = mulberry32(seed);
  const spots = [[180, 400], [420, 430], [980, 400], [760, 440], [1080, 350]];
  for (const [bx, by] of spots) {
    const kind = rng();
    ctx.save(); ctx.translate(bx, by); ctx.rotate(rng() * 0.8 - 0.4);
    if (kind < 0.5) { // crate
      ctx.fillStyle = '#8a6a34'; ctx.fillRect(-9, -7, 18, 14);
      ctx.strokeStyle = '#4a3010'; ctx.lineWidth = 1.4; ctx.strokeRect(-9, -7, 18, 14);
      ctx.beginPath(); ctx.moveTo(-9, -7); ctx.lineTo(9, 7); ctx.moveTo(9, -7); ctx.lineTo(-9, 7); ctx.stroke();
    } else { // barrel
      const g = ctx.createLinearGradient(-8, 0, 8, 0);
      g.addColorStop(0, '#6b4423'); g.addColorStop(0.5, '#a9713a'); g.addColorStop(1, '#4a2c14');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(0, 0, 9, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#2c180a'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(0, -5, 8, 3, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 5, 8, 3, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = 'rgba(230,244,244,0.5)';
    ctx.beginPath(); ctx.ellipse(bx, by + 10, 16, 3, 0, 0, Math.PI * 2); ctx.fill();
  }
  label(ctx, 420, 408, 'SALVAGE [E] 120g');
}

export function drawSquall(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(160,190,205,0.14)';
  ctx.beginPath(); ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(200,220,230,0.5)'; ctx.lineWidth = 1.2;
  for (let i = 0; i < 8; i++) {
    const rx = x - w / 2 + i * (w / 8);
    ctx.beginPath(); ctx.moveTo(rx, y - h / 2 + 6); ctx.lineTo(rx - 6, y + h / 2 - 4); ctx.stroke();
  }
  ctx.restore();
  label(ctx, x, y - h - 10, 'SQUALL');
}

export function drawRain(ctx, W, H, seed, t) {
  const rng = mulberry32(seed);
  ctx.strokeStyle = 'rgba(190,215,230,0.4)'; ctx.lineWidth = 1.1;
  for (let i = 0; i < 70; i++) {
    const rx = rng() * W, ry = (rng() * H + t * 260) % H;
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 7, ry + 16); ctx.stroke();
  }
}

export function drawLightning(ctx, x, y, seed) {
  const rng = mulberry32(seed);
  ctx.strokeStyle = '#ffe98a'; ctx.lineWidth = 2.4;
  ctx.shadowColor = '#ffe98a'; ctx.shadowBlur = 12;
  ctx.beginPath();
  let px = x, py = y;
  ctx.moveTo(px, py);
  for (let i = 0; i < 6; i++) { px += (rng() - 0.5) * 26; py += 16; ctx.lineTo(px, py); }
  ctx.stroke();
  ctx.shadowBlur = 0;
}

export function label(ctx, x, y, text) {
  ctx.save();
  ctx.font = 'bold 10px Georgia, serif';
  ctx.textAlign = 'center';
  const w = ctx.measureText(text).width + 12;
  ctx.fillStyle = 'rgba(8,16,28,0.85)';
  roundRect(ctx, x - w / 2, y - 8, w, 15, 3); ctx.fill();
  ctx.fillStyle = '#f5e9c8';
  ctx.fillText(text, x, y + 3);
  ctx.restore();
}
