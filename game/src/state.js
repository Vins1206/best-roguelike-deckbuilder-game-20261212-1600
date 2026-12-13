// Run state: the hero, deck, gold, relics, potions and map, plus the
// non-combat rooms — rewards, rest, shop, events and treasure.

import { TUNING } from './config.js';
import { CARDS, DRAFT_POOL, POTIONS, RELICS, STARTER_DECK } from './cards.js';
import { encounterTier, generateMap, nodeById } from './map.js';
import { makeRng } from './random.js';
import { startCombat } from './combat.js';

export function newGame(seed) {
  return {
    screen: 'title',
    seed,
    rng: makeRng(seed),
    run: null,
    combat: null,
    reward: null,
    shop: null,
    event: null,
    overlay: null,       // 'deck' | 'map' | 'choose'
    choose: null,        // { mode: 'upgrade' | 'remove', title }
    message: '',
    messageUntil: 0,
    hover: null,
    buttons: [],
    particles: [],
    events: [],          // sound cues for main.js
    time: 0,
    shake: 0,
    muted: false,
    shotMode: false,
  };
}

export function startRun(G) {
  const rng = G.rng;
  G.run = {
    hp: TUNING.playerHp,
    maxHp: TUNING.playerHp,
    gold: TUNING.startGold,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [],
    potions: ['dew', null, null],
    map: generateMap(rng),
    nodeId: null,
    floor: 0,
    stats: { kills: 0, cardsPlayed: 0, turns: 0, goldEarned: 0, rooms: 0 },
    removeCost: 75,
  };
  G.combat = null;
  G.reward = null;
  G.overlay = null;
  G.screen = 'map';
  say(G, 'Choose a room. The Moon waits at the top of the dome.');
}

export function say(G, text, seconds = 3.2) {
  G.message = text;
  G.messageUntil = G.time + seconds;
}

export function hasRelic(G, id) {
  return G.run.relics.includes(id);
}

export function gainRelic(G, id) {
  if (!id || hasRelic(G, id)) return;
  G.run.relics.push(id);
  if (id === 'glassHeart') {
    G.run.maxHp += 10;
    G.run.hp = Math.min(G.run.maxHp, G.run.hp + 10);
  }
  say(G, `Relic gained: ${RELICS[id].name} — ${RELICS[id].text}`);
  G.events.push('relic');
}

export function randomRelic(G) {
  const owned = new Set(G.run.relics);
  const pool = Object.keys(RELICS).filter((id) => !owned.has(id));
  return pool.length ? G.rng.pick(pool) : null;
}

export function randomPotion(G) {
  return G.rng.pick(Object.keys(POTIONS));
}

export function draftChoices(G, count, rareBoost = 0) {
  const picks = [];
  const used = new Set();
  let guard = 0;
  while (picks.length < count && guard++ < 200) {
    const rarity = G.rng.weighted([
      ['common', 58], ['uncommon', 32], ['rare', 10 + rareBoost],
    ]);
    const pool = DRAFT_POOL.filter((id) => CARDS[id].rarity === rarity && !used.has(id));
    if (!pool.length) continue;
    const id = G.rng.pick(pool);
    used.add(id);
    picks.push({ id, up: false });
  }
  return picks;
}

export function enterNode(G, node) {
  const run = G.run;
  run.nodeId = node.id;
  run.floor = node.row + 1;
  run.stats.rooms += 1;
  node.visited = true;
  G.overlay = null;
  const rng = G.rng;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    const tier = node.type === 'boss' ? 'boss' : node.type === 'elite' ? 'elite' : encounterTier(node.row);
    startCombat(G, tier, node.type);
  } else if (node.type === 'rest') {
    G.screen = 'rest';
    G.restUsed = false;
  } else if (node.type === 'shop') {
    G.shop = makeShop(G);
    G.screen = 'shop';
  } else if (node.type === 'treasure') {
    const gold = rng.int(28, 48);
    run.gold += gold;
    run.stats.goldEarned += gold;
    G.treasure = { gold, relic: randomRelic(G), taken: false };
    G.screen = 'treasure';
  } else {
    G.event = makeEvent(G);
    G.screen = 'event';
  }
  G.events.push('room');
}

export function backToMap(G) {
  G.combat = null;
  G.reward = null;
  G.shop = null;
  G.event = null;
  G.overlay = null;
  G.screen = 'map';
  const node = nodeById(G.run.map, G.run.nodeId);
  if (node && node.type === 'boss') G.screen = 'victory';
}

function makeShop(G) {
  const discount = hasRelic(G, 'moonCoin') ? 0.75 : 1;
  const price = (base) => Math.max(5, Math.round(base * discount));
  const cards = draftChoices(G, 4, 6).map((card) => ({
    card,
    price: price({ common: 48, uncommon: 78, rare: 145 }[CARDS[card.id].rarity] + G.rng.int(-6, 10)),
    sold: false,
  }));
  return {
    cards,
    relic: { id: randomRelic(G), price: price(165), sold: false },
    potion: { id: randomPotion(G), price: price(52), sold: false },
    removePrice: price(G.run.removeCost),
    removeUsed: false,
  };
}

export function shopBuyCard(G, index) {
  const item = G.shop.cards[index];
  if (!item || item.sold || G.run.gold < item.price) return false;
  G.run.gold -= item.price;
  item.sold = true;
  G.run.deck.push(item.card);
  G.events.push('coin');
  say(G, `Bought ${CARDS[item.card.id].name}. Deck: ${G.run.deck.length} cards.`);
  return true;
}

