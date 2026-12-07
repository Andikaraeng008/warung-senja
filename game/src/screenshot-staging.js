import { addItem, say } from "./game-state.js";

function baseStage(state) {
  state.screen = "playing";
  state.clock = 4.25;
  state.frozenForShot = true;
  state.dialogue = null;
  state.dialogueQueue = [];
  state.selectedItem = null;
  state.hoverId = null;
  state.focusId = null;
  state.showRecipe = false;
  state.showcaseHotspotIds = [];
}

function lightTheWarung(state) {
  Object.assign(state.flags, {
    oilTaken: true,
    matchesTaken: true,
    lanternLit: true,
  });
}

export function applyScreenshotStage(state, shot) {
  if (!shot) return false;
  baseStage(state);

  if (shot === "title") {
    lightTheWarung(state);
    state.screen = "title";
    state.elapsed = 0;
    state.bestTime = null;
    state.nara.x = 610;
    state.nara.targetX = 610;
    return true;
  }

  if (shot === "cover") {
    lightTheWarung(state);
    Object.assign(state.flags, { fishTaken: true, turmericTaken: true });
    addItem(state, "fish");
    addItem(state, "turmeric");
    state.elapsed = 184;
    state.nara.x = 690;
    state.nara.targetX = 690;
    state.nara.facing = 1;
    state.focusId = "miko";
    state.showcaseHotspotIds = ["shelf", "miko", "pot"];
    say(state, "Pak Darma", "There you are. Light suits this place. Now, about that soto…");
    return true;
  }

  if (shot === "recipe") {
    lightTheWarung(state);
    Object.assign(state.flags, {
      fishTaken: true,
      catFed: true,
      recipeRead: true,
      turmericTaken: true,
      limeTaken: true,
      turmericInPot: true,
    });
    addItem(state, "recipe");
    addItem(state, "lime");
    state.elapsed = 286;
    state.nara.x = 772;
    state.nara.targetX = 772;
    state.focusId = "pot";
    state.showRecipe = true;
    say(state, "Nara", "Turmeric first, for sunset. Lime last, for the river breeze.");
    return true;
  }

  if (shot === "finale") {
    lightTheWarung(state);
    Object.assign(state.flags, {
      fishTaken: true,
      catFed: true,
      recipeRead: true,
      turmericTaken: true,
      limeTaken: true,
      turmericInPot: true,
      limeInPot: true,
      bowlTaken: true,
      served: true,
      finished: true,
    });
    addItem(state, "recipe");
    state.screen = "finale";
    state.elapsed = 342;
    state.hintsLeft = 3;
    state.hintsUsed = 0;
    state.nara.x = 914;
    state.nara.targetX = 914;
    state.nara.facing = 1;
    return true;
  }

  state.frozenForShot = false;
  return false;
}
