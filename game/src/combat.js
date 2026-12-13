// Combat: energy, hand, draw/discard piles, enemy intents, statuses and
// the turn cycle. Playing a card is a plan: weaken what will hit hard,
// block what you cannot kill, and spend every point of energy.

import { TUNING } from './config.js';
import { CARDS, ENCOUNTERS, ENEMIES, POTIONS, cardDef } from './cards.js';
import { draftChoices, gainRelic, hasRelic, randomPotion, randomRelic, say } from './state.js';

export function startCombat(G, tier, nodeType) {
  const rng = G.rng;
  const kinds = rng.pick(ENCOUNTERS[tier]);
  const enemies = kinds.map((kind, i) => {
    const def = ENEMIES[kind];
    const hp = rng.int(def.hp[0], def.hp[1]);
    return {
      kind, name: def.name, sprite: def.sprite,
      hp, maxHp: hp, block: 0,
      strength: 0, weak: 0, vuln: 0, poison: 0, thorns: 0,
      moveIndex: rng.int(0, def.moves.length - 1),
      intent: null, slot: i, flash: 0, lunge: 0, dead: false, charged: false,
    };
  });
  const combat = {
    tier, nodeType, enemies,
    draw: rng.shuffle(G.run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [],
    energy: TUNING.energyPerTurn, maxEnergy: TUNING.energyPerTurn,
    playerBlock: hasRelic(G, 'rootBoots') ? 7 : 0,
    strength: hasRelic(G, 'emberSeed') ? 1 : 0,
    dex: 0, weak: 0, vuln: 0, poison: 0,
    thorns: hasRelic(G, 'thornRing') ? 2 : 0,
    regen: 0, turn: 1, selected: -1, target: 0,
    floaters: [], log: [], over: false, won: false,
    firstTurnBonus: (hasRelic(G, 'starCompass') ? 1 : 0),
    firstDrawBonus: (hasRelic(G, 'mothLantern') ? 1 : 0),
  };
  G.combat = combat;
  G.screen = 'combat';
  for (const enemy of enemies) rollIntent(G, enemy, true);
  beginPlayerTurn(G, true);
  const names = enemies.map((e) => e.name).join(' + ');
  say(G, nodeType === 'boss' ? 'Vesper, the Drowned Moon, opens her eyes.' : `${names} — read the intents, then play your hand.`);
  log(G, `Turn 1 — ${names}`);
}

export function log(G, text) {
  if (!G.combat) return;
  G.combat.log.unshift(text);
  G.combat.log = G.combat.log.slice(0, 5);
}

export function floater(G, x, y, text, color, big = false) {
  if (!G.combat) return;
  G.combat.floaters.push({ x, y, text, color, big, age: 0, life: G.shotMode ? 30 : 1.35 });
}

export function burst(G, x, y, color, count = 16) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 40 + Math.random() * 170;
    G.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      life: 0.5 + Math.random() * 0.7, age: 0, color, size: 2 + Math.random() * 3.5,
    });
  }
}

function rollIntent(G, enemy, first = false) {
  const moves = ENEMIES[enemy.kind].moves;
  if (!first) {
    enemy.moveIndex = (enemy.moveIndex + 1) % moves.length;
    // A little unpredictability, but a charge always telegraphs its blow.
    if (!enemy.charged && G.rng.chance(0.22)) {
      enemy.moveIndex = G.rng.int(0, moves.length - 1);
    }
  }
  enemy.intent = { ...moves[enemy.moveIndex] };
  enemy.charged = enemy.intent.type === 'charge';
}

