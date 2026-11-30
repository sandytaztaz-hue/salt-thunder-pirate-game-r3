// GORM THE TIDEBREAKER — the leviathan. A REAL serpentine body breaching
// the sea in a tall S-curve: a tapering scaled tube, dorsal spines down the
// outside of every bend, a long-snouted head with an open jaw and two rows of
// teeth, and TWO anchor-chained fists raised high to slam, water cascading
// off its back. Never a mound, never a blob.
import { roundRect } from './ships.js';

export function drawGorm(ctx, g, t) {
  const { x, y } = g; // y = waterline at the breach
  const rise = g.rising ? 1 : 0.35; // how far out of the water it stands
  const H = 150 * rise + 30;
  ctx.save(); ctx.translate(x, y);

  // Wake rings where the body breaks the surface, plus spray.
  ctx.fillStyle = 'rgba(235,245,245,0.8)';
  ctx.beginPath(); ctx.ellipse(0, 6, 150, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(220,238,238,0.45)';
  ctx.beginPath(); ctx.ellipse(0, 10, 195, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 8; i++) {
    const ax = -120 + i * 34;
    ctx.beginPath(); ctx.arc(ax, -2 - Math.abs(Math.sin(i * 1.7)) * 10, 2.2, 0, Math.PI * 2); ctx.fill();
  }

  // ---- Serpentine spine: an S-curve from the waterline to the neck ----
  // Control points of the S (x offsets), sampled with a smooth curve.
  const spineAt = (u) => {
    // Catmull-Rom through the S control points. The first point dips below
    // the waterline so the body tapers INTO the sea, never a flat cut.
    const pts = [[-30, 18], [14, -H * 0.28], [-34, -H * 0.55], [6, -H * 0.8], [-38, -H * 0.98]];
    const seg = Math.min(3, Math.floor(u * 4));
    const f = u * 4 - seg;
    const p0 = pts[Math.max(0, seg - 1)], p1 = pts[seg], p2 = pts[seg + 1], p3 = pts[Math.min(4, seg + 2)];
    const cr = (a, b, c, d) => 0.5 * ((2 * b) + (-a + c) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (-a + 3 * b - 3 * c + d) * f * f * f);
    return [cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])];
  };
  const widthAt = (u) => 58 - 34 * u; // tapering tube: 58 at the water, 24 at the neck
  const N = 26;
  const spine = [], left = [], right = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const [px, py] = spineAt(u);
    const [qx, qy] = spineAt(Math.min(1, u + 0.02));
    const [rx, ry] = spineAt(Math.max(0, u - 0.02));
    let nx = -(qy - ry), ny = qx - rx;
    const nl = Math.hypot(nx, ny) || 1;
    nx /= nl; ny /= nl;
    const w = widthAt(u);
    spine.push([px, py]);
    left.push([px - nx * w, py - ny * w]);
    right.push([px + nx * w, py + ny * w]);
  }

  // Dorsal spines down the OUTSIDE of every bend, drawn behind the body so
  // their tips poke clear of the silhouette.
  ctx.fillStyle = '#0a1a14';
  for (let i = 2; i <= N; i += 2) {
    const u = i / N;
    const [px, py] = spine[i];
    // Outside of the bend = the side away from the S centre (x = -12).
    const side = px > -12 ? 1 : -1;
    const w = widthAt(u);
    const bx = px + side * w * 0.72, by = py - 4;
    const len = 26 + (1 - u) * 8;
    ctx.beginPath();
    ctx.moveTo(bx - 10, by + 8); ctx.lineTo(bx + side * 4, by - len); ctx.lineTo(bx + 11, by + 8);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(190,230,200,0.55)';
    ctx.beginPath();
    ctx.moveTo(bx + side * 4, by - len); ctx.lineTo(bx + 11, by + 8); ctx.lineTo(bx + 2, by + 4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0a1a14';
  }

  // Body tube: left edge up, right edge down — one tapered serpentine shape.
  // Sun is on the right: bright on the right edge, deep shadow on the left.
  const body = ctx.createLinearGradient(-95, 0, 75, -H);
  body.addColorStop(0, '#07120c');
  body.addColorStop(0.35, '#22493a');
  body.addColorStop(0.6, '#4a7a5e');
  body.addColorStop(0.8, '#8fb89a');
  body.addColorStop(1, '#3d6b57');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(left[0][0], left[0][1]);
  for (let i = 1; i <= N; i++) ctx.lineTo(left[i][0], left[i][1]);
  for (let i = N; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
  ctx.closePath(); ctx.fill();
  // Hard sun rim on the right edge of the tube, cool shadow rim on the left.
  ctx.strokeStyle = 'rgba(220,245,215,0.75)'; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(right[0][0], right[0][1]);
  for (let i = 1; i <= N; i++) ctx.lineTo(right[i][0], right[i][1]);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(6,16,12,0.7)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(left[0][0], left[0][1]);
  for (let i = 1; i <= N; i++) ctx.lineTo(left[i][0], left[i][1]);
  ctx.stroke();
  // Belly highlight: a bright band down the sunlit side of the tube.
  ctx.strokeStyle = 'rgba(200,235,205,0.35)'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= N; i++) {
    const [px, py] = spine[i];
    const w = widthAt(i / N) * 0.45;
    if (i === 0) ctx.moveTo(px + w, py); else ctx.lineTo(px + w, py);
  }
  ctx.stroke();
  // Deep cool shadow inside the far (left) edge so the tube has roundness.
  ctx.strokeStyle = 'rgba(5,15,10,0.55)'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(left[0][0] + 5, left[0][1]);
  for (let i = 1; i <= N; i++) ctx.lineTo(left[i][0] + 5, left[i][1]);
  ctx.stroke();
  // Scales: each scale is a dark cup with a light rim, following the S.
  for (let row = 0; row < 7; row++) {
    const u = 0.08 + row * 0.13;
    const [px, py] = spineAt(u);
    const w = widthAt(u);
    for (let c = -2; c <= 2; c++) {
      const sx = px + c * (w / 2.4) + (row % 2 ? w / 4.8 : 0);
      const sy = py + (row % 2 ? 4 : 0);
      if (Math.abs(sx - px) > w * 0.85) continue;
      ctx.strokeStyle = 'rgba(8,25,16,0.6)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(sx, sy + 2.5, 11, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      ctx.strokeStyle = 'rgba(215,245,220,0.65)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(sx, sy, 11, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }
  }
  // Water cascading off the back: thick streams from the outside edge.
  ctx.strokeStyle = 'rgba(235,245,245,0.9)'; ctx.lineWidth = 2.6;
  for (let i = 0; i < 9; i++) {
    const u = 0.15 + i * 0.09;
    const [px, py] = spineAt(u);
    const w = widthAt(u);
    const wx = px - w * 0.7, wy = py - 6;
    ctx.beginPath(); ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx - 8, wy + 30, wx - 2, wy + 58); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(235,245,245,0.85)';
  for (let i = 0; i < 6; i++) {
    const [px] = spineAt(0.1 + i * 0.14);
    ctx.beginPath(); ctx.ellipse(px - widthAt(0.1 + i * 0.14) * 0.7, 2, 10, 3.4, 0, 0, Math.PI * 2); ctx.fill();
  }

  // ---- Head: a long-snouted skull at the top of the neck, jaws wide open ----
  const neck = spine[N];
  ctx.save();
  ctx.translate(neck[0] - 8, neck[1] + 4);
  ctx.scale(1.22, 1.22);
  const hx = 0, hy = 0;
  // Upper snout, pointing up-left.
  const head = ctx.createLinearGradient(hx - 70, hy - 26, hx + 20, hy + 10);
  head.addColorStop(0, '#7fae8d'); head.addColorStop(0.5, '#3d6b57'); head.addColorStop(1, '#16302a');
  ctx.fillStyle = head;
  ctx.beginPath();
  ctx.moveTo(hx + 16, hy + 4);
  ctx.quadraticCurveTo(hx - 6, hy - 26, hx - 58, hy - 20);
  ctx.quadraticCurveTo(hx - 76, hy - 16, hx - 72, hy - 8);
  ctx.lineTo(hx - 20, hy + 2);
  ctx.closePath(); ctx.fill();
  // Mouth interior: dark red, gaping.
  ctx.fillStyle = '#5a0f0f';
  ctx.beginPath();
  ctx.moveTo(hx - 66, hy - 6);
  ctx.quadraticCurveTo(hx - 30, hy + 2, hx + 2, hy + 2);
  ctx.quadraticCurveTo(hx - 16, hy + 18, hx - 52, hy + 14);
  ctx.quadraticCurveTo(hx - 66, hy + 4, hx - 66, hy - 6);
  ctx.closePath(); ctx.fill();
  // Lower jaw, dropped wide.
  const jaw = ctx.createLinearGradient(hx - 60, hy + 6, hx + 10, hy + 26);
  jaw.addColorStop(0, '#4a7a5e'); jaw.addColorStop(1, '#1d3a2c');
  ctx.fillStyle = jaw;
  ctx.beginPath();
  ctx.moveTo(hx - 58, hy + 8);
  ctx.quadraticCurveTo(hx - 20, hy + 30, hx + 8, hy + 14);
  ctx.quadraticCurveTo(hx - 6, hy + 34, hx - 58, hy + 8);
  ctx.closePath(); ctx.fill();
  // TWO rows of teeth: upper teeth pointing down, lower teeth pointing up.
  ctx.fillStyle = '#fff6dd';
  for (let i = 0; i < 6; i++) {
    const tx = hx - 60 + i * 11;
    ctx.beginPath(); ctx.moveTo(tx, hy - 4); ctx.lineTo(tx + 5, hy - 4); ctx.lineTo(tx + 2.5, hy + 7); ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 5; i++) {
    const tx = hx - 52 + i * 11;
    ctx.beginPath(); ctx.moveTo(tx, hy + 14); ctx.lineTo(tx + 5, hy + 14); ctx.lineTo(tx + 2.5, hy + 4); ctx.closePath(); ctx.fill();
  }
  // Horns on the skull.
  ctx.fillStyle = '#0e211c';
  ctx.beginPath(); ctx.moveTo(hx - 34, hy - 18); ctx.lineTo(hx - 28, hy - 36); ctx.lineTo(hx - 22, hy - 17); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(hx - 12, hy - 20); ctx.lineTo(hx - 6, hy - 34); ctx.lineTo(hx - 2, hy - 18); ctx.closePath(); ctx.fill();
  // Eyes: TWO glowing amber eyes with slit pupils.
  for (const ex of [hx - 26, hx - 4]) {
    ctx.fillStyle = '#ffb347';
    ctx.shadowColor = '#ff7b00'; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(ex, hy - 12, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#140b04';
    ctx.beginPath(); ctx.ellipse(ex, hy - 12, 1.8, 4.4, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // ---- Anchor-chained fists raised HIGH to slam, clear of the body ----
  for (const side of [-1, 1]) {
    const fx = side < 0 ? -168 : 146, fy = -H * 0.98 - (side < 0 ? 8 : 0);
    // Thick anchor chain from the water to the fist, with link ticks.
    ctx.strokeStyle = '#20262c'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(side * 100, 4); ctx.lineTo(fx, fy + 26); ctx.stroke();
    ctx.strokeStyle = '#9aa2ac'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(side * 100, 4); ctx.lineTo(fx, fy + 26); ctx.stroke();
    ctx.strokeStyle = '#20262c'; ctx.lineWidth = 2.4;
    for (let l = 0; l < 5; l++) {
      const lx = side * 100 + (fx - side * 100) * (l / 5);
      const ly = 4 + (fy + 26 - 4) * (l / 5);
      ctx.beginPath(); ctx.moveTo(lx - 7, ly - 4); ctx.lineTo(lx + 7, ly + 4); ctx.stroke();
    }
    // Fist: big, knuckled, scaled, sunlit on the right.
    const fg = ctx.createLinearGradient(fx - 28, fy - 22, fx + 28, fy + 28);
    fg.addColorStop(0, '#2e5a4a'); fg.addColorStop(0.6, '#5d8f74'); fg.addColorStop(1, '#12291f');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.arc(fx, fy, 30, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(220,245,215,0.75)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(fx, fy, 30, -1.2, 1.1); ctx.stroke();
    ctx.fillStyle = '#22493a';
    for (let k = 0; k < 4; k++) {
      ctx.beginPath(); ctx.arc(fx - 19 + k * 13, fy - 19, 8.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#3d6b57';
    ctx.beginPath(); ctx.arc(fx - 12, fy + 12, 9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(fx + 12, fy + 14, 9, 0, Math.PI * 2); ctx.fill();
    // Anchor hanging below the fist: shank, ring, flukes.
    ctx.strokeStyle = '#20262c'; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.moveTo(fx, fy + 24); ctx.lineTo(fx, fy + 62); ctx.stroke();
    ctx.beginPath(); ctx.arc(fx, fy + 62, 13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(fx - 13, fy + 51); ctx.lineTo(fx + 13, fy + 51); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(fx - 13, fy + 62); ctx.lineTo(fx - 21, fy + 50); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(fx + 13, fy + 62); ctx.lineTo(fx + 21, fy + 50); ctx.stroke();
  }
  ctx.restore();

  // State bar above the leviathan — big, on a solid dark chip, above the head.
  const bw = 268, bx = x - bw / 2, by = y - H - 86;
  ctx.save();
  ctx.fillStyle = 'rgba(8,14,24,0.94)';
  roundRect(ctx, bx - 8, by - 20, bw + 16, 42, 6); ctx.fill();
  ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd977';
  ctx.fillText('GORM THE TIDEBREAKER — SLAM IN 3s', bx, by - 5);
  ctx.fillStyle = '#3a0d0d'; roundRect(ctx, bx, by + 2, bw, 10, 3); ctx.fill();
  const frac = Math.max(0, Math.min(1, 1 - g.depth / 60));
  const rg = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  rg.addColorStop(0, '#e33'); rg.addColorStop(1, '#f66');
  ctx.fillStyle = rg; roundRect(ctx, bx, by + 2, bw * frac, 10, 3); ctx.fill();
  ctx.font = 'bold 10px Georgia, serif'; ctx.fillStyle = '#f5e9c8';
  ctx.fillText(g.rising ? 'RISING — DEPTH 12m' : 'DEPTH 42m — RISING', bx, by + 18);
  ctx.restore();
}

export function gormTick(g, dt, stormHere) {
  if (!stormHere) return;
  g.rising = true;
  g.depth = Math.max(10, g.depth - dt * 4);
  g.slamIn = g.slamIn > 0 ? g.slamIn - dt : 6;
}
