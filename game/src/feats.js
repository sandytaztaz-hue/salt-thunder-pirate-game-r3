// Feats and the per-leg score graph: twenty feats, each earned by play, and a
// voyage score that climbs leg by leg from Saltquay to Treasure Isle.
import { roundRect } from './ships.js';

export function awardFeat(s, name) {
  const f = s.feats.find(x => x.name === name);
  if (f && !f.got) {
    f.got = true;
    s.message = `FEAT EARNED — ${name}!`;
    return true;
  }
  return false;
}

export function featsGot(s) { return s.feats.filter(f => f.got).length; }

export function scoreNow(s) {
  return s.gold + s.sunk * 60 + s.prizes * 40 + featsGot(s) * 15 + s.charted * 2;
}

export function drawScoreGraph(ctx, s, x, y, w, h) {
  const legs = [...s.scoreLegs, scoreNow(s)];
  const max = Math.max(...legs, 100);
  ctx.save();
  ctx.fillStyle = 'rgba(8,16,28,0.9)';
  roundRect(ctx, x, y, w, h, 5); ctx.fill();
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 1.2;
  roundRect(ctx, x, y, w, h, 5); ctx.stroke();
  ctx.fillStyle = '#f5e9c8'; ctx.font = 'bold 10px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('SCORE BY LEG — SALTQUAY TO TREASURE ISLE', x + 8, y + 14);
  ctx.fillStyle = '#ffd977'; ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(String(scoreNow(s)), x + w - 44, y + 14);
  const gx = x + 10, gy = y + 20, gw = w - 20, gh = h - 30;
  ctx.strokeStyle = 'rgba(180,200,210,0.25)'; ctx.lineWidth = 1;
  for (let i = 0; i <= 3; i++) {
    ctx.beginPath(); ctx.moveTo(gx, gy + (gh * i) / 3); ctx.lineTo(gx + gw, gy + (gh * i) / 3); ctx.stroke();
  }
  ctx.strokeStyle = '#7fd4c8'; ctx.lineWidth = 2;
  ctx.beginPath();
  legs.forEach((v, i) => {
    const px = gx + (gw * i) / (legs.length - 1);
    const py = gy + gh - (v / max) * gh;
    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  });
  ctx.stroke();
  ctx.fillStyle = '#ffd977';
  legs.forEach((v, i) => {
    const px = gx + (gw * i) / (legs.length - 1);
    const py = gy + gh - (v / max) * gh;
    ctx.beginPath(); ctx.arc(px, py, 2.4, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
}

export function drawFeatsPanel(ctx, s, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,16,28,0.9)';
  roundRect(ctx, x, y, w, h, 5); ctx.fill();
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 1.2;
  roundRect(ctx, x, y, w, h, 5); ctx.stroke();
  ctx.fillStyle = '#f5e9c8'; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText(`FEATS — ${featsGot(s)} OF 20`, x + 8, y + 15);
  ctx.font = '10px Georgia, serif';
  s.feats.slice(0, 10).forEach((f, i) => {
    const fy = y + 30 + i * 13;
    ctx.fillStyle = f.got ? '#ffd977' : 'rgba(245,233,200,0.45)';
    ctx.fillText((f.got ? '★ ' : '○ ') + f.name, x + 8, fy);
  });
  ctx.restore();
}