export function intentDamage(G, enemy) {
  const c = G.combat;
  if (!enemy.intent || enemy.intent.type !== 'attack') return 0;
  let dmg = enemy.intent.amount + enemy.strength;
  if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (c && c.vuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

export function intentText(G, enemy) {
  const it = enemy.intent;
  if (!it) return '';
  if (it.type === 'attack') return `${intentDamage(G, enemy)}${it.hits ? '×' + it.hits : ''}`;
  if (it.type === 'defend') return `${it.block}`;
  if (it.type === 'buff') return 'BUFF';
  if (it.type === 'debuff') return 'HEX';
  if (it.type === 'charge') return 'CHARGE';
  return '';
}

function drawCards(G, count) {
  const c = G.combat;
  for (let i = 0; i < count; i++) {
    if (c.hand.length >= 10) return;
    if (!c.draw.length) {
      if (!c.discard.length) return;
      c.draw = G.rng.shuffle(c.discard);
      c.discard = [];
      log(G, 'Discard shuffled back into the deck.');
    }
    c.hand.push(c.draw.pop());
  }
}

function beginPlayerTurn(G, first = false) {
  const c = G.combat;
  if (!first) {
    c.playerBlock = 0;
    if (c.poison > 0) {
      hurtPlayer(G, c.poison, true);
      floater(G, 250, 300, `☠ ${c.poison}`, '#b388ff');
      c.poison = Math.max(0, c.poison - 1);
      if (G.run.hp <= 0) return finishCombat(G, false);
    }
    if (c.regen > 0) {
      G.run.hp = Math.min(G.run.maxHp, G.run.hp + c.regen);
      floater(G, 250, 330, `+${c.regen} HP`, '#8ee08a');
    }
  }
  c.energy = c.maxEnergy + (first ? c.firstTurnBonus : 0);
  c.selected = -1;
  drawCards(G, TUNING.handSize + (first ? c.firstDrawBonus : 0));
}

export function canPlay(G, handIndex) {
  const c = G.combat;
  if (!c || c.over) return false;
  const card = c.hand[handIndex];
  return !!card && cardDef(card).cost <= c.energy;
}

export function playCard(G, handIndex, targetIndex) {
  const c = G.combat;
  if (!c || c.over || !canPlay(G, handIndex)) return false;
  const instance = c.hand[handIndex];
  const card = cardDef(instance);
  const alive = c.enemies.filter((e) => !e.dead);
  let target = c.enemies[targetIndex];
  if (card.target === 'enemy' && (!target || target.dead)) target = alive[0];
  if (card.target === 'enemy' && !target) return false;

  c.energy -= card.cost;
  c.hand.splice(handIndex, 1);
  c.selected = -1;
  G.run.stats.cardsPlayed += 1;
  G.events.push(card.type === 'attack' ? 'slash' : 'card');
  log(G, `Played ${card.name}.`);

  const targets = card.target === 'all' ? alive : card.target === 'enemy' ? [target] : [];
  if (card.dmg) {
    for (const enemy of targets) {
      const hits = card.hits || 1;
      for (let h = 0; h < hits && !enemy.dead; h++) {
        let dmg = card.dmg + c.strength;
        if (card.execute && enemy.vuln > 0) dmg *= 2;
        if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
        if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
        damageEnemy(G, enemy, dmg, card.pierce);
      }
    }
  }
  for (const enemy of targets) {
    if (enemy.dead) continue;
    if (card.poison) { enemy.poison += card.poison; floater(G, enemyX(G, enemy), 210, `☠ +${card.poison}`, '#c39bff'); }
    if (card.vuln) { enemy.vuln += card.vuln; floater(G, enemyX(G, enemy), 238, `Vulnerable ${enemy.vuln}`, '#ff9db1'); }
    if (card.weak) { enemy.weak += card.weak; floater(G, enemyX(G, enemy), 238, `Weak ${enemy.weak}`, '#9fd8ff'); }
  }
  if (card.block) gainBlock(G, card.block);
  if (card.mirror) {
    const strongest = Math.max(0, ...alive.map((e) => intentDamage(G, e) * (e.intent?.hits || 1)));
    gainBlock(G, Math.max(5, strongest) + (card.mirrorBonus || 0));
  }
  if (card.energy) { c.energy += card.energy; floater(G, 118, 560, `+${card.energy} Energy`, '#ffc857', true); }
  if (card.maxEnergy) { c.maxEnergy += card.maxEnergy; c.energy += card.maxEnergy; floater(G, 250, 300, '+1 Energy / turn', '#ffc857', true); }
  if (card.strength) { c.strength += card.strength; floater(G, 250, 300, `+${card.strength} Strength`, '#ffb37a', true); }
  if (card.dex) { c.dex += card.dex; floater(G, 250, 300, `+${card.dex} Dexterity`, '#7fe7c4', true); }
  if (card.thorns) { c.thorns += card.thorns; floater(G, 250, 300, `Thorns ${c.thorns}`, '#8ee08a', true); }
  if (card.regen) { c.regen += card.regen; floater(G, 250, 300, `Regen ${c.regen}`, '#8ee08a', true); }
  if (card.heal) healPlayer(G, card.heal);
  if (card.cleanse) { c.weak = 0; c.vuln = 0; c.poison = 0; floater(G, 250, 270, 'Cleansed', '#aee9ff', true); }
  if (card.selfDmg) hurtPlayer(G, card.selfDmg, true);
  if (card.draw) drawCards(G, card.draw);

  if (card.type === 'power' || card.exhaust) c.exhaust.push(instance);
  else c.discard.push(instance);

  if (G.run.hp <= 0) { finishCombat(G, false); return true; }
  if (c.enemies.every((e) => e.dead)) finishCombat(G, true);
  return true;
}

export function gainBlock(G, amount) {
  const c = G.combat;
  const total = amount + c.dex;
  c.playerBlock += total;
  floater(G, 250, 360, `Block +${total}`, '#9fd8ff', true);
  G.events.push('block');
}

export function healPlayer(G, amount) {
  G.run.hp = Math.min(G.run.maxHp, G.run.hp + amount);
  floater(G, 250, 330, `+${amount} HP`, '#8ee08a', true);
  G.events.push('heal');
}

export function enemyX(G, enemy) {
  const n = G.combat.enemies.length;
  const slots = n === 1 ? [905] : n === 2 ? [735, 1035] : [642, 892, 1140];
  return slots[Math.min(enemy.slot, slots.length - 1)];
}

export function damageEnemy(G, enemy, amount, pierce = false) {
  let dmg = amount;
  let blocked = 0;
  if (!pierce && enemy.block > 0) {
    blocked = Math.min(enemy.block, dmg);
    enemy.block -= blocked;
    dmg -= blocked;
  }
  enemy.hp -= dmg;
  enemy.flash = 1;
  const x = enemyX(G, enemy);
  floater(G, x + (Math.random() * 50 - 25), 250, dmg > 0 ? `-${dmg}` : 'BLOCKED', dmg >= 12 ? '#ffc857' : '#ffffff', dmg >= 10);
  if (blocked) floater(G, x, 285, `Block ${blocked}`, '#9fd8ff');
  burst(G, x, 330, dmg > 0 ? '#ff7a66' : '#9fd8ff', dmg > 0 ? 18 : 8);
  G.shake = Math.max(G.shake, dmg >= 12 ? 7 : 3);
  G.events.push('hit');
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    enemy.hp = 0;
    G.run.stats.kills += 1;
    floater(G, x, 200, 'SLAIN', '#ffc857', true);
    burst(G, x, 330, '#ffc857', 42);
    log(G, `${enemy.name} is slain.`);
    G.events.push('kill');
  }
}

export function hurtPlayer(G, amount, ignoreBlock = false) {
  const c = G.combat;
  let dmg = amount;
  if (!ignoreBlock && c && c.playerBlock > 0) {
    const blocked = Math.min(c.playerBlock, dmg);
    c.playerBlock -= blocked;
    dmg -= blocked;
    if (blocked) floater(G, 250, 390, `Block ${blocked}`, '#9fd8ff');
  }
  G.run.hp -= dmg;
  if (dmg > 0) {
    floater(G, 250, 300, `-${dmg}`, '#ff7a66', dmg >= 10);
    burst(G, 250, 360, '#ff7a66', 14);
    G.shake = Math.max(G.shake, 5);
    G.events.push('hurt');
  }
  return dmg;
}

export function endTurn(G) {
  const c = G.combat;
  if (!c || c.over) return;
  c.discard.push(...c.hand);
  c.hand = [];
  c.selected = -1;
  G.run.stats.turns += 1;
  log(G, `— Enemy turn ${c.turn} —`);
  G.events.push('endturn');

  for (const enemy of c.enemies) {
    if (enemy.dead) continue;
    if (enemy.poison > 0) {
      enemy.hp -= enemy.poison;
      floater(G, enemyX(G, enemy), 230, `☠ ${enemy.poison}`, '#c39bff', true);
      enemy.poison = Math.max(0, enemy.poison - 1);
      if (enemy.hp <= 0) {
        enemy.dead = true; enemy.hp = 0;
        G.run.stats.kills += 1;
        floater(G, enemyX(G, enemy), 190, 'POISONED', '#c39bff', true);
        continue;
      }
    }
    enemy.block = 0;
    actEnemy(G, enemy);
    if (G.run.hp <= 0) { finishCombat(G, false); return; }
    enemy.weak = Math.max(0, enemy.weak - 1);
    enemy.vuln = Math.max(0, enemy.vuln - 1);
    rollIntent(G, enemy);
  }
  if (c.enemies.every((e) => e.dead)) { finishCombat(G, true); return; }
  c.weak = Math.max(0, c.weak - 1);
  c.vuln = Math.max(0, c.vuln - 1);
  c.turn += 1;
  beginPlayerTurn(G);
  log(G, `Turn ${c.turn} — your move.`);
}

function actEnemy(G, enemy) {
  const c = G.combat;
  const it = enemy.intent;
  if (!it) return;
  enemy.lunge = 1;
  const x = enemyX(G, enemy);
  if (it.type === 'attack') {
    const hits = it.hits || 1;
    for (let h = 0; h < hits; h++) {
      const dealt = hurtPlayer(G, intentDamage(G, enemy));
      log(G, `${enemy.name} hits for ${intentDamage(G, enemy)}${dealt < intentDamage(G, enemy) ? ' (blocked)' : ''}.`);
      if (c.thorns > 0 && !enemy.dead) {
        enemy.hp -= c.thorns;
        floater(G, x, 300, `Thorns ${c.thorns}`, '#8ee08a');
        if (enemy.hp <= 0) { enemy.dead = true; enemy.hp = 0; G.run.stats.kills += 1; }
      }
      if (G.run.hp <= 0) return;
    }
    if (it.weak) { c.weak += it.weak; floater(G, 250, 265, `Weak ${c.weak}`, '#9fd8ff'); }
    if (it.vuln) { c.vuln += it.vuln; floater(G, 250, 265, `Vulnerable ${c.vuln}`, '#ff9db1'); }
    if (it.poison) { c.poison += it.poison; floater(G, 250, 265, `☠ +${it.poison}`, '#c39bff'); }
    if (it.block) enemy.block += it.block;
  } else if (it.type === 'defend') {
    enemy.block += it.block || 0;
    if (it.thorns) enemy.thorns += it.thorns;
    floater(G, x, 250, `Block +${it.block}`, '#9fd8ff', true);
    G.events.push('block');
  } else if (it.type === 'buff') {
    if (it.strength) { enemy.strength += it.strength; floater(G, x, 250, `+${it.strength} Strength`, '#ffb37a', true); }
    if (it.block) enemy.block += it.block;
    if (it.thorns) enemy.thorns += it.thorns;
    if (it.healAlly) {
      const ally = c.enemies.filter((e) => !e.dead).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
      if (ally) { ally.hp = Math.min(ally.maxHp, ally.hp + it.healAlly); floater(G, enemyX(G, ally), 250, `+${it.healAlly} HP`, '#8ee08a'); }
    }
    G.events.push('buff');
  } else if (it.type === 'debuff') {
    if (it.weak) { c.weak += it.weak; floater(G, 250, 270, `Weak ${c.weak}`, '#9fd8ff', true); }
    if (it.vuln) { c.vuln += it.vuln; floater(G, 250, 300, `Vulnerable ${c.vuln}`, '#ff9db1', true); }
    G.events.push('hex');
  } else if (it.type === 'charge') {
    floater(G, x, 230, 'CHARGING…', '#ffc857', true);
    G.events.push('charge');
  }
}

export function usePotion(G, slot) {
  const c = G.combat;
  const id = G.run.potions[slot];
  if (!id) return false;
  const strong = hasRelic(G, 'pollenPouch') ? 1.5 : 1;
  if (id === 'dew') {
    if (G.screen !== 'combat' && G.screen !== 'map') return false;
    G.run.hp = Math.min(G.run.maxHp, G.run.hp + Math.round(20 * strong));
    if (c) floater(G, 250, 320, `+${Math.round(20 * strong)} HP`, '#8ee08a', true);
  } else {
    if (!c || c.over) { say(G, 'That potion needs a fight.'); return false; }
    if (id === 'jar') for (const e of c.enemies.filter((x) => !x.dead)) damageEnemy(G, e, Math.round(12 * strong));
    if (id === 'sap') gainBlock(G, Math.round(12 * strong));
    if (id === 'pollen') { c.energy += 1; drawCards(G, Math.round(3 * strong)); }
  }
  G.run.potions[slot] = null;
  say(G, `Used ${POTIONS[id].name}.`);
  G.events.push('potion');
  if (c && c.enemies.every((e) => e.dead)) finishCombat(G, true);
  return true;
}

function finishCombat(G, won) {
  const c = G.combat;
  if (!c || c.over) return;
  c.over = true;
  c.won = won;
  if (!won) {
    G.screen = 'death';
    G.events.push('death');
    return;
  }
  if (hasRelic(G, 'dewCharm')) G.run.hp = Math.min(G.run.maxHp, G.run.hp + 3);
  if (c.nodeType === 'boss') {
    G.screen = 'victory';
    G.events.push('victory');
    return;
  }
  const elite = c.nodeType === 'elite';
  let gold = G.rng.int(...(elite ? TUNING.eliteGold : TUNING.rewardGold));
  if (hasRelic(G, 'brassKey')) gold = Math.round(gold * 1.3);
  G.run.gold += gold;
  G.run.stats.goldEarned += gold;
  const potionSlot = G.run.potions.indexOf(null);
  const potion = potionSlot !== -1 && G.rng.chance(elite ? 0.8 : 0.4) ? randomPotion(G) : null;
  if (potion) G.run.potions[potionSlot] = potion;
  G.reward = {
    gold,
    cards: draftChoices(G, 3, elite ? 26 : 0),
    relic: elite ? randomRelic(G) : null,
    potion,
    elite,
    taken: false,
  };
  if (G.reward.relic) gainRelic(G, G.reward.relic);
  G.screen = 'reward';
  G.events.push('win');
  say(G, elite ? 'Elite slain. Choose a card for your deck.' : 'Victory. Draft one card into your deck.');
}

export function claimRewardCard(G, index) {
  if (!G.reward || G.reward.taken) return;
  const card = G.reward.cards[index];
  if (!card) return;
  G.reward.taken = true;
  G.run.deck.push(card);
  say(G, `${CARDS[card.id].name} joins your deck (${G.run.deck.length} cards).`);
  G.events.push('card');
}
