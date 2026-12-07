import { COLORS, ITEMS, formatClock } from "./palette-and-tuning.js";
import { objectiveFor } from "./story-dialogue.js";
import { starRating } from "./game-state.js";

function rounded(ctx, x, y, w, h, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.restore();
}

function ellipse(ctx, x, y, rx, ry, color, rotation = 0) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
  const words = text.split(/\s+/);
  const lines = [];
  let current = "";
  for (const word of words) {
    const trial = current ? `${current} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else current = trial;
  }
  if (current) lines.push(current);
  lines.slice(0, maxLines).forEach((line, index) => ctx.fillText(line, x, y + index * lineHeight));
  return Math.min(lines.length, maxLines);
}

function drawHud(ctx, state) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 62);
  gradient.addColorStop(0, "rgba(24,12,38,.96)");
  gradient.addColorStop(1, "rgba(43,20,48,.88)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1280, 62);
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(0, 60, 1280, 2);

  ctx.textAlign = "left";
  ctx.fillStyle = COLORS.cream;
  ctx.font = "700 24px Georgia, serif";
  ctx.fillText("WARUNG SENJA", 28, 39);
  ctx.font = "italic 14px Georgia, serif";
  ctx.fillStyle = "#ffd9a0";
  ctx.fillText("The Night the Lanterns Went Out", 238, 38);

  rounded(ctx, 548, 12, 390, 38, 19, "rgba(255,243,214,.13)");
  ctx.strokeStyle = "rgba(255,200,87,.55)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.cream;
  ctx.font = "700 16px Georgia, serif";
  ctx.fillText(state.screen === "title" ? "Three acts · one last night" : objectiveFor(state.flags), 743, 37);

  ctx.textAlign = "right";
  ctx.font = "700 17px Georgia, serif";
  ctx.fillStyle = COLORS.cream;
  ctx.fillText(`◷ ${formatClock(state.elapsed)}`, 1088, 38);
  ctx.fillStyle = COLORS.gold;
  ctx.fillText(`✦ Hints ${state.hintsLeft}/3`, 1248, 38);
}

function drawHotspotMarkers(ctx, state, hotspots) {
  for (const spot of hotspots) {
    const cx = spot.x + spot.w / 2;
    const cy = spot.y + spot.h / 2;
    const active = state.hoverId === spot.id || state.focusId === spot.id;
    if (spot.next) {
      const pulse = 1 + Math.sin(state.clock * 4.2) * 0.08;
      ctx.save();
      ctx.strokeStyle = "rgba(255,200,87,.95)";
      ctx.lineWidth = 4;
      ctx.shadowColor = "rgba(255,166,66,.9)";
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.min(72, spot.w * 0.42) * pulse,
        Math.min(58, spot.h * 0.42) * pulse, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
      ellipse(ctx, cx, spot.y + spot.h - 8, 5, 5, "rgba(255,217,160,.72)");
      ctx.strokeStyle = "rgba(90,43,43,.65)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, spot.y + spot.h - 8, 5, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (active) {
      ctx.save();
      ctx.strokeStyle = "#fff3d6";
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.roundRect(spot.x + 4, spot.y + 4, spot.w - 8, spot.h - 8, 18);
      ctx.stroke();
      ctx.restore();
    }
    const showcased = state.showcaseHotspotIds?.includes(spot.id);
    if (!state.showRecipe && (active || spot.next || showcased)) {
      const selected = state.selectedItem ? ITEMS[state.selectedItem].name : null;
      const label = active && selected ? `Use ${selected} on ${spot.label}` : spot.label;
      ctx.font = "700 15px Georgia, serif";
      const width = Math.min(330, ctx.measureText(label).width + 28);
      const x = Math.max(14, Math.min(1280 - width - 14, cx - width / 2));
      const y = Math.max(70, spot.y - 42);
      rounded(ctx, x, y, width, 32, 16, active ? "rgba(43,23,48,.94)" : "rgba(90,43,43,.9)");
      ctx.strokeStyle = COLORS.gold;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = COLORS.cream;
      ctx.textAlign = "center";
      ctx.fillText(label, x + width / 2, y + 21, width - 16);
    }
  }
}

function drawDialogue(ctx, state) {
  if (!state.dialogue) return;
  rounded(ctx, 248, 510, 784, 102, 20, "rgba(31,17,42,.94)");
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  rounded(ctx, 276, 492, Math.max(112, state.dialogue.speaker.length * 11 + 34), 34, 17, COLORS.red);
  ctx.fillStyle = COLORS.cream;
  ctx.font = "700 17px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(state.dialogue.speaker, 276 + Math.max(112, state.dialogue.speaker.length * 11 + 34) / 2, 515);
  ctx.textAlign = "left";
  ctx.font = "21px Georgia, serif";
  ctx.fillStyle = COLORS.cream;
  wrapText(ctx, state.dialogue.text, 282, 552, 716, 27, 2);
  ctx.textAlign = "right";
  ctx.font = "700 13px Georgia, serif";
  ctx.fillStyle = "#ffd9a0";
  ctx.fillText(state.dialogueQueue.length ? "Space ▸" : "Space · close", 1002, 600);
}

function drawItemIcon(ctx, item, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (item === "oil") {
    rounded(ctx, -13, -20, 26, 42, 8, "#f4b942");
    rounded(ctx, -6, -31, 12, 13, 4, "#7a4a21");
    ellipse(ctx, 0, 2, 8, 13, "#ffe29a");
  } else if (item === "matches") {
    rounded(ctx, -25, -15, 50, 30, 5, "#d94f30");
    rounded(ctx, -25, -15, 50, 10, 5, "#ffe9bd");
    ctx.fillStyle = "#7a2118";
    ctx.font = "700 10px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("API", 0, 9);
  } else if (item === "fish") {
    ellipse(ctx, -4, 0, 29, 12, "#d9a05b");
    ctx.fillStyle = "#a96a35";
    ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(40, -15); ctx.lineTo(40, 15); ctx.closePath(); ctx.fill();
    ellipse(ctx, -19, -3, 3.5, 3.5, "#3d241d");
  } else if (item === "recipe") {
    rounded(ctx, -21, -27, 42, 52, 5, "#fff0c9");
    ctx.strokeStyle = "#b77945"; ctx.lineWidth = 2; ctx.strokeRect(-21, -27, 42, 52);
    ctx.fillStyle = "#8a5a33"; ctx.font = "700 9px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("SOTO", 0, -10); ctx.fillText("SENJA", 0, 2);
    ctx.strokeStyle = "#c98a4b";
    for (const yy of [12, 20]) { ctx.beginPath(); ctx.moveTo(-13, yy); ctx.lineTo(13, yy); ctx.stroke(); }
  } else if (item === "turmeric") {
    ellipse(ctx, 0, 8, 27, 15, "#f2a007");
    ellipse(ctx, -10, -5, 18, 12, "#ffc857");
    ellipse(ctx, 13, -8, 15, 10, "#e88932");
  } else if (item === "lime") {
    ellipse(ctx, 0, 2, 25, 23, "#7fbf3f");
    ellipse(ctx, -8, -7, 9, 6, "#d9f99d");
    ctx.strokeStyle = "#3f7d2e"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(3, -20); ctx.quadraticCurveTo(14, -32, 27, -29); ctx.stroke();
  } else if (item === "bowl") {
    ellipse(ctx, 0, 8, 34, 17, "#fff7e6");
    ellipse(ctx, 0, 2, 30, 11, "#f2a007");
    ellipse(ctx, -10, 0, 7, 4, "#7fbf3f");
    ellipse(ctx, 12, 4, 8, 4, "#d94f30");
    ctx.strokeStyle = "rgba(255,243,214,.9)"; ctx.lineWidth = 3;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath(); ctx.moveTo(dx, -12); ctx.quadraticCurveTo(dx - 7, -24, dx, -34); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawInventory(ctx, state) {
  const gradient = ctx.createLinearGradient(0, 624, 0, 720);
  gradient.addColorStop(0, "#3d241d");
  gradient.addColorStop(1, "#21131f");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 624, 1280, 96);
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(0, 624, 1280, 3);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd9a0";
  ctx.font = "700 14px Georgia, serif";
  ctx.fillText("INVENTORY", 28, 660);
  ctx.font = "13px Georgia, serif";
  ctx.fillStyle = "rgba(255,243,214,.72)";
  ctx.fillText("click item, then target", 28, 684);
  ctx.fillText("Tab · Space · H hint", 28, 704);

  for (let i = 0; i < 8; i++) {
    const x = 166 + i * 92;
    const item = state.inventory[i];
    const selected = item && state.selectedItem === item;
    rounded(ctx, x, 638, 80, 68, 13, selected ? "rgba(255,200,87,.28)" : "rgba(255,243,214,.09)");
    ctx.strokeStyle = selected ? COLORS.gold : "rgba(255,217,160,.34)";
    ctx.lineWidth = selected ? 3.5 : 1.5;
    ctx.stroke();
    ctx.fillStyle = "rgba(255,243,214,.62)";
    ctx.font = "700 12px Georgia, serif";
    ctx.textAlign = "left";
    ctx.fillText(String(i + 1), x + 8, 654);
    if (item) {
      drawItemIcon(ctx, item, x + 40, 668);
      ctx.textAlign = "center";
      ctx.fillStyle = COLORS.cream;
      ctx.font = "700 13px Georgia, serif";
      ctx.fillText(ITEMS[item].short, x + 40, 701);
    }
  }

  ctx.textAlign = "right";
  ctx.fillStyle = COLORS.cream;
  ctx.font = "700 15px Georgia, serif";
  ctx.fillText(state.selectedItem ? `Selected: ${ITEMS[state.selectedItem].name}` : "Walk · Talk · Use", 1248, 664);
  ctx.font = "13px Georgia, serif";
  ctx.fillStyle = "rgba(255,243,214,.72)";
  ctx.fillText("Gold rings mark the story's next step", 1248, 688);
}

function drawRecipeCard(ctx, state) {
  if (!state.showRecipe) return;
  rounded(ctx, 392, 132, 496, 352, 24, "rgba(255,240,201,.97)");
  ctx.strokeStyle = "#b77945";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#7a2d35";
  ctx.font = "700 38px Georgia, serif";
  ctx.fillText("SOTO SENJA", 640, 190);
  ctx.font = "italic 18px Georgia, serif";
  ctx.fillStyle = "#6b3f2a";
  ctx.fillText("Grandmother's last recipe page", 640, 220);
  ctx.strokeStyle = "#c98a4b";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(470, 242); ctx.lineTo(810, 242); ctx.stroke();
  const rows = [
    ["1", "Clear broth, kept warm", true],
    ["2", "Turmeric first — for sunset", state.flags.turmericInPot],
    ["3", "Lime last — for the river breeze", state.flags.limeInPot],
    ["4", "Serve with both hands", state.flags.served],
  ];
  ctx.textAlign = "left";
  rows.forEach(([number, text, done], index) => {
    const y = 288 + index * 48;
    ellipse(ctx, 478, y - 7, 17, 17, done ? "#177e7a" : "#e9c46a");
    ctx.fillStyle = "#fff7e6";
    ctx.font = "700 16px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(done ? "✓" : number, 478, y - 1);
    ctx.textAlign = "left";
    ctx.fillStyle = "#4a2c22";
    ctx.font = "22px Georgia, serif";
    ctx.fillText(text, 514, y);
  });
  ctx.textAlign = "center";
  ctx.font = "italic 16px Georgia, serif";
  ctx.fillStyle = "#7a4a21";
  ctx.fillText("“Feed the cat. He is part of the recipe.”", 640, 462);
}

export function drawInterface(ctx, state, hotspots) {
  drawHotspotMarkers(ctx, state, hotspots);
  drawDialogue(ctx, state);
  drawRecipeCard(ctx, state);
  drawInventory(ctx, state);
  drawHud(ctx, state);
}

export function drawTitle(ctx, state) {
  const shade = ctx.createLinearGradient(0, 62, 0, 624);
  shade.addColorStop(0, "rgba(24,12,38,.18)");
  shade.addColorStop(0.55, "rgba(24,12,38,.42)");
  shade.addColorStop(1, "rgba(24,12,38,.72)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 62, 1280, 562);

  rounded(ctx, 282, 112, 716, 408, 34, "rgba(31,17,42,.82)");
  ctx.strokeStyle = "rgba(255,200,87,.8)";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd9a0";
  ctx.font = "700 19px Georgia, serif";
  ctx.fillText("A THREE-ACT POINT & CLICK STORY", 640, 166);
  ctx.fillStyle = COLORS.cream;
  ctx.font = "700 82px Georgia, serif";
  ctx.fillText("WARUNG SENJA", 640, 252);
  ctx.font = "italic 31px Georgia, serif";
  ctx.fillStyle = "#ffc857";
  ctx.fillText("The Night the Lanterns Went Out", 640, 302);
  ctx.font = "21px Georgia, serif";
  ctx.fillStyle = COLORS.cream;
  wrapText(ctx, "Light one lantern. Bribe one cat. Cook the last bowl of Soto Senja before the ferryman leaves.",
    640, 352, 590, 30, 2);
  rounded(ctx, 472, 426, 336, 54, 27, COLORS.red);
  ctx.fillStyle = "#fff7e6";
  ctx.font = "700 23px Georgia, serif";
  ctx.fillText("Click or press Enter to begin", 640, 461);
  ctx.font = "16px Georgia, serif";
  ctx.fillStyle = "rgba(255,243,214,.82)";
  ctx.fillText("Mouse walk & use · Tab hotspots · 1–8 inventory · H hint", 640, 505);
  if (state.bestTime) {
    ctx.fillStyle = "#ffd9a0";
    ctx.fillText(`Best finish ${formatClock(state.bestTime)}`, 640, 532);
  }
}

export function drawFinale(ctx, state) {
  ctx.fillStyle = "rgba(24,12,38,.48)";
  ctx.fillRect(0, 62, 1280, 562);
  rounded(ctx, 352, 116, 576, 420, 34, "rgba(31,17,42,.92)");
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd9a0";
  ctx.font = "700 19px Georgia, serif";
  ctx.fillText("FINALE", 640, 166);
  ctx.fillStyle = COLORS.cream;
  ctx.font = "700 58px Georgia, serif";
  ctx.fillText("The Last Bowl", 640, 228);
  const stars = starRating(state);
  ctx.font = "64px Georgia, serif";
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < stars ? COLORS.gold : "rgba(255,243,214,.22)";
    ctx.fillText("★", 556 + i * 84, 316);
  }
  ctx.font = "23px Georgia, serif";
  ctx.fillStyle = COLORS.cream;
  ctx.fillText(`Finished in ${formatClock(state.elapsed)} · ${state.hintsUsed} hint${state.hintsUsed === 1 ? "" : "s"} used`, 640, 372);
  ctx.font = "italic 20px Georgia, serif";
  ctx.fillStyle = "#ffd9a0";
  wrapText(ctx, "Pak Darma crosses the river with the taste of home. The lantern stays lit a little longer.",
    640, 414, 470, 29, 2);
  rounded(ctx, 492, 468, 296, 50, 25, COLORS.teal);
  ctx.fillStyle = "#fff7e6";
  ctx.font = "700 21px Georgia, serif";
  ctx.fillText("Click or Enter to play again", 640, 501);
}
