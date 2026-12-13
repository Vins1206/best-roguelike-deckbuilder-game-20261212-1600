// Glassgarden — shared layout, palette and tuning constants.
// A roguelike deckbuilder in a flooded glasshouse under a drowned moon:
// climb a branching map, spend energy on cards, read enemy intents, draft
// a deck that can kill the thing waiting at the top of the dome.

export const VIEW = { width: 1280, height: 720 };

export const PALETTE = {
  ink: '#eaf6ef',
  dim: '#9fc4b8',
  faint: '#6f978c',
  night: '#06222e',
  deep: '#04141c',
  teal: '#1d7a74',
  mint: '#7fe7c4',
  amber: '#ffc857',
  coral: '#ff7a66',
  rose: '#ff5d8f',
  violet: '#b388ff',
  sky: '#6fd3ff',
  leaf: '#8ee08a',
  parchment: '#f3e5c3',
  cardFace: '#fdf6e3',
  cardInk: '#263238',
};

export const RARITY = {
  starter: { label: 'Starter', frame: '#8a9a8b', glow: 'rgba(160,180,160,.55)' },
  common: { label: 'Common', frame: '#5f8f7b', glow: 'rgba(127,231,196,.55)' },
  uncommon: { label: 'Uncommon', frame: '#3f8fd2', glow: 'rgba(111,211,255,.65)' },
  rare: { label: 'Rare', frame: '#e0a83c', glow: 'rgba(255,200,87,.8)' },
};

export const TYPE_STYLE = {
  attack: { label: 'Attack', band: '#b3402e', face: '#fdf0e2' },
  skill: { label: 'Skill', band: '#1d7a74', face: '#e9f7ee' },
  power: { label: 'Power', band: '#6a4fa3', face: '#f1eafd' },
};

export const TUNING = {
  playerHp: 72,
  energyPerTurn: 3,
  handSize: 5,
  startGold: 85,
  mapRows: 8,
  restHealFraction: 0.3,
  rewardGold: [16, 32],
  eliteGold: [34, 52],
};

export const FONT = {
  title: 'Georgia, "Times New Roman", serif',
  body: '"Trebuchet MS", "Segoe UI", Verdana, sans-serif',
};
