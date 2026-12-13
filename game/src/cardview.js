// Card faces and small painted icons: rarity frames, cost orbs, procedural
// art windows and legible rules text — a card must read at a glance, even
// shrunk into a contact sheet.

import { FONT, PALETTE, RARITY, TYPE_STYLE } from './config.js';
import { cardDef, cardText } from './cards.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}

function artMotif(ctx, art, cx, cy, s, hue) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = 'round';
  const light = `hsl(${hue} 90% 82%)`;
  const mid = `hsl(${hue} 75% 58%)`;
  const dark = `hsl(${hue} 60% 30%)`;
  switch (art) {
    case 'slash': case 'shard': {
      for (const off of [-0.5, 0, 0.5]) {
        ctx.strokeStyle = off === 0 ? '#ffffff' : light;
        ctx.lineWidth = s * 0.14;
        ctx.beginPath();
        ctx.arc(off * s * 0.7, -s * 0.9, s * 1.25, Math.PI * 0.25, Math.PI * 0.72);
        ctx.stroke();
      }
      break;
    }
    case 'shield': case 'mirror': {
      ctx.scale(1.28, 1);
      ctx.fillStyle = mid;
      ctx.beginPath();
      ctx.moveTo(0, -s); ctx.quadraticCurveTo(s * 0.85, -s * 0.8, s * 0.8, -s * 0.1);
      ctx.quadraticCurveTo(s * 0.75, s * 0.7, 0, s);
      ctx.quadraticCurveTo(-s * 0.75, s * 0.7, -s * 0.8, -s * 0.1);
      ctx.quadraticCurveTo(-s * 0.85, -s * 0.8, 0, -s);
      ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = s * 0.09; ctx.stroke();
      ctx.fillStyle = light;
      ctx.beginPath(); ctx.ellipse(-s * 0.25, -s * 0.3, s * 0.22, s * 0.45, 0.4, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'lantern': case 'firefly': {
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 1.5);
      g.addColorStop(0, 'rgba(255,230,160,.95)'); g.addColorStop(1, 'rgba(255,170,60,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, s * 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3a2a18'; rr(ctx, -s * 0.42, -s * 0.62, s * 0.84, s * 1.24, s * 0.16); ctx.fill();
      ctx.fillStyle = '#ffe9a8'; rr(ctx, -s * 0.28, -s * 0.44, s * 0.56, s * 0.88, s * 0.12); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, s * 0.2, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'moth': {
      for (const side of [-1, 1]) {
        ctx.fillStyle = mid;
        ctx.beginPath();
        ctx.moveTo(side * s * 0.1, -s * 0.3);
        ctx.quadraticCurveTo(side * s * 1.25, -s * 1.05, side * s * 1.1, -s * 0.1);
        ctx.quadraticCurveTo(side * s * 0.6, s * 0.25, side * s * 0.1, s * 0.15);
        ctx.fill();
        ctx.fillStyle = light;
        ctx.beginPath(); ctx.arc(side * s * 0.68, -s * 0.42, s * 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = dark;
        ctx.beginPath(); ctx.arc(side * s * 0.68, -s * 0.42, s * 0.09, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = dark;
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.2, s * 0.72, 0, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'crescent': case 'eclipse': {
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.arc(0, 0, s * 0.82, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `hsl(${hue} 55% 24%)`;
      ctx.beginPath(); ctx.arc(s * (art === 'eclipse' ? 0.18 : 0.42), -s * 0.22, s * 0.72, 0, Math.PI * 2); ctx.fill();
      if (art === 'eclipse') {
        ctx.strokeStyle = '#ffb37a'; ctx.lineWidth = s * 0.1;
        ctx.beginPath(); ctx.arc(0, 0, s * 0.92, 0, Math.PI * 2); ctx.stroke();
      }
      break;
    }
    case 'sun': case 'star': {
      ctx.fillStyle = '#ffd98a';
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const r = i % 2 ? s * 0.45 : s * 1.05;
        const px = Math.cos(a) * r, py = Math.sin(a) * r;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath(); ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'bloom': case 'pollen': {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.fillStyle = i % 2 ? mid : light;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.55, s * 0.42, s * 0.26, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffe08a';
      ctx.beginPath(); ctx.arc(0, 0, s * 0.34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = dark;
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(Math.cos(i * 2.4) * s * 0.16, Math.sin(i * 2.4) * s * 0.16, s * 0.055, 0, Math.PI * 2); ctx.fill(); }
      break;
    }
    case 'thorn': case 'snare': case 'root': case 'bark': case 'tree': {
      ctx.strokeStyle = dark; ctx.lineWidth = s * 0.22;
      ctx.beginPath(); ctx.moveTo(0, s); ctx.quadraticCurveTo(-s * 0.3, 0, s * 0.15, -s * 0.85); ctx.stroke();
      ctx.lineWidth = s * 0.12;
      ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 0.1); ctx.quadraticCurveTo(-s * 0.8, -s * 0.35, -s * 0.95, -s * 0.85); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s * 0.05, -s * 0.45); ctx.quadraticCurveTo(s * 0.75, -s * 0.6, s * 0.9, -s * 1.0); ctx.stroke();
      ctx.fillStyle = light;
      for (const [tx, ty, dir] of [[-s * 0.28, -s * 0.35, -1], [s * 0.3, -s * 0.62, 1], [-s * 0.62, -s * 0.62, -1]]) {
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + dir * s * 0.42, ty - s * 0.18); ctx.lineTo(tx, ty + s * 0.22); ctx.closePath(); ctx.fill();
      }
      if (art === 'tree') {
        ctx.fillStyle = mid;
        for (const [tx, ty, tr] of [[0, -s * 0.95, s * 0.5], [-s * 0.45, -s * 0.7, s * 0.36], [s * 0.45, -s * 0.72, s * 0.38]]) {
          ctx.beginPath(); ctx.arc(tx, ty, tr, 0, Math.PI * 2); ctx.fill();
        }
      }
      break;
    }
    case 'venom': case 'dew': case 'sap': case 'spore': {
      const g = ctx.createLinearGradient(0, -s, 0, s);
      g.addColorStop(0, light); g.addColorStop(1, mid);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.quadraticCurveTo(s * 0.78, s * 0.15, s * 0.62, s * 0.55);
      ctx.quadraticCurveTo(s * 0.4, s, 0, s);
      ctx.quadraticCurveTo(-s * 0.4, s, -s * 0.62, s * 0.55);
      ctx.quadraticCurveTo(-s * 0.78, s * 0.15, 0, -s);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      ctx.beginPath(); ctx.ellipse(-s * 0.24, s * 0.32, s * 0.14, s * 0.3, 0.35, 0, Math.PI * 2); ctx.fill();
      if (art === 'venom') {
        ctx.fillStyle = dark;
        ctx.beginPath(); ctx.arc(-s * 0.2, s * 0.42, s * 0.09, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(s * 0.2, s * 0.42, s * 0.09, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'rain': {
      ctx.strokeStyle = light; ctx.lineWidth = s * 0.13;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(i * s * 0.42 + s * 0.25, -s * 0.95);
        ctx.lineTo(i * s * 0.42 - s * 0.25, s * 0.75);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(i * s * 0.42 - s * 0.3, s * 0.9, s * 0.09, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'leaf': {
      ctx.fillStyle = mid;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.quadraticCurveTo(s * 0.95, -s * 0.35, s * 0.55, s * 0.55);
      ctx.quadraticCurveTo(s * 0.2, s * 0.95, -s * 0.55, s * 0.8);
      ctx.quadraticCurveTo(-s * 0.85, -s * 0.25, 0, -s);
      ctx.fill();
      ctx.strokeStyle = light; ctx.lineWidth = s * 0.09;
      ctx.beginPath(); ctx.moveTo(-s * 0.45, s * 0.78); ctx.quadraticCurveTo(0, 0, s * 0.05, -s * 0.9); ctx.stroke();
      break;
    }
    case 'crown': {
      ctx.fillStyle = '#e8b64c';
      ctx.beginPath();
      ctx.moveTo(-s * 0.9, s * 0.55); ctx.lineTo(-s * 0.95, -s * 0.55); ctx.lineTo(-s * 0.4, -s * 0.05);
      ctx.lineTo(0, -s * 0.85); ctx.lineTo(s * 0.4, -s * 0.05); ctx.lineTo(s * 0.95, -s * 0.55);
      ctx.lineTo(s * 0.9, s * 0.55); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff5d8f';
      ctx.beginPath(); ctx.arc(0, s * 0.22, s * 0.18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7fe7c4';
      for (const gx of [-0.55, 0.55]) { ctx.beginPath(); ctx.arc(gx * s, s * 0.28, s * 0.12, 0, Math.PI * 2); ctx.fill(); }
      break;
    }
    case 'well': {
      ctx.strokeStyle = light; ctx.lineWidth = s * 0.16;
      ctx.beginPath(); ctx.ellipse(0, s * 0.35, s * 0.85, s * 0.34, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, s * 0.35, s * 0.5, s * 0.18, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.arc(0, -s * 0.62, s * 0.34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `hsl(${hue} 55% 24%)`;
      ctx.beginPath(); ctx.arc(s * 0.16, -s * 0.72, s * 0.28, 0, Math.PI * 2); ctx.fill();
      break;
    }
    default: {
      ctx.fillStyle = mid;
      ctx.beginPath(); ctx.arc(0, 0, s * 0.7, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

export function drawCardArt(ctx, card, x, y, w, h) {
  const hue = card.hue ?? 170;
  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, `hsl(${hue} 62% 26%)`);
  sky.addColorStop(0.62, `hsl(${hue} 58% 40%)`);
  sky.addColorStop(1, `hsl(${(hue + 40) % 360} 55% 30%)`);
  ctx.fillStyle = sky;
  rr(ctx, x, y, w, h, 7); ctx.fill();
  ctx.save();
  rr(ctx, x, y, w, h, 7); ctx.clip();
  // Stars, moon and layered hills behind the motif.
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for (let i = 0; i < 14; i++) {
    const sx = x + ((i * 37 + hue) % 100) / 100 * w;
    const sy = y + ((i * 23 + hue * 2) % 55) / 100 * h;
    ctx.beginPath(); ctx.arc(sx, sy, 1.3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,243,196,.9)';
  ctx.beginPath(); ctx.arc(x + w * 0.82, y + h * 0.2, h * 0.13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = `hsl(${hue} 45% 18% / .75)`;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.quadraticCurveTo(x + w * 0.3, y + h * 0.66, x + w * 0.58, y + h * 0.86);
  ctx.quadraticCurveTo(x + w * 0.82, y + h * 1.0, x + w, y + h * 0.8);
  ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  artMotif(ctx, card.art, x + w / 2, y + h * 0.52, h * 0.34, hue);
  ctx.restore();
  ctx.strokeStyle = 'rgba(38,50,56,.35)'; ctx.lineWidth = 1.4;
  rr(ctx, x, y, w, h, 7); ctx.stroke();
}

// Draw one card face. opts: hover, selected, dim, unaffordable, angle, keyHint.
export function drawCard(ctx, instance, x, y, w, h, opts = {}) {
  const card = cardDef(instance);
  const rarity = RARITY[card.rarity];
  const type = TYPE_STYLE[card.type];
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  if (opts.angle) ctx.rotate(opts.angle);
  ctx.translate(-w / 2, -h / 2);
  if (opts.hover || opts.selected) {
    ctx.shadowColor = rarity.glow;
    ctx.shadowBlur = opts.selected ? 34 : 24;
  } else {
    ctx.shadowColor = 'rgba(0,0,0,.5)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
  }
  const face = ctx.createLinearGradient(0, 0, 0, h);
  face.addColorStop(0, type.face);
  face.addColorStop(1, '#efe3c8');
  ctx.fillStyle = face;
  rr(ctx, 0, 0, w, h, 12); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = opts.selected ? '#ffc857' : rarity.frame;
  ctx.lineWidth = opts.selected ? 4 : 3;
  rr(ctx, 1.5, 1.5, w - 3, h - 3, 11); ctx.stroke();
  ctx.strokeStyle = 'rgba(38,50,56,.18)'; ctx.lineWidth = 1;
  rr(ctx, 6, 6, w - 12, h - 12, 9); ctx.stroke();

  // Name banner.
  ctx.fillStyle = type.band;
  rr(ctx, 7, 7, w - 14, h * 0.135, 7); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let nameSize = Math.max(11, w * 0.098);
  ctx.font = `700 ${nameSize}px ${FONT.body}`;
  while (ctx.measureText(card.name).width > w - 58 && nameSize > 9) {
    nameSize -= 0.5;
    ctx.font = `700 ${nameSize}px ${FONT.body}`;
  }
  ctx.fillText(card.name, w / 2 + 13, 7 + h * 0.07);

  // Cost orb.
  const orbR = w * 0.145;
  const orb = ctx.createRadialGradient(14 - 4, 14 - 5, 2, 14, 14, orbR + 4);
  orb.addColorStop(0, opts.unaffordable ? '#ffb3a6' : '#fff0b8');
  orb.addColorStop(0.55, opts.unaffordable ? '#e05a4a' : '#ffb340');
  orb.addColorStop(1, opts.unaffordable ? '#9c2f22' : '#c77414');
  ctx.fillStyle = orb;
  ctx.beginPath(); ctx.arc(15, 15, orbR, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a4b12'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${w * 0.17}px ${FONT.body}`;
  ctx.fillText(String(card.cost), 15, 16);

  // Art window + type ribbon.
  const artY = 7 + h * 0.155;
  const artH = h * 0.36;
  drawCardArt(ctx, card, 9, artY, w - 18, artH);
  ctx.fillStyle = rarity.frame;
  const ribbonW = w * 0.52;
  rr(ctx, (w - ribbonW) / 2, artY + artH - 10, ribbonW, 19, 9); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 ${Math.max(9, w * 0.075)}px ${FONT.body}`;
  ctx.fillText(`${type.label} · ${rarity.label}`, w / 2, artY + artH);

  // Rules text.
  ctx.fillStyle = instance.up ? '#1d7a4a' : PALETTE.cardInk;
  ctx.font = `${Math.max(10.5, w * 0.088)}px ${FONT.body}`;
  const lines = wrapText(ctx, cardText(instance), w - 22).slice(0, 5);
  lines.forEach((line, i) => {
    ctx.fillText(line, w / 2, artY + artH + 24 + i * (w * 0.115));
  });

  if (opts.keyHint !== undefined && opts.keyHint !== null) {
    ctx.fillStyle = 'rgba(6,34,46,.85)';
    rr(ctx, w - 30, h - 26, 22, 19, 5); ctx.fill();
    ctx.fillStyle = '#eaf6ef';
    ctx.font = `700 11px ${FONT.body}`;
    ctx.fillText(String(opts.keyHint), w - 19, h - 16);
  }
  if (opts.dim) {
    ctx.fillStyle = 'rgba(10,24,32,.48)';
    rr(ctx, 0, 0, w, h, 12); ctx.fill();
  }
  ctx.restore();
}

// Small painted icons for map nodes, relics, potions and intents.
export function drawIcon(ctx, name, x, y, size, color = '#eaf6ef') {
  ctx.save();
  ctx.translate(x, y);
  const s = size;
  ctx.strokeStyle = color; ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, s * 0.14); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  switch (name) {
    case 'sword': {
      ctx.beginPath(); ctx.moveTo(-s * 0.55, s * 0.55); ctx.lineTo(s * 0.42, -s * 0.42); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s * 0.42, -s * 0.42); ctx.lineTo(s * 0.62, -s * 0.62); ctx.lineTo(s * 0.58, -s * 0.3); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-s * 0.42, s * 0.18); ctx.lineTo(-s * 0.18, s * 0.42); ctx.stroke();
      break;
    }
    case 'skull': {
      ctx.beginPath(); ctx.ellipse(0, -s * 0.12, s * 0.52, s * 0.48, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-s * 0.3, s * 0.22, s * 0.6, s * 0.34);
      ctx.fillStyle = '#2b1a2e';
      ctx.beginPath(); ctx.arc(-s * 0.2, -s * 0.14, s * 0.13, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(s * 0.2, -s * 0.14, s * 0.13, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, s * 0.02); ctx.lineTo(-s * 0.08, s * 0.2); ctx.lineTo(s * 0.08, s * 0.2); ctx.closePath(); ctx.fill();
      break;
    }
    case 'fire': {
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.75);
      ctx.quadraticCurveTo(s * 0.62, -s * 0.1, s * 0.42, s * 0.42);
      ctx.quadraticCurveTo(s * 0.24, s * 0.78, 0, s * 0.78);
      ctx.quadraticCurveTo(-s * 0.5, s * 0.72, -s * 0.44, s * 0.25);
      ctx.quadraticCurveTo(-s * 0.4, -s * 0.18, 0, -s * 0.75);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.ellipse(0, s * 0.34, s * 0.2, s * 0.3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = s * 0.17;
      ctx.beginPath(); ctx.moveTo(-s * 0.58, s * 0.82); ctx.lineTo(s * 0.5, s * 0.62); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s * 0.58, s * 0.82); ctx.lineTo(-s * 0.5, s * 0.62); ctx.stroke();
      break;
    }
    case 'coin': {
      ctx.beginPath(); ctx.arc(0, 0, s * 0.62, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(122,75,18,.8)'; ctx.lineWidth = s * 0.1;
      ctx.beginPath(); ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(122,75,18,.9)';
      ctx.font = `900 ${s * 0.72}px ${FONT.body}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('G', 0, s * 0.04);
      break;
    }
    case 'question': {
      ctx.font = `900 ${s * 1.5}px ${FONT.title}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('?', 0, s * 0.05);
      break;
    }
    case 'chest': {
      rr(ctx, -s * 0.68, -s * 0.28, s * 1.36, s * 0.86, s * 0.12); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -s * 0.28, s * 0.68, s * 0.4, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffe08a';
      ctx.fillRect(-s * 0.11, -s * 0.3, s * 0.22, s * 0.5);
      ctx.beginPath(); ctx.arc(0, s * 0.02, s * 0.13, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'moon': {
      ctx.beginPath(); ctx.arc(0, 0, s * 0.66, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath(); ctx.arc(s * 0.34, -s * 0.2, s * 0.55, 0, Math.PI * 2); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      break;
    }
    case 'shield': {
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.72);
      ctx.quadraticCurveTo(s * 0.62, -s * 0.56, s * 0.58, -s * 0.05);
      ctx.quadraticCurveTo(s * 0.52, s * 0.5, 0, s * 0.74);
      ctx.quadraticCurveTo(-s * 0.52, s * 0.5, -s * 0.58, -s * 0.05);
      ctx.quadraticCurveTo(-s * 0.62, -s * 0.56, 0, -s * 0.72);
      ctx.fill();
      break;
    }
    case 'buff': {
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.72); ctx.lineTo(s * 0.52, -s * 0.08); ctx.lineTo(s * 0.2, -s * 0.08);
      ctx.lineTo(s * 0.2, s * 0.66); ctx.lineTo(-s * 0.2, s * 0.66); ctx.lineTo(-s * 0.2, -s * 0.08);
      ctx.lineTo(-s * 0.52, -s * 0.08); ctx.closePath(); ctx.fill();
      break;
    }
    case 'hex': {
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const a = (i / 40) * Math.PI * 4.4;
        const r = s * 0.08 + (i / 40) * s * 0.58;
        const px = Math.cos(a) * r, py = Math.sin(a) * r;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
      break;
    }
    case 'charge': case 'star': {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
        const r = i % 2 ? s * 0.34 : s * 0.78;
        const px = Math.cos(a) * r, py = Math.sin(a) * r;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      break;
    }
    case 'heart': {
      ctx.beginPath();
      ctx.moveTo(0, s * 0.72);
      ctx.quadraticCurveTo(-s * 0.95, s * 0.05, -s * 0.55, -s * 0.48);
      ctx.quadraticCurveTo(-s * 0.25, -s * 0.82, 0, -s * 0.4);
      ctx.quadraticCurveTo(s * 0.25, -s * 0.82, s * 0.55, -s * 0.48);
      ctx.quadraticCurveTo(s * 0.95, s * 0.05, 0, s * 0.72);
      ctx.fill();
      break;
    }
    case 'key': {
      ctx.beginPath(); ctx.arc(-s * 0.3, -s * 0.3, s * 0.34, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-s * 0.06, -s * 0.06); ctx.lineTo(s * 0.58, s * 0.58); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s * 0.34, s * 0.34); ctx.lineTo(s * 0.58, s * 0.2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s * 0.52, s * 0.52); ctx.lineTo(s * 0.74, s * 0.38); ctx.stroke();
      break;
    }
    case 'lantern': {
      ctx.beginPath();
      ctx.moveTo(-s * 0.52, -s * 0.42); ctx.lineTo(s * 0.52, -s * 0.42); ctx.lineTo(0, -s * 0.8);
      ctx.closePath(); ctx.fill();
      rr(ctx, -s * 0.4, -s * 0.42, s * 0.8, s * 1.05, s * 0.14); ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      rr(ctx, -s * 0.24, -s * 0.26, s * 0.48, s * 0.72, s * 0.1); ctx.fill();
      ctx.fillStyle = '#fffbe8';
      ctx.beginPath(); ctx.arc(0, s * 0.1, s * 0.13, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'dew': case 'sap': case 'jar': case 'pouch': case 'pollen': case 'seed': case 'ring': case 'boot': {
      if (name === 'ring') {
        ctx.beginPath(); ctx.arc(0, s * 0.18, s * 0.44, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, -s * 0.72); ctx.lineTo(s * 0.3, -s * 0.3); ctx.lineTo(-s * 0.3, -s * 0.3); ctx.closePath(); ctx.fill();
      } else if (name === 'boot') {
        ctx.beginPath();
        ctx.moveTo(-s * 0.3, -s * 0.7); ctx.lineTo(s * 0.22, -s * 0.7); ctx.lineTo(s * 0.22, s * 0.2);
        ctx.quadraticCurveTo(s * 0.72, s * 0.34, s * 0.72, s * 0.62); ctx.lineTo(-s * 0.3, s * 0.62);
        ctx.closePath(); ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.78);
        ctx.quadraticCurveTo(s * 0.62, s * 0.08, s * 0.5, s * 0.42);
        ctx.quadraticCurveTo(s * 0.34, s * 0.78, 0, s * 0.78);
        ctx.quadraticCurveTo(-s * 0.34, s * 0.78, -s * 0.5, s * 0.42);
        ctx.quadraticCurveTo(-s * 0.62, s * 0.08, 0, -s * 0.78);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.75)';
        ctx.beginPath(); ctx.ellipse(-s * 0.18, s * 0.3, s * 0.11, s * 0.24, 0.35, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    default: {
      ctx.beginPath(); ctx.arc(0, 0, s * 0.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}
