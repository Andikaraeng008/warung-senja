import { COLORS } from "./palette-and-tuning.js";
import { scatter } from "./seeded-random.js";

const STARS = scatter(712367, 95, (random) => ({
  x: random() * 1280,
  y: 54 + random() * 245,
  r: 0.8 + random() * 1.9,
  a: 0.28 + random() * 0.65,
}));
const FIREFLIES = scatter(99173, 28, (random) => ({
  x: 70 + random() * 1140,
  y: 250 + random() * 300,
  phase: random() * Math.PI * 2,
}));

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

function line(ctx, x1, y1, x2, y2, width, color) {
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

function drawSky(ctx, state) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 650);
  gradient.addColorStop(0, COLORS.skyTop);
  gradient.addColorStop(0.42, COLORS.skyMid);
  gradient.addColorStop(0.72, COLORS.skyLow);
  gradient.addColorStop(1, "#5a2d3d");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1280, 720);

  for (const star of STARS) {
    ctx.globalAlpha = star.a * (state.flags.lanternLit ? 0.72 : 1);
    ellipse(ctx, star.x, star.y, star.r, star.r, "#fff7dc");
  }
  ctx.globalAlpha = 1;

  const moonGlow = ctx.createRadialGradient(1202, 104, 8, 1202, 104, 112);
  moonGlow.addColorStop(0, "rgba(255,240,190,.48)");
  moonGlow.addColorStop(1, "rgba(255,240,190,0)");
  ctx.fillStyle = moonGlow;
  ctx.fillRect(1080, 0, 200, 230);
  ellipse(ctx, 1202, 104, 38, 38, "#ffedb8");
  ellipse(ctx, 1188, 91, 8, 6, "#ecd39a");
  ellipse(ctx, 1217, 117, 11, 8, "#ecd39a");
  ellipse(ctx, 1209, 84, 6, 5, "#f4dfaa");

  ctx.fillStyle = "rgba(57,27,70,.55)";
  for (const [x, y, w] of [[90, 150, 210], [850, 132, 250], [430, 104, 180]]) {
    ellipse(ctx, x, y, w / 2, 24, "rgba(57,27,70,.5)");
    ellipse(ctx, x + 55, y - 16, w / 3, 28, "rgba(57,27,70,.45)");
  }

  // Distant roofs and palm silhouettes make the market feel inhabited.
  ctx.fillStyle = "#2b183d";
  ctx.beginPath();
  ctx.moveTo(0, 360);
  ctx.lineTo(90, 302); ctx.lineTo(190, 360); ctx.lineTo(300, 316);
  ctx.lineTo(420, 360); ctx.lineTo(980, 360); ctx.lineTo(1080, 306);
  ctx.lineTo(1190, 360); ctx.lineTo(1280, 322); ctx.lineTo(1280, 650);
  ctx.lineTo(0, 650);
  ctx.closePath();
  ctx.fill();
  for (const x of [58, 1218]) {
    line(ctx, x, 430, x + (x < 640 ? 22 : -22), 250, 13, "#241331");
    ctx.strokeStyle = "#241331";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    for (let i = 0; i < 7; i++) {
      const angle = Math.PI * (0.08 + i * 0.14);
      const dir = x < 640 ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo(x + dir * 22, 252);
      ctx.quadraticCurveTo(
        x + dir * (70 + Math.cos(angle) * 55),
        205 + Math.sin(angle) * 42,
        x + dir * (118 + Math.cos(angle) * 62),
        238 + Math.sin(angle) * 76,
      );
      ctx.stroke();
    }
  }
}

function drawStringLights(ctx, state) {
  const lit = state.flags.lanternLit;
  for (const [y, sag] of [[74, 44], [112, 34]]) {
    ctx.strokeStyle = "rgba(35,18,38,.78)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-20, y);
    ctx.quadraticCurveTo(640, y + sag * 2, 1300, y - 8);
    ctx.stroke();
    for (let i = 0; i < 19; i++) {
      const t = i / 18;
      const x = -10 + t * 1300;
      const yy = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + sag * 2) + t * t * (y - 8);
      const colors = ["#ffd166", "#ff8c69", "#7bd3c7", "#f6a6c1"];
      const color = colors[i % colors.length];
      line(ctx, x, yy, x, yy + 13, 2, "rgba(35,18,38,.8)");
      if (lit) {
        const glow = ctx.createRadialGradient(x, yy + 22, 2, x, yy + 22, 28);
        glow.addColorStop(0, color + "aa");
        glow.addColorStop(1, color + "00");
        ctx.fillStyle = glow;
        ctx.fillRect(x - 30, yy - 8, 60, 60);
      }
      ellipse(ctx, x, yy + 22, 7, 10, lit ? color : "#8a6a72");
      ellipse(ctx, x - 2, yy + 18, 2.4, 3.4, lit ? "#fff8dc" : "#b59a9a");
    }
  }
}

