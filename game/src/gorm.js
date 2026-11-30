// GORM THE TIDEBREAKER — the leviathan. A real scaled body breaching the sea:
// ridged back, anchor-chained fists raised to slam, water cascading off its
// hide, glowing eyes, and a red state bar that never washes out.
import { roundRect } from './ships.js';

export function drawGorm(ctx, g, t) {
  const { x, y } = g; // y = waterline at the breach
  const rise = g.rising ? 1 : 0.35; // how far out of the water it stands
  const H = 150 * rise + 30;
  ctx.save(); ctx.translate(x, y);

  // Wake ring where the body breaks the surface.
  ctx.fillStyle = 'rgba(235,245,245,0.75)';
  ctx.beginPath(); ctx.ellipse(0, 6, 150, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(220,238,238,0.4)';
  ctx.beginPath(); ctx.ellipse(0, 10, 190, 18, 0, 0, Math.PI * 2); ctx.fill();

  // Body: a tall serpentine mass rising in an S-curve, narrow at the neck.
  const body = ctx.createLinearGradient(-70, -H, 70, 0);
  body.addColorStop(0, '#1d3a33');
  body.addColorStop(0.45, '#2e5a4a');
  body.addColorStop(0.75, '#6f9a7d');
  body.addColorStop(1, '#16302a');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-72, 4);
  ctx.quadraticCurveTo(-86, -H * 0.5, -58, -H * 0.78);
  ctx.quadraticCurveTo(-44, -H - 8, -18, -H - 2);
  ctx.quadraticCurveTo(8, -H * 0.92, 34, -H * 0.62);
  ctx.quadraticCurveTo(66, -H * 0.3, 74, 2);
  ctx.quadraticCurveTo(20, 12, -72, 4);
  ctx.closePath(); ctx.fill();
  // Scales: rows of overlapping arcs catching the light.
  ctx.strokeStyle = 'rgba(190,230,200,0.35)'; ctx.lineWidth = 1.4;
  for (let row = 0; row < 5; row++) {
    const sy = -H * 0.12 - row * (H * 0.14);
    for (let c = 0; c < 6; c++) {
      const sx = -56 + c * 22 + (row % 2 ? 11 : 0);
      ctx.beginPath(); ctx.arc(sx, sy, 10, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }
  }
  // Dorsal spines: dark triangles down the back.
  ctx.fillStyle = '#0e211c';
  for (let i = 0; i < 5; i++) {
    const sx = -58 + i * 24, sy = -H * 0.8 - Math.sin(i * 0.9) * 10;
    ctx.beginPath(); ctx.moveTo(sx - 9, sy + 6); ctx.lineTo(sx, sy - 16); ctx.lineTo(sx + 9, sy + 6); ctx.closePath(); ctx.fill();
  }
  // Head: a long snout with an open jaw, teeth, and a big glowing eye.
  const hx = -18, hy = -H - 6;
  const head = ctx.createLinearGradient(hx - 58, hy - 18, hx + 30, hy + 12);
  head.addColorStop(0, '#5a8a6a'); head.addColorStop(0.55, '#3d6b57'); head.addColorStop(1, '#1d3a2c');
  ctx.fillStyle = head;
  ctx.beginPath();
  ctx.moveTo(hx - 58, hy - 2);
  ctx.quadraticCurveTo(hx - 24, hy - 24, hx + 24, hy - 14);
  ctx.quadraticCurveTo(hx + 38, hy - 6, hx + 24, hy + 4);
  ctx.quadraticCurveTo(hx - 12, hy + 12, hx - 58, hy - 2);
  ctx.closePath(); ctx.fill();
  // Open lower jaw, dropped wide.
  ctx.fillStyle = '#2c5a44';
  ctx.beginPath();
  ctx.moveTo(hx - 52, hy + 6);
  ctx.quadraticCurveTo(hx - 8, hy + 22, hx + 20, hy + 10);
  ctx.quadraticCurveTo(hx + 2, hy + 26, hx - 52, hy + 6);
  ctx.closePath(); ctx.fill();
  // Teeth, white and long.
  ctx.fillStyle = '#fff6dd';
  for (let i = 0; i < 5; i++) {
    const tx = hx - 46 + i * 13;
    ctx.beginPath(); ctx.moveTo(tx, hy + 2); ctx.lineTo(tx + 5, hy + 2); ctx.lineTo(tx + 2.5, hy + 12); ctx.closePath(); ctx.fill();
  }
  // Eye: large, amber, glowing.
  ctx.fillStyle = '#ffb347';
  ctx.shadowColor = '#ff7b00'; ctx.shadowBlur = 16;
  ctx.beginPath(); ctx.arc(hx - 6, hy - 8, 8, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#140b04';
  ctx.beginPath(); ctx.arc(hx - 6, hy - 8, 3.4, 0, Math.PI * 2); ctx.fill();

  // Anchor-chained fists raised high to slam, clear of the body silhouette.
  for (const side of [-1, 1]) {
    const fx = side * 138, fy = -H * 0.72 - (side < 0 ? 6 : 0);
    // Chain from the water to the fist.
    ctx.strokeStyle = '#3a3f45'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(side * 108, 4); ctx.lineTo(fx, fy + 16); ctx.stroke();
    ctx.strokeStyle = '#7d838c'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(side * 108, 4); ctx.lineTo(fx, fy + 16); ctx.stroke();
    // Fist: knuckled, scaled, with a barnacled anchor hanging below.
    const fg = ctx.createLinearGradient(fx - 18, fy - 14, fx + 18, fy + 18);
    fg.addColorStop(0, '#3d6b57'); fg.addColorStop(1, '#16291f');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.arc(fx, fy, 19, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#22493a';
    for (let k = 0; k < 3; k++) {
      ctx.beginPath(); ctx.arc(fx - 11 + k * 11, fy - 12, 6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#20262c'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(fx, fy + 14); ctx.lineTo(fx, fy + 42); ctx.stroke();
    ctx.beginPath(); ctx.arc(fx, fy + 42, 9, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(fx - 9, fy + 34); ctx.lineTo(fx + 9, fy + 34); ctx.stroke();
  }
  // Water cascading off the back.
  ctx.strokeStyle = 'rgba(235,245,245,0.85)'; ctx.lineWidth = 2.2;
  for (let i = 0; i < 10; i++) {
    const wx = -60 + i * 14, wy = -H * 0.5 - (i % 3) * 12;
    ctx.beginPath(); ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + 4, wy + 26, wx - 2, wy + 52); ctx.stroke();
  }
  ctx.restore();

  // State bar above the leviathan — always on a solid dark chip, above the head.
  const bw = 210, bx = x - bw / 2, by = y - H - 72;
  ctx.save();
  ctx.fillStyle = 'rgba(8,14,24,0.92)';
  roundRect(ctx, bx - 6, by - 16, bw + 12, 34, 5); ctx.fill();
  ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd977';
  ctx.fillText('GORM THE TIDEBREAKER — SLAM IN 3s', bx, by - 3);
  ctx.fillStyle = '#3a0d0d'; roundRect(ctx, bx, by + 2, bw, 8, 3); ctx.fill();
  const frac = Math.max(0, Math.min(1, 1 - g.depth / 60));
  const rg = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  rg.addColorStop(0, '#e33'); rg.addColorStop(1, '#f66');
  ctx.fillStyle = rg; roundRect(ctx, bx, by + 2, bw * frac, 8, 3); ctx.fill();
  ctx.font = 'bold 9px Georgia, serif'; ctx.fillStyle = '#f5e9c8';
  ctx.fillText(g.rising ? 'RISING — DEPTH 12m' : 'DEPTH 42m — RISING', bx, by + 30);
  ctx.restore();
}

export function gormTick(g, dt, stormHere) {
  if (!stormHere) return;
  g.rising = true;
  g.depth = Math.max(10, g.depth - dt * 4);
  g.slamIn = g.slamIn > 0 ? g.slamIn - dt : 6;
}
