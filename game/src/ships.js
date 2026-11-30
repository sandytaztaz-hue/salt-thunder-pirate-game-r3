// Ship art — every ship is drawn as a solid 3D object: shaded plank hull with a
// sunlit side and a shadow side, billowing sails with folds and sunlit edges,
// thick rigging, fluttering flags, foam at the bow and a reflection in the water.
// The low sun sits to the right, so warm light falls on the right of everything.
// Volume rules: no flat fill anywhere — every surface carries a bright sunlit
// zone, a mid-tone, and a deep cool shadow, plus a hard rim light on the sun side.
import { mulberry32 } from './rng.js';

export function drawShip(ctx, o) {
  const { x, y, scale = 1, sail = '#e8dcc0', sailDark = '#b89a6a', angle = 0, heel = 0.08,
    torn = false, flag = '#c0392b', name = '', nameY = -118, showName = true, hullTint = 0 } = o;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle * 0.12); // slight yaw, ships stay readable side-on
  ctx.rotate(heel);
  ctx.scale(scale, scale);

  // Long soft shadow on the water under the hull (sun low on the right).
  ctx.fillStyle = 'rgba(4,12,20,0.40)';
  ctx.beginPath(); ctx.ellipse(6, 22, 92, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(4,12,20,0.25)';
  ctx.beginPath(); ctx.ellipse(10, 26, 78, 5, 0, 0, Math.PI * 2); ctx.fill();

  // Reflection in the water: a dark, squashed echo of the hull, with pale
  // sail-colour streaks shimmering below it and warm sun glints.
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.translate(0, 26);
  ctx.scale(1, -0.45);
  ctx.fillStyle = '#1a0f08';
  ctx.beginPath();
  ctx.moveTo(-78, -8); ctx.quadraticCurveTo(-40, 16, 0, 16);
  ctx.quadraticCurveTo(45, 16, 80, -8); ctx.lineTo(70, -12); ctx.lineTo(-70, -12);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = sail;
  ctx.fillRect(-52, 30, 10, 16); ctx.fillRect(-6, 30, 12, 20); ctx.fillRect(38, 30, 9, 14);
  ctx.fillStyle = 'rgba(255,214,130,0.7)';
  ctx.fillRect(-30, 34, 16, 2); ctx.fillRect(14, 40, 22, 2); ctx.fillRect(-64, 42, 12, 2);
  ctx.restore();

  // Bow foam with volume: layered breaking crests, spray, and a stern wake.
  ctx.fillStyle = 'rgba(235,245,245,0.55)';
  ctx.beginPath(); ctx.ellipse(84, 12, 30, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(235,245,245,0.9)';
  for (let i = 0; i < 7; i++) {
    const fx = 78 + i * 7, fy = 8 + Math.sin(i * 2.1) * 3;
    ctx.beginPath(); ctx.ellipse(fx, fy, 7 - i * 0.6, 2.6, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.arc(82 + i * 6, 2 - Math.sin(i * 1.3) * 4, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(220,238,238,0.35)';
  ctx.beginPath(); ctx.ellipse(-84, 10, 26, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(220,238,238,0.22)';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.ellipse(-96 - i * 14, 12 + i * 2, 16 - i * 3, 3, 0, 0, Math.PI * 2); ctx.fill();
  }

  // ---- Hull: solid shaded timber, sunlit top strake, deep keel shadow ----
  const hullGrad = ctx.createLinearGradient(0, -14, 0, 18);
  hullGrad.addColorStop(0, '#e8b06a');   // sunlit top strake
  hullGrad.addColorStop(0.22, '#b57a3e');
  hullGrad.addColorStop(0.5, '#7a4e26');
  hullGrad.addColorStop(0.78, '#472a12');
  hullGrad.addColorStop(1, '#160b03');   // keel in deep shadow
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
  // Warm sun wash on the right half, cool shadow wash on the left.
  const sunWash = ctx.createLinearGradient(-80, 0, 82, 0);
  sunWash.addColorStop(0, 'rgba(10,22,44,0.34)');
  sunWash.addColorStop(0.45, 'rgba(10,22,44,0)');
  sunWash.addColorStop(1, 'rgba(255,196,105,0.30)');
  ctx.fillStyle = sunWash;
  ctx.beginPath();
  ctx.moveTo(-82, -10);
  ctx.quadraticCurveTo(-60, 4, -30, 12);
  ctx.quadraticCurveTo(0, 18, 34, 14);
  ctx.quadraticCurveTo(66, 10, 82, -8);
  ctx.lineTo(76, -14);
  ctx.quadraticCurveTo(30, -6, -20, -8);
  ctx.quadraticCurveTo(-58, -10, -82, -10);
  ctx.closePath(); ctx.fill();
  // Plank bands: each strake gets a bright top edge and a dark bottom edge,
  // so the hull reads as stacked timber, not one flat shape.
  for (let p = 0; p < 4; p++) {
    const py = -6 + p * 5;
    ctx.strokeStyle = 'rgba(255,214,140,0.5)'; ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-76, py);
    ctx.quadraticCurveTo(-20, py + 6, 30, py + 4);
    ctx.quadraticCurveTo(60, py + 2, 75, py - 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(16,8,2,0.6)'; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-76, py + 3.4);
    ctx.quadraticCurveTo(-20, py + 9.4, 30, py + 7.4);
    ctx.quadraticCurveTo(60, py + 5.4, 75, py + 1.4);
    ctx.stroke();
  }
  // Waterline: dark stripe with a bright foam line riding on it.
  ctx.strokeStyle = '#120a04'; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-78, 12); ctx.quadraticCurveTo(0, 18, 78, 8); ctx.stroke();
  ctx.strokeStyle = 'rgba(240,250,250,0.85)'; ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-76, 14.5); ctx.quadraticCurveTo(0, 20.5, 76, 10.5); ctx.stroke();
  // Sunlit gold trim along the sheer, with a hard rim light on the stern.
  ctx.strokeStyle = '#ffd977'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-80, -10); ctx.quadraticCurveTo(0, -4, 78, -13); ctx.stroke();
  // Gun ports: dark squares with warm rims and a glint on the sun side.
  for (let g = 0; g < 5; g++) {
    const gx = -52 + g * 24;
    ctx.fillStyle = '#0d0602'; ctx.fillRect(gx, -2, 9, 7);
    ctx.strokeStyle = 'rgba(255,214,130,0.85)'; ctx.lineWidth = 0.9; ctx.strokeRect(gx, -2, 9, 7);
    ctx.fillStyle = 'rgba(255,220,150,0.9)'; ctx.fillRect(gx + 6, -1, 2, 2);
  }
  // Stern castle with lit windows and a sunlit top edge.
  const sternGrad = ctx.createLinearGradient(58, -34, 58, -10);
  sternGrad.addColorStop(0, '#c98a45'); sternGrad.addColorStop(0.55, '#8a5a2e'); sternGrad.addColorStop(1, '#3a2110');
  ctx.fillStyle = sternGrad;
  ctx.fillRect(56, -34, 22, 22);
  ctx.fillStyle = '#ffd977';
  ctx.fillRect(60, -29, 5, 6); ctx.fillRect(68, -29, 5, 6);
  ctx.strokeStyle = '#2c180a'; ctx.lineWidth = 1; ctx.strokeRect(56, -34, 22, 22);
  ctx.strokeStyle = 'rgba(255,230,170,0.9)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(56, -34); ctx.lineTo(78, -34); ctx.stroke();
  // Bowsprit and figurehead, sunlit on top.
  ctx.strokeStyle = '#5a3a1c'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(-80, -10); ctx.lineTo(-102, -26); ctx.stroke();
  ctx.strokeStyle = '#e8b06a'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(-80, -11); ctx.lineTo(-100, -26); ctx.stroke();
  ctx.fillStyle = '#ffd977';
  ctx.beginPath(); ctx.arc(-103, -27, 3.4, 0, Math.PI * 2); ctx.fill();

  // ---- Masts, yards, rigging ----
  const mast = (mx, top, h) => {
    ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(mx, -6); ctx.lineTo(mx, top); ctx.stroke();
    ctx.strokeStyle = '#8a5a2e'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(mx, -6); ctx.lineTo(mx, top); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,220,150,0.8)'; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(mx + 1.2, -8); ctx.lineTo(mx + 1.2, top + 2); ctx.stroke();
  };
  mast(-28, -96, 90); mast(30, -104, 98);
  // Yards.
  ctx.strokeStyle = '#5a3a1c'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(-58, -88); ctx.lineTo(2, -88); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -96); ctx.lineTo(60, -96); ctx.stroke();
  // Rigging with thickness: dark line + lighter core + sunlit edge.
  ctx.strokeStyle = 'rgba(20,12,6,0.85)'; ctx.lineWidth = 1.8;
  const rig = [[-28, -96, -98, -12], [-28, -96, 40, -8], [30, -104, -98, -12], [30, -104, 76, -12], [30, -104, -28, -88]];
  for (const [x1, y1, x2, y2] of rig) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(200,160,100,0.5)'; ctx.lineWidth = 0.7;
  for (const [x1, y1, x2, y2] of rig) { ctx.beginPath(); ctx.moveTo(x1 + 0.7, y1); ctx.lineTo(x2 + 0.7, y2); ctx.stroke(); }

  // ---- Sails: billowing cloth with real volume ----
  // Strong left-to-right falloff: deep shadow on the far side, a bright
  // sunlit belly, and a hot rim on the sun edge. Fold shadows are wide and
  // soft; fold highlights are hard and warm.
  const sailAt = (cx, top, w, h, billow) => {
    const g = ctx.createLinearGradient(cx - w / 2, top, cx + w / 2, top + h);
    g.addColorStop(0, sailDark);
    g.addColorStop(0.22, sail);
    g.addColorStop(0.55, '#fffbe8');
    g.addColorStop(0.82, '#ffe9a8');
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
    // Deep shadow band on the far (left) side and along the foot.
    const sh = ctx.createLinearGradient(cx - w / 2, top, cx - w / 2 + w * 0.4, top);
    sh.addColorStop(0, 'rgba(40,22,6,0.5)');
    sh.addColorStop(1, 'rgba(40,22,6,0)');
    ctx.fillStyle = sh;
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, top);
    ctx.quadraticCurveTo(cx - w / 2 - billow, top + h * 0.5, cx - w / 2 + 4, top + h);
    ctx.lineTo(cx - w / 2 + w * 0.32, top + h);
    ctx.quadraticCurveTo(cx - w / 2 + w * 0.3, top + h * 0.5, cx - w / 2 + w * 0.32, top);
    ctx.closePath(); ctx.fill();
    // Wide soft fold shadows, then hard warm fold highlights.
    ctx.strokeStyle = 'rgba(70,40,12,0.30)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let f = -2; f <= 2; f++) {
      ctx.beginPath();
      ctx.moveTo(cx + f * (w / 5), top + 4);
      ctx.quadraticCurveTo(cx + f * (w / 5) + (f > 0 ? 8 : -8), top + h * 0.55, cx + f * (w / 5), top + h - 4);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,248,220,0.85)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (let f = -1; f <= 1; f++) {
      ctx.beginPath();
      ctx.moveTo(cx + f * (w / 4) + 8, top + 6);
      ctx.quadraticCurveTo(cx + f * (w / 4) + 14, top + h * 0.5, cx + f * (w / 4) + 8, top + h - 6);
      ctx.stroke();
    }
    // Seams, kept faint so they never flatten the cloth.
    ctx.strokeStyle = 'rgba(90,60,25,0.28)'; ctx.lineWidth = 0.9;
    for (let sLine = 1; sLine <= 2; sLine++) {
      const sy = top + (h * sLine) / 3;
      ctx.beginPath(); ctx.moveTo(cx - w / 2 + 3, sy); ctx.quadraticCurveTo(cx, sy + 5, cx + w / 2 - 3, sy); ctx.stroke();
    }
    // Hot sunlit rim on the top edge and the sun (right) edge.
    ctx.strokeStyle = 'rgba(255,242,205,0.95)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - w / 2, top); ctx.lineTo(cx + w / 2, top); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + w / 2, top);
    ctx.quadraticCurveTo(cx + w / 2 + billow, top + h * 0.5, cx + w / 2 - 4, top + h);
    ctx.stroke();
    if (torn) {
      ctx.fillStyle = 'rgba(40,20,8,0.8)';
      ctx.beginPath(); ctx.ellipse(cx - 6, top + h * 0.55, 5, 8, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 12, top + h * 0.35, 4, 6, -0.3, 0, Math.PI * 2); ctx.fill();
    }
  };
  sailAt(-28, -88, 56, 62, 10);
  sailAt(30, -96, 60, 66, 12);
  // Jib: small triangle sail forward, same sun falloff.
  const jib = ctx.createLinearGradient(-98, -26, -28, -60);
  jib.addColorStop(0, sailDark); jib.addColorStop(0.55, sail); jib.addColorStop(1, '#fff3c8');
  ctx.fillStyle = jib;
  ctx.beginPath(); ctx.moveTo(-98, -14); ctx.lineTo(-30, -84); ctx.lineTo(-30, -40); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,242,205,0.8)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(-30, -84); ctx.lineTo(-30, -40); ctx.stroke();

  // Flag fluttering from the main mast, sunlit on its top edge.
  const flagGrad = ctx.createLinearGradient(30, -108, 52, -98);
  flagGrad.addColorStop(0, flag); flagGrad.addColorStop(1, '#ff7a5c');
  ctx.fillStyle = flagGrad;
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

// A small distant sail on the horizon: hull + two sails, hazy but shaded.
export function drawDistantSail(ctx, x, y, s, sailColor) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.globalAlpha = 0.9;
  const hg = ctx.createLinearGradient(0, -4, 0, 6);
  hg.addColorStop(0, '#5a3a1c'); hg.addColorStop(1, '#1c0f06');
  ctx.fillStyle = hg;
  ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(16, 0); ctx.lineTo(12, 5); ctx.lineTo(-12, 5); ctx.closePath(); ctx.fill();
  const g = ctx.createLinearGradient(-12, -26, 12, 0);
  g.addColorStop(0, sailColor); g.addColorStop(0.6, '#fff2cf'); g.addColorStop(1, '#ffd98a');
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
  // A few hard star-glints right under the sun.
  for (let i = 0; i < 14; i++) {
    const gx = sunX + (rng() - 0.5) * 120;
    const gy = seaTop + 6 + rng() * 90;
    ctx.fillStyle = 'rgba(255,240,190,0.9)';
    ctx.fillRect(gx, gy, 8 + rng() * 10, 1.6);
  }
}
