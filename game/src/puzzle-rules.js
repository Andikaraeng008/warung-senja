import { addItem, removeItem, say, sayNow } from "./game-state.js";
import { STORY_BEATS, WRONG_USE_LINES, darmaGreeting, mikoLine } from "./story-dialogue.js";

const BASE_HOTSPOTS = [
  { id: "shelf", x: 188, y: 190, w: 224, h: 166, standX: 330 },
  { id: "drawer", x: 282, y: 398, w: 164, h: 92, standX: 390 },
  { id: "lantern", x: 512, y: 138, w: 122, h: 218, standX: 574 },
  { id: "basket", x: 438, y: 456, w: 142, h: 104, standX: 512 },
  { id: "miko", x: 704, y: 376, w: 166, h: 116, standX: 704 },
  { id: "pot", x: 858, y: 374, w: 164, h: 166, standX: 918 },
  { id: "bowls", x: 1002, y: 444, w: 116, h: 96, standX: 1042 },
  { id: "darma", x: 1094, y: 286, w: 150, h: 276, standX: 1072 },
];

function hotspotLabel(id, flags) {
  const labels = {
    shelf: !flags.oilTaken ? "Spice shelf · lamp oil" : flags.recipeRead && !flags.turmericTaken ? "Spice shelf · turmeric" : "Spice shelf",
    drawer: flags.matchesTaken ? "Counter drawer" : "Counter drawer · matches",
    lantern: flags.lanternLit ? "Paper lantern · lit" : "Paper lantern",
    basket: !flags.fishTaken ? "Woven basket · dried fish" : flags.recipeRead && !flags.limeTaken ? "Produce basket · lime" : "Woven basket",
    miko: flags.catFed && !flags.recipeRead ? "Recipe page under Miko" : "Miko the cat",
    pot: flags.limeInPot ? "Pot of Soto Senja" : flags.turmericInPot ? "Golden broth · needs lime" : "Broth pot",
    bowls: flags.bowlTaken ? "Bowl stack" : "Bowl stack",
    darma: "Pak Darma, the ferryman",
  };
  return labels[id];
}

export function getHotspots(state) {
  return BASE_HOTSPOTS.map((spot) => ({
    ...spot,
    label: hotspotLabel(spot.id, state.flags),
    next: nextHotspotIds(state).includes(spot.id),
  }));
}

export function nextHotspotIds(state) {
  const f = state.flags;
  if (!f.lanternLit) {
    const ids = [];
    if (!f.oilTaken) ids.push("shelf");
    if (!f.matchesTaken) ids.push("drawer");
    if (f.oilTaken && f.matchesTaken) ids.push("lantern");
    return ids;
  }
  if (!f.recipeRead) return f.fishTaken ? ["miko"] : ["basket", "miko"];
  if (!f.turmericInPot) return state.inventory.includes("turmeric") ? ["pot"] : ["shelf", "pot"];
  if (!f.limeInPot) return state.inventory.includes("lime") ? ["pot"] : ["basket", "pot"];
  if (!f.bowlTaken) return ["bowls", "darma"];
  if (!f.served) return ["darma"];
  return [];
}

function line(state, pair) {
  say(state, pair[0], pair[1]);
}

function immediateLine(state, pair) {
  sayNow(state, pair[0], pair[1]);
}

function take(state, audio, item, speaker, text) {
  addItem(state, item);
  audio?.pluck();
  say(state, speaker, text);
}

function lightLantern(state, audio, usedItem = null) {
  const f = state.flags;
  if (f.lanternLit) {
    say(state, "Nara", "One brave lantern is enough to wake the whole market.");
    return true;
  }
  if (!state.inventory.includes("oil")) {
    immediateLine(state, WRONG_USE_LINES["matches:lantern-dry"]);
    audio?.thud();
    return false;
  }
  if (!state.inventory.includes("matches")) {
    immediateLine(state, WRONG_USE_LINES["oil:lantern-no-match"]);
    audio?.thud();
    return false;
  }
  removeItem(state, "oil");
  removeItem(state, "matches");
  f.lanternLit = true;
  audio?.chime();
  sayNow(state, "Nara", "Oil, match, breath held… there. Warung Senja, open for one last night.");
  line(state, STORY_BEATS.lantern);
  return true;
}

