import { COLORS } from "./palette-and-tuning.js";

function ellipse(ctx, x, y, rx, ry, color, rotation = 0) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function rounded(ctx, x, y, w, h, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.restore();
}

function limb(ctx, x1, y1, x2, y2, width, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

export function drawNara(ctx, state) {
  const { x, y, facing, walking } = state.nara;
  const bob = walking ? Math.abs(Math.sin(state.clock * 11)) * 4 : Math.sin(state.clock * 2) * 1.5;
  const swing = walking ? Math.sin(state.clock * 11) * 18 : 0;

  ellipse(ctx, x, y + 5, 48, 10, "rgba(20,8,24,.38)");
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing, 1);

  // Legs and sandals, animated only while she is actually walking.
  limb(ctx, -12, -72, -18 + swing, -8, 15, "#4a2b3d");
  limb(ctx, 13, -72, 18 - swing, -8, 15, "#5a3346");
  ellipse(ctx, -16 + swing, -4, 17, 6, "#2c1a24");
  ellipse(ctx, 20 - swing, -4, 17, 6, "#2c1a24");

  // Long skirt, teal blouse and the unmistakable red apron.
  ctx.fillStyle = "#274b63";
  ctx.beginPath();
  ctx.moveTo(-34, -132);
  ctx.quadraticCurveTo(-48, -70, -38, -18);
  ctx.lineTo(42, -18);
  ctx.quadraticCurveTo(38, -82, 28, -132);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#f2b544";
  for (let i = 0; i < 5; i++) ellipse(ctx, -24 + i * 13, -42 - (i % 2) * 18, 3, 3, "#f2b544");
  rounded(ctx, -35, -184, 70, 66, 24, COLORS.teal);
  ctx.fillStyle = COLORS.red;
  ctx.beginPath();
  ctx.moveTo(-27, -178);
  ctx.lineTo(28, -178);
  ctx.lineTo(36, -72);
  ctx.quadraticCurveTo(0, -58, -36, -72);
  ctx.closePath();
  ctx.fill();
  rounded(ctx, -19, -112, 38, 28, 7, "#8f2636");
  ctx.strokeStyle = "#ffd166";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-27, -178);
  ctx.quadraticCurveTo(0, -158, 28, -178);
  ctx.stroke();

  // Arms: one reaches toward the work, the other balances her stride.
  limb(ctx, -31, -166, -52, -112 + swing * 0.35, 14, "#0d6663");
  limb(ctx, 31, -166, 55, -122 - swing * 0.35, 14, "#12807b");
  ellipse(ctx, -54, -108 + swing * 0.35, 9, 9, "#b9784e");
  ellipse(ctx, 57, -119 - swing * 0.35, 9, 9, "#c47f52");

  // Head, hair bun and a small gold flower.
  ellipse(ctx, 2, -205, 27, 31, "#c47f52");
  ctx.fillStyle = "#21131f";
  ctx.beginPath();
  ctx.ellipse(-2, -226, 29, 18, -0.08, Math.PI, Math.PI * 2);
  ctx.quadraticCurveTo(24, -214, 18, -198);
  ctx.quadraticCurveTo(4, -218, -18, -202);
  ctx.quadraticCurveTo(-28, -210, -29, -226);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, -27, -205, 6, 22, "#21131f", 0.12);
  ellipse(ctx, -24, -238, 17, 15, "#21131f");
  ellipse(ctx, -38, -230, 7, 7, COLORS.gold);
  ellipse(ctx, -38, -230, 3, 3, COLORS.ember);
  ellipse(ctx, 13, -206, 3.2, 4.5, "#24131f");
  ctx.strokeStyle = "#7a3b35";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(12, -193, 8, 0.15, Math.PI * 0.72);
  ctx.stroke();
  ellipse(ctx, 22, -196, 6, 4, "rgba(232,112,92,.45)");
  ctx.restore();
}

