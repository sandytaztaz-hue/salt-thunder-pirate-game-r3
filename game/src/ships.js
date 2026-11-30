// Ship art — every ship is drawn as a solid 3D object: shaded plank hull with a
// sunlit side and a shadow side, billowing sails with folds and sunlit edges,
// thick rigging, fluttering flags, foam at the bow and a reflection in the water.
// The low sun sits to the right, so warm light falls on the right of everything.
import { mulberry32 } from './rng.js';

export function drawShip(ctx, o) {
  const { x, y, scale = 1, sail = '#e8dcc0', sailDark = '#b89a6a', angle = 0, heel = 0.08,
    torn = false, flag = '#c0392b', name = '', nameY = -118, showName = true, hullTint = 0 } = o;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle * 0.12); // slight yaw, ships stay readable side-on
  ctx.rotate(heel);
  ctx.scale(scale, scale);

  // Reflection in the water: a dark, squashed echo of the hull.
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.translate(0, 26);
  ctx.scale(1, -0.45);
  ctx.fillStyle = '#1a0f08';
  ctx.beginPath();
  ctx.moveTo(-78, -8); ctx.quadraticCurveTo(-40, 16, 0, 16);
  ctx.quadraticCurveTo(45, 16, 80, -8); ctx.lineTo(70, -12); ctx.lineTo(-70, -12);
  ctx.closePath(); ctx.fill();
  ctx.restore();

  // Bow foam and wake.
  ctx.fillStyle = 'rgba(235,245,245,0.85)';
  for (let i = 0; i < 7; i++) {
    const fx = 78 + i * 7, fy = 8 + Math.sin(i * 2.1) * 3;
    ctx.beginPath(); ctx.ellipse(fx, fy, 7 - i * 0.6, 2.6, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(220,238,238,0.35)';
  ctx.beginPath(); ctx.ellipse(-84, 10, 26, 4, 0, 0, Math.PI * 2); ctx.fill();

  // ---- Hull: solid shaded timber ----
  const hullGrad = ctx.createLinearGradient(0, -14, 0, 18);
  hullGrad.addColorStop(0, '#a9713a');
  hullGrad.addColorStop(0.45, '#7a4e26');
  hullGrad.addColorStop(0.8, '#4a2c14');
  hullGrad.addColorStop(1, '#2c180a');
  ctx.fillStyle = hullGrad;
  ctx.beginPath();
  ctx.moveTo(-82, -10);                       // bow tip
  ctx.quadraticCurveTo(-60, 4, -30, 12);
  ctx.quadraticCurveTo(0, 18, 34, 14);        // keel line
  ctx.quadraticCurveTo(66, 10, 82, -8);       // stern rise
  ctx.lineTo(76, -14);
  ctx.quadraticCurveTo(30, -6, -20, -8);
  ctx.quadraticCurveTo(-58, -10, -82, -10);
  ctx.closePath(); ctx.fill();
  // Plank lines following the hull curve.
  ctx.strokeStyle = 'rgba(30,16,6,0.55)'; ctx.lineWidth = 1.1;
  for (let p = 0; p < 3; p++) {
    ctx.beginPath();
    ctx.moveTo(-74, -4 + p * 5);
    ctx.quadraticCurveTo(-20, 2 + p * 5, 30, 0 + p * 5);
    ctx.quadraticCurveTo(60, -2 + p * 5, 74, -6 + p * 4);
    ctx.stroke();
  }
  // Sunlit gold trim along the sheer.
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(-80, -10); ctx.quadraticCurveTo(0, -4, 78, -13); ctx.stroke();
  // Gun ports: dark squares with warm rims.
  for (let g = 0; g < 5; g++) {
    const gx = -52 + g * 24;
    ctx.fillStyle = '#140b04'; ctx.fillRect(gx, -2, 9, 7);
    ctx.strokeStyle = 'rgba(232,182,76,0.7)'; ctx.lineWidth = 0.8; ctx.strokeRect(gx, -2, 9, 7);
  }
  // Stern castle with lit windows.
  const sternGrad = ctx.createLinearGradient(58, -34, 58, -10);
  sternGrad.addColorStop(0, '#8a5a2e'); sternGrad.addColorStop(1, '#4a2c14');
  ctx.fillStyle = sternGrad;
  ctx.fillRect(56, -34, 22, 22);
  ctx.fillStyle = '#ffd977';
  ctx.fillRect(60, -29, 5, 6); ctx.fillRect(68, -29, 5, 6);
  ctx.strokeStyle = '#2c180a'; ctx.lineWidth = 1; ctx.strokeRect(56, -34, 22, 22);
  // Bowsprit and figurehead.
  ctx.strokeStyle = '#5a3a1c'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(-80, -10); ctx.lineTo(-102, -26); ctx.stroke();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath(); ctx.arc(-103, -27, 3.4, 0, Math.PI * 2); ctx.fill();

  // ---- Masts, yards, rigging ----
  const mast = (mx, top, h) => {
    ctx.strokeStyle = '#4a2f16'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(mx, -6); ctx.lineTo(mx, top); ctx.stroke();
    ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(mx, -6); ctx.lineTo(mx, top); ctx.stroke();
  };
  mast(-28, -96, 90); mast(30, -104, 98);
  // Yards.
  ctx.strokeStyle = '#5a3a1c'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(-58, -88); ctx.lineTo(2, -88); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -96); ctx.lineTo(60, -96); ctx.stroke();
  // Rigging with thickness: dark line + lighter core.
  ctx.strokeStyle = 'rgba(20,12,6,0.85)'; ctx.lineWidth = 1.6;
  const rig = [[-28, -96, -98, -12], [-28, -96, 40, -8], [30, -104, -98, -12], [30, -104, 76, -12], [30, -104, -28, -88]];
  for (const [x1, y1, x2, y2] of rig) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }

  // ---- Sails: billowing cloth with folds, seams and sunlit edges ----
  const sailAt = (cx, top, w, h, billow) => {
    const g = ctx.createLinearGradient(cx - w / 2, top, cx + w / 2, top + h);
    g.addColorStop(0, sailDark);
    g.addColorStop(0.35, sail);
    g.addColorStop(0.7, '#fff6dd');
    g.addColorStop(1, sailDark);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, top);
    ctx.quadraticCurveTo(cx - w / 2 - billow, top + h * 0.5, cx - w / 2 + 4, top + h);
    if (torn) {
      ctx.lineTo(cx - w * 0.2, top + h - 8); ctx.lineTo(cx - w * 0.05, top + h + 4);
      ctx.lineTo(cx + w * 0.15, top + h - 6); ctx.lineTo(cx + w * 0.3, top + h + 3);
      ctx.lineTo(cx + w / 2 - 4, top + h);
    } else {
      ctx.quadraticCurveTo(cx, top + h + 6, cx + w / 2 - 4, top + h);
    }
    ctx.quadraticCurveTo(cx + w / 2 + billow, top + h * 0.5, cx + w / 2, top);
    ctx.closePath(); ctx.fill();
    // Fold shading: vertical curves, light then shadow.
    ctx.strokeStyle = 'rgba(120,85,40,0.35)'; ctx.lineWidth = 2;
    for (let f = -2; f <= 2; f++) {
      ctx.beginPath();
      ctx.moveTo(cx + f * (w / 5), top + 4);
      ctx.quadraticCurveTo(cx + f * (w / 5) + (f > 0 ? 6 : -6), top + h * 0.55, cx + f * (w / 5), top + h - 4);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,250,230,0.5)'; ctx.lineWidth = 1;
    for (let f = -1; f <= 1; f++) {
      ctx.beginPath();
      ctx.moveTo(cx + f * (w / 4) + 5, top + 6);
      ctx.quadraticCurveTo(cx + f * (w / 4) + 10, top + h * 0.5, cx + f * (w / 4) + 5, top + h - 6);
      ctx.stroke();
    }
    // Seams.
    ctx.strokeStyle = 'rgba(90,60,25,0.35)'; ctx.lineWidth = 0.9;
    for (let sLine = 1; sLine <= 2; sLine++) {
      const sy = top + (h * sLine) / 3;
      ctx.beginPath(); ctx.moveTo(cx - w / 2 + 3, sy); ctx.quadraticCurveTo(cx, sy + 5, cx + w / 2 - 3, sy); ctx.stroke();
    }
    // Sunlit top edge.
    ctx.strokeStyle = 'rgba(255,240,200,0.9)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(cx - w / 2, top); ctx.lineTo(cx + w / 2, top); ctx.stroke();
    if (torn) {
      ctx.fillStyle = 'rgba(40,20,8,0.8)';
      ctx.beginPath(); ctx.ellipse(cx - 6, top + h * 0.55, 5, 8, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 12, top + h * 0.35, 4, 6, -0.3, 0, Math.PI * 2); ctx.fill();
    }
  };
  sailAt(-28, -88, 56, 62, 10);
  sailAt(30, -96, 60, 66, 12);
  // Jib: small triangle sail forward.
  const jib = ctx.createLinearGradient(-98, -26, -28, -60);
  jib.addColorStop(0, sailDark); jib.addColorStop(0.6, sail); jib.addColorStop(1, '#fff6dd');
  ctx.fillStyle = jib;
  ctx.beginPath(); ctx.moveTo(-98, -14); ctx.lineTo(-30, -84); ctx.lineTo(-30, -40); ctx.closePath(); ctx.fill();

  // Flag fluttering from the main mast.
  ctx.fillStyle = flag;
  ctx.beginPath();
  ctx.moveTo(30, -104); ctx.quadraticCurveTo(44, -106, 52, -101);
  ctx.quadraticCurveTo(44, -98, 30, -98); ctx.closePath(); ctx.fill();

  ctx.restore();

  if (showName && name) {
    ctx.save();
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    const w = ctx.measureText(name).width + 14;
    ctx.fillStyle = 'rgba(8,16,28,0.85)';
    roundRect(ctx, x - w / 2, y + nameY - 9, w, 16, 4); ctx.fill();
    ctx.fillStyle = '#f5e9c8'; ctx.fillText(name, x, y + nameY + 3);
    ctx.restore();
  }
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// A small distant sail on the horizon: hull + two sails, hazy.
export function drawDistantSail(ctx, x, y, s, sailColor) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = '#2c1c10';
  ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(16, 0); ctx.lineTo(12, 5); ctx.lineTo(-12, 5); ctx.closePath(); ctx.fill();
  const g = ctx.createLinearGradient(0, -26, 0, 0);
  g.addColorStop(0, '#fff2cf'); g.addColorStop(1, sailColor);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(-10, -24); ctx.quadraticCurveTo(-14, -10, -10, -2); ctx.lineTo(10, -2); ctx.quadraticCurveTo(14, -12, 10, -24); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3a2412'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(0, 0); ctx.stroke();
  ctx.restore();
}

// Sun glitter: seeded sparkles on the water in the sun's column.
export function drawGlitter(ctx, seed, sunX, seaTop, seaBot, n = 90) {
  const rng = mulberry32(seed);
  for (let i = 0; i < n; i++) {
    const gx = sunX + (rng() - 0.5) * 260 * (0.4 + rng());
    const gy = seaTop + rng() * (seaBot - seaTop);
    const a = 0.25 + rng() * 0.55;
    ctx.fillStyle = `rgba(255,214,130,${a.toFixed(2)})`;
    const w = 2 + rng() * 7;
    ctx.fillRect(gx, gy, w, 1.4);
  }
}
