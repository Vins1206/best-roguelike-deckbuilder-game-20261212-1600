// The branching map of rooms: eight floors of the flooded glasshouse,
// from the mossy entrance to the Drowned Moon in the dome. Every path
// is a choice — rest or elite, shop or event — and every path ends a run.

import { TUNING } from './config.js';

export const NODE_STYLE = {
  battle:   { label: 'Battle', icon: 'sword', color: '#ff7a66' },
  elite:    { label: 'Elite', icon: 'skull', color: '#ff5d8f' },
  rest:     { label: 'Rest', icon: 'fire', color: '#ffc857' },
  shop:     { label: 'Shop', icon: 'coin', color: '#ffe08a' },
  event:    { label: 'Mystery', icon: 'question', color: '#b388ff' },
  treasure: { label: 'Treasure', icon: 'chest', color: '#7fe7c4' },
  boss:     { label: 'The Drowned Moon', icon: 'moon', color: '#6fd3ff' },
};

const ROW_TYPES = [
  ['battle', 'battle', 'battle'],
  ['battle', 'event', 'battle', 'rest'],
  ['battle', 'shop', 'event', 'battle'],
  ['treasure', 'battle', 'event', 'rest'],
  ['elite', 'battle', 'shop', 'battle'],
  ['battle', 'elite', 'rest', 'event'],
  ['rest', 'shop', 'event'],
  ['boss'],
];

export function generateMap(rng) {
  const rows = [];
  let id = 0;
  for (let r = 0; r < TUNING.mapRows; r++) {
    const types = ROW_TYPES[r].slice();
    // Shuffle the middle rows so each seed grows a different garden,
    // but keep the entrance gentle and the dome fixed.
    if (r > 0 && r < TUNING.mapRows - 1) {
      for (let i = types.length - 1; i > 0; i--) {
        const j = rng.int(0, i);
        [types[i], types[j]] = [types[j], types[i]];
      }
    }
    const row = types.map((type, i) => ({
      id: id++,
      row: r,
      col: i,
      cols: types.length,
      type,
      x: 0, y: 0, // filled by layoutMap
      jx: r === 0 || r === TUNING.mapRows - 1 ? 0 : rng.int(-26, 26),
      children: [],
      visited: false,
    }));
    rows.push(row);
  }
  // Connect each room to the nearest one or two rooms above it.
  for (let r = 0; r < rows.length - 1; r++) {
    const here = rows[r];
    const above = rows[r + 1];
    for (const node of here) {
      const fx = here.length === 1 ? 0.5 : node.col / (here.length - 1);
      const sorted = above.slice().sort((a, b) => {
        const ax = above.length === 1 ? 0.5 : a.col / (above.length - 1);
        const bx = above.length === 1 ? 0.5 : b.col / (above.length - 1);
        return Math.abs(ax - fx) - Math.abs(bx - fx);
      });
      node.children.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.children.push(sorted[1].id);
    }
    // No orphan rooms: every room above gets at least one path in.
    for (const up of above) {
      if (!here.some((n) => n.children.includes(up.id))) {
        const fx = above.length === 1 ? 0.5 : up.col / (above.length - 1);
        const nearest = here.slice().sort((a, b) => {
          const ax = here.length === 1 ? 0.5 : a.col / (here.length - 1);
          const bx = here.length === 1 ? 0.5 : b.col / (here.length - 1);
          return Math.abs(ax - fx) - Math.abs(bx - fx);
        })[0];
        nearest.children.push(up.id);
      }
    }
  }
  layoutMap(rows);
  return { rows, nodes: rows.flat() };
}

// Node positions inside the map panel (1280x720 canvas coordinates).
export function layoutMap(rows) {
  const top = 176;
  const bottom = 618;
  for (const row of rows) {
    const r = row[0].row;
    const y = bottom - (r / (TUNING.mapRows - 1)) * (bottom - top);
    const width = row.length <= 1 ? 0 : row.length === 3 ? 540 : 700;
    row.forEach((node, i) => {
      node.x = 640 + (row.length === 1 ? 0 : (i / (row.length - 1) - 0.5) * width) + (node.jx || 0);
      node.y = y;
    });
  }
}

export function nodeById(map, id) {
  return map.nodes.find((n) => n.id === id) || null;
}

export function reachableNodes(run) {
  if (run.nodeId === null || run.nodeId === undefined) return run.map.rows[0];
  const current = nodeById(run.map, run.nodeId);
  if (!current) return [];
  return current.children.map((id) => nodeById(run.map, id)).filter(Boolean);
}

export function encounterTier(row) {
  if (row <= 1) return 'early';
  if (row <= 3) return 'mid';
  return 'late';
}