export function drawPakDarma(ctx, state) {
  const x = 1152;
  const y = 622;
  const served = state.flags.served;
  ellipse(ctx, x, y + 5, 58, 11, "rgba(20,8,24,.4)");

  // Seated ferryman: indigo jacket, sarong, cane and a very wide straw hat.
  ctx.fillStyle = "#24365e";
  ctx.beginPath();
  ctx.moveTo(x - 42, y - 118);
  ctx.quadraticCurveTo(x - 54, y - 42, x - 34, y - 12);
  ctx.lineTo(x + 48, y - 12);
  ctx.quadraticCurveTo(x + 52, y - 78, x + 34, y - 126);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#7c3f58";
  ctx.beginPath();
  ctx.moveTo(x - 48, y - 58);
  ctx.lineTo(x + 50, y - 58);
  ctx.lineTo(x + 58, y - 8);
  ctx.lineTo(x - 42, y - 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#e9b44c";
  ctx.lineWidth = 4;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 18, y - 58);
    ctx.lineTo(x + i * 20, y - 10);
    ctx.stroke();
  }
  rounded(ctx, x - 38, y - 176, 76, 82, 26, "#2d4a73");
  ctx.fillStyle = "#f4d58d";
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 174);
  ctx.lineTo(x + 14, y - 174);
  ctx.lineTo(x + 2, y - 118);
  ctx.closePath();
  ctx.fill();
  limb(ctx, x - 34, y - 150, x - 66, y - 92, 15, "#24365e");
  limb(ctx, x + 36, y - 148, x + 58, y - 96, 15, "#2d4a73");
  ellipse(ctx, x - 68, y - 88, 10, 10, "#a96a43");
  ellipse(ctx, x + 60, y - 92, 10, 10, "#b9784e");

  // Cane planted beside his stool.
  ctx.strokeStyle = "#8a5a33";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x + 66, y - 150);
  ctx.quadraticCurveTo(x + 88, y - 154, x + 82, y - 132);
  ctx.lineTo(x + 72, y - 4);
  ctx.stroke();

  ellipse(ctx, x, y - 202, 28, 32, "#b9784e");
  ctx.fillStyle = "#e8e0d0";
  ctx.beginPath();
  ctx.arc(x, y - 184, 24, 0.1, Math.PI - 0.1);
  ctx.quadraticCurveTo(x, y - 148, x - 22, y - 184);
  ctx.fill();
  ellipse(ctx, x - 10, y - 207, 3, 4, "#24131f");
  ellipse(ctx, x + 12, y - 207, 3, 4, "#24131f");
  ctx.strokeStyle = "#6e4038";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + 1, y - 190, 10, served ? 0.1 : 0.35, Math.PI - 0.35);
  ctx.stroke();
  ellipse(ctx, x, y - 232, 72, 17, "#d9a441");
  ellipse(ctx, x, y - 240, 39, 24, "#eabd62");
  ctx.strokeStyle = "#a96f24";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x, y - 232, 72, 17, 0, 0, Math.PI * 2);
  ctx.stroke();

  if (served) {
    ellipse(ctx, x - 52, y - 96, 34, 13, "#fff3d6");
    ellipse(ctx, x - 52, y - 101, 29, 10, "#f2a007");
    ctx.strokeStyle = "rgba(255,243,214,.8)";
    ctx.lineWidth = 3;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.moveTo(x - 52 + dx, y - 116);
      ctx.quadraticCurveTo(x - 60 + dx, y - 132, x - 50 + dx, y - 146);
      ctx.stroke();
    }
  }
}

