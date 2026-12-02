// Générateur aléatoire à graine (mulberry32) : tout l'aléatoire du jeu passe par ici.
export function createRng(seed = Date.now()) {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (a, b) => a + Math.floor(next() * (b - a + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
    weighted(items, weightOf = (x) => x.weight ?? 1) {
      const total = items.reduce((t, x) => t + weightOf(x), 0);
      if (total <= 0) return undefined;
      let r = next() * total;
      for (const x of items) { r -= weightOf(x); if (r < 0) return x; }
      return items[items.length - 1];
    },
  };
}
