// SALT & THUNDER — game data: ports, goods, ships, refits, commissions, feats.
// Every number here is a real system the game uses; the title counts them.
export const TITLE = 'SALT & THUNDER — 6 ports, 4 goods, 6 ships, 12 refits, 6 commissions, 4 shot types, 20 feats, 3 save slots';
export const GOAL_GOLD = 800;
export const WORLD = { w: 1280, h: 480, seaTop: 108 };

export const PORTS = [
  { id: 'saltquay', name: 'SALTQUAY', x: 96, y: 300, home: true, sells: ['Sea Salt', 'Dark Rum'], buys: ['Powder Kegs'], note: 'CHEAP SALT & RUM HERE — SELL POWDER HIGH' },
  { id: 'reyes', name: 'FREEPORT REYES', x: 330, y: 96, sells: ['Dark Rum', 'Sea Salt'], buys: ['Sunken Relics'], note: 'OPEN TRADE — RELICS WANTED' },
  { id: 'meridian', name: 'PORT MERIDIAN', x: 620, y: 330, sells: ['Sunken Relics'], buys: ['Dark Rum'], note: "GORM'S WAKE — RELICS SURFACE HERE" },
  { id: 'casktown', name: 'CASKTOWN', x: 880, y: 110, sells: ['Powder Kegs'], buys: ['Sea Salt'], note: 'POWDER MILLS — KEGS CHEAP' },
  { id: 'gullrest', name: 'GULLREST', x: 1060, y: 300, sells: ['Dark Rum'], buys: ['Powder Kegs', 'Sea Salt'], note: 'TAVERN TALK — COMMISSIONS POSTED' },
  { id: 'treasure', name: 'TREASURE ISLE', x: 1180, y: 120, sells: [], buys: [], note: 'THE PRIZE — 800 GOLD TO CLAIM IT' },
];

export const GOODS = [
  { name: 'Sea Salt', base: 12, color: '#e8e0c8' },
  { name: 'Dark Rum', base: 18, color: '#c98a3a' },
  { name: 'Powder Kegs', base: 24, color: '#8a8f96' },
  { name: 'Sunken Relics', base: 40, color: '#7fd4c8' },
];

export const SHIP_CLASSES = [
  { name: 'CUTTER', speed: 12, guns: 4, tons: 14, price: 0, note: 'SWAP' },
  { name: 'SLOOP', speed: 13.5, guns: 6, tons: 32, price: 0, note: 'YOURS' },
  { name: 'LUGGER', speed: 14, guns: 4, tons: 24, price: 480, note: 'BUY 480' },
  { name: 'BRIG', speed: 12, guns: 8, tons: 40, price: 900, note: 'BUY 900' },
  { name: 'XEBEC', speed: 15, guns: 6, tons: 30, price: 760, note: 'BUY 760' },
  { name: 'GALLEON', speed: 11, guns: 10, tons: 46, price: 1400, note: 'BUY 1400' },
];

export const REFITS = [
  { id: 'copper', name: 'COPPER BOTTOM', price: 320, desc: '+10 PERCENT SPEED', sub: 'KEEPS THE WORMS OUT' },
  { id: 'nines', name: 'LONG NINES', price: 450, desc: '+18 PERCENT REACH', sub: 'RELOAD 12 PERCENT SLOWER' },
  { id: 'flint', name: 'FLINTLOCKS', price: 280, desc: '+20 PERCENT HIT CHANCE', sub: 'FLINTS COME DEAR' },
  { id: 'tackle', name: 'GUN TACKLES', price: 190, desc: 'RELOAD 15 PERCENT SOONER', sub: 'ROPE AND BLOCKS' },
  { id: 'canvas', name: 'STORM CANVAS', price: 260, desc: '+25 PERCENT STORM SPEED', sub: 'DOUBLE-STITCHED SAILCLOTH' },
  { id: 'oak', name: 'OAK HULL', price: 410, desc: '+40 MAX HULL', sub: 'IRON-BOUND PLANKS' },
  { id: 'magazine', name: 'POWDER MAGAZINE', price: 300, desc: '+12 POWDER, NO MISFIRES', sub: 'COPPER-LINED, DRY AS BONE' },
  { id: 'nest', name: "CROW'S NEST", price: 150, desc: 'SPOT SHIPS 30 PERCENT FARTHER', sub: 'A LOOKOUT ALOFT' },
  { id: 'compass', name: 'BRASS COMPASS', price: 120, desc: 'WIND SHOWN TRUE, +5 PERCENT TURN', sub: 'NEVER LIES, NEVER RUSTS' },
  { id: 'surgeon', name: "SURGEON'S KIT", price: 210, desc: 'CREW HEALS 2 PER MINUTE', sub: 'SAW, NEEDLE, RUM' },
  { id: 'nets', name: 'CARGO NETS', price: 140, desc: '+8 TONS CARGO ROOM', sub: 'LASH IT DOWN TIGHT' },
  { id: 'charms', name: 'TIDE CHARMS', price: 230, desc: 'TIDE SURGE COOLDOWN -20 PERCENT', sub: "MARA'S OWN BLESSING" },
];

