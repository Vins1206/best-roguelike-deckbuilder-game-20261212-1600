// Deterministic seeded randomness: one run seed drives the map, shuffles,
// enemy choices and rewards, so a seed always grows the same garden.

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  const next = () => {
    state ^= state << 13; state >>>= 0;
    state ^= state >> 17;
    state ^= state << 5; state >>>= 0;
    return state / 4294967296;
  };
  return {
    next,
    int(min, max) { return min + Math.floor(next() * (max - min + 1)); },
    pick(list) { return list[Math.floor(next() * list.length)]; },
    chance(p) { return next() < p; },
    shuffle(list) {
      const out = list.slice();
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
    weighted(entries) {
      let total = 0;
      for (const [, w] of entries) total += w;
      let roll = next() * total;
      for (const [value, w] of entries) { roll -= w; if (roll <= 0) return value; }
      return entries[entries.length - 1][0];
    },
  };
}

export function seedFromQuery(search) {
  const params = new URLSearchParams(search || '');
  const raw = params.get('seed');
  if (raw !== null && raw !== '') {
    let hash = 2166136261;
    for (const ch of raw) { hash ^= ch.codePointAt(0); hash = Math.imul(hash, 16777619); }
    return hash >>> 0;
  }
  return (Math.random() * 4294967296) >>> 0;
}
