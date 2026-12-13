// Procedural WebAudio: soft glasshouse ambience (slow plucked notes over a
// low pad) and tactile card/combat cues. No audio files, starts on the
// first user gesture, toggled with the 0 key or the speaker button.

let ctx = null;
let master = null;
let ambienceTimer = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  startAmbience();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.16, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noise(dur, gain = 0.12, freq = 900, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start(t0);
}

const SCALE = [261.6, 311.1, 349.2, 392, 466.2, 523.3, 622.3];
function startAmbience() {
  // A slow, wandering music-box line in C minor pentatonic.
  let step = 0;
  const pluck = () => {
    if (!ctx) return;
    const note = SCALE[Math.floor(Math.random() * SCALE.length)] * (Math.random() < 0.25 ? 2 : 1);
    tone(note, 1.6, 'triangle', 0.045);
    if (step % 4 === 0) tone(130.8, 3.4, 'sine', 0.05);
    step += 1;
    ambienceTimer = setTimeout(pluck, 1400 + Math.random() * 2200);
  };
  ambienceTimer = setTimeout(pluck, 600);
}

export function playCue(name, muted) {
  if (muted || !ctx) return;
  switch (name) {
    case 'card': noise(0.09, 0.10, 2400); tone(660, 0.09, 'triangle', 0.05); break;
    case 'slash': noise(0.16, 0.16, 3200); tone(880, 0.14, 'sawtooth', 0.04, 220); break;
    case 'hit': tone(160, 0.14, 'square', 0.10, 70); noise(0.08, 0.10, 700); break;
    case 'kill': tone(523, 0.3, 'triangle', 0.12); tone(784, 0.42, 'triangle', 0.10, null, 0.09); noise(0.3, 0.06, 1800); break;
    case 'block': tone(340, 0.16, 'sine', 0.12, 520); noise(0.06, 0.05, 1400); break;
    case 'hurt': tone(220, 0.22, 'sawtooth', 0.09, 110); break;
    case 'heal': tone(523, 0.35, 'sine', 0.09); tone(659, 0.4, 'sine', 0.08, null, 0.1); break;
    case 'coin': tone(1180, 0.1, 'square', 0.05); tone(1560, 0.16, 'square', 0.045, null, 0.06); break;
    case 'relic': [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.4, 'triangle', 0.09, null, i * 0.09)); break;
    case 'potion': tone(440, 0.2, 'sine', 0.1, 880); break;
    case 'endturn': tone(392, 0.16, 'triangle', 0.08); tone(311, 0.2, 'triangle', 0.07, null, 0.08); break;
    case 'buff': tone(300, 0.3, 'sawtooth', 0.05, 620); break;
    case 'hex': tone(700, 0.35, 'sine', 0.08, 240); break;
    case 'charge': tone(90, 0.5, 'sawtooth', 0.08, 180); break;
    case 'room': tone(466, 0.25, 'triangle', 0.07); break;
    case 'event': tone(587, 0.3, 'triangle', 0.08); tone(880, 0.35, 'triangle', 0.06, null, 0.12); break;
    case 'win': [392, 523, 659, 784].forEach((f, i) => tone(f, 0.45, 'triangle', 0.1, null, i * 0.11)); break;
    case 'victory': [261, 392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.7, 'triangle', 0.11, null, i * 0.14)); break;
    case 'death': tone(311, 1.1, 'triangle', 0.12, 98); break;
    default: break;
  }
}

export function setMuted(muted) {
  if (master) master.gain.value = muted ? 0 : 0.5;
}
