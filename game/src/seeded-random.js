export function makeSeededRandom(seed = 1) {
  let state = (Number(seed) >>> 0) || 1;
  return function nextRandom() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

export function scatter(seed, count, makePoint) {
  const random = makeSeededRandom(seed);
  return Array.from({ length: count }, (_, index) => makePoint(random, index));
}

export function seededRange(seed, low, high) {
  return low + makeSeededRandom(seed)() * (high - low);
}
