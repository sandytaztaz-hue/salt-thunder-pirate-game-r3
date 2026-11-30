// Refits and the shipyard: twelve refits that change real stats, six ship
// classes with speed, guns and tonnage. Buying is gold-gated and sticky.
import { REFITS, SHIP_CLASSES } from './config.js';
import { refitCount } from './state.js';

export function buyRefit(s, id) {
  const r = REFITS.find(x => x.id === id);
  if (!r || s.refitsOwned[id]) return false;
  if (s.gold < r.price) return false;
  s.gold -= r.price;
  s.refitsOwned[id] = true;
  if (id === 'oak') { s.maxHull += 40; s.hull += 40; }
  if (id === 'magazine') s.powder += 12;
  if (id === 'nets') s.cargoMax += 8;
  s.message = `${r.name} fitted — ${refitCount(s)} of 12 refits aboard.`;
  return true;
}

export function refitList(s) {
  return REFITS.map(r => ({ ...r, owned: !!s.refitsOwned[r.id] }));
}

export function shipClasses(s) {
  return SHIP_CLASSES.map(c => ({ ...c, yours: c.name === 'SLOOP' }));
}