function readRecipe(state, audio) {
  const f = state.flags;
  f.recipeRead = true;
  addItem(state, "recipe");
  audio?.chime();
  sayNow(state, "Recipe page", "Soto Senja: clear broth. Turmeric first, for sunset. Lime last, for the river breeze.");
  line(state, STORY_BEATS.recipe);
}

function addToPot(state, audio, item) {
  const f = state.flags;
  if (item === "turmeric") {
    if (!f.recipeRead) {
      say(state, "Nara", "I should read Grandmother's page before I season by guesswork.");
      audio?.thud();
      return false;
    }
    if (f.turmericInPot) {
      say(state, "Nara", "The broth is already the colour of late afternoon.");
      return false;
    }
    removeItem(state, "turmeric");
    f.turmericInPot = true;
    audio?.pluck();
    say(state, "Nara", "Turmeric first. The broth turns to bottled sunset.");
    return true;
  }
  if (item === "lime") {
    if (!f.turmericInPot) {
      immediateLine(state, WRONG_USE_LINES["lime:pot-early"]);
      audio?.thud();
      return false;
    }
    if (f.limeInPot) {
      say(state, "Nara", "Bright enough. One more lime would start an argument.");
      return false;
    }
    removeItem(state, "lime");
    f.limeInPot = true;
    audio?.chime();
    say(state, "Nara", "Lime last. Steam, spice, river air—Soto Senja.");
    line(state, STORY_BEATS.soto);
    return true;
  }
  return false;
}

function serveDarma(state, audio) {
  const f = state.flags;
  if (!state.inventory.includes("bowl")) {
    say(state, "Pak Darma", darmaGreeting(f));
    return false;
  }
  removeItem(state, "bowl");
  f.served = true;
  f.finished = true;
  if (audio?.serve) audio.serve();
  else audio?.chime();
  sayNow(state, "Nara", "One Soto Senja, Pak Darma. The last bowl from Grandmother's warung.");
  say(state, "Pak Darma", darmaGreeting(f));
  line(state, STORY_BEATS.served);
  return true;
}

