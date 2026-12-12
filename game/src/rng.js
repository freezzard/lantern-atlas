// Deterministic seed tools for Lantern Atlas.
// Every maze, stone crack, and dust mote derives from an integer
// seed, so a shared seed number always redraws the same labyrinth
// and a screenshot run can be staged exactly the same way twice.
export function hashAtlasSeed(text) {
  let hash = 2166136261;
  const source = String(text);
  for (let index = 0; index < source.length; index += 1) {
    hash ^= source.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function makeAtlasRng(seed) {
  let state = (seed >>> 0) || 2654435769;
  const nextFloat = () => {
    state = (state + 1831565813) >>> 0;
    let mixed = state;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
  const nextInt = (limit) => Math.floor(nextFloat() * limit);
  const nextRange = (low, high) => low + nextFloat() * (high - low);
  const shuffle = (items) => {
    const copy = items.slice();
    for (let index = copy.length - 1; index > 0; index -= 1) {
      const swapAt = nextInt(index + 1);
      const held = copy[index];
      copy[index] = copy[swapAt];
      copy[swapAt] = held;
    }
    return copy;
  };
  return { nextFloat, nextInt, nextRange, shuffle };
}

export function tileHash(x, y, seed) {
  let mixed = (seed ^ Math.imul(x + 101, 374761393) ^ Math.imul(y + 57, 668265263)) >>> 0;
  mixed = Math.imul(mixed ^ (mixed >>> 13), 1274126177);
  return ((mixed ^ (mixed >>> 16)) >>> 0) / 4294967296;
}

export function seedLabel(seed) {
  const digits = String(seed >>> 0).padStart(10, '0');
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}