export function drawMiko(ctx, state) {
  const fed = state.flags.catFed;
  const x = fed ? 742 : 790;
  const y = 492;
  const tail = Math.sin(state.clock * 3.2) * 10;

  if (!state.flags.recipeRead) {
    ctx.save();
    ctx.translate(790, 497);
    ctx.rotate(-0.035);
    rounded(ctx, -72, -10, 144, 20, 4, "#fff0c9");
    ctx.strokeStyle = "#b77945";
    ctx.lineWidth = 2;
    ctx.strokeRect(-72, -10, 144, 20);
    ctx.fillStyle = "#8a5a33";
    ctx.font = "700 11px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("SOTO SENJA", 0, 4);
    ctx.restore();
  }

  ellipse(ctx, x, y + 3, 58, 10, "rgba(35,16,25,.32)");
  ctx.strokeStyle = "#d97b2f";
  ctx.lineWidth = 15;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x + 42, y - 28);
  ctx.quadraticCurveTo(x + 86, y - 34, x + 78 + tail, y - 82);
  ctx.stroke();
  ctx.strokeStyle = "#a84e1d";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 76 + tail * 0.7, y - 68);
  ctx.lineTo(x + 82 + tail, y - 82);
  ctx.stroke();

  ellipse(ctx, x, y - 34, 55, 39, "#e88932");
  ellipse(ctx, x - 8, y - 25, 34, 25, "#f4a950");
  ctx.strokeStyle = "#b85a20";
  ctx.lineWidth = 5;
  for (const dx of [-28, -8, 14, 32]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y - 68);
    ctx.quadraticCurveTo(x + dx + 5, y - 48, x + dx - 2, y - 30);
    ctx.stroke();
  }
  ellipse(ctx, x - 42, y - 72, 34, 31, "#f09a3e");
  ctx.fillStyle = "#e88932";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x - 42 + side * 25, y - 94);
    ctx.lineTo(x - 42 + side * 34, y - 124);
    ctx.lineTo(x - 42 + side * 6, y - 104);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f7c8a0";
    ctx.beginPath();
    ctx.moveTo(x - 42 + side * 21, y - 96);
    ctx.lineTo(x - 42 + side * 27, y - 113);
    ctx.lineTo(x - 42 + side * 10, y - 102);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#e88932";
  }
  ellipse(ctx, x - 54, y - 74, 4, 6, "#24131f");
  ellipse(ctx, x - 30, y - 74, 4, 6, "#24131f");
  ellipse(ctx, x - 42, y - 62, 5, 4, "#b8323f");
  ctx.strokeStyle = "#7a3b35";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x - 48, y - 58, 6, 0.1, Math.PI * 0.8);
  ctx.arc(x - 36, y - 58, 6, Math.PI * 0.2, Math.PI * 0.95);
  ctx.stroke();
  ellipse(ctx, x - 34, y - 8, 19, 9, "#f4a950");
  ellipse(ctx, x + 24, y - 8, 19, 9, "#f4a950");

  if (fed) {
    ctx.save();
    ctx.translate(x + 58, y - 4);
    ctx.rotate(0.25);
    ellipse(ctx, 0, 0, 25, 9, "#c98a4b");
    ctx.fillStyle = "#a96a35";
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(38, -12);
    ctx.lineTo(38, 12);
    ctx.closePath();
    ctx.fill();
    ellipse(ctx, -13, -2, 3, 3, "#3d241d");
    ctx.restore();
  }
}

export function drawCrowdSilhouettes(ctx, state) {
  const people = [
    [54, 626, 0.9], [112, 632, 0.72], [1208, 630, 0.82], [1252, 624, 0.66],
  ];
  ctx.save();
  ctx.fillStyle = "rgba(24,12,34,.72)";
  for (const [x, y, scale] of people) {
    ellipse(ctx, x, y - 72 * scale, 17 * scale, 20 * scale, "rgba(24,12,34,.72)");
    ctx.beginPath();
    ctx.moveTo(x - 28 * scale, y);
    ctx.quadraticCurveTo(x - 24 * scale, y - 58 * scale, x, y - 58 * scale);
    ctx.quadraticCurveTo(x + 26 * scale, y - 58 * scale, x + 30 * scale, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