function drawWarungShell(ctx, state) {
  // Warm back wall and floorboards.
  const wall = ctx.createLinearGradient(0, 150, 0, 630);
  wall.addColorStop(0, state.flags.lanternLit ? "#7a3d35" : "#4a2b3d");
  wall.addColorStop(0.55, state.flags.lanternLit ? "#93503a" : "#5b3340");
  wall.addColorStop(1, "#4a2a2c");
  ctx.fillStyle = wall;
  ctx.fillRect(132, 150, 1016, 480);
  ctx.strokeStyle = "rgba(63,32,28,.35)";
  ctx.lineWidth = 3;
  for (let x = 172; x < 1148; x += 54) line(ctx, x, 154, x, 628, 2, "rgba(63,32,28,.28)");

  ctx.fillStyle = "#3b2630";
  ctx.fillRect(0, 618, 1280, 102);
  ctx.strokeStyle = "rgba(255,190,120,.13)";
  for (let x = -80; x < 1320; x += 92) line(ctx, x, 720, x + 150, 618, 3, "rgba(255,190,120,.12)");
  ellipse(ctx, 640, 640, 500, 34, state.flags.lanternLit ? "rgba(255,166,77,.18)" : "rgba(80,50,90,.18)");

  // Posts.
  for (const x of [142, 1138]) {
    rounded(ctx, x - 13, 132, 26, 500, 8, COLORS.darkWood);
    rounded(ctx, x - 18, 132, 36, 22, 7, "#5a3627");
  }

  // Striped scalloped awning.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(104, 158);
  ctx.lineTo(1176, 158);
  ctx.lineTo(1128, 82);
  ctx.lineTo(152, 82);
  ctx.closePath();
  ctx.clip();
  for (let i = 0; i < 18; i++) {
    ctx.fillStyle = i % 2 ? "#f2d5a0" : "#b8323f";
    ctx.fillRect(104 + i * 62, 76, 62, 92);
  }
  ctx.fillStyle = "rgba(255,213,128,.18)";
  ctx.fillRect(104, 82, 1072, 18);
  ctx.restore();
  for (let i = 0; i < 18; i++) {
    ellipse(ctx, 134 + i * 62, 160, 31, 18, i % 2 ? "#f2d5a0" : "#b8323f");
  }
  line(ctx, 104, 158, 1176, 158, 5, "#5a2b2b");

  // Painted sign, deliberately legible in the cover.
  rounded(ctx, 650, 164, 330, 66, 14, "#2f1c35");
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(658, 171, 314, 52);
  ctx.fillStyle = COLORS.cream;
  ctx.font = "700 30px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("WARUNG SENJA", 815, 200);
  ctx.font = "italic 14px Georgia, serif";
  ctx.fillStyle = "#ffd9a0";
  ctx.fillText("soto · kopi · cerita", 815, 218);
}

function drawShelfAndDrawer(ctx, state) {
  rounded(ctx, 188, 190, 224, 166, 12, "rgba(47,27,36,.72)");
  for (const y of [252, 318]) {
    rounded(ctx, 198, y, 204, 13, 5, "#8a5a33");
    line(ctx, 198, y + 13, 402, y + 13, 4, "#4a2c22");
  }
  const jars = [
    [222, 206, "#d94f30", "cabai"], [264, 200, "#f2a007", "kunyit"],
    [306, 208, "#7fbf3f", "jeruk"], [348, 202, "#8a4b2a", "kopi"],
    [222, 272, "#e9c46a", "kemiri"], [266, 268, "#b56576", "bawang"],
    [310, 274, "#2a9d8f", "daun"], [354, 270, "#f4a261", "gula"],
  ];
  for (const [x, y, color, label] of jars) {
    rounded(ctx, x - 17, y, 34, 46, 8, "rgba(255,239,205,.88)");
    rounded(ctx, x - 13, y + 13, 26, 29, 6, color);
    rounded(ctx, x - 19, y - 7, 38, 10, 5, "#6b3f2a");
    ctx.fillStyle = "#4a2c22";
    ctx.font = "700 8px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(label, x, y + 31);
  }
  if (!state.flags.oilTaken) {
    rounded(ctx, 374, 282, 25, 38, 7, "#f4b942");
    rounded(ctx, 381, 270, 11, 14, 4, "#7a4a21");
    ellipse(ctx, 386, 301, 7, 10, "#ffe29a");
  }
  if (state.flags.recipeRead && !state.flags.turmericTaken) {
    ellipse(ctx, 386, 304, 18, 12, "#f2a007");
    ellipse(ctx, 378, 296, 12, 8, "#ffc857");
  }

  // Drawer in the counter front, with the matchbox visible until taken.
  rounded(ctx, 282, 398, 164, 92, 10, "#7a4a2f");
  rounded(ctx, 294, 410, 140, 68, 8, "#96603a");
  ctx.strokeStyle = "#4a2c22";
  ctx.lineWidth = 3;
  ctx.strokeRect(294, 410, 140, 68);
  ellipse(ctx, 364, 444, 17, 8, COLORS.gold);
  if (!state.flags.matchesTaken) {
    ctx.save();
    ctx.translate(326, 432);
    ctx.rotate(-0.08);
    rounded(ctx, -25, -13, 50, 26, 4, "#d94f30");
    rounded(ctx, -25, -13, 50, 9, 4, "#ffe9bd");
    ctx.fillStyle = "#7a2118";
    ctx.font = "700 9px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("API", 0, 8);
    ctx.restore();
  }
}

