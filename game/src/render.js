// Every screen of the Glassgarden, painted on one 1280x720 canvas:
// title, branching map, intent-driven combat, draft rewards, rest, shop,
// events, treasure and the run's end. Render also registers the clickable
// regions input.js dispatches on, so what you see is what you can click.

import { FONT, PALETTE, TUNING, VIEW } from './config.js';
import { CARDS, POTIONS, RELICS, cardDef } from './cards.js';
import { NODE_STYLE, nodeById, reachableNodes } from './map.js';
import { enemyX, intentDamage, intentText } from './combat.js';
import { drawCard, drawIcon, rr, wrapText } from './cardview.js';
import { drawEnemy, drawHero, enemyScale } from './sprites.js';

export function button(G, id, x, y, w, h, data = null) {
  G.buttons.push({ id, x, y, w, h, data });
}

function hovering(G, x, y, w, h) {
  return G.hover && G.hover.x >= x && G.hover.x <= x + w && G.hover.y >= y && G.hover.y <= y + h;
}

function text(ctx, str, x, y, size, color = PALETTE.ink, align = 'center', weight = 400, font = FONT.body) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function panel(ctx, x, y, w, h, fill = 'rgba(6,34,46,.88)', stroke = 'rgba(127,231,196,.45)') {
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = 1.6;
  rr(ctx, x, y, w, h, 16); ctx.stroke();
}

function pillButton(ctx, G, id, x, y, w, h, label, opts = {}) {
  const hot = hovering(G, x, y, w, h) && !opts.disabled;
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  if (opts.disabled) { grad.addColorStop(0, '#33505a'); grad.addColorStop(1, '#223a42'); }
  else if (opts.primary) { grad.addColorStop(0, hot ? '#ffd98a' : '#ffc857'); grad.addColorStop(1, hot ? '#ffab2e' : '#e08a14'); }
  else { grad.addColorStop(0, hot ? '#2a7a74' : '#1d5a5e'); grad.addColorStop(1, hot ? '#1d5a5e' : '#123f45'); }
  ctx.fillStyle = grad;
  rr(ctx, x, y, w, h, h / 2); ctx.fill();
  ctx.strokeStyle = opts.primary ? '#fff0b8' : 'rgba(127,231,196,.6)';
  ctx.lineWidth = hot ? 2.6 : 1.6;
  rr(ctx, x, y, w, h, h / 2); ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 18,
    opts.disabled ? '#7d9aa2' : opts.primary ? '#4a2c05' : '#eaf6ef', 'center', 800);
  if (!opts.disabled) button(G, id, x, y, w, h, opts.data);
  return hot;
}

// ---------- backdrop ----------