export function shopBuyRelic(G) {
  const item = G.shop.relic;
  if (!item.id || item.sold || G.run.gold < item.price) return false;
  G.run.gold -= item.price;
  item.sold = true;
  gainRelic(G, item.id);
  return true;
}

export function shopBuyPotion(G) {
  const item = G.shop.potion;
  const slot = G.run.potions.indexOf(null);
  if (item.sold || slot === -1 || G.run.gold < item.price) return false;
  G.run.gold -= item.price;
  item.sold = true;
  G.run.potions[slot] = item.id;
  G.events.push('coin');
  return true;
}

const EVENTS = [
  {
    id: 'shrine', title: 'The Weeping Shrine',
    body: 'A stone moth weeps silver water into a basin. The inscription reads: "What the garden takes, the garden returns — changed."',
    choices: [
      { label: 'Offer 8 HP — gain a relic', act(G) { G.run.hp = Math.max(1, G.run.hp - 8); gainRelic(G, randomRelic(G)); return 'The water turns gold. Something ancient settles in your pack.'; } },
      { label: 'Drink deep — heal 14 HP', act(G) { G.run.hp = Math.min(G.run.maxHp, G.run.hp + 14); return 'Cold, sweet, and faintly luminous. You feel mended.'; } },
      { label: 'Walk away', act() { return 'The moth keeps weeping. So be it.'; } },
    ],
  },
  {
    id: 'fountain', title: 'Fountain of Loose Pages',
    body: 'Sodden pages orbit a fountain, each one a memory of a fight. One page keeps trying to climb into your deck.',
    choices: [
      { label: 'Take the page — add a rare card', act(G) { const c = draftChoices(G, 1, 400)[0]; G.run.deck.push(c); return `${CARDS[c.id].name} joins your deck.`; } },
      { label: 'Tear out a page — remove a card', act(G) { G.pendingRemove = true; return 'Choose a card to forget forever.'; } },
      { label: 'Scoop coins from the basin (+40 gold)', act(G) { G.run.gold += 40; G.run.stats.goldEarned += 40; return 'Forty gold, only slightly haunted.'; } },
    ],
  },
  {
    id: 'gambler', title: 'The Pollen Gambler',
    body: 'A beetle in a waistcoat shuffles three glowing seeds. "Double or nothing, keeper. The garden loves a wager."',
    choices: [
      { label: 'Wager 50 gold', act(G) { if (G.run.gold < 50) return 'You cannot cover the wager.'; G.run.gold -= 50; if (G.rng.chance(0.55)) { G.run.gold += 110; return 'The seed blooms gold! +110 gold.'; } return 'The seed blooms ash. The beetle bows.'; } },
      { label: 'Buy a potion (30 gold)', act(G) { const slot = G.run.potions.indexOf(null); if (slot === -1 || G.run.gold < 30) return 'No room, or no gold.'; G.run.gold -= 30; G.run.potions[slot] = randomPotion(G); return 'A stoppered vial, warm to the touch.'; } },
      { label: 'Decline politely', act() { return '"Another night, then."'; } },
    ],
  },
  {
    id: 'forge', title: 'The Sunken Forge',
    body: 'Embers still breathe under the floodwater. A hammer floats, waiting, as if held by an invisible smith.',
    choices: [
      { label: 'Forge — upgrade a random card', act(G) { const pool = G.run.deck.filter((c) => !c.up); if (!pool.length) return 'Every card already gleams.'; const c = G.rng.pick(pool); c.up = true; return `${CARDS[c.id].name} is reforged, brighter than before.`; } },
      { label: 'Temper yourself — +6 Max HP', act(G) { G.run.maxHp += 6; G.run.hp += 6; return 'You ring faintly when struck, now.'; } },
      { label: 'Leave the embers', act() { return 'Steam follows you out.'; } },
    ],
  },
];

function makeEvent(G) {
  const ev = G.rng.pick(EVENTS);
  return { ...ev, resolved: null };
}

export function chooseEvent(G, index) {
  const ev = G.event;
  if (!ev || ev.resolved) return;
  const choice = ev.choices[index];
  if (!choice) return;
  ev.resolved = choice.act(G);
  G.events.push('event');
  if (G.pendingRemove) {
    G.pendingRemove = false;
    G.overlay = 'choose';
    G.choose = { mode: 'remove', title: 'Forget a card forever', after: 'event' };
  }
}

export function restHeal(G) {
  if (G.restUsed) return;
  G.restUsed = true;
  const amount = Math.round(G.run.maxHp * TUNING.restHealFraction);
  G.run.hp = Math.min(G.run.maxHp, G.run.hp + amount);
  say(G, `You rest among the ferns. +${amount} HP.`);
  G.events.push('heal');
}

export function applyChoose(G, deckIndex) {
  const card = G.run.deck[deckIndex];
  if (!card || !G.choose) return;
  if (G.choose.mode === 'upgrade') {
    if (card.up) { say(G, 'That card is already upgraded.'); return; }
    card.up = true;
    G.restUsed = true;
    say(G, `${CARDS[card.id].name}+ — reforged in lantern light.`);
    G.events.push('relic');
  } else if (G.choose.mode === 'remove') {
    if (G.choose.after === 'shop') {
      if (G.run.gold < G.shop.removePrice) { say(G, 'Not enough gold.'); return; }
      G.run.gold -= G.shop.removePrice;
      G.run.removeCost += 25;
      G.shop.removeUsed = true;
    }
    G.run.deck.splice(deckIndex, 1);
    say(G, `${CARDS[card.id].name} is forgotten. Deck: ${G.run.deck.length} cards.`);
    G.events.push('card');
  }
  G.overlay = null;
  G.choose = null;
}
