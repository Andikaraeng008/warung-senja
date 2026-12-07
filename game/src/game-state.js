import { FLOOR_Y, MAX_HINTS, WALK_SPEED, clamp } from "./palette-and-tuning.js";

export function freshFlags() {
  return {
    oilTaken: false,
    matchesTaken: false,
    lanternLit: false,
    fishTaken: false,
    catFed: false,
    recipeRead: false,
    turmericTaken: false,
    limeTaken: false,
    turmericInPot: false,
    limeInPot: false,
    bowlTaken: false,
    served: false,
    finished: false,
  };
}

export function createGameState(seed = 1) {
  return {
    seed,
    screen: "title",
    clock: 0,
    elapsed: 0,
    hintsLeft: MAX_HINTS,
    hintsUsed: 0,
    flags: freshFlags(),
    inventory: [],
    selectedItem: null,
    hoverId: null,
    focusId: null,
    dialogue: null,
    dialogueQueue: [],
    nara: {
      x: 610,
      y: FLOOR_Y,
      targetX: 610,
      facing: 1,
      walking: false,
      pending: null,
    },
    bestTime: readBestTime(),
    frozenForShot: false,
  };
}

export function readBestTime() {
  try {
    const value = Number(localStorage.getItem("warung-senja-best"));
    return Number.isFinite(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

export function rememberBestTime(seconds) {
  try {
    const previous = readBestTime();
    if (!previous || seconds < previous) {
      localStorage.setItem("warung-senja-best", String(Math.round(seconds)));
      return Math.round(seconds);
    }
    return previous;
  } catch {
    return null;
  }
}

export function say(state, speaker, text) {
  const line = { speaker, text };
  if (state.dialogue) {
    state.dialogueQueue.push(line);
    // Keep story beats, drop stale pickup chatter if the player keeps moving.
    while (state.dialogueQueue.length > 2) state.dialogueQueue.shift();
  } else state.dialogue = line;
}

export function sayNow(state, speaker, text) {
  state.dialogue = { speaker, text };
  state.dialogueQueue = [];
}

export function advanceDialogue(state) {
  state.dialogue = state.dialogueQueue.shift() || null;
  return Boolean(state.dialogue);
}

export function addItem(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
}

export function removeItem(state, item) {
  state.inventory = state.inventory.filter((held) => held !== item);
  if (state.selectedItem === item) state.selectedItem = null;
}

export function walkTo(state, x, pending = null) {
  state.nara.targetX = clamp(x, 120, 1160);
  state.nara.pending = pending;
  state.nara.walking = Math.abs(state.nara.targetX - state.nara.x) > 4;
  if (state.nara.walking) state.nara.facing = state.nara.targetX > state.nara.x ? 1 : -1;
  return !state.nara.walking;
}

export function updateWalking(state, dt, onArrive) {
  if (!state.nara.walking) return;
  const distance = state.nara.targetX - state.nara.x;
  const step = WALK_SPEED * dt;
  if (Math.abs(distance) <= step) {
    state.nara.x = state.nara.targetX;
    state.nara.walking = false;
    const pending = state.nara.pending;
    state.nara.pending = null;
    if (pending) onArrive(pending);
  } else {
    state.nara.x += Math.sign(distance) * step;
    state.nara.facing = Math.sign(distance);
  }
}

export function starRating(state) {
  if (state.hintsUsed === 0 && state.elapsed <= 390) return 3;
  if (state.hintsUsed <= 1 && state.elapsed <= 660) return 2;
  return 1;
}