function drawLantern(ctx, state) {
  const lit = state.flags.lanternLit;
  const x = 573;
  const sway = Math.sin(state.clock * 1.4) * 3;
  line(ctx, x, 150, x + sway, 190, 4, "#3d241d");
  if (lit) {
    const glow = ctx.createRadialGradient(x + sway, 272, 12, x + sway, 272, 250);
    glow.addColorStop(0, "rgba(255,205,92,.58)");
    glow.addColorStop(0.42, "rgba(255,145,66,.24)");
    glow.addColorStop(1, "rgba(255,145,66,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - 260, 20, 520, 520);
  }
  ctx.save();
  ctx.translate(x + sway, 272);
  const body = ctx.createLinearGradient(-58, -82, 58, 82);
  body.addColorStop(0, lit ? "#ffe6a3" : "#cbb7a4");
  body.addColorStop(0.5, lit ? "#ffb84d" : "#a98d82");
  body.addColorStop(1, lit ? "#f07f3c" : "#7d675f");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 0, 59, 84, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = lit ? "#b85a20" : "#5f4a44";
  ctx.lineWidth = 3;
  for (const scale of [0.32, 0.62, 0.9]) {
    ctx.beginPath();
    ctx.ellipse(0, 0, 59 * scale, 84, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const y of [-52, -18, 18, 52]) {
    ctx.beginPath();
    ctx.ellipse(0, y, 54 - Math.abs(y) * 0.28, 13, 0, 0, Math.PI);
    ctx.stroke();
  }
  rounded(ctx, -27, -96, 54, 18, 7, "#7a3b2e");
  rounded(ctx, -27, 78, 54, 18, 7, "#7a3b2e");
  ctx.fillStyle = lit ? "#8f2d2d" : "#5f4a44";
  ctx.font = "700 25px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("SENJA", 0, 9);
  line(ctx, 0, 96, 0, 128, 4, "#b8323f");
  ellipse(ctx, 0, 136, 8, 15, "#d94f30");
  ctx.restore();
}

function drawCounterObjects(ctx, state) {
  // Counter body and top.
  rounded(ctx, 164, 486, 964, 142, 14, "#6b3f2a");
  rounded(ctx, 150, 466, 992, 34, 12, "#9a653d");
  line(ctx, 164, 500, 1128, 500, 5, "#4a2c22");
  for (let x = 205; x < 1110; x += 76) line(ctx, x, 510, x, 620, 3, "rgba(61,36,29,.45)");

  // Woven basket: fish first, then the lime after the recipe is known.
  ctx.save();
  ctx.translate(509, 512);
  ctx.fillStyle = "#b77945";
  ctx.beginPath();
  ctx.moveTo(-68, -42);
  ctx.lineTo(68, -42);
  ctx.lineTo(50, 42);
  ctx.lineTo(-50, 42);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#7a4a21";
  ctx.lineWidth = 4;
  for (const y of [-24, -4, 16, 34]) line(ctx, -64 + Math.abs(y) * 0.2, y, 64 - Math.abs(y) * 0.2, y, 4, "#7a4a21");
  for (const x of [-42, -14, 14, 42]) line(ctx, x, -42, x * 0.75, 42, 3, "rgba(122,74,33,.65)");
  ellipse(ctx, 0, -43, 70, 15, "#d9a05b");
  if (!state.flags.fishTaken) {
    for (const [x, y, r] of [[-28, -52, -0.25], [8, -58, 0.18], [34, -48, -0.1]]) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(r);
      ellipse(ctx, 0, 0, 30, 10, "#d9a05b");
      ctx.fillStyle = "#a96a35";
      ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(43, -13); ctx.lineTo(43, 13); ctx.closePath(); ctx.fill();
      ellipse(ctx, -17, -2, 3, 3, "#3d241d");
      ctx.restore();
    }
  } else if (state.flags.recipeRead && !state.flags.limeTaken) {
    ellipse(ctx, -22, -52, 19, 17, "#7fbf3f");
    ellipse(ctx, 16, -55, 21, 18, "#95d34d");
    ellipse(ctx, 42, -46, 16, 14, "#6da832");
    ellipse(ctx, 8, -63, 7, 4, "#d9f99d");
  } else {
    ellipse(ctx, -24, -50, 18, 15, "#d94f30");
    ellipse(ctx, 18, -53, 20, 16, "#e4572e");
    ellipse(ctx, 44, -45, 15, 13, "#7fbf3f");
  }
  ctx.restore();

  // Stove and broth pot.
  rounded(ctx, 884, 486, 118, 74, 12, "#3d333d");
  ellipse(ctx, 943, 492, 48, 13, "#211923");
  const flame = 0.75 + Math.sin(state.clock * 9) * 0.12;
  for (const dx of [-28, 0, 28]) {
    ellipse(ctx, 943 + dx, 486, 13, 20 * flame, "#f59e42");
    ellipse(ctx, 943 + dx, 490, 7, 12 * flame, "#ffd166");
  }
  const potGradient = ctx.createLinearGradient(866, 390, 1020, 510);
  potGradient.addColorStop(0, "#6e7b8b");
  potGradient.addColorStop(0.45, "#c7d0d8");
  potGradient.addColorStop(1, "#596673");
  ctx.fillStyle = potGradient;
  ctx.beginPath();
  ctx.moveTo(872, 414);
  ctx.quadraticCurveTo(884, 510, 943, 516);
  ctx.quadraticCurveTo(1004, 510, 1014, 414);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, 943, 414, 73, 19, "#39434e");
  ellipse(ctx, 943, 411, 64, 15,
    state.flags.turmericInPot ? "#f2a007" : "#d9b77c");
  if (state.flags.limeInPot) {
    ellipse(ctx, 918, 408, 13, 6, "#7fbf3f");
    ellipse(ctx, 966, 414, 15, 6, "#95d34d");
  }
  ctx.strokeStyle = "#39434e";
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(866, 448, 24, Math.PI * 0.55, Math.PI * 1.45); ctx.stroke();
  ctx.beginPath(); ctx.arc(1020, 448, 24, -Math.PI * 0.45, Math.PI * 0.45); ctx.stroke();
  line(ctx, 992, 402, 1042, 348, 9, "#8a5a33");
  ellipse(ctx, 1048, 342, 17, 11, "#b77945", -0.6);

  // Steam curls, stronger once the soto is finished.
  ctx.strokeStyle = state.flags.limeInPot ? "rgba(255,248,220,.88)" : "rgba(255,248,220,.52)";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    const x = 902 + i * 27;
    const drift = Math.sin(state.clock * 2 + i * 1.7) * 8;
    ctx.beginPath();
    ctx.moveTo(x, 392);
    ctx.bezierCurveTo(x - 18 + drift, 362, x + 20 - drift, 340, x + drift, 306);
    ctx.stroke();
  }

  // Bowl stack.
  for (let i = 0; i < 4; i++) {
    const y = 510 - i * 17;
    ellipse(ctx, 1060, y, 48 - i * 2, 15, i % 2 ? "#f7e8c9" : "#fff7e6");
    ctx.strokeStyle = "#177e7a";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(1060, y + 3, 45 - i * 2, 13, 0, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }
  ellipse(ctx, 1060, 452, 39, 11, "#fff7e6");

  // Menu board and hanging utensils fill the right wall.
  rounded(ctx, 1006, 238, 112, 132, 10, "#2f1c35");
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(1014, 246, 96, 116);
  ctx.fillStyle = COLORS.cream;
  ctx.font = "700 17px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("MENU", 1062, 272);
  ctx.font = "15px Georgia, serif";
  ctx.fillText("Soto Senja", 1062, 302);
  ctx.fillText("Kopi Tubruk", 1062, 328);
  ctx.fillText("Es Jeruk", 1062, 354);
}

export function drawScene(ctx, state) {
  drawSky(ctx, state);
  drawWarungShell(ctx, state);
  drawStringLights(ctx, state);
  drawShelfAndDrawer(ctx, state);
  drawLantern(ctx, state);
  drawCounterObjects(ctx, state);

  if (state.flags.lanternLit) {
    for (const fly of FIREFLIES) {
      const pulse = 0.35 + 0.65 * Math.abs(Math.sin(state.clock * 1.8 + fly.phase));
      ctx.globalAlpha = pulse * 0.55;
      ellipse(ctx, fly.x + Math.sin(state.clock + fly.phase) * 8,
        fly.y + Math.cos(state.clock * 0.8 + fly.phase) * 6, 2.4, 2.4, "#ffe29a");
    }
    ctx.globalAlpha = 1;
  } else {
    ctx.fillStyle = "rgba(18,10,38,.24)";
    ctx.fillRect(0, 58, 1280, 566);
  }
}
