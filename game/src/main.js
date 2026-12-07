import { createGameState, advanceDialogue, rememberBestTime, say, updateWalking, walkTo } from "./game-state.js";
import { activateHotspot, getHotspots } from "./puzzle-rules.js";
import { drawScene } from "./scene-art.js";
import { drawCrowdSilhouettes, drawMiko, drawNara, drawPakDarma } from "./character-art.js";
import { drawFinale, drawInterface, drawTitle } from "./interface-art.js";
import { attachInput, inventorySlotAt, pointInRect } from "./input-controls.js";
import { createSynthAudio } from "./synth-audio.js";
import { OPENING_LINES, hintFor } from "./story-dialogue.js";
import { applyScreenshotStage } from "./screenshot-staging.js";

const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 1);
let state = createGameState(seed);
const audio = createSynthAudio();
applyScreenshotStage(state, params.get("shot"));

function resetGame() {
  const bestTime = state.bestTime;
  state = createGameState(seed);
  state.bestTime = bestTime;
  state.screen = "playing";
  for (const [speaker, text] of OPENING_LINES) say(state, speaker, text);
  audio.pluck();
}

function finishIfReady() {
  if (state.flags.finished && !state.dialogue && state.screen === "playing") {
    state.screen = "finale";
    state.bestTime = rememberBestTime(state.elapsed) || state.bestTime;
  }
}

function advanceStory() {
  advanceDialogue(state);
  finishIfReady();
}

function requestHotspot(id) {
  const spot = getHotspots(state).find((candidate) => candidate.id === id);
  if (!spot) return;
  state.focusId = id;
  const arrived = walkTo(state, spot.standX, id);
  if (arrived) activateHotspot(state, id, audio);
  finishIfReady();
}

function selectInventory(index) {
  const item = state.inventory[index];
  if (!item) return;
  if (item === "recipe" && state.selectedItem !== "recipe") {
    state.showRecipe = true;
    state.selectedItem = null;
    audio.pluck();
    return;
  }
  state.showRecipe = false;
  state.selectedItem = state.selectedItem === item ? null : item;
  audio.pluck();
}

function useHint() {
  if (state.screen !== "playing" || state.flags.finished) return;
  if (state.hintsLeft <= 0) {
    state.dialogue = { speaker: "Nara", text: "No hints left. Grandmother would call that character development." };
    state.dialogueQueue = [];
    audio.thud();
    return;
  }
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.dialogue = { speaker: "Hint", text: hintFor(state.flags, state.inventory) };
  state.dialogueQueue = [];
  audio.chime();
}

function onMove(point) {
  if (!point || state.screen !== "playing") {
    state.hoverId = null;
    canvas.style.cursor = "pointer";
    return;
  }
  const spot = [...getHotspots(state)].reverse().find((candidate) => pointInRect(point, candidate));
  state.hoverId = spot?.id || null;
  canvas.style.cursor = spot || inventorySlotAt(point) >= 0 ? "pointer" : "default";
}

function onPress(point) {
  audio.unlock();
  if (state.screen === "title" || state.screen === "finale") {
    resetGame();
    return;
  }
  if (state.showRecipe) {
    state.showRecipe = false;
    return;
  }
  const slot = inventorySlotAt(point);
  if (slot >= 0) {
    selectInventory(slot);
    return;
  }
  const spot = [...getHotspots(state)].reverse().find((candidate) => pointInRect(point, candidate));
  if (spot) {
    requestHotspot(spot.id);
    return;
  }
  if (state.dialogue && pointInRect(point, { x: 248, y: 492, w: 784, h: 120 })) {
    advanceStory();
    return;
  }
  if (point.y > 430 && point.y < 624) walkTo(state, point.x);
}

function onKey(event) {
  audio.unlock();
  if (state.screen === "title" || state.screen === "finale") {
    if (["Enter", "Space"].includes(event.code)) resetGame();
    return;
  }
  if (event.code === "Escape") {
    state.selectedItem = null;
    state.showRecipe = false;
    return;
  }
  if (event.code === "KeyH") {
    useHint();
    return;
  }
  if (/^Digit[1-8]$/.test(event.code)) {
    selectInventory(Number(event.code.slice(-1)) - 1);
    return;
  }
  if (event.code === "Tab") {
    const hotspots = getHotspots(state);
    const current = hotspots.findIndex((spot) => spot.id === state.focusId);
    const next = hotspots[(current + (event.shiftKey ? -1 : 1) + hotspots.length) % hotspots.length];
    state.focusId = next.id;
    state.hoverId = next.id;
    audio.pluck();
    return;
  }
  if (["Enter", "Space"].includes(event.code)) {
    if (state.showRecipe) state.showRecipe = false;
    else if (state.dialogue) advanceStory();
    else if (state.focusId) requestHotspot(state.focusId);
  }
}

attachInput(canvas, { onMove, onPress, onKey });

function render() {
  const hotspots = getHotspots(state);
  drawScene(ctx, state);
  drawMiko(ctx, state);
  drawPakDarma(ctx, state);
  drawNara(ctx, state);
  drawCrowdSilhouettes(ctx, state);
  drawInterface(ctx, state, hotspots);
  if (state.screen === "title") drawTitle(ctx, state);
  if (state.screen === "finale") drawFinale(ctx, state);
}

let previous = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - previous) / 1000);
  previous = now;
  if (!state.frozenForShot) {
    state.clock += dt;
    if (state.screen === "playing" && !state.flags.finished) state.elapsed += dt;
    updateWalking(state, dt, (id) => {
      activateHotspot(state, id, audio);
      finishIfReady();
    });
  }
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A tiny read-only handle for local playthrough tests; gameplay never depends on it.
window.__warungSenja = {
  version: "warung-senja-final-1",
  get state() { return state; },
  hotspots: () => getHotspots(state),
};