export const COMMISSIONS = [
  { id: 'eel', name: 'SINK THE RED EEL', reward: 140, state: 'OPEN', days: 4 },
  { id: 'tide', name: 'SINK THE BLACK TIDE', reward: 220, state: 'OPEN', days: 6 },
  { id: 'rum', name: 'DELIVER 10 DARK RUM TO MERIDIAN', reward: 90, state: 'OPEN', days: 5 },
  { id: 'chart', name: 'CHART 15 SQUARES OF THE SEA', reward: 60, state: 'OPEN', days: 7 },
  { id: 'salvage', name: 'SALVAGE THE WRECK OF THE MERIDIAN', reward: 120, state: 'OPEN', days: 3 },
  { id: 'storm', name: 'OUTRUN THE STORM FRONT', reward: 100, state: 'OPEN', days: 2 },
];

export const FEATS = [
  'FIRST BLOOD', 'BROADSIDE ACE', 'PRIZE TAKER', 'STORM RIDER', 'GORM BANE',
  'TIDE CALLER', 'SHARPSHOOTER', 'RUM RUNNER', 'SALT KING', 'WRECK DIVER',
  'ISLE FINDER', 'FULL CANVAS', 'IRON HULL', 'GUN MASTER', 'CARTOGRAPHER',
  'NOTORIOUS', 'FEARLESS', 'TREASURE HUNTER', 'LEGEND OF THE SALT SEA', 'THUNDER ADMIRAL',
];

export const SHOT_TYPES = [
  { id: 'round', name: 'ROUND SHOT', dmg: 18, range: 1.0, note: 'HULL BREAKER' },
  { id: 'chain', name: 'CHAIN SHOT', dmg: 10, range: 0.85, note: 'SHREDS SAILS' },
  { id: 'grape', name: 'GRAPE SHOT', dmg: 8, range: 0.6, note: 'CLEARS THE DECK' },
  { id: 'glass', name: 'GLASS SHOT', dmg: 26, range: 1.15, note: 'LONG REACH, RARE' },
];

export const NOTORIETY = [
  { rank: 'TERROR OF THE SALT SEA', gold: 800 },
  { rank: 'DREAD OF THE ROADS', gold: 500 },
  { rank: 'INK CAPTAIN', gold: 300 },
  { rank: 'SEA WOLF', gold: 180 },
  { rank: 'CORSAIR', gold: 90 },
  { rank: 'RAIDER', gold: 40 },
  { rank: 'DECKHAND', gold: 0 },
];

export const OFFICERS = [
  { role: 'BOSUN', name: 'J. REEF' },
  { role: 'GUNNER', name: 'P. VOSS' },
  { role: 'NAVIGATOR', name: 'T. OAK' },
  { role: 'CARPENTER', name: 'E. MARSH' },
];

export const ENEMIES = [
  { id: 'eel', name: 'RED EEL', captain: "CAPT. BRINE 'THE EEL'", cls: 'SLOOP', sail: '#a41f24', hull: 120, speed: 11, guns: 6 },
  { id: 'tide', name: 'BLACK TIDE', captain: "CAPT. ORRO 'THE TIDE'", cls: 'GALLEON', sail: '#4a3a6e', hull: 200, speed: 9, guns: 10 },
  { id: 'gale', name: 'STORM GALE', captain: "CAPT. FENN 'THE GALE'", cls: 'SLOOP', sail: '#7a1f1f', hull: 110, speed: 12, guns: 6 },
];