export function drawBackground(ctx, G, mood = 'garden') {
  const { width: W, height: H } = VIEW;
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  if (mood === 'boss') { sky.addColorStop(0, '#1c1038'); sky.addColorStop(0.55, '#2a1a52'); sky.addColorStop(1, '#0d2b3a'); }
  else { sky.addColorStop(0, '#062a3a'); sky.addColorStop(0.55, '#0a3d47'); sky.addColorStop(1, '#07222e'); }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // The drowned moon, huge behind the dome glass.
  const mx = mood === 'boss' ? 1172 : 1010;
  const my = mood === 'boss' ? 104 : 128;
  const mr = mood === 'boss' ? 52 : 82;
  const halo = ctx.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 2.6);
  halo.addColorStop(0, 'rgba(190,230,255,.5)');
  halo.addColorStop(1, 'rgba(190,230,255,0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(mx, my, mr * 2.6, 0, Math.PI * 2); ctx.fill();
  const moonGrad = ctx.createRadialGradient(mx - mr * 0.35, my - mr * 0.35, mr * 0.2, mx, my, mr);
  moonGrad.addColorStop(0, '#ffffff'); moonGrad.addColorStop(0.7, '#dceffb'); moonGrad.addColorStop(1, '#a8c8e0');
  ctx.fillStyle = moonGrad;
  ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(130,165,195,.4)';
  for (const [cx, cy, cr] of [[-0.3, 0.18, 0.16], [0.24, -0.3, 0.12], [0.4, 0.34, 0.1], [-0.05, -0.5, 0.08]]) {
    ctx.beginPath(); ctx.arc(mx + cx * mr, my + cy * mr, cr * mr, 0, Math.PI * 2); ctx.fill();
  }

  // Stars through the glass.
  ctx.fillStyle = 'rgba(255,255,255,.8)';
  for (let i = 0; i < 90; i++) {
    const sx = (i * 173 + 41) % W;
    const sy = (i * 97 + 13) % 380;
    const tw = 0.5 + 0.5 * Math.sin(G.time * 1.7 + i * 2.3);
    ctx.globalAlpha = 0.25 + tw * 0.65;
    ctx.beginPath(); ctx.arc(sx, sy, i % 7 === 0 ? 2 : 1.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Glasshouse arches and ribs.
  ctx.strokeStyle = 'rgba(140,220,205,.20)';
  ctx.lineWidth = 5;
  for (const ax of [90, 330, 640, 950, 1190]) {
    ctx.beginPath();
    ctx.moveTo(ax, 540);
    ctx.quadraticCurveTo(ax + (640 - ax) * 0.24, 60, 640, 26);
    ctx.stroke();
  }
  ctx.lineWidth = 3;
  for (const ry of [150, 260, 380]) {
    ctx.beginPath();
    ctx.ellipse(640, 560, 700 - ry * 0.55, 560 - ry, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  }
  // Hanging vines with leaves and lantern-fruit.
  for (let i = 0; i < 11; i++) {
    const vx = 60 + i * 118 + Math.sin(i * 3.7) * 22;
    const len = 56 + ((i * 53) % 92);
    ctx.strokeStyle = 'rgba(70,150,95,.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(vx, 0);
    ctx.quadraticCurveTo(vx + Math.sin(G.time * 0.8 + i) * 12, len * 0.6, vx + Math.sin(G.time * 0.8 + i * 1.3) * 18, len);
    ctx.stroke();
    for (let j = 1; j <= 4; j++) {
      const ly = (len / 5) * j;
      ctx.fillStyle = j % 2 ? 'rgba(95,190,110,.9)' : 'rgba(64,150,90,.9)';
      ctx.beginPath();
      ctx.ellipse(vx + (j % 2 ? 13 : -13), ly, 13, 6, j % 2 ? 0.6 : -0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    if (i % 3 === 1) {
      const fx = vx + Math.sin(G.time * 0.8 + i * 1.3) * 18;
      const g = ctx.createRadialGradient(fx, len + 8, 0, fx, len + 8, 26);
      g.addColorStop(0, 'rgba(255,205,92,.9)'); g.addColorStop(1, 'rgba(255,170,60,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(fx, len + 8, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd98a';
      ctx.beginPath(); ctx.arc(fx, len + 8, 5, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Flooded floor with moonlight reflection.
  const floor = ctx.createLinearGradient(0, 500, 0, H);
  floor.addColorStop(0, '#0d4350');
  floor.addColorStop(0.25, '#09313e');
  floor.addColorStop(1, '#051e29');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 500, W, H - 500);
  ctx.fillStyle = 'rgba(190,230,255,.16)';
  ctx.beginPath(); ctx.ellipse(mx, 545, mr * 1.5, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(160,225,215,.22)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const ry = 522 + i * 27;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 32) {
      const yy = ry + Math.sin(x * 0.02 + G.time * 1.6 + i * 1.8) * 2.4;
      x === 0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Lily pads and foreground reeds.
  for (const [lx, ly, lr] of [[150, 560, 30], [420, 600, 24], [760, 566, 27], [1080, 612, 33], [590, 648, 22]]) {
    ctx.fillStyle = 'rgba(52,130,84,.85)';
    ctx.beginPath(); ctx.ellipse(lx, ly, lr, lr * 0.34, 0, 0.35, Math.PI * 2 - 0.35); ctx.lineTo(lx, ly); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(46,110,74,.9)';
  ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const rx = i < 8 ? 12 + i * 17 : W - 12 - (i - 8) * 17;
    const rh = 90 + ((i * 61) % 110);
    ctx.beginPath();
    ctx.moveTo(rx, H);
    ctx.quadraticCurveTo(rx + Math.sin(G.time + i) * 7, H - rh * 0.6, rx + Math.sin(G.time * 0.9 + i * 1.4) * 16, H - rh);
    ctx.stroke();
  }
  // Fireflies.
  for (let i = 0; i < 26; i++) {
    const fx = (i * 211 + Math.sin(G.time * 0.5 + i * 2.1) * 46 + W) % W;
    const fy = 210 + ((i * 83) % 300) + Math.cos(G.time * 0.7 + i * 1.7) * 18;
    const a = 0.35 + 0.65 * Math.abs(Math.sin(G.time * 1.9 + i * 2.7));
    ctx.fillStyle = `rgba(255,224,138,${a})`;
    ctx.beginPath(); ctx.arc(fx, fy, 2.3, 0, Math.PI * 2); ctx.fill();
  }
}

// ---------- HUD ----------

function hpBar(ctx, x, y, w, hp, maxHp, color = '#ff5d6e') {
  ctx.fillStyle = 'rgba(4,20,28,.78)';
  rr(ctx, x, y, w, 17, 8); ctx.fill();
  const frac = Math.max(0, Math.min(1, hp / maxHp));
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, color); grad.addColorStop(1, '#ffb37a');
  ctx.fillStyle = grad;
  if (frac > 0) { rr(ctx, x + 2, y + 2, Math.max(10, (w - 4) * frac), 13, 6); ctx.fill(); }
  ctx.strokeStyle = 'rgba(234,246,239,.5)'; ctx.lineWidth = 1.2;
  rr(ctx, x, y, w, 17, 8); ctx.stroke();
  text(ctx, `${Math.max(0, hp)} / ${maxHp}`, x + w / 2, y + 9, 12.5, '#ffffff', 'center', 800);
}

function drawTopBar(ctx, G) {
  const run = G.run;
  ctx.fillStyle = 'rgba(4,20,28,.82)';
  ctx.fillRect(0, 0, VIEW.width, 48);
  ctx.strokeStyle = 'rgba(127,231,196,.35)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(0, 48); ctx.lineTo(VIEW.width, 48); ctx.stroke();
  if (!run) {
    text(ctx, 'GLASSGARDEN', 26, 25, 19, PALETTE.mint, 'left', 800, FONT.title);
    return;
  }
  drawIcon(ctx, 'heart', 30, 24, 13, '#ff7a8a');
  hpBar(ctx, 50, 15, 168, run.hp, run.maxHp);
  drawIcon(ctx, 'coin', 248, 24, 13, '#ffc857');
  text(ctx, `${run.gold}`, 268, 25, 17, '#ffe08a', 'left', 800);
  text(ctx, `Floor ${Math.max(1, run.floor)} / ${TUNING.mapRows}`, 340, 25, 15, PALETTE.dim, 'left', 700);

  // Mini route: one dot per floor, boss moon at the end.
  const routeX = 492;
  for (let i = 0; i < TUNING.mapRows; i++) {
    const x = routeX + i * 30;
    const done = i < run.floor - 1;
    const here = i === run.floor - 1;
    ctx.strokeStyle = 'rgba(159,196,184,.5)'; ctx.lineWidth = 2;
    if (i > 0) { ctx.beginPath(); ctx.moveTo(x - 30, 24); ctx.lineTo(x, 24); ctx.stroke(); }
    if (i === TUNING.mapRows - 1) drawIcon(ctx, 'moon', x, 24, 11, here ? '#aee9ff' : '#6fd3ff');
    else {
      ctx.fillStyle = here ? '#ffc857' : done ? '#7fe7c4' : 'rgba(159,196,184,.45)';
      ctx.beginPath(); ctx.arc(x, 24, here ? 7 : 5, 0, Math.PI * 2); ctx.fill();
      if (here) { ctx.strokeStyle = '#fff0b8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, 24, 10.5, 0, Math.PI * 2); ctx.stroke(); }
    }
  }

  // Potions.
  run.potions.forEach((potion, i) => {
    const x = 792 + i * 52;
    const hot = hovering(G, x - 21, 3, 42, 42);
    ctx.fillStyle = potion ? (hot ? 'rgba(255,200,87,.3)' : 'rgba(29,122,116,.45)') : 'rgba(255,255,255,.06)';
    rr(ctx, x - 21, 3, 42, 42, 10); ctx.fill();
    ctx.strokeStyle = potion ? 'rgba(255,224,138,.75)' : 'rgba(159,196,184,.3)';
    ctx.lineWidth = 1.4; rr(ctx, x - 21, 3, 42, 42, 10); ctx.stroke();
    if (potion) {
      drawIcon(ctx, POTIONS[potion].icon, x, 21, 14, `hsl(${POTIONS[potion].hue} 85% 72%)`);
      text(ctx, 'ZXC'[i], x, 39, 9, PALETTE.dim, 'center', 700);
      button(G, 'potion', x - 21, 3, 42, 42, i);
      if (hot) G.tooltip = `${POTIONS[potion].name} — ${POTIONS[potion].text} (key ${'ZXC'[i]})`;
    }
  });

  pillButton(ctx, G, 'deck', 958, 7, 104, 34, `Deck ${run.deck.length}`, { size: 14 });
  pillButton(ctx, G, 'mapview', 1072, 7, 86, 34, 'Map', { size: 14 });
  pillButton(ctx, G, 'mute', 1168, 7, 86, 34, G.muted ? 'Sound off' : 'Sound on', { size: 13 });

  // Relics row under the bar.
  run.relics.forEach((id, i) => {
    const x = 34 + i * 46;
    const y = 76;
    const hot = hovering(G, x - 19, y - 19, 38, 38);
    ctx.fillStyle = hot ? 'rgba(255,200,87,.35)' : 'rgba(6,34,46,.72)';
    ctx.beginPath(); ctx.arc(x, y, 19, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e0a83c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, 19, 0, Math.PI * 2); ctx.stroke();
    drawIcon(ctx, RELICS[id].icon, x, y, 12, '#ffd98a');
    if (hot) G.tooltip = `${RELICS[id].name} — ${RELICS[id].text}`;
  });

  if (G.message && G.time < G.messageUntil && !G.tooltip) {
    ctx.font = `700 16px ${FONT.body}`;
    const w = Math.min(860, ctx.measureText(G.message).width + 44);
    const toastY = G.screen === 'combat' ? 56 : 650;
    panel(ctx, 640 - w / 2, toastY, w, 36, 'rgba(6,34,46,.92)', 'rgba(255,200,87,.55)');
    text(ctx, G.message, 640, toastY + 19, 16, '#ffe9b0', 'center', 700);
  }
  if (G.tooltip) {
    ctx.font = `600 14px ${FONT.body}`;
    const w = ctx.measureText(G.tooltip).width + 30;
    panel(ctx, 640 - w / 2, 668, w, 34, 'rgba(4,20,28,.94)', 'rgba(127,231,196,.6)');
    text(ctx, G.tooltip, 640, 686, 14, PALETTE.ink, 'center', 600);
  }
}

// ---------- combat ----------

function statusChips(ctx, x, y, entries) {
  let cx = x;
  for (const [label, color] of entries) {
    ctx.font = `700 11.5px ${FONT.body}`;
    const w = ctx.measureText(label).width + 16;
    ctx.fillStyle = 'rgba(4,20,28,.85)';
    rr(ctx, cx, y, w, 20, 10); ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 1.3;
    rr(ctx, cx, y, w, 20, 10); ctx.stroke();
    text(ctx, label, cx + w / 2, y + 11, 11.5, color, 'center', 700);
    cx += w + 6;
  }
  return cx - x;
}

function drawIntent(ctx, G, enemy, x, y) {
  const it = enemy.intent;
  if (!it) return;
  const pulse = 1 + Math.sin(G.time * 4) * 0.045;
  const dangerous = it.type === 'attack' && intentDamage(G, enemy) * (it.hits || 1) >= 14;
  const w = 104 * pulse;
  const h = 46 * pulse;
  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = dangerous ? 'rgba(255,80,60,.85)' : 'rgba(0,0,0,.5)';
  ctx.shadowBlur = dangerous ? 22 : 10;
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, dangerous ? '#5a1f1a' : '#14323e');
  grad.addColorStop(1, dangerous ? '#3a130f' : '#0a222c');
  ctx.fillStyle = grad;
  rr(ctx, -w / 2, -h / 2, w, h, 14); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = dangerous ? '#ff7a66' : 'rgba(159,216,255,.75)';
  ctx.lineWidth = 2;
  rr(ctx, -w / 2, -h / 2, w, h, 14); ctx.stroke();
  // Speech tail toward the enemy.
  ctx.fillStyle = dangerous ? '#3a130f' : '#0a222c';
  ctx.beginPath();
  ctx.moveTo(-9, h / 2 - 2); ctx.lineTo(9, h / 2 - 2); ctx.lineTo(0, h / 2 + 13);
  ctx.closePath(); ctx.fill();
  const icon = { attack: 'sword', defend: 'shield', buff: 'buff', debuff: 'hex', charge: 'charge' }[it.type];
  const iconColor = { attack: '#ff9d8a', defend: '#9fd8ff', buff: '#ffb37a', debuff: '#d3a6ff', charge: '#ffc857' }[it.type];
  drawIcon(ctx, icon, -w / 2 + 27, 0, 15, iconColor);
  text(ctx, intentText(G, enemy), 14, 1, it.type === 'attack' ? 25 : 16, '#ffffff', 'center', 900);
  ctx.restore();
  const label = {
    attack: it.weak ? 'attack + Weak' : it.vuln ? 'attack + Vulnerable' : it.poison ? 'attack + Poison' : 'attacking',
    defend: 'defending', buff: 'powering up', debuff: 'casting a hex', charge: 'charging a huge blow!',
  }[it.type];
  text(ctx, label, x, y + 42, 12, dangerous ? '#ffb3a6' : PALETTE.dim, 'center', 700);
}

export function handLayout(count) {
  const w = 132;
  const h = 184;
  const spacing = count <= 5 ? 140 : Math.min(140, 740 / count);
  const total = spacing * (count - 1);
  return { w, h, spacing, startX: 640 - total / 2 - w / 2, y: 534 };
}

function drawCombat(ctx, G) {
  const c = G.combat;
  const boss = c.nodeType === 'boss';
  drawBackground(ctx, G, boss ? 'boss' : 'garden');
  ctx.save();
  if (G.shake > 0.2) ctx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake * 0.6);

  text(ctx, boss ? 'THE DOME — FINAL ROOM' : c.nodeType === 'elite' ? 'ELITE ROOM' : `ROOM ${G.run.floor} — TURN ${c.turn}`,
    640, 112, 15, boss ? '#aee9ff' : PALETTE.dim, 'center', 800);
  // Combat log.
  if (c.log.length) {
    panel(ctx, 18, 118, 252, 26 + c.log.length * 19, 'rgba(4,20,28,.62)', 'rgba(127,231,196,.25)');
    c.log.forEach((line, i) => {
      text(ctx, line, 30, 138 + i * 19, 12, i === 0 ? PALETTE.ink : PALETTE.faint, 'left', i === 0 ? 700 : 400);
    });
  }

  // Hero.
  drawHero(ctx, 248, 466, G.time, c.selected >= 0 ? 0.7 : 0);
  text(ctx, 'The Moth-Keeper', 248, 484, 14, PALETTE.ink, 'center', 800);
  hpBar(ctx, 164, 494, 176, G.run.hp, G.run.maxHp);
  if (c.playerBlock > 0) {
    ctx.fillStyle = '#1d4e6e';
    ctx.beginPath(); ctx.arc(140, 503, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#9fd8ff'; ctx.lineWidth = 2; ctx.stroke();
    drawIcon(ctx, 'shield', 133, 503, 9, '#cfeaff');
    text(ctx, `${c.playerBlock}`, 149, 504, 14, '#ffffff', 'center', 900);
  }
  const playerChips = [];
  if (c.strength) playerChips.push([`Strength ${c.strength}`, '#ffb37a']);
  if (c.dex) playerChips.push([`Dexterity ${c.dex}`, '#7fe7c4']);
  if (c.thorns) playerChips.push([`Thorns ${c.thorns}`, '#8ee08a']);
  if (c.regen) playerChips.push([`Regen ${c.regen}`, '#8ee08a']);
  if (c.weak) playerChips.push([`Weak ${c.weak}`, '#9fd8ff']);
  if (c.vuln) playerChips.push([`Vulnerable ${c.vuln}`, '#ff9db1']);
  if (c.poison) playerChips.push([`Poison ${c.poison}`, '#c39bff']);
  if (playerChips.length) {
    ctx.font = `700 11.5px ${FONT.body}`;
    const totalW = playerChips.reduce((sum, [label]) => sum + ctx.measureText(label).width + 22, 0);
    statusChips(ctx, 248 - totalW / 2, 518, playerChips);
  }

  // Enemies with intents, names, HP and status chips.
  c.enemies.forEach((enemy, i) => {
    const x = enemyX(G, enemy);
    const scale = enemyScale(enemy);
    ctx.save();
    ctx.translate(x, 466);
    ctx.scale(scale, scale);
    ctx.translate(-x, -466);
    drawEnemy(ctx, enemy, x, 466, G.time + i * 1.7);
    ctx.restore();
    if (!enemy.dead) {
      button(G, 'enemy', x - 88, 216, 176, 252, i);
      const intentY = enemy.sprite === 'vesper' ? 132 : enemy.sprite === 'warden' ? 164 : 184;
      drawIntent(ctx, G, enemy, x, intentY);
      text(ctx, enemy.name, x, 484, enemy.sprite === 'vesper' ? 17 : 14.5, '#ffffff', 'center', 800);
      hpBar(ctx, x - 82, 494, 164, enemy.hp, enemy.maxHp, '#c65b8f');
      if (enemy.block > 0) {
        ctx.fillStyle = '#1d4e6e';
        ctx.beginPath(); ctx.arc(x - 104, 503, 16, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#9fd8ff'; ctx.lineWidth = 2; ctx.stroke();
        text(ctx, `${enemy.block}`, x - 104, 504, 14, '#ffffff', 'center', 900);
      }
      const chips = [];
      if (enemy.strength) chips.push([`Strength ${enemy.strength}`, '#ffb37a']);
      if (enemy.thorns) chips.push([`Thorns ${enemy.thorns}`, '#8ee08a']);
      if (enemy.weak) chips.push([`Weak ${enemy.weak}`, '#9fd8ff']);
      if (enemy.vuln) chips.push([`Vulnerable ${enemy.vuln}`, '#ff9db1']);
      if (enemy.poison) chips.push([`Poison ${enemy.poison}`, '#c39bff']);
      if (chips.length) {
        ctx.font = `700 11.5px ${FONT.body}`;
        const totalW = chips.reduce((sum, [label]) => sum + ctx.measureText(label).width + 22, 0);
        statusChips(ctx, x - totalW / 2, 518, chips);
      }
      if (c.selected >= 0 && cardDef(c.hand[c.selected]).target === 'enemy' && c.target === i) {
        ctx.strokeStyle = '#ffc857'; ctx.lineWidth = 3.4;
        ctx.setLineDash([10, 7]);
        ctx.beginPath(); ctx.ellipse(x, 356, 104, 124, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }
    } else {
      text(ctx, 'slain', x, 440, 15, 'rgba(234,246,239,.55)', 'center', 700);
    }
  });

  // Targeting arrow from the selected card.
  if (c.selected >= 0 && c.hand[c.selected]) {
    const def = cardDef(c.hand[c.selected]);
    const layout = handLayout(c.hand.length);
    const sx = layout.startX + c.selected * layout.spacing + layout.w / 2;
    const sy = layout.y - 34;
    const target = def.target === 'enemy' ? c.enemies[c.target] : null;
    const tx = target && !target.dead ? enemyX(G, target) : def.target === 'all' ? 865 : 248;
    const ty = def.target === 'self' ? 366 : 330;
    ctx.strokeStyle = 'rgba(255,200,87,.95)';
    ctx.lineWidth = 4; ctx.setLineDash([12, 8]);
    ctx.lineDashOffset = -G.time * 46;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo((sx + tx) / 2, Math.min(sy, ty) - 130, tx, ty);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffc857';
    ctx.beginPath(); ctx.arc(tx, ty, 9 + Math.sin(G.time * 6) * 2, 0, Math.PI * 2); ctx.fill();
    const prompt = def.target === 'enemy' ? `Click ${target ? target.name : 'an enemy'} — or press Enter` : 'Press Enter or click the card again to play';
    ctx.font = `800 15px ${FONT.body}`;
    const promptW = ctx.measureText(prompt).width + 36;
    panel(ctx, 640 - promptW / 2, 126, promptW, 34, 'rgba(6,34,46,.92)', 'rgba(255,200,87,.65)');
    text(ctx, prompt, 640, 144, 15, '#ffe9b0', 'center', 800);
  }

  // Energy orb.
  const ex = 80, ey = 616;
  const orbGrad = ctx.createRadialGradient(ex - 14, ey - 16, 6, ex, ey, 52);
  orbGrad.addColorStop(0, '#fff3c4'); orbGrad.addColorStop(0.5, '#ffb340'); orbGrad.addColorStop(1, '#b85f0e');
  ctx.shadowColor = 'rgba(255,170,60,.8)'; ctx.shadowBlur = 26;
  ctx.fillStyle = orbGrad;
  ctx.beginPath(); ctx.arc(ex, ey, 43, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#7a4b12'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, `${c.energy}`, ex, ey - 8, 38, '#ffffff', 'center', 900);
  text(ctx, `/ ${c.maxEnergy} ENERGY`, ex, ey + 22, 11, '#5a3405', 'center', 900);
  for (let i = 0; i < Math.max(c.maxEnergy, c.energy); i++) {
    ctx.fillStyle = i < c.energy ? '#fff0b8' : 'rgba(90,52,5,.45)';
    ctx.beginPath(); ctx.arc(ex - (Math.max(c.maxEnergy, c.energy) - 1) * 11 + i * 22, ey + 56, 7, 0, Math.PI * 2); ctx.fill();
  }

  // Draw / discard / exhaust piles.
  drawPile(ctx, G, 184, 616, c.draw.length, 'DRAW', 'pile');
  drawPile(ctx, G, 1096, 616, c.discard.length, 'DISCARD', 'pile');
  if (c.exhaust.length) text(ctx, `Exhausted ${c.exhaust.length}`, 1096, 684, 12, '#c39bff', 'center', 700);

  pillButton(ctx, G, 'endturn', 1148, 580, 120, 58, 'END TURN', { primary: true, size: 16 });
  text(ctx, 'key E', 1208, 652, 11.5, PALETTE.dim, 'center', 700);

  // The hand, fanned.
  const layout = handLayout(c.hand.length);
  c.hand.forEach((instance, i) => {
    const def = cardDef(instance);
    const affordable = def.cost <= c.energy;
    const x = layout.startX + i * layout.spacing;
    const angle = (i - (c.hand.length - 1) / 2) * 0.035;
    const selected = c.selected === i;
    const hot = hovering(G, x, layout.y, layout.w, layout.h);
    const lift = selected ? 42 : hot ? 28 : 0;
    const scale = selected || hot ? 1.09 : 1;
    const w = layout.w * scale;
    const h = layout.h * scale;
    drawCard(ctx, instance, x - (w - layout.w) / 2, layout.y - lift - (h - layout.h), w, h, {
      hover: hot, selected, dim: !affordable, unaffordable: !affordable,
      angle: selected || hot ? 0 : angle, keyHint: i + 1,
    });
    button(G, 'card', x, layout.y - lift, layout.w, layout.h, i);
    if (hot && affordable) G.tooltip = `${def.name} — ${def.cost} energy. ${def.target === 'enemy' ? 'Click, then click a target.' : 'Click to play.'}`;
    if (hot && !affordable) G.tooltip = `Not enough energy for ${def.name} (costs ${def.cost}).`;
  });
  if (!c.hand.length) text(ctx, 'Hand empty — end your turn (E).', 640, 620, 17, PALETTE.dim, 'center', 700);

  drawFloaters(ctx, G);
  ctx.restore();
}

function drawPile(ctx, G, x, y, count, label, id) {
  for (let i = 2; i >= 0; i--) {
    ctx.fillStyle = i === 0 ? '#173f4d' : '#0f2f3a';
    rr(ctx, x - 30 + i * 3, y - 42 - i * 3, 60, 84, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(127,231,196,.65)'; ctx.lineWidth = 1.6;
    rr(ctx, x - 30 + i * 3, y - 42 - i * 3, 60, 84, 8); ctx.stroke();
  }
  drawIcon(ctx, 'moon', x, y - 8, 17, '#aee9ff');
  ctx.fillStyle = '#ffc857';
  ctx.beginPath(); ctx.arc(x + 28, y - 42, 15, 0, Math.PI * 2); ctx.fill();
  text(ctx, `${count}`, x + 28, y - 41, 15, '#4a2c05', 'center', 900);
  text(ctx, label, x, y + 56, 12, PALETTE.dim, 'center', 800);
  button(G, id, x - 34, y - 50, 72, 100, label);
}

function drawFloaters(ctx, G) {
  if (!G.combat) return;
  for (const f of G.combat.floaters) {
    const a = Math.max(0, 1 - f.age / f.life);
    const rise = G.shotMode ? 0 : f.age * 56;
    ctx.globalAlpha = Math.min(1, a * 1.6);
    ctx.font = `900 ${f.big ? 30 : 21}px ${FONT.body}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(4,20,28,.9)';
    ctx.strokeText(f.text, f.x, f.y - rise);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y - rise);
  }
  ctx.globalAlpha = 1;
}

// ---------- map ----------

function drawMapScreen(ctx, G, overlay = false) {
  drawBackground(ctx, G, 'garden');
  const run = G.run;
  const reachable = new Set(reachableNodes(run).map((n) => n.id));
  panel(ctx, 196, 58, 888, 622, 'rgba(5,28,38,.78)', 'rgba(127,231,196,.4)');
  text(ctx, 'THE GLASSGARDEN PATH', 640, 86, 27, PALETTE.ink, 'center', 800, FONT.title);
  text(ctx, overlay ? 'Your route so far — close with Map or Esc' : 'Choose your next room. Every path climbs to the Drowned Moon.',
    640, 114, 14.5, PALETTE.dim, 'center', 600);

  // Paths first, under the nodes.
  for (const node of run.map.nodes) {
    for (const childId of node.children) {
      const child = nodeById(run.map, childId);
      const traveled = node.visited && child.visited;
      const open = node.id === run.nodeId && reachable.has(childId);
      ctx.strokeStyle = traveled ? 'rgba(255,200,87,.95)' : open ? 'rgba(127,231,196,.95)' : 'rgba(159,196,184,.34)';
      ctx.lineWidth = traveled || open ? 4 : 2.4;
      ctx.setLineDash(open ? [9, 7] : [3, 8]);
      ctx.lineDashOffset = open ? -G.time * 30 : 0;
      ctx.beginPath();
      ctx.moveTo(node.x, node.y - 24);
      ctx.quadraticCurveTo((node.x + child.x) / 2, (node.y + child.y) / 2, child.x, child.y + 24);
      ctx.stroke();
    }
  }
  ctx.setLineDash([]);

  for (const node of run.map.nodes) {
    const style = NODE_STYLE[node.type];
    const isReachable = !overlay && reachable.has(node.id);
    const isCurrent = node.id === run.nodeId;
    const r = node.type === 'boss' ? 33 : 25;
    const hot = isReachable && hovering(G, node.x - r, node.y - r, r * 2, r * 2);
    if (isReachable) {
      const pulse = r + 9 + Math.sin(G.time * 4) * 3;
      ctx.strokeStyle = 'rgba(255,200,87,.9)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(node.x, node.y, pulse, 0, Math.PI * 2); ctx.stroke();
    }
    const grad = ctx.createRadialGradient(node.x - 8, node.y - 10, 4, node.x, node.y, r + 6);
    grad.addColorStop(0, node.visited ? '#3d6b5e' : '#1d4a56');
    grad.addColorStop(1, '#0a2631');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(node.x, node.y, r + (hot ? 4 : 0), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = isCurrent ? '#ffc857' : style.color;
    ctx.lineWidth = isCurrent || hot ? 4 : 2.6;
    ctx.beginPath(); ctx.arc(node.x, node.y, r + (hot ? 4 : 0), 0, Math.PI * 2); ctx.stroke();
    drawIcon(ctx, style.icon, node.x, node.y, node.type === 'boss' ? 21 : 16,
      node.visited && !isCurrent ? 'rgba(234,246,239,.55)' : style.color);
    if (isCurrent) text(ctx, 'YOU ▸', node.x - r - 8, node.y + 1, 12.5, '#ffc857', 'right', 900);
    else if (node.type === 'boss') text(ctx, style.label, node.x + r + 12, node.y + 1, 14, '#aee9ff', 'left', 800);
    else if (hot) text(ctx, style.label, node.x, node.y + r + 15, 13, '#ffffff', 'center', 800);
    if (isReachable) button(G, 'node', node.x - r - 6, node.y - r - 6, (r + 6) * 2, (r + 6) * 2, node.id);
    if (hot) G.tooltip = `${style.label} — floor ${node.row + 1}. Click to enter.`;
  }

  // Legend.
  const legend = ['battle', 'elite', 'rest', 'shop', 'event', 'treasure', 'boss'];
  legend.forEach((type, i) => {
    const x = 286 + i * 118;
    drawIcon(ctx, NODE_STYLE[type].icon, x, 697, 11, NODE_STYLE[type].color);
    text(ctx, NODE_STYLE[type].label.replace('The Drowned Moon', 'Boss'), x + 16, 698, 12.5, PALETTE.dim, 'left', 700);
  });
  if (overlay) pillButton(ctx, G, 'closemap', 1120, 76, 110, 40, 'Close', { size: 15 });
}

// ---------- title / rooms / endings ----------

function drawTitle(ctx, G) {
  drawBackground(ctx, G, 'garden');
  drawHero(ctx, 238, 520, G.time, 0.4);
  drawEnemy(ctx, { sprite: 'vesper', flash: 0, lunge: 0, dead: false }, 1046, 512, G.time);
  text(ctx, 'G L A S S G A R D E N', 640, 128, 64, '#ffffff', 'center', 800, FONT.title);
  text(ctx, 'Deck of the Drowned Moon', 640, 176, 27, '#aee9ff', 'center', 600, FONT.title);
  text(ctx, 'A roguelike deckbuilder in a flooded glasshouse', 640, 212, 16.5, PALETTE.dim, 'center', 600);

  panel(ctx, 372, 232, 536, 212, 'rgba(5,28,38,.86)', 'rgba(127,231,196,.5)');
  const lines = [
    ['Climb the map', '8 floors of branching rooms — battle, elite, rest, shop, mystery, treasure — ending at the boss.'],
    ['Read the intents', 'Every enemy shows its next move. Block the big hit, weaken the swarm, kill what charges.'],
    ['Draft your deck', 'Win cards, relics and potions. Upgrade at rest, prune at the shop, build a plan that combos.'],
  ];
  lines.forEach(([head, body], i) => {
    const y = 266 + i * 64;
    text(ctx, head, 402, y, 17, '#ffc857', 'left', 800);
    ctx.font = `400 14px ${FONT.body}`;
    wrapText(ctx, body, 470).forEach((line, j) => text(ctx, line, 402, y + 21 + j * 17, 14, PALETTE.ink, 'left', 400));
  });
  text(ctx, 'Mouse: click cards & targets · Keys 1–5 select · Enter play · E end turn · D deck · Z/X/C potions',
    640, 456, 13.5, PALETTE.dim, 'center', 600);

  // A fanned preview of the starting hand.
  const preview = ['flare', 'guard', 'strike', 'mothwing', 'crescent'];
  preview.forEach((id, i) => {
    const x = 640 + (i - 2) * 128 - 58;
    const y = 486 + Math.abs(i - 2) * 12;
    drawCard(ctx, { id, up: false }, x, y, 116, 162, { angle: (i - 2) * 0.07 });
  });
  pillButton(ctx, G, 'begin', 520, 640, 240, 56, 'BEGIN THE RUN', { primary: true, size: 20 });
  text(ctx, `seed ${G.seed.toString(36)}`, 640, 710, 12, PALETTE.faint, 'center', 600);
}

function drawReward(ctx, G) {
  drawBackground(ctx, G, 'garden');
  drawHero(ctx, 190, 520, G.time, 0.5);
  const r = G.reward;
  text(ctx, r.elite ? 'ELITE SLAIN!' : 'VICTORY!', 640, 108, 44, '#ffc857', 'center', 800, FONT.title);
  const spoils = [`+${r.gold} gold`];
  if (r.relic) spoils.push(`relic: ${RELICS[r.relic].name}`);
  if (r.potion) spoils.push(`potion: ${POTIONS[r.potion].name}`);
  text(ctx, spoils.join('   ·   '), 640, 146, 18, PALETTE.ink, 'center', 700);
  text(ctx, 'Draft one card into your deck — or skip to keep it lean.', 640, 178, 15.5, PALETTE.dim, 'center', 600);
  r.cards.forEach((card, i) => {
    const x = 640 + (i - 1) * 252 - 104;
    const y = 212;
    const hot = hovering(G, x, y, 208, 290);
    drawCard(ctx, card, x, y - (hot ? 14 : 0), 208, 290, { hover: hot });
    button(G, 'rewardcard', x, y - 14, 208, 304, i);
    text(ctx, `key ${i + 1}`, x + 104, y + 312, 12.5, PALETTE.dim, 'center', 700);
  });
  pillButton(ctx, G, 'skipreward', 540, 566, 200, 50, 'Skip card', { size: 17 });
  text(ctx, `Deck: ${G.run.deck.length} cards · HP ${G.run.hp}/${G.run.maxHp} · Gold ${G.run.gold}`, 640, 646, 14.5, PALETTE.dim, 'center', 700);
}

function drawRest(ctx, G) {
  drawBackground(ctx, G, 'garden');
  drawHero(ctx, 300, 520, G.time, 0);
  // Campfire.
  const fx = 640, fy = 520;
  const glow = ctx.createRadialGradient(fx, fy - 40, 4, fx, fy - 40, 190);
  glow.addColorStop(0, 'rgba(255,180,80,.65)'); glow.addColorStop(1, 'rgba(255,140,50,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(fx, fy - 40, 190, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(fx - 58, fy); ctx.lineTo(fx + 52, fy - 18); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(fx + 58, fy); ctx.lineTo(fx - 52, fy - 18); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const fh = 86 - i * 22 + Math.sin(G.time * 6 + i * 2) * 8;
    ctx.fillStyle = ['#ff7a3c', '#ffb340', '#ffe9a8'][i];
    ctx.beginPath();
    ctx.moveTo(fx, fy - 16 - fh);
    ctx.quadraticCurveTo(fx + 34 - i * 9, fy - 40, fx + 16 - i * 5, fy - 12);
    ctx.quadraticCurveTo(fx, fy - 2, fx - 16 + i * 5, fy - 12);
    ctx.quadraticCurveTo(fx - 34 + i * 9, fy - 40, fx, fy - 16 - fh);
    ctx.fill();
  }
  text(ctx, 'A QUIET CLEARING', 640, 118, 38, '#ffffff', 'center', 800, FONT.title);
  text(ctx, 'Ferns, fireflies, and a moment to breathe. Choose one:', 640, 156, 16, PALETTE.dim, 'center', 600);
  const heal = Math.round(G.run.maxHp * TUNING.restHealFraction);
  const choices = [
    { id: 'restheal', icon: 'heart', title: 'Rest', body: `Heal ${heal} HP\n(${G.run.hp} → ${Math.min(G.run.maxHp, G.run.hp + heal)})`, color: '#ff7a8a' },
    { id: 'restupgrade', icon: 'star', title: 'Forge', body: 'Upgrade a card\nin your deck', color: '#ffc857' },
  ];
  choices.forEach((choice, i) => {
    const x = 470 + i * 340 - 130;
    const y = 206;
    const hot = hovering(G, x, y, 260, 190) && !G.restUsed;
    panel(ctx, x, y, 260, 190, hot ? 'rgba(20,70,80,.95)' : 'rgba(5,28,38,.9)', G.restUsed ? 'rgba(159,196,184,.3)' : choice.color);
    drawIcon(ctx, choice.icon, x + 130, y + 52, 30, choice.color);
    text(ctx, choice.title, x + 130, y + 102, 26, '#ffffff', 'center', 800, FONT.title);
    choice.body.split('\n').forEach((line, j) => text(ctx, line, x + 130, y + 134 + j * 22, 15.5, PALETTE.dim, 'center', 600));
    if (!G.restUsed) button(G, choice.id, x, y, 260, 190);
  });
  if (G.restUsed) text(ctx, 'The clearing has given what it can.', 640, 428, 15, PALETTE.dim, 'center', 700);
  pillButton(ctx, G, 'leave', 540, 586, 200, 52, 'Climb on →', { primary: true, size: 17 });
}

function drawShop(ctx, G) {
  drawBackground(ctx, G, 'garden');
  const shop = G.shop;
  text(ctx, 'THE POLLEN MARKET', 640, 96, 38, '#ffffff', 'center', 800, FONT.title);
  text(ctx, `"Fine cards, keeper. No refunds, only regrets."  ·  You have ${G.run.gold} gold`, 640, 132, 15.5, PALETTE.dim, 'center', 600);
  drawEnemy(ctx, { sprite: 'sporecap', flash: 0, lunge: 0, dead: false }, 148, 470, G.time);
  shop.cards.forEach((item, i) => {
    const x = 268 + i * 196;
    const y = 168;
    const afford = G.run.gold >= item.price && !item.sold;
    const hot = hovering(G, x, y, 176, 245) && afford;
    drawCard(ctx, item.card, x, y - (hot ? 10 : 0), 176, 245, { hover: hot, dim: item.sold || !afford });
    if (item.sold) text(ctx, 'SOLD', x + 88, y + 118, 26, '#ffc857', 'center', 900);
    drawIcon(ctx, 'coin', x + 52, y + 272, 13, '#ffc857');
    text(ctx, `${item.price}`, x + 72, y + 273, 19, afford ? '#ffe08a' : '#ff9d8a', 'left', 900);
    if (afford) button(G, 'shopcard', x, y - 10, 176, 290, i);
  });
  const tiles = [
    { id: 'shoprelic', icon: shop.relic.id ? RELICS[shop.relic.id].icon : 'star', title: shop.relic.id ? RELICS[shop.relic.id].name : 'No relic', body: shop.relic.id ? RELICS[shop.relic.id].text : '', price: shop.relic.price, sold: shop.relic.sold || !shop.relic.id },
    { id: 'shoppotion', icon: POTIONS[shop.potion.id].icon, title: POTIONS[shop.potion.id].name, body: POTIONS[shop.potion.id].text, price: shop.potion.price, sold: shop.potion.sold },
    { id: 'shopremove', icon: 'hex', title: 'Forget a card', body: 'Remove one card from your deck forever.', price: shop.removePrice, sold: shop.removeUsed },
  ];
  tiles.forEach((tile, i) => {
    const x = 268 + i * 262;
    const y = 478;
    const afford = G.run.gold >= tile.price && !tile.sold;
    const hot = hovering(G, x, y, 246, 118) && afford;
    panel(ctx, x, y, 246, 118, hot ? 'rgba(20,70,80,.95)' : 'rgba(5,28,38,.9)', afford ? 'rgba(255,200,87,.65)' : 'rgba(159,196,184,.3)');
    drawIcon(ctx, tile.icon, x + 36, y + 40, 20, '#ffd98a');
    text(ctx, tile.title, x + 66, y + 34, 17, '#ffffff', 'left', 800);
    ctx.font = `400 13px ${FONT.body}`;
    wrapText(ctx, tile.body, 214).slice(0, 2).forEach((line, j) => text(ctx, line, x + 16, y + 62 + j * 17, 13, PALETTE.dim, 'left', 400));
    if (tile.sold) text(ctx, 'SOLD', x + 123, y + 96, 16, '#ffc857', 'center', 900);
    else {
      drawIcon(ctx, 'coin', x + 92, y + 98, 11, '#ffc857');
      text(ctx, `${tile.price} gold`, x + 108, y + 99, 15, afford ? '#ffe08a' : '#ff9d8a', 'left', 800);
      if (afford) button(G, tile.id, x, y, 246, 118);
    }
  });
  pillButton(ctx, G, 'leave', 1026, 622, 190, 52, 'Leave shop →', { primary: true, size: 16 });
}

function drawEvent(ctx, G) {
  drawBackground(ctx, G, 'garden');
  drawHero(ctx, 216, 520, G.time, 0.2);
  const ev = G.event;
  panel(ctx, 356, 116, 640, 470, 'rgba(5,28,38,.92)', 'rgba(179,136,255,.55)');
  drawIcon(ctx, 'question', 676, 168, 26, '#d3a6ff');
  text(ctx, ev.title, 676, 216, 32, '#ffffff', 'center', 800, FONT.title);
  ctx.font = `400 16.5px ${FONT.body}`;
  wrapText(ctx, ev.body, 540).forEach((line, i) => text(ctx, line, 676, 256 + i * 24, 16.5, PALETTE.ink, 'center', 400));
  if (!ev.resolved) {
    ev.choices.forEach((choice, i) => {
      pillButton(ctx, G, 'eventchoice', 456, 368 + i * 66, 440, 52, choice.label, { size: 16.5, data: i });
    });
  } else {
    ctx.font = `600 17px ${FONT.body}`;
    wrapText(ctx, ev.resolved, 520).forEach((line, i) => text(ctx, line, 676, 392 + i * 25, 17, '#ffe9b0', 'center', 600));
    pillButton(ctx, G, 'leave', 576, 500, 200, 52, 'Climb on →', { primary: true, size: 17 });
  }
}

function drawTreasure(ctx, G) {
  drawBackground(ctx, G, 'garden');
  drawHero(ctx, 320, 520, G.time, 0.4);
  const t = G.treasure;
  const glow = ctx.createRadialGradient(700, 380, 10, 700, 380, 260);
  glow.addColorStop(0, 'rgba(255,205,92,.55)'); glow.addColorStop(1, 'rgba(255,170,60,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(700, 380, 260, 0, Math.PI * 2); ctx.fill();
  drawIcon(ctx, 'chest', 700, 392, 110, '#c98a3c');
  text(ctx, 'A SUNKEN CACHE', 640, 128, 40, '#ffffff', 'center', 800, FONT.title);
  text(ctx, `${t.gold} gold${t.relic ? ` and the ${RELICS[t.relic].name}` : ''} gleam under the floodwater.`,
    640, 172, 18, PALETTE.ink, 'center', 700);
  if (t.relic) text(ctx, RELICS[t.relic].text, 640, 202, 15.5, '#ffd98a', 'center', 700);
  pillButton(ctx, G, 'taketreasure', 520, 540, 240, 56, t.taken ? 'Taken ✓' : 'Take it all', { primary: !t.taken, disabled: t.taken, size: 19 });
  if (t.taken) pillButton(ctx, G, 'leave', 520, 612, 240, 52, 'Climb on →', { primary: true, size: 17 });
}

function drawEnd(ctx, G, won) {
  drawBackground(ctx, G, won ? 'garden' : 'boss');
  if (won) drawHero(ctx, 320, 520, G.time, 1);
  else drawEnemy(ctx, { sprite: 'vesper', flash: 0, lunge: 0, dead: false }, 960, 512, G.time);
  panel(ctx, 356, 96, 640, 500, 'rgba(5,28,38,.92)', won ? 'rgba(255,200,87,.7)' : 'rgba(255,93,143,.55)');
  text(ctx, won ? 'THE MOON SETS' : 'THE GARDEN CLAIMS YOU', 676, 150, 40, won ? '#ffc857' : '#ff9db1', 'center', 800, FONT.title);
  text(ctx, won
    ? 'Vesper dissolves into fireflies. Dawn, at last, through clean glass.'
    : `You fell on floor ${G.run.floor}. The moths will keep your lantern lit.`,
    676, 192, 16, PALETTE.ink, 'center', 600);
  const s = G.run.stats;
  const rows = [
    ['Rooms explored', `${s.rooms}`], ['Enemies slain', `${s.kills}`],
    ['Cards played', `${s.cardsPlayed}`], ['Turns taken', `${s.turns}`],
    ['Gold earned', `${s.goldEarned}`], ['Final deck', `${G.run.deck.length} cards`],
    ['Relics found', `${G.run.relics.length}`], ['HP remaining', `${Math.max(0, G.run.hp)} / ${G.run.maxHp}`],
  ];
  rows.forEach(([label, value], i) => {
    const x = 452 + (i % 2) * 300;
    const y = 248 + Math.floor(i / 2) * 52;
    text(ctx, label, x, y, 14.5, PALETTE.dim, 'left', 600);
    text(ctx, value, x + 196, y, 19, '#ffffff', 'right', 900);
  });
  text(ctx, 'Your deck:', 452, 472, 14.5, '#ffc857', 'left', 800);
  const names = G.run.deck.map((c) => cardDef(c).name);
  ctx.font = `400 13.5px ${FONT.body}`;
  wrapText(ctx, names.join(' · '), 540).slice(0, 3).forEach((line, i) =>
    text(ctx, line, 676, 496 + i * 19, 13.5, PALETTE.dim, 'center', 400));
  pillButton(ctx, G, 'again', 556, 596, 240, 56, 'NEW RUN (R)', { primary: true, size: 19 });
}

// ---------- overlays ----------

function drawDeckGrid(ctx, G, mode) {
  ctx.fillStyle = 'rgba(3,14,20,.88)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const title = mode === 'deck' ? `YOUR DECK — ${G.run.deck.length} CARDS` : G.choose.title.toUpperCase();
  text(ctx, title, 640, 84, 30, '#ffffff', 'center', 800, FONT.title);
  text(ctx, mode === 'deck'
    ? 'Your whole deck. In combat, cards cycle draw → hand → discard. Close with D or Esc.'
    : 'Click a card to choose it. Esc to cancel.',
    640, 116, 14.5, PALETTE.dim, 'center', 600);
  const sorted = G.run.deck.map((card, index) => ({ card, index }))
    .sort((a, b) => CARDS[a.card.id].cost - CARDS[b.card.id].cost || CARDS[a.card.id].name.localeCompare(CARDS[b.card.id].name));
  const cols = 6;
  const w = 150, h = 208;
  const rowsVisible = 2;
  const maxScroll = Math.max(0, Math.ceil(sorted.length / cols) - rowsVisible);
  G.deckScroll = Math.max(0, Math.min(maxScroll, G.deckScroll || 0));
  sorted.forEach(({ card, index }, i) => {
    const row = Math.floor(i / cols) - G.deckScroll;
    if (row < 0 || row >= rowsVisible) return;
    const col = i % cols;
    const x = 640 + (col - (cols - 1) / 2) * 168 - w / 2;
    const y = 146 + row * 232;
    const hot = hovering(G, x, y, w, h);
    const dim = mode === 'choose' && G.choose.mode === 'upgrade' && card.up;
    drawCard(ctx, card, x, y - (hot ? 8 : 0), w, h, { hover: hot, dim });
    if (mode === 'choose' && !dim) button(G, 'choosecard', x, y - 8, w, h + 8, index);
  });
  if (maxScroll > 0) {
    text(ctx, `scroll · row ${G.deckScroll + 1} of ${maxScroll + 1}`, 640, 640, 13, PALETTE.dim, 'center', 700);
    pillButton(ctx, G, 'deckup', 520, 656, 110, 40, '▲ Up', { size: 14, disabled: G.deckScroll === 0 });
    pillButton(ctx, G, 'deckdown', 650, 656, 110, 40, '▼ Down', { size: 14, disabled: G.deckScroll >= maxScroll });
  }
  pillButton(ctx, G, 'closeoverlay', 1090, 64, 130, 44, 'Close ✕', { size: 15 });
}

export function render(ctx, G) {
  G.buttons = [];
  G.tooltip = null;
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  switch (G.screen) {
    case 'title': drawTitle(ctx, G); break;
    case 'map': drawMapScreen(ctx, G); break;
    case 'combat': drawCombat(ctx, G); break;
    case 'reward': drawReward(ctx, G); break;
    case 'rest': drawRest(ctx, G); break;
    case 'shop': drawShop(ctx, G); break;
    case 'event': drawEvent(ctx, G); break;
    case 'treasure': drawTreasure(ctx, G); break;
    case 'victory': drawEnd(ctx, G, true); break;
    case 'death': drawEnd(ctx, G, false); break;
    default: drawTitle(ctx, G); break;
  }
  // Particles over everything except the top bar.
  for (const p of G.particles) {
    const a = Math.max(0, 1 - p.age / p.life);
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (G.overlay) G.tooltip = null;
  if (G.overlay === 'map' && G.screen !== 'map') drawMapScreen(ctx, G, true);
  if (G.overlay === 'deck') drawDeckGrid(ctx, G, 'deck');
  if (G.overlay === 'choose') drawDeckGrid(ctx, G, 'choose');
  drawTopBar(ctx, G);
  const status = document.getElementById('status');
  if (status) {
    const label = G.screen === 'combat' && G.combat
      ? `Combat turn ${G.combat.turn}. Energy ${G.combat.energy}. Hand ${G.combat.hand.length} cards. Enemies: ${G.combat.enemies.filter((e) => !e.dead).map((e) => `${e.name} ${e.hp} HP, intent ${intentText(G, e)}`).join('; ')}.`
      : `Glassgarden, screen ${G.screen}.`;
    if (status.textContent !== label) status.textContent = label;
  }
}
