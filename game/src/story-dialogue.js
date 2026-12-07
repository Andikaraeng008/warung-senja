export const OPENING_LINES = [
  ["Nara", "Grandmother's last night at Warung Senja—and every lantern has gone out."],
  ["Pak Darma", "No light, no supper, Nara. Even the river is holding its breath."],
  ["Nara", "Then I will light one lantern, find her recipe, and cook."],
];

export const STORY_BEATS = {
  lantern: ["Story", "Act I — Light. The paper lantern blooms gold, and the little warung remembers its name."],
  recipe: ["Story", "Act II — The Recipe. Miko trades one warm page for one honest fish."],
  soto: ["Story", "Act III — Soto Senja. Turmeric first, lime last: exactly as Grandmother wrote it."],
  served: ["Story", "The ferryman lifts the bowl. For one last night, Warung Senja is home."],
};

export function darmaGreeting(flags) {
  if (flags.served) return "That broth tastes like a lantern feels, Nara. Warm all the way home.";
  if (flags.recipeRead) return "You found her page? Then mind the order—gold before green.";
  if (flags.lanternLit) return "There you are. Light suits this place. Now, about that soto…";
  return "Careful in the dark, Nara. Your grandmother kept lamp oil on the spice shelf.";
}

export function mikoLine(flags) {
  if (flags.catFed && flags.recipeRead) return "Mrrp. Miko guards the empty counter now, very professionally.";
  if (flags.catFed) return "Miko is busy with the fish. The recipe page is finally yours to read.";
  if (flags.fishTaken) return "Miko smells dried fish and pretends not to care. His tail disagrees.";
  return "Miko is sitting on the last recipe page like it is a throne.";
}

export function hintFor(flags, inventory) {
  if (!flags.lanternLit) {
    if (!flags.oilTaken) return "Hint: the lamp oil waits among the spice jars, left of the lantern.";
    if (!flags.matchesTaken) return "Hint: Grandmother kept matches in the drawer beneath the counter.";
    return "Hint: use the oil or matches on the big paper lantern.";
  }
  if (!flags.recipeRead) {
    if (!flags.fishTaken) return "Hint: Miko can be bribed. Check the woven basket for dried fish.";
    if (!flags.catFed) return "Hint: select the dried fish, then use it on Miko.";
    return "Hint: read the recipe page Miko was guarding.";
  }
  if (!flags.turmericInPot) {
    return inventory.includes("turmeric")
      ? "Hint: the recipe says turmeric goes into the broth first."
      : "Hint: fresh turmeric is back on the spice shelf.";
  }
  if (!flags.limeInPot) {
    return inventory.includes("lime")
      ? "Hint: now the lime—last, so its brightness survives the steam."
      : "Hint: a lime waits in the produce basket.";
  }
  if (!flags.bowlTaken) return "Hint: take a bowl from the stack and fill it from the pot.";
  if (!flags.served) return "Hint: Pak Darma is waiting at the right-hand table.";
  return "Hint: the last bowl has been served. Enjoy the lantern light.";
}

export function objectiveFor(flags) {
  if (!flags.lanternLit) return "Act I · Light the paper lantern";
  if (!flags.recipeRead) return "Act II · Persuade Miko, read the recipe";
  if (!flags.limeInPot) return "Act III · Cook Soto Senja in order";
  if (!flags.served) return "Act III · Serve Pak Darma";
  return "The Last Bowl";
}

export const WRONG_USE_LINES = {
  "matches:lantern-dry": ["Nara", "The wick is dry. Oil first, or the flame will only gossip and die."],
  "oil:lantern-no-match": ["Nara", "Oil without a match is just a shiny promise."],
  "fish:pot": ["Nara", "No. The fish is Miko's toll, not tonight's soup."],
  "lime:pot-early": ["Nara", "Not yet. Grandmother underlined it twice: turmeric first, lime last."],
  "turmeric:darma": ["Pak Darma", "I appreciate seasoning, Nara, but I was hoping for a bowl around it."],
  "recipe:pot": ["Nara", "The page stays dry. I have memorised the important part."],
  "bowl:miko": ["Nara", "Miko has eaten. This bowl belongs to the ferryman."],
  "fish:darma": ["Pak Darma", "For Miko, I hope. My teeth have retired from dried fish."],
  "oil:pot": ["Nara", "Lamp oil in the broth would end several friendships at once."],
};
