// Music and sound, synthesized with WebAudio — no audio files, no network.
// A slow sea-shanty loop (D minor) plus cannon booms, splashes and coin chimes.
let ac = null, musicOn = true, sfxOn = true, musicTimer = null;

const SHANTY = [ // [midi note, beats]
  [62, 1], [65, 1], [69, 1], [69, 1], [67, 0.5], [65, 0.5], [62, 1], [57, 1],
  [62, 1], [65, 1], [69, 1], [72, 1], [71, 0.5], [69, 0.5], [67, 1], [65, 1],
  [69, 1], [67, 1], [65, 1], [62, 1], [60, 1], [62, 1], [65, 2], [57, 2],
];
const midi = m => 440 * Math.pow(2, (m - 69) / 12);

export function ensureAudio() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { ac = null; } }
  if (ac && ac.state === 'suspended') ac.resume();
  return ac;
}

function note(m, t, dur, type = 'triangle', vol = 0.12) {
  if (!ac || !musicOn) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = midi(m);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ac.destination);
  o.start(t); o.stop(t + dur + 0.05);
}

export function startMusic() {
  ensureAudio();
  if (!ac || musicTimer) return;
  let step = 0, next = ac.currentTime + 0.1;
  const beat = 0.42;
  musicTimer = setInterval(() => {
    if (!musicOn || !ac) return;
    while (next < ac.currentTime + 0.4) {
      const [m, b] = SHANTY[step % SHANTY.length];
      note(m, next, b * beat * 0.95);
      if (step % 4 === 0) note(m - 12, next, b * beat, 'sine', 0.07); // low drone
      next += b * beat;
      step++;
    }
  }, 120);
}

export function toggleMusic() { musicOn = !musicOn; return musicOn; }
export function toggleSfx() { sfxOn = !sfxOn; return sfxOn; }

export function sfx(kind) {
  ensureAudio();
  if (!ac || !sfxOn) return;
  const t = ac.currentTime;
  if (kind === 'cannon') {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(28, t + 0.35);
    g.gain.setValueAtTime(0.3, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.45);
  } else if (kind === 'splash') {
    const buf = ac.createBuffer(1, 8000, 8000);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = ac.createBufferSource(); src.buffer = buf;
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
    const g = ac.createGain(); g.gain.value = 0.25;
    src.connect(f).connect(g).connect(ac.destination); src.start(t);
  } else if (kind === 'coin') {
    note(88, t, 0.12, 'sine', 0.15); note(93, t + 0.09, 0.18, 'sine', 0.15);
  } else if (kind === 'surge') {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(60, t);
    o.frequency.exponentialRampToValueAtTime(240, t + 0.6);
    g.gain.setValueAtTime(0.2, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.75);
  }
}
