// SALT & THUNDER — main loop, win/lose, and the staged screenshot scenes.
// Live play: helm with A/D, sails with W/S, mouse aims the cannon arc, click
// fires, Q calls a Tide Surge, M opens the chart, E docks at a port, B boards
// a crippled prize. Staged shots (?shot=cover|boarding|storm|port) render one
// deterministic frame of the game's own code, so the screenshots are real.
import { createState } from './state.js';
import { createInput, attachInput, endFrame } from './input.js';
import { sailTick, tideSurge } from './wind.js';
import { enemiesTick, tryBoard } from './enemies.js';
import { fire, ballsTick } from './cannons.js';
import { gormTick } from './gorm.js';
import { drawScene } from './render.js';
import { nearestPort, buyGood } from './crew.js';
import { buyRefit } from './refits.js';
import { REFITS } from './config.js';
import { saveSlot, loadSlot } from './saves.js';
import { startMusic, toggleMusic, sfx } from './audio.js';
import { awardFeat } from './feats.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = parseInt(params.get('seed') || '7', 10);

const s = createState(seed);
s.soundOn = true;
const input = createInput();
s.mouse = input.mouse;

function stageShot() {
  s.shot = shot;
  const eel = s.enemies[0], tide = s.enemies[1], gale = s.enemies[2];
  if (shot === 'cover') {
    s.gold = 512; s.loot = 512; s.stormIn = 161; s.hull = 133;
    s.player.x = 640; s.player.y = 305; s.player.angle = -0.3; s.speed = 13.5;
    eel.x = 310; eel.y = 245; eel.angle = 0.35; eel.hull = 102;
    tide.x = 880; tide.y = 222; tide.angle = -2.7; tide.hull = 186;
    gale.x = 1350; gale.y = 258; gale.angle = 2.8; gale.hull = 110;
    s.wreck.x = 390; s.wreck.y = 350;
    input.mouse.x = 310; input.mouse.y = 239;
    s.balls.push({ x: 470, y: 250, sx: 640, sy: 299, tx: 310, ty: 239, cx: 475, cy: 226, t: 0.45, flight: 0.7, from: 'player', dmg: 18, shot: 'round' });
    s.balls.push({ x: 520, y: 262, sx: 640, sy: 299, tx: 310, ty: 239, cx: 475, cy: 226, t: 0.3, flight: 0.7, from: 'player', dmg: 18, shot: 'round' });
    s.events.push({ kind: 'hit', x: 185, y: 295, text: 'HIT! −18 HULL', t: 0.4 });
    s.message = 'Full canvas raised — red sails sighted off Treasure Isle!';
    s.footer = 'Full canvas set — the Red Eel is closing on our beam.';
  } else if (shot === 'boarding') {
    s.gold = 652; s.loot = 652; s.sunk = 1; s.prizes = 1; s.hull = 128; s.stormIn = 132;
    s.player.x = 545; s.player.y = 292; s.player.angle = -0.2; s.speed = 9.0;
    eel.x = 700; eel.y = 288; eel.angle = 0.1; eel.hull = 0; eel.crippled = true;
    tide.x = 880; tide.y = 212; tide.angle = -2.7; tide.hull = 190;
    gale.x = 300; gale.y = 265; gale.angle = 0.5; gale.hull = 108;
    s.wreck.x = 390; s.wreck.y = 350;
    input.mouse.x = 700; input.mouse.y = 280;
    s.events.push({ kind: 'hit', x: 455, y: 215, text: '+140 GOLD', t: 0.3 });
    s.message = 'BOARDING! Prize crew over the rail — +140 GOLD from the RED EEL.';
    s.footer = 'Grapples away — prize crew over the rail!';
    s.commissions[0].state = 'DONE';
  } else if (shot === 'storm') {
    s.gold = 512; s.loot = 512; s.stormHere = true; s.stormIn = 0; s.hull = 104;
    s.gorm.rising = true; s.gorm.depth = 12; s.gorm.slamIn = 3; s.gorm.x = 830; s.gorm.y = 345;
    s.player.x = 545; s.player.y = 300; s.player.angle = -0.5; s.player.heel = 0.16; s.speed = 12.0;
    eel.x = 320; eel.y = 250; eel.angle = 2.9; eel.hull = 88;
    tide.x = 340; tide.y = 348; tide.angle = 0.3; tide.hull = 170;
    gale.x = 1350; gale.y = 252; gale.angle = -2.9; gale.hull = 96;
    s.wreck.x = 500; s.wreck.y = 385;
    input.mouse.x = 830; input.mouse.y = 265;
    s.balls.push({ x: 700, y: 240, sx: 545, sy: 294, tx: 830, ty: 265, cx: 687, cy: 210, t: 0.5, flight: 0.7, from: 'player', dmg: 18, shot: 'round' });
    s.message = 'GORM THE TIDEBREAKER RISES — brace for the slam!';
    s.footer = 'The storm breaks — Gorm rises off the starboard bow!';
  } else if (shot === 'port') {
    s.mode = 'port';
    s.gold = 512;
  }
}