export function activateHotspot(state, id, audio) {
  const f = state.flags;
  if (state.selectedItem) {
    // Search/take hotspots stay useful while an item is selected; character,
    // lantern and pot hotspots receive the explicit use attempt.
    if (["shelf", "drawer", "basket", "bowls"].includes(id)) state.selectedItem = null;
    else return useItemOn(state, state.selectedItem, id, audio);
  }

  switch (id) {
    case "shelf":
      if (!f.oilTaken) {
        f.oilTaken = true;
        take(state, audio, "oil", "Nara", "Lamp oil, behind the cloves. Grandmother hid useful things in plain sight.");
      } else if (f.recipeRead && !f.turmericTaken) {
        f.turmericTaken = true;
        take(state, audio, "turmeric", "Nara", "Turmeric, still smelling of sun and earth.");
      } else if (!f.lanternLit) {
        say(state, "Nara", "Cinnamon, cloves, candlenut… and no second bottle of oil.");
      } else {
        say(state, "Nara", "Every jar is labelled in Grandmother's impatient handwriting.");
      }
      return true;
    case "drawer":
      if (!f.matchesTaken) {
        f.matchesTaken = true;
        take(state, audio, "matches", "Nara", "Matches. Dry, thankfully. The drawer also contains three mysterious keys.");
      } else {
        say(state, "Nara", "String, receipts, and a spoon that has seen things.");
      }
      return true;
    case "lantern":
      return lightLantern(state, audio);
    case "basket":
      if (!f.fishTaken) {
        f.fishTaken = true;
        take(state, audio, "fish", "Nara", "Dried fish. Miko's favourite currency.");
      } else if (f.recipeRead && !f.limeTaken) {
        f.limeTaken = true;
        take(state, audio, "lime", "Nara", "One firm lime, green as a new leaf.");
      } else if (!f.recipeRead) {
        say(state, "Nara", "Limes and chillies, but Miko is the locked door right now.");
      } else {
        say(state, "Nara", "The basket has given everything tonight needs.");
      }
      return true;
    case "miko":
      if (f.catFed && !f.recipeRead) readRecipe(state, audio);
      else {
        say(state, f.catFed ? "Miko" : "Nara", mikoLine(f));
        if (f.catFed) audio?.purr();
      }
      return true;
    case "pot":
      if (!f.lanternLit) say(state, "Nara", "The broth is warm, but cooking by moonlight is how legends become warnings.");
      else if (!f.recipeRead) say(state, "Nara", "Clear broth, waiting for instructions only Miko can release.");
      else if (state.inventory.includes("turmeric") && !f.turmericInPot) return addToPot(state, audio, "turmeric");
      else if (state.inventory.includes("lime")) return addToPot(state, audio, "lime");
      else if (f.limeInPot) say(state, "Nara", "Soto Senja, steaming and ready for a bowl.");
      else if (f.turmericInPot) say(state, "Nara", "Golden broth. It needs the lime last.");
      else say(state, "Nara", "The broth needs turmeric first.");
      return true;
    case "bowls":
      if (f.limeInPot && !f.bowlTaken) {
        f.bowlTaken = true;
        take(state, audio, "bowl", "Nara", "One filled bowl, carried with both hands and all my courage.");
      } else if (f.bowlTaken) {
        say(state, "Nara", "The remaining bowls can wait for a night that is not ending.");
      } else {
        say(state, "Nara", "Beautiful bowls. Empty bowls. The pot must finish first.");
      }
      return true;
    case "darma":
      return serveDarma(state, audio);
    default:
      return false;
  }
}

export function useItemOn(state, item, targetId, audio) {
  const f = state.flags;
  if (!state.inventory.includes(item)) {
    say(state, "Nara", "I am not carrying that.");
    audio?.thud();
    return false;
  }

  if (targetId === "lantern" && (item === "oil" || item === "matches")) {
    const lit = lightLantern(state, audio, item);
    if (lit) state.selectedItem = null;
    return lit;
  }
  if (targetId === "miko" && item === "fish") {
    removeItem(state, "fish");
    f.catFed = true;
    state.selectedItem = null;
    audio?.purr();
    sayNow(state, "Nara", "A fair trade, Your Majesty. Fish for literature.");
    say(state, "Miko", "Mrrp. The recipe page is yours. I shall supervise from a distance of one paw.");
    return true;
  }
  if (targetId === "pot" && (item === "turmeric" || item === "lime")) {
    const added = addToPot(state, audio, item);
    if (added) state.selectedItem = null;
    return added;
  }
  if (targetId === "darma" && item === "bowl") {
    const served = serveDarma(state, audio);
    if (served) state.selectedItem = null;
    return served;
  }

  const special = {
    "fish:pot": WRONG_USE_LINES["fish:pot"],
    "recipe:pot": WRONG_USE_LINES["recipe:pot"],
    "turmeric:darma": WRONG_USE_LINES["turmeric:darma"],
    "bowl:miko": WRONG_USE_LINES["bowl:miko"],
    "fish:darma": WRONG_USE_LINES["fish:darma"],
    "oil:pot": WRONG_USE_LINES["oil:pot"],
  }[`${item}:${targetId}`];
  if (special) immediateLine(state, special);
  else if (targetId === "darma") sayNow(state, "Pak Darma", "Kind of you, Nara, but that is not supper.");
  else if (targetId === "miko") sayNow(state, "Nara", "Miko accepts only fish, admiration, and warm places to sit.");
  else if (targetId === "pot") sayNow(state, "Nara", "That does not belong in Grandmother's broth.");
  else sayNow(state, "Nara", "That would solve a different story, not this one.");
  audio?.thud();
  return false;
}
