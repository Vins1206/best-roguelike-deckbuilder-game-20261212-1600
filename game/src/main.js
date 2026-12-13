// Glassgarden — Deck of the Drowned Moon.
// A complete roguelike deckbuilder: climb a branching map of rooms, spend
// energy on a hand of cards, read enemy intents before they land, draft
// new cards and relics after every fight, and kill the Drowned Moon in
// the dome. Static files, no network, keyboard + mouse.

import { VIEW } from './config.js';
import { seedFromQuery } from './random.js';
import { newGame } from './state.js';
import { render } from './render.js';
import { canvasPoint, handleClick, handleKey } from './input.js';
import { stageShot } from './shots.js';
import { ensureAudio, playCue, setMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const G = newGame(seedFromQuery(location.search));

if (params.get('shot')) stageShot(G, params.get('shot'));

function fitCanvas() {
  const scale = Math.min(innerWidth / VIEW.width, innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
addEventListener('resize', fitCanvas);
fitCanvas();

canvas.addEventListener('pointermove', (event) => {
  G.hover = canvasPoint(canvas, event);
});
canvas.addEventListener('pointerleave', () => { G.hover = null; });
canvas.addEventListener('pointerdown', (event) => {
  ensureAudio();
  G.hover = canvasPoint(canvas, event);
  handleClick(G, G.hover);
});
canvas.addEventListener('wheel', (event) => {
  if (G.overlay === 'deck' || G.overlay === 'choose') {
    event.preventDefault();
    G.deckScroll = Math.max(0, (G.deckScroll || 0) + (event.deltaY > 0 ? 1 : -1));
  }
}, { passive: false });

addEventListener('keydown', (event) => {
  ensureAudio();
  if (event.key === 'Tab' || event.key === ' ') event.preventDefault();
  if (event.key.toLowerCase() === 'f') {
    // Fullscreen keeps the 1280x720 stage crisp on a desktop monitor.
    if (document.fullscreenElement) document.exitFullscreen();
    else canvas.requestFullscreen?.();
    return;
  }
  handleKey(G, event.key);
});

// Keep the run seed in the address bar so a garden can be shared or replayed.
if (!params.get('seed') && !params.get('shot')) {
  const url = new URL(location.href);
  url.searchParams.set('seed', G.seed.toString(36));
  history.replaceState(null, '', url);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  G.time += G.shotMode ? dt * 0.12 : dt;
  G.shake = Math.max(0, G.shake - dt * 26);

  for (const p of G.particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 190 * dt;
  }
  G.particles = G.particles.filter((p) => p.age < p.life);

  if (G.combat) {
    for (const f of G.combat.floaters) if (!G.shotMode) f.age += dt;
    G.combat.floaters = G.combat.floaters.filter((f) => f.age < f.life);
    for (const enemy of G.combat.enemies) {
      enemy.flash = Math.max(0, enemy.flash - dt * 3.2);
      enemy.lunge = Math.max(0, enemy.lunge - dt * 2.4);
    }
  }

  while (G.events.length) {
    const cue = G.events.shift();
    if (cue === 'mute') setMuted(G.muted);
    else playCue(cue, G.muted);
  }

  render(ctx, G);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
