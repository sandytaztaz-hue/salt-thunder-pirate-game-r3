// Crew stations, cargo and trade: real numbers, prices that differ by port.
import { GOODS, PORTS } from './config.js';
import { priceAt } from './state.js';

export function stationEffect(s) {
  return {
    reload: Math.max(0.9, 1.9 - s.stations.gunners * 0.12),
    speed: 1 + s.stations.sailors * 0.02,
    repair: s.stations.carpenters * 1.0,
  };
}

export function buyGood(s, portId, good, n = 1) {
  const price = priceAt(s, portId, good);
  if (s.gold < price * n) return false;
  if (s.cargoTons + n > s.cargoMax) return false;
  s.gold -= price * n;
  s.cargo[good] = (s.cargo[good] || 0) + n;
  s.cargoTons += n;
  return true;
}

export function sellGood(s, portId, good, n = 1) {
  if ((s.cargo[good] || 0) < n) return false;
  const price = priceAt(s, portId, good);
  s.gold += price * n;
  s.cargo[good] -= n;
  s.cargoTons -= n;
  s.loot = s.gold;
  return true;
}

export function tradeTable(s, portId) {
  return GOODS.map(g => ({
    name: g.name, price: priceAt(s, portId, g.name),
    hold: s.cargo[g.name] || 0,
  }));
}

export function nearestPort(s) {
  let best = null, bd = 1e9;
  for (const p of PORTS) {
    const d = Math.hypot(p.x - s.player.x, p.y - s.player.y);
    if (d < bd) { bd = d; best = p; }
  }
  return bd < 90 ? best : null;
}

export function repairAtPort(s, gold) {
  const cost = Math.min(gold, Math.ceil((s.maxHull - s.hull) * 0.6));
  s.hull = Math.min(s.maxHull, s.hull + Math.floor(cost / 0.6));
  s.gold -= cost;
  return cost;
}
