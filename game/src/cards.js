// The card pool, relics, potions and enemy bestiary of the Glassgarden.
// Cards are data: combat.js reads these fields, render.js paints the art
// named by `art`. `up` overrides fields when a card is upgraded at a rest.

export const CARDS = {
  strike:      { name: 'Moonpetal Strike', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', art: 'slash', hue: 350, dmg: 6, up: { dmg: 9 } },
  guard:       { name: 'Glass Guard', cost: 1, type: 'skill', rarity: 'starter', target: 'self', art: 'shield', hue: 170, block: 5, up: { block: 8 } },
  flare:       { name: 'Lantern Flare', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', art: 'lantern', hue: 40, dmg: 7, vuln: 1, up: { dmg: 10, vuln: 2 } },
  mothwing:    { name: 'Mothwing Step', cost: 1, type: 'skill', rarity: 'starter', target: 'self', art: 'moth', hue: 265, block: 4, draw: 1, up: { block: 7, draw: 2 } },

  shard:       { name: 'Glass Shard', cost: 0, type: 'attack', rarity: 'common', target: 'enemy', art: 'shard', hue: 195, dmg: 4, up: { dmg: 6 } },
  thornLash:   { name: 'Thorn Lash', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', art: 'thorn', hue: 120, dmg: 6, poison: 2, up: { dmg: 8, poison: 3 } },
  crescent:    { name: 'Crescent Arc', cost: 1, type: 'attack', rarity: 'common', target: 'all', art: 'crescent', hue: 220, dmg: 5, up: { dmg: 8 } },
  briarSnare:  { name: 'Briar Snare', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', art: 'snare', hue: 95, dmg: 6, weak: 2, up: { dmg: 9, weak: 3 } },
  venomKiss:   { name: 'Venom Kiss', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', art: 'venom', hue: 285, dmg: 3, poison: 4, up: { dmg: 5, poison: 6 } },
  pollenVeil:  { name: 'Pollen Veil', cost: 1, type: 'skill', rarity: 'common', target: 'self', art: 'pollen', hue: 48, block: 8, up: { block: 12 } },
  dewdrop:     { name: 'Dewdrop', cost: 0, type: 'skill', rarity: 'common', target: 'self', art: 'dew', hue: 200, energy: 1, exhaust: true, up: { energy: 2 } },
  secondBloom: { name: 'Second Bloom', cost: 1, type: 'skill', rarity: 'common', target: 'self', art: 'bloom', hue: 330, draw: 2, up: { draw: 3 } },
  ironbark:    { name: 'Ironbark', cost: 2, type: 'skill', rarity: 'common', target: 'self', art: 'bark', hue: 28, block: 14, up: { block: 20 } },
  sporeCloud:  { name: 'Spore Cloud', cost: 1, type: 'skill', rarity: 'common', target: 'all', art: 'spore', hue: 140, poison: 3, up: { poison: 5 } },
  nightPollen: { name: 'Night Pollen', cost: 1, type: 'skill', rarity: 'common', target: 'all', art: 'pollen', hue: 250, vuln: 2, up: { vuln: 3 } },

  needleRain:  { name: 'Needle Rain', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', art: 'rain', hue: 185, dmg: 4, hits: 3, up: { dmg: 5 } },
  sunspike:    { name: 'Sunspike', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', art: 'sun', hue: 36, dmg: 15, up: { dmg: 21 } },
  harvestMoon: { name: 'Harvest Moon', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', art: 'crescent', hue: 24, dmg: 10, heal: 3, up: { dmg: 14, heal: 5 } },
  fireflyVolley:{ name: 'Firefly Volley', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', art: 'firefly', hue: 55, dmg: 3, hits: 2, draw: 1, up: { dmg: 4 } },
  rootbreaker: { name: 'Rootbreaker', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', art: 'root', hue: 18, dmg: 10, pierce: true, up: { dmg: 15 } },
  mirrorPetal: { name: 'Mirror Petal', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', art: 'mirror', hue: 310, mirror: true, up: { mirrorBonus: 5 } },
  adrenalSap:  { name: 'Adrenal Sap', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self', art: 'sap', hue: 80, draw: 2, exhaust: true, up: { draw: 3 } },
  cleanseRain: { name: 'Cleanse Rain', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', art: 'rain', hue: 205, block: 6, cleanse: true, heal: 3, up: { block: 9, heal: 6 } },
  photosynth:  { name: 'Photosynthesis', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', art: 'leaf', hue: 110, heal: 7, exhaust: true, up: { heal: 12 } },
  thornCrown:  { name: 'Thorn Crown', cost: 2, type: 'power', rarity: 'uncommon', target: 'self', art: 'crown', hue: 100, thorns: 3, up: { thorns: 5 } },
  solarHeart:  { name: 'Solar Heart', cost: 2, type: 'power', rarity: 'uncommon', target: 'self', art: 'sun', hue: 42, strength: 2, up: { strength: 3 } },
  regrowth:    { name: 'Regrowth', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', art: 'leaf', hue: 130, regen: 3, up: { regen: 5 } },

  starfall:    { name: 'Starfall', cost: 3, type: 'attack', rarity: 'rare', target: 'all', art: 'star', hue: 235, dmg: 12, vuln: 1, up: { dmg: 16, vuln: 2 } },
  execution:   { name: 'Execution Bloom', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy', art: 'bloom', hue: 0, dmg: 12, execute: true, up: { dmg: 16 } },
  eclipse:     { name: 'Eclipse', cost: 3, type: 'attack', rarity: 'rare', target: 'all', art: 'eclipse', hue: 270, dmg: 21, selfDmg: 3, up: { dmg: 28 } },
  supernova:   { name: 'Supernova Moth', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy', art: 'moth', hue: 20, dmg: 16, draw: 2, exhaust: true, up: { dmg: 22 } },
  moonwell:    { name: 'Moonwell', cost: 2, type: 'power', rarity: 'rare', target: 'self', art: 'well', hue: 215, maxEnergy: 1, up: { draw: 1 } },
  glassArmor:  { name: 'Glass Armor', cost: 2, type: 'power', rarity: 'rare', target: 'self', art: 'shield', hue: 190, dex: 2, up: { dex: 3 } },
  worldtree:   { name: 'Worldtree Seed', cost: 2, type: 'power', rarity: 'rare', target: 'self', art: 'tree', hue: 90, regen: 4, strength: 1, up: { regen: 6, strength: 2 } },
};

export const STARTER_DECK = [
  'strike', 'strike', 'strike', 'strike',
  'guard', 'guard', 'guard', 'guard',
  'flare', 'mothwing',
];

export const DRAFT_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

export function cardDef(instance) {
  const base = CARDS[instance.id];
  if (!instance.up) return base;
  return { ...base, ...base.up, name: base.name + '+' };
}

export function cardText(instance) {
  const c = cardDef(instance);
  const parts = [];
  if (c.dmg) parts.push(`Deal ${c.dmg}${c.hits ? ` × ${c.hits}` : ''} damage${c.target === 'all' ? ' to ALL enemies' : ''}.`);
  if (c.execute) parts.push('Double damage if the target is Vulnerable.');
  if (c.pierce) parts.push('Ignores Block.');
  if (c.block) parts.push(`Gain ${c.block} Block.`);
  if (c.mirror) parts.push(`Gain Block equal to the strongest enemy intent${c.mirrorBonus ? ` + ${c.mirrorBonus}` : ''}.`);
  if (c.poison) parts.push(`Apply ${c.poison} Poison${c.target === 'all' ? ' to ALL' : ''}.`);
  if (c.vuln) parts.push(`Apply ${c.vuln} Vulnerable${c.target === 'all' ? ' to ALL' : ''}.`);
  if (c.weak) parts.push(`Apply ${c.weak} Weak.`);
  if (c.draw) parts.push(`Draw ${c.draw} card${c.draw > 1 ? 's' : ''}.`);
  if (c.energy) parts.push(`Gain ${c.energy} Energy.`);
  if (c.maxEnergy) parts.push(`Gain ${c.maxEnergy} Energy every turn.`);
  if (c.strength) parts.push(`Gain ${c.strength} Strength.`);
  if (c.dex) parts.push(`Gain ${c.dex} Dexterity.`);
  if (c.thorns) parts.push(`Gain ${c.thorns} Thorns.`);
  if (c.regen) parts.push(`Regenerate ${c.regen} HP each turn.`);
  if (c.heal) parts.push(`Heal ${c.heal} HP.`);
  if (c.cleanse) parts.push('Remove your debuffs.');
  if (c.selfDmg) parts.push(`Lose ${c.selfDmg} HP.`);
  if (c.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}

export const RELICS = {
  emberSeed:   { name: 'Ember Seed', icon: 'seed', text: 'Start each combat with 1 Strength.' },
  dewCharm:    { name: 'Dew Charm', icon: 'dew', text: 'Heal 3 HP after each combat.' },
  mothLantern: { name: 'Moth Lantern', icon: 'lantern', text: 'Draw 1 extra card on turn 1.' },
  thornRing:   { name: 'Thorn Ring', icon: 'ring', text: 'Start each combat with 2 Thorns.' },
  glassHeart:  { name: 'Glass Heart', icon: 'heart', text: '+10 Max HP, heal 10.' },
  rootBoots:   { name: 'Root Boots', icon: 'boot', text: 'Start each combat with 7 Block.' },
  starCompass: { name: 'Star Compass', icon: 'star', text: '+1 Energy on turn 1.' },
  moonCoin:    { name: 'Moon Coin', icon: 'coin', text: 'Shop prices are 25% lower.' },
  brassKey:    { name: 'Brass Key', icon: 'key', text: 'Gain 30% more gold from fights.' },
  pollenPouch: { name: 'Pollen Pouch', icon: 'pouch', text: 'Potions are 50% stronger.' },
};

export const POTIONS = {
  dew:    { name: 'Healing Dew', icon: 'dew', hue: 150, text: 'Heal 20 HP.' },
  jar:    { name: 'Firefly Jar', icon: 'jar', hue: 45, text: 'Deal 12 damage to ALL enemies.' },
  sap:    { name: 'Iron Sap', icon: 'sap', hue: 95, text: 'Gain 12 Block.' },
  pollen: { name: 'Swift Pollen', icon: 'pollen', hue: 300, text: 'Gain 1 Energy, draw 3.' },
};

// Enemy kinds: sprite key, hp range, and a move cycle. Moves are chosen
// from the cycle with a little randomness so intents stay readable.
export const ENEMIES = {
  hound:    { name: 'Briar Hound', sprite: 'hound', hp: [27, 34], moves: [
    { type: 'attack', amount: 7 }, { type: 'attack', amount: 5, hits: 2 },
    { type: 'buff', strength: 2 }, { type: 'attack', amount: 9 } ] },
  wraith:   { name: 'Pollen Wraith', sprite: 'wraith', hp: [23, 29], moves: [
    { type: 'attack', amount: 6, weak: 1 }, { type: 'debuff', vuln: 2 },
    { type: 'attack', amount: 10 }, { type: 'attack', amount: 5, poison: 2 } ] },
  tortoise: { name: 'Thornback', sprite: 'tortoise', hp: [40, 48], moves: [
    { type: 'defend', block: 12 }, { type: 'attack', amount: 11 },
    { type: 'attack', amount: 7, block: 7 }, { type: 'buff', thorns: 2 } ] },
  stag:     { name: 'Glass Stag', sprite: 'stag', hp: [34, 41], moves: [
    { type: 'attack', amount: 8 }, { type: 'charge' },
    { type: 'attack', amount: 15 }, { type: 'attack', amount: 6, hits: 2 } ] },
  sporecap: { name: 'Sporecap', sprite: 'sporecap', hp: [24, 30], moves: [
    { type: 'attack', amount: 5, poison: 2 }, { type: 'buff', strength: 1, healAlly: 6 },
    { type: 'attack', amount: 8 }, { type: 'debuff', weak: 2 } ] },
  moth:     { name: 'Umbral Moth', sprite: 'moth', elite: true, hp: [56, 64], moves: [
    { type: 'attack', amount: 10, vuln: 1 }, { type: 'attack', amount: 6, hits: 2 },
    { type: 'debuff', weak: 2, vuln: 1 }, { type: 'attack', amount: 14 } ] },
  warden:   { name: 'Root Warden', sprite: 'warden', elite: true, hp: [72, 82], moves: [
    { type: 'attack', amount: 12 }, { type: 'defend', block: 16, thorns: 2 },
    { type: 'attack', amount: 8, hits: 2 }, { type: 'buff', strength: 3 } ] },
  vesper:   { name: 'Vesper, the Drowned Moon', sprite: 'vesper', boss: true, hp: [128, 128], moves: [
    { type: 'attack', amount: 12 }, { type: 'attack', amount: 7, hits: 2, vuln: 1 },
    { type: 'charge' }, { type: 'attack', amount: 21 },
    { type: 'buff', strength: 2, block: 14 }, { type: 'attack', amount: 9, poison: 3 } ] },
};

export const ENCOUNTERS = {
  early: [['hound'], ['wraith', 'sporecap'], ['hound', 'wraith'], ['tortoise']],
  mid: [['stag', 'sporecap'], ['hound', 'hound'], ['tortoise', 'wraith'], ['stag'], ['sporecap', 'sporecap', 'wraith']],
  late: [['stag', 'hound'], ['tortoise', 'sporecap'], ['stag', 'wraith'], ['hound', 'tortoise']],
  elite: [['moth'], ['warden']],
  boss: [['vesper']],
};
