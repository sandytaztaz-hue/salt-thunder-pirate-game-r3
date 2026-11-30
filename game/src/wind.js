// Sailing and wind: speed and turning depend on the point of sail.
// Beam reach is fastest; running dead downwind or pinching into the wind is slow.
export function windFactor(heading, windDir) {
  let d = Math.abs(((heading - windDir + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
  // d: 0 = into the wind, PI/2 = beam reach, PI = dead downwind.
  if (d < 0.5) return 0.25 + d * 0.6;          // in irons — slow
  if (d < 1.9) return 0.85 + (d - 0.5) * 0.25; // close to beam — fast
  return 1.05 - (d - 1.9) * 0.25;              // downwind — steady
}

export function pointOfSail(heading, windDir) {
  let d = Math.abs(((heading - windDir + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
  if (d < 0.5) return 'IN IRONS';
  if (d < 1.1) return 'CLOSE HAULED';
  if (d < 2.0) return 'BEAM REACH';
  if (d < 2.6) return 'BROAD REACH';
  return 'RUNNING';
}

export function sailTick(s, dt, input) {
  const turnRate = 0.9 * (s.refitsOwned.compass ? 1.05 : 1);
  if (input.left) s.heading -= turnRate * dt;
  if (input.right) s.heading += turnRate * dt;
  if (input.up) s.sailSet = 1;
  if (input.down) s.sailSet = 0;
  const base = 13.5 * (s.refitsOwned.copper ? 1.1 : 1) * (s.stormHere && s.refitsOwned.canvas ? 1.25 : 1);
  const target = s.sailSet === 1 ? base * windFactor(s.heading, s.windDir) : 0;
  s.speed += (target - s.speed) * Math.min(1, dt * 0.8);
  s.player.angle = s.heading;
  s.player.heel = 0.06 + Math.min(0.16, s.speed * 0.008);
  s.player.x += Math.cos(s.heading) * s.speed * dt * 6;
  s.player.y += Math.sin(s.heading) * s.speed * dt * 6;
  // Keep the Kestrel on the charted sea.
  s.player.x = Math.max(90, Math.min(1210, s.player.x));
  s.player.y = Math.max(150, Math.min(450, s.player.y));
  // Storm clock.
  if (!s.stormHere) {
    s.stormIn -= dt;
    if (s.stormIn <= 0) {
      s.stormHere = true;
      s.message = 'THE STORM IS HERE — Gorm rises off the starboard bow!';
      s.footer = 'The storm breaks — Gorm rises off the starboard bow!';
    }
  }
  // Tide surge cooldown.
  if (s.surgeCd > 0) {
    s.surgeCd -= dt;
    if (s.surgeCd <= 0) s.surgeReady = true;
  }
  if (s.reload > 0) s.reload -= dt;
  s.time += dt;
}

export function tideSurge(s) {
  if (!s.surgeReady || s.mode !== 'sail') return false;
  s.surgeReady = false;
  s.surgeCd = 24 * (s.refitsOwned.charms ? 0.8 : 1);
  s.speed = Math.min(22, s.speed + 7);
  for (const e of s.enemies) {
    if (e.sunk) continue;
    const d = Math.hypot(e.x - s.player.x, e.y - s.player.y);
    if (d < 320) {
      e.hull -= 12;
      e.x += (e.x - s.player.x) * 0.25;
      e.y += (e.y - s.player.y) * 0.25;
      if (e.hull <= 0 && !e.crippled) e.crippled = true;
    }
  }
  s.message = 'TIDE SURGE! The sea itself lifts the Kestrel and shoves the enemy aside.';
  s.events.push({ kind: 'hit', x: s.player.x, y: s.player.y - 60, text: 'TIDE SURGE!', t: 0 });
  return true;
}
