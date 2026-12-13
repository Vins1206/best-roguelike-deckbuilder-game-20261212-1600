// Mouse and keyboard: click a card, click its target; or drive the whole
// run from the keyboard — 1-5 select, arrows aim, Enter plays, E ends the
// turn, D opens the deck, Z/X/C drink potions.

import { cardDef } from './cards.js';
import { nodeById } from './map.js';
import {
  applyChoose, backToMap, chooseEvent, enterNode, restHeal, say, shopBuyCard,
  shopBuyPotion, shopBuyRelic, startRun,
} from './state.js';
import { claimRewardCard, endTurn, playCard, usePotion } from './combat.js';
import { gainRelic } from './state.js';

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * 1280,
    y: (event.clientY - rect.top) / rect.height * 720,
  };
}

function selectOrPlay(G, index) {
  const c = G.combat;
  if (!c || c.over || !c.hand[index]) return;
  const def = cardDef(c.hand[index]);
  if (def.cost > c.energy) {
    say(G, `Not enough energy — ${def.name} costs ${def.cost}, you have ${c.energy}.`);
    G.events.push('hex');
    return;
  }
  if (def.target === 'enemy') {
    if (c.selected === index) {
      playCard(G, index, c.target);
    } else {
      c.selected = index;
      if (!c.enemies[c.target] || c.enemies[c.target].dead) {
        c.target = c.enemies.findIndex((e) => !e.dead);
      }
      G.events.push('card');
    }
  } else {
    playCard(G, index, c.target);
  }
}

export function handleClick(G, point) {
  // Topmost button wins: later registrations draw on top.
  for (let i = G.buttons.length - 1; i >= 0; i--) {
    const b = G.buttons[i];
    if (point.x < b.x || point.x > b.x + b.w || point.y < b.y || point.y > b.y + b.h) continue;
    dispatch(G, b.id, b.data);
    return true;
  }
  // Clicking empty space in combat cancels a selected card.
  if (G.screen === 'combat' && G.combat) G.combat.selected = -1;
  return false;
}

function dispatch(G, id, data) {
  switch (id) {
    case 'begin': case 'again': startRun(G); break;
    case 'node': {
      const node = nodeById(G.run.map, data);
      if (node) enterNode(G, node);
      break;
    }
    case 'card': selectOrPlay(G, data); break;
    case 'enemy': {
      const c = G.combat;
      if (!c) break;
      c.target = data;
      if (c.selected >= 0 && cardDef(c.hand[c.selected]).target === 'enemy') {
        playCard(G, c.selected, data);
      }
      break;
    }
    case 'endturn': endTurn(G); break;
    case 'potion': usePotion(G, data); break;
    case 'deck': G.overlay = G.overlay === 'deck' ? null : 'deck'; G.deckScroll = 0; break;
    case 'mapview':
      if (G.screen !== 'map') G.overlay = G.overlay === 'map' ? null : 'map';
      break;
    case 'closemap': case 'closeoverlay':
      if (G.overlay === 'choose' && G.choose?.after === 'shop') { /* keep shop */ }
      G.overlay = null; G.choose = null;
      break;
    case 'mute': G.muted = !G.muted; G.events.push('mute'); break;
    case 'pile': G.overlay = 'deck'; G.deckScroll = 0; break;
    case 'rewardcard': claimRewardCard(G, data); backToMap(G); break;
    case 'skipreward': backToMap(G); break;
    case 'restheal': restHeal(G); break;
    case 'restupgrade':
      G.overlay = 'choose';
      G.choose = { mode: 'upgrade', title: 'Upgrade a card', after: 'rest' };
      G.deckScroll = 0;
      break;
    case 'shopcard': shopBuyCard(G, data); break;
    case 'shoprelic': shopBuyRelic(G); break;
    case 'shoppotion': shopBuyPotion(G); break;
    case 'shopremove':
      G.overlay = 'choose';
      G.choose = { mode: 'remove', title: `Forget a card — ${G.shop.removePrice} gold`, after: 'shop' };
      G.deckScroll = 0;
      break;
    case 'eventchoice': chooseEvent(G, data); break;
    case 'taketreasure':
      if (!G.treasure.taken) {
        G.treasure.taken = true;
        if (G.treasure.relic) gainRelic(G, G.treasure.relic);
        G.events.push('coin');
      }
      break;
    case 'leave': backToMap(G); break;
    case 'choosecard': applyChoose(G, data); break;
    case 'deckup': G.deckScroll = Math.max(0, (G.deckScroll || 0) - 1); break;
    case 'deckdown': G.deckScroll = (G.deckScroll || 0) + 1; break;
    default: break;
  }
}

export function handleKey(G, key) {
  const k = key.toLowerCase();
  if (G.overlay) {
    if (k === 'escape' || k === 'd' && G.overlay === 'deck') {
      G.overlay = null; G.choose = null; return true;
    }
    if (k === 'arrowdown') { G.deckScroll = (G.deckScroll || 0) + 1; return true; }
    if (k === 'arrowup') { G.deckScroll = Math.max(0, (G.deckScroll || 0) - 1); return true; }
    return false;
  }
  if (G.screen === 'title' && (k === 'enter' || k === ' ')) { startRun(G); return true; }
  if ((G.screen === 'victory' || G.screen === 'death') && (k === 'r' || k === 'enter')) { startRun(G); return true; }
  if (k === '0') { G.muted = !G.muted; G.events.push('mute'); return true; }
  if (!G.run) return false;
  if (k === 'd') { G.overlay = 'deck'; G.deckScroll = 0; return true; }
  if (k === 'm' && G.screen !== 'map') { G.overlay = 'map'; return true; }
  const potionKeys = { z: 0, x: 1, c: 2 };
  if (k in potionKeys) { usePotion(G, potionKeys[k]); return true; }

  if (G.screen === 'reward' && ['1', '2', '3'].includes(k)) {
    claimRewardCard(G, Number(k) - 1);
    backToMap(G);
    return true;
  }
  if (G.screen !== 'combat' || !G.combat) return false;
  const c = G.combat;
  if (['1', '2', '3', '4', '5', '6', '7', '8', '9'].includes(k)) {
    const index = Number(k) - 1;
    if (c.hand[index]) selectOrPlay(G, index);
    return true;
  }
  if (k === 'arrowleft' || k === 'arrowright' || k === 'tab') {
    const alive = c.enemies.map((e, i) => (e.dead ? -1 : i)).filter((i) => i >= 0);
    if (!alive.length) return true;
    const at = alive.indexOf(c.target);
    const step = k === 'arrowleft' ? -1 : 1;
    c.target = alive[(at + step + alive.length) % alive.length];
    return true;
  }
  if (k === 'enter' || k === ' ') {
    if (c.selected >= 0) playCard(G, c.selected, c.target);
    return true;
  }
  if (k === 'e') { endTurn(G); return true; }
  if (k === 'escape') { c.selected = -1; return true; }
  return false;
}
