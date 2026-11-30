// Save slots: three slots in localStorage, each holding the voyage numbers
// that matter — gold, hull, crew, cargo, refits, commissions, feats, position.
const KEY = 'salt-thunder-saves-v1';

export function loadSlots() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch { return []; }
}

export function saveSlot(s, slot) {
  const slots = loadSlots();
  slots[slot] = {
    when: Date.now(), day: s.day, gold: s.gold, hull: s.hull, crew: s.crew,
    cargo: s.cargo, refitsOwned: s.refitsOwned, sunk: s.sunk, prizes: s.prizes,
    feats: s.feats.filter(f => f.got).map(f => f.name),
    x: Math.round(s.player.x), y: Math.round(s.player.y),
  };
  try { localStorage.setItem(KEY, JSON.stringify(slots)); } catch { /* private mode */ }
  return true;
}

export function loadSlot(s, slot) {
  const slots = loadSlots();
  const d = slots[slot];
  if (!d) return false;
  s.day = d.day; s.gold = d.gold; s.loot = d.gold; s.hull = d.hull; s.crew = d.crew;
  s.cargo = d.cargo; s.refitsOwned = d.refitsOwned; s.sunk = d.sunk; s.prizes = d.prizes;
  s.player.x = d.x; s.player.y = d.y;
  for (const f of s.feats) f.got = d.feats.includes(f.name);
  s.message = `Voyage loaded — day ${d.day}, ${d.gold} gold in the chest.`;
  return true;
}
