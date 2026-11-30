// Game state: one plain object the whole game reads and writes. No DOM in here.
import { PORTS, GOODS, REFITS, COMMISSIONS, FEATS, SHOT_TYPES, ENEMIES, GOAL_GOLD } from './config.js';

export function createState(seed = 7) {
  const s = {
    seed,
    time: 0,           // seconds of voyage
    day: 4, bells: 7,
    mode: 'sail',      // sail | port | chart | won | lost
    paused: false,
    gold: 512,
    hull: 133, maxHull: 160,
    crew: 13, maxCrew: 14,
    powder: 24, balls: 40,
    speed: 13.5, heading: -0.35, sailSet: 1, // 0 furled, 1 full canvas
    windDir: 0.9, windKts: 15,   // radians, knots
    stormIn: 161,      // seconds until the storm front arrives
    stormHere: false,
    loot: 512, sunk: 0, prizes: 0,
    surgeReady: true, surgeCd: 0,
    reload: 0, reloadMax: 1.9,
    shotType: 0,       // index into SHOT_TYPES
    message: 'Full canvas raised — red sails sighted off Treasure Isle!',
    footer: 'Full canvas set — the Red Eel is closing on our beam.',
    player: { x: 640, y: 300, angle: -0.35, heel: 0.10, speed: 13.5 },
    enemies: ENEMIES.map((e, i) => ({
      ...e, x: [300, 930, 1130][i], y: [215, 200, 250][i],
      angle: [0.4, -2.6, 2.8][i], hull: e.hull, maxHull: e.hull,
      fireCd: 2 + i * 1.3, closing: true, crippled: false, sunk: false,
    })),
    balls: [],         // {x,y,vx,vy,from,arc,life}
    gorm: { depth: 42, rising: false, slamIn: 0, x: 880, y: 330, state: 'DEEP' },
    whirlpool: { x: 560, y: 170, r: 34 },
    reef: { x: 640, y: 380, w: 150, h: 26 },
    wreck: { x: 330, y: 200 },
    cargo: { 'Sea Salt': 6, 'Dark Rum': 5, 'Powder Kegs': 7, 'Sunken Relics': 2 },
    cargoTons: 20, cargoMax: 32,
    stations: { gunners: 5, sailors: 5, carpenters: 2 },
    prices: {},        // portId -> {good: price}
    refitsOwned: { copper: true, nines: true },
    commissions: COMMISSIONS.map(c => ({ ...c })),
    feats: FEATS.map((name, i) => ({ name, got: i < 2 })),
    scoreLegs: [12, 34, 58, 71, 90, 112, 140, 168, 205, 244, 288, 330],
    charted: 15, chartMax: 64,
    notoriety: 90,
    docked: null,      // port id when in port
    boarded: null,     // enemy id being boarded
    salvage: 120,
    gulls: [], clouds: [], glitter: [],
    events: [],
  };
  // Prices differ by port: the home port sells at the listed base price;
  // other ports discount what they sell and pay a premium for what they buy.
  for (const p of PORTS) {
    s.prices[p.id] = {};
    for (const g of GOODS) {
      let price = g.base;
      if (!p.home) {
        if (p.sells.includes(g.name)) price = Math.round(g.base * 0.85);
        if (p.buys.includes(g.name)) price = Math.round(g.base * 1.45);
      }
      s.prices[p.id][g.name] = price;
    }
  }
  return s;
}

export function priceAt(s, portId, good) { return s.prices[portId][good]; }
export function cargoValue(s) {
  return GOODS.reduce((sum, g) => sum + (s.cargo[g.name] || 0) * priceAt(s, 'saltquay', g.name), 0);
}
export function notorietyRank(s) {
  const ranks = ['DECKHAND', 'RAIDER', 'CORSAIR', 'SEA WOLF', 'INK CAPTAIN', 'DREAD OF THE ROADS', 'TERROR OF THE SALT SEA'];
  const cuts = [0, 40, 90, 180, 300, 500, 800];
  let r = 0;
  for (let i = 0; i < cuts.length; i++) if (s.gold >= cuts[i]) r = i;
  return ranks[r];
}
export function refitCount(s) { return Object.keys(s.refitsOwned).filter(k => s.refitsOwned[k]).length; }
export function won(s) { return s.gold >= GOAL_GOLD && s.player.x > 1120 && s.player.y < 170; }
