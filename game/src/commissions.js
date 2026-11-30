// Commissions and notoriety: six posted jobs with states and days left, and a
// ladder the player's gold climbs — Deckhand up to Terror of the Salt Sea.
import { NOTORIETY } from './config.js';
import { roundRect } from './ships.js';

export function commissionDone(s, id, reward) {
  const c = s.commissions.find(x => x.id === id);
  if (!c || c.state === 'DONE') return false;
  c.state = 'DONE';
  s.gold += reward;
  s.loot = s.gold;
  s.message = `COMMISSION DONE — ${c.name} · +${reward} GOLD`;
  return true;
}

export function drawCommissions(ctx, s, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,16,28,0.9)';
  roundRect(ctx, x, y, w, h, 5); ctx.fill();
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 1.2;
  roundRect(ctx, x, y, w, h, 5); ctx.stroke();
  ctx.fillStyle = '#f5e9c8'; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('COMMISSIONS — 6 POSTED', x + 8, y + 15);
  ctx.font = '10px Georgia, serif';
  s.commissions.forEach((c, i) => {
    const cy = y + 30 + i * 15;
    ctx.fillStyle = c.state === 'DONE' ? '#7fd4c8' : '#f5e9c8';
    ctx.fillText(`${c.state === 'DONE' ? '✓' : '○'} ${c.name}`, x + 8, cy);
    ctx.fillStyle = '#ffd977'; ctx.textAlign = 'right';
    ctx.fillText(`${c.reward}g · ${c.days}d`, x + w - 8, cy);
    ctx.textAlign = 'left';
  });
  ctx.restore();
}

export function drawNotoriety(ctx, s, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,16,28,0.9)';
  roundRect(ctx, x, y, w, h, 5); ctx.fill();
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 1.2;
  roundRect(ctx, x, y, w, h, 5); ctx.stroke();
  ctx.fillStyle = '#f5e9c8'; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('NOTORIETY LADDER', x + 8, y + 15);
  ctx.font = '10px Georgia, serif';
  const ranks = [...NOTORIETY].reverse();
  ranks.forEach((r, i) => {
    const ry = y + 30 + i * 14;
    const active = s.gold >= r.gold && (i === 0 || s.gold < ranks[i - 1].gold);
    ctx.fillStyle = active ? '#ffd977' : 'rgba(245,233,200,0.55)';
    ctx.fillText(r.rank, x + 8, ry);
    ctx.textAlign = 'right'; ctx.fillText(String(r.gold), x + w - 8, ry); ctx.textAlign = 'left';
  });
  ctx.restore();
}
