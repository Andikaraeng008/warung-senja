export const VIEW = Object.freeze({ width: 1280, height: 720 });
export const WALK_SPEED = 560;
export const MAX_HINTS = 3;
export const FLOOR_Y = 622;

export const COLORS = Object.freeze({
  ink: "#2b1730",
  cream: "#fff3d6",
  paper: "#ffe9bd",
  gold: "#ffc857",
  amber: "#f59e42",
  ember: "#e4572e",
  red: "#b8323f",
  teal: "#177e7a",
  deepTeal: "#0d4f55",
  plum: "#3a1c4d",
  night: "#1d1233",
  wood: "#6b3f2a",
  darkWood: "#3d241d",
  leaf: "#2f7d5b",
  skyTop: "#251544",
  skyMid: "#6d2b5c",
  skyLow: "#e46b45",
});

export const ITEMS = Object.freeze({
  oil: { name: "Lamp oil", short: "Oil", color: "#f4b942" },
  matches: { name: "Matches", short: "Matches", color: "#d94f30" },
  fish: { name: "Dried fish", short: "Fish", color: "#d9a05b" },
  recipe: { name: "Recipe page", short: "Recipe", color: "#ffe9bd" },
  turmeric: { name: "Turmeric", short: "Turmeric", color: "#f2a007" },
  lime: { name: "Lime", short: "Lime", color: "#7fbf3f" },
  bowl: { name: "Soto Senja", short: "Soto", color: "#f6c453" },
});

export function clamp(value, low, high) {
  return Math.max(low, Math.min(high, value));
}

export function formatClock(seconds) {
  const whole = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(whole / 60);
  return `${minutes}:${String(whole % 60).padStart(2, "0")}`;
}
