// Screenshot scenes (?shot=cover|map|reward|boss): real runs staged at
// their most legible moments — a three-enemy fight with intents and a
// targeting arrow, the branching map mid-climb, an elite draft, and the
// Drowned Moon herself. Everything shown is the game's own state.

import { startRun } from './state.js';
import { burst, floater, startCombat } from './combat.js';

function enrichRun(G, { floor = 3, hp = 54, gold = 143, relics = [], extraDeck = [], potions = ['dew', 'jar', 'pollen'] } = {}) {
  startRun(G);
  G.run.floor = floor;
  G.run.hp = hp;
  G.run.gold = gold;
  G.run.relics = relics.slice();
  G.run.potions = potions.slice();
  for (const id of extraDeck) G.run.deck.push({ id, up: id.endsWith('+') });
  G.run.deck = G.run.deck.map((c) => ({ id: c.id.replace('+', ''), up: c.up }));
  G.message = '';
  G.messageUntil = 0;
}

function stageCover(G) {
  enrichRun(G, {
    floor: 5, hp: 54, gold: 143,
    relics: ['mothLantern', 'emberSeed', 'thornRing', 'dewCharm'],
    extraDeck: ['execution+', 'crescent', 'pollenVeil', 'supernova', 'shard', 'thornCrown'],
  });
  startCombat(G, 'late', 'battle');
  const c = G.combat;
  c.enemies = [
    { kind: 'hound', name: 'Briar Hound', sprite: 'hound', hp: 21, maxHp: 31, block: 0, strength: 0, weak: 0, vuln: 0, poison: 3, thorns: 0, moveIndex: 1, intent: { type: 'attack', amount: 5, hits: 2 }, slot: 0, flash: 0, lunge: 0, dead: false, charged: false },
    { kind: 'wraith', name: 'Pollen Wraith', sprite: 'wraith', hp: 18, maxHp: 26, block: 0, strength: 0, weak: 0, vuln: 2, poison: 0, thorns: 0, moveIndex: 1, intent: { type: 'debuff', vuln: 2 }, slot: 1, flash: 0, lunge: 0, dead: false, charged: false },
    { kind: 'tortoise', name: 'Thornback', sprite: 'tortoise', hp: 34, maxHp: 44, block: 8, strength: 0, weak: 2, vuln: 0, poison: 0, thorns: 2, moveIndex: 1, intent: { type: 'attack', amount: 11 }, slot: 2, flash: 0, lunge: 0, dead: false, charged: false },
  ];
  c.hand = [
    { id: 'shard', up: false },
    { id: 'execution', up: true },
    { id: 'crescent', up: false },
    { id: 'pollenVeil', up: false },
    { id: 'supernova', up: false },
  ];
  c.draw = G.run.deck.slice(0, 7);
  c.discard = G.run.deck.slice(7, 11);
  c.exhaust = [{ id: 'dewdrop', up: false }];
  c.energy = 2;
  c.maxEnergy = 3;
  c.playerBlock = 9;
  c.strength = 1;
  c.thorns = 2;
  c.turn = 3;
  c.selected = 1;
  c.target = 1;
  c.log = ['Turn 3 — Execution Bloom readied.', 'Pollen Wraith is Vulnerable.', 'Briar Hound will bite twice.'];
  G.message = '';
  G.messageUntil = 0;
  floater(G, 642, 252, '-12', '#ffc857', true);
  floater(G, 196, 292, 'Block +9', '#9fd8ff', true);
  burst(G, 642, 330, '#ff7a66', 22);
  burst(G, 892, 320, '#d3a6ff', 16);
}

function stageMap(G) {
  enrichRun(G, {
    floor: 4, hp: 58, gold: 121,
    relics: ['mothLantern', 'rootBoots'],
    extraDeck: ['crescent', 'thornLash', 'pollenVeil'],
    potions: ['dew', 'sap', null],
  });
  // Walk a real path up the first three floors.
  let node = G.run.map.rows[0][1];
  for (let row = 0; row < 3; row++) {
    node.visited = true;
    G.run.nodeId = node.id;
    const nextId = node.children[Math.min(1, node.children.length - 1)];
    node = G.run.map.nodes.find((n) => n.id === nextId);
  }
  node.visited = true;
  G.run.nodeId = node.id;
  G.run.floor = node.row + 1;
  G.run.stats.rooms = 4;
  G.screen = 'map';
  G.message = 'Floor 4 — gold rings are open roads. Choose the next room.';
  G.messageUntil = G.time + 999;
}

function stageReward(G) {
  enrichRun(G, {
    floor: 6, hp: 49, gold: 187,
    relics: ['mothLantern', 'emberSeed', 'thornRing'],
    extraDeck: ['crescent', 'needleRain', 'pollenVeil', 'sporeCloud'],
  });
  G.reward = {
    gold: 48,
    cards: [
      { id: 'starfall', up: false },
      { id: 'moonwell', up: false },
      { id: 'execution', up: false },
    ],
    relic: 'starCompass',
    potion: 'jar',
    elite: true,
    taken: false,
  };
  G.run.relics.push('starCompass');
  G.screen = 'reward';
  G.message = '';
  G.messageUntil = 0;
}

function stageBoss(G) {
  enrichRun(G, {
    floor: 8, hp: 47, gold: 96,
    relics: ['mothLantern', 'emberSeed', 'thornRing', 'starCompass', 'glassHeart'],
    extraDeck: ['eclipse', 'execution+', 'mirrorPetal', 'secondBloom', 'dewdrop', 'starfall', 'thornCrown', 'crescent'],
  });
  G.run.maxHp = 82;
  startCombat(G, 'boss', 'boss');
  const c = G.combat;
  const vesper = c.enemies[0];
  vesper.hp = 86;
  vesper.vuln = 1;
  vesper.strength = 2;
  vesper.intent = { type: 'charge' };
  vesper.charged = true;
  c.hand = [
    { id: 'eclipse', up: false },
    { id: 'guard', up: true },
    { id: 'execution', up: true },
    { id: 'secondBloom', up: false },
    { id: 'dewdrop', up: false },
  ];
  c.draw = G.run.deck.slice(0, 9);
  c.discard = G.run.deck.slice(9, 14);
  c.energy = 3;
  c.maxEnergy = 3;
  c.playerBlock = 12;
  c.strength = 2;
  c.regen = 3;
  c.thorns = 2;
  c.turn = 4;
  c.selected = 0;
  c.target = 0;
  c.log = ['Turn 4 — Vesper is charging.', 'Next turn: a 21-damage blow.', 'End it now, or block everything.'];
  G.message = '';
  G.messageUntil = 0;
  floater(G, 905, 318, '-16', '#ffc857', true);
  burst(G, 905, 370, '#b388ff', 30);
}

export function stageShot(G, name) {
  G.shotMode = true;
  G.time = 12.34;
  if (name === 'map') stageMap(G);
  else if (name === 'reward') stageReward(G);
  else if (name === 'boss') stageBoss(G);
  else stageCover(G);
  G.time = 12.34;
}