function restart() {
  const fresh = createState(seed);
  Object.keys(fresh).forEach(k => { s[k] = fresh[k]; });
  s.soundOn = true;
  s.mouse = input.mouse;
}

attachInput(input, canvas, {
  KeyM: () => { if (s.mode === 'sail') s.mode = 'chart'; else if (s.mode === 'chart') s.mode = 'sail'; },
  KeyQ: () => { if (tideSurge(s)) sfx('surge'); },
  KeyB: () => { if (tryBoard(s)) sfx('coin'); },
  KeyE: () => {
    if (s.mode === 'sail') {
      const p = nearestPort(s);
      if (p) { s.mode = 'port'; s.docked = p.id; s.message = `Docked at ${p.name} — market open, refits ready.`; }
    } else if (s.mode === 'port') { s.mode = 'sail'; }
  },
  Enter: () => { if (s.mode === 'port') s.mode = 'sail'; },
  Escape: () => { if (s.mode === 'chart' || s.mode === 'port') s.mode = 'sail'; },
  KeyP: () => { s.paused = !s.paused; },
  KeyR: () => { if (s.mode === 'won' || s.mode === 'lost') restart(); },
  Digit1: () => { s.shotType = 0; },
  Digit2: () => { s.shotType = 1; },
  Digit3: () => { s.shotType = 2; },
  Digit4: () => { s.shotType = 3; },
  Digit5: () => { saveSlot(s, 0); s.message = 'Voyage saved — slot 1.'; },
  Digit6: () => { saveSlot(s, 1); s.message = 'Voyage saved — slot 2.'; },
  Digit7: () => { saveSlot(s, 2); s.message = 'Voyage saved — slot 3.'; },
  Digit8: () => { if (loadSlot(s, 0)) s.message = 'Voyage loaded — slot 1.'; },
  KeyT: () => { const on = toggleMusic(); s.soundOn = on; },
  click: (mx, my) => {
    startMusic();
    if (s.mode === 'port') {
      // Refit rows: left column, one row per refit — click FIT to buy it.
      if (mx >= 8 && mx <= 304 && my >= 92 && my <= 398) {
        const i = Math.floor((my - 100) / 24);
        if (i >= 0 && i < 12 && buyRefit(s, REFITS[i].id)) sfx('coin');
      }
      // Bottom nav: SET SAIL button.
      if (mx >= 958 && mx <= 1272 && my >= 410 && my <= 444) s.mode = 'sail';
      return;
    }
    if (s.mode === 'sail' && !s.paused) {
      if (fire(s)) sfx('cannon');
    }
  },
});

if (shot) {
  stageShot();
  // Deterministic single frame: draw now and once more on the next frame.
  drawScene(ctx, s, 1.2);
  requestAnimationFrame(() => drawScene(ctx, s, 1.2));
  document.title = `SALT & THUNDER — ${shot}`;
} else {
  document.title = 'SALT & THUNDER — a pirate game';
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!s.paused && s.mode === 'sail') {
      sailTick(s, dt, input);
      enemiesTick(s, dt);
      ballsTick(s, dt);
      gormTick(s.gorm, dt, s.stormHere);
      // Win: 800 gold and the Kestrel reaches Treasure Isle (top right).
      if (s.gold >= 800 && s.player.x > 1120 && s.player.y < 175) {
        s.mode = 'won';
        awardFeat(s, 'TREASURE HUNTER');
      }
      if (s.hull <= 0 || s.crew <= 0) s.mode = 'lost';
      // Feats by play.
      if (s.sunk >= 1) awardFeat(s, 'FIRST BLOOD');
    }
    drawScene(ctx, s, now / 1000);
    endFrame(input);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  // Start the shanty on the first gesture.
  window.addEventListener('keydown', () => startMusic(), { once: true });
  window.addEventListener('mousedown', () => startMusic(), { once: true });
}
