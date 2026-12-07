// Canvas rendering for The Ember Archive. All art is drawn with vector
// shapes at runtime: no image files, no network requests.

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function roomShell(ctx, wallTop, wallBottom, floor) {
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, wallTop);
  g.addColorStop(0.68, wallBottom);
  g.addColorStop(0.681, floor);
  g.addColorStop(1, floor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 720);
  ctx.strokeStyle = "rgba(0,0,0,0.25)";
  ctx.lineWidth = 2;
  for (let x = 0; x <= 1280; x += 160) {
    ctx.beginPath(); ctx.moveTo(x, 490); ctx.lineTo(x - 60, 720); ctx.stroke();
  }
  ctx.fillStyle = "rgba(201,162,75,0.16)";
  ctx.fillRect(0, 484, 1280, 6);
  // rug
  ctx.fillStyle = "#5a2e3a";
  rr(ctx, 330, 560, 620, 110, 14); ctx.fill();
  ctx.strokeStyle = "#c9a24b"; ctx.lineWidth = 3;
  rr(ctx, 348, 572, 584, 86, 10); ctx.stroke();
}

function stars(ctx, t, area) {
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 70; i++) {
    const x = area.x + ((i * 137) % area.w);
    const y = area.y + ((i * 89) % area.h);
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t / 700 + i));
    ctx.globalAlpha = tw;
    ctx.fillRect(x, y, 2.4, 2.4);
  }
  ctx.globalAlpha = 1;
}

function drawClockRoom(ctx, state, t) {
  roomShell(ctx, "#232c4e", "#141b33", "#3a2c20");
  // window with night sky
  ctx.fillStyle = "#0a1230";
  rr(ctx, 80, 90, 170, 170, 70); ctx.fill();
  stars(ctx, t, { x: 95, y: 105, w: 140, h: 140 });
  ctx.fillStyle = "#f3e9c8";
  ctx.beginPath(); ctx.arc(205, 130, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#0a1230";
  ctx.beginPath(); ctx.arc(215, 124, 17, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#c9a24b"; ctx.lineWidth = 5;
  rr(ctx, 80, 90, 170, 170, 70); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(165, 90); ctx.lineTo(165, 260); ctx.stroke();
  // shelf + oil can
  ctx.fillStyle = "#4a3520";
  ctx.fillRect(105, 320, 180, 14);
  ctx.fillRect(120, 334, 12, 30); ctx.fillRect(258, 334, 12, 30);
  if (!state.inventory.includes("oilcan")) {
    ctx.fillStyle = "#c96a2e";
    rr(ctx, 165, 272, 46, 48, 7); ctx.fill();
    ctx.fillStyle = "#8a4517";
    ctx.fillRect(178, 258, 20, 16);
    ctx.fillStyle = "#ffd98a";
    ctx.font = "bold 15px Georgia"; ctx.textAlign = "center";
    ctx.fillText("OIL", 188, 302);
  }
  ctx.fillStyle = "#7fd4c1";
  ctx.fillRect(230, 288, 26, 32);
  // toolbox
  ctx.fillStyle = "#6e3b2a";
  rr(ctx, 308, 442, 124, 62, 8); ctx.fill();
  ctx.fillStyle = "#8a4f38"; ctx.fillRect(308, 442, 124, 16);
  ctx.strokeStyle = "#2b1c10"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(370, 442, 22, Math.PI, 0); ctx.stroke();
  // great clock
  const cx = 640, cy = 250;
  ctx.fillStyle = "#2c1f12";
  rr(ctx, cx - 125, 105, 250, 360, 18); ctx.fill();
  ctx.strokeStyle = "#c9a24b"; ctx.lineWidth = 5;
  rr(ctx, cx - 125, 105, 250, 360, 18); ctx.stroke();
  ctx.fillStyle = "#f6ecd4";
  ctx.beginPath(); ctx.arc(cx, cy, 104, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8a6a2f"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(cx, cy, 104, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#2b2118";
  ctx.font = "bold 21px Georgia"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const numerals = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(n, cx + Math.cos(a) * 80, cy + Math.sin(a) * 80);
  });
  const wound = state.flags.clockWound;
  const mins = wound ? 4 : 12;
  const hours = 5 + mins / 60;
  const ha = (hours / 12) * Math.PI * 2 - Math.PI / 2;
  const ma = (mins / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = "#2b2118"; ctx.lineCap = "round";
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ha) * 52, cy + Math.sin(ha) * 52); ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ma) * 76, cy + Math.sin(ma) * 76); ctx.stroke();
  ctx.fillStyle = "#c9a24b";
  ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2); ctx.fill();
  // pendulum
  const swing = wound ? Math.sin(t / 480) * 0.32 : 0.06;
  ctx.strokeStyle = "#c9a24b"; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, 368);
  ctx.lineTo(cx + Math.sin(swing) * 62, 368 + Math.cos(swing) * 62);
  ctx.stroke();
  ctx.fillStyle = "#ffb84d";
  ctx.beginPath(); ctx.arc(cx + Math.sin(swing) * 62, 368 + Math.cos(swing) * 62, 15, 0, Math.PI * 2); ctx.fill();
  // winding socket
  ctx.fillStyle = wound ? "#ffb84d" : "#120d08";
  ctx.beginPath(); ctx.arc(cx, 402, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#c9a24b"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, 402, 13, 0, Math.PI * 2); ctx.stroke();
  if (wound) glow(ctx, cx, 250, 240, "rgba(255,196,90,0.20)");
  // gears
  for (const [gx, gy, gr] of [[500, 430, 26], [780, 430, 26]]) {
    ctx.fillStyle = "#8a6a2f";
    ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#141b33";
    ctx.beginPath(); ctx.arc(gx, gy, gr * 0.42, 0, Math.PI * 2); ctx.fill();
  }
  drawOwl(ctx, 1010, 300, t, state.flags.owlOiled);
  // door to library
  drawDoor(ctx, 1128, 300, "LIBRARY");
  glow(ctx, 640, 300, 330, "rgba(255,190,100,0.08)");
}

function drawOwl(ctx, x, y, t, oiled) {
  // perch
  ctx.strokeStyle = "#4a3520"; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - 78, y + 62); ctx.lineTo(x + 78, y + 62); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 62); ctx.lineTo(x, y + 150); ctx.stroke();
  // body
  ctx.fillStyle = "#7a5a34";
  ctx.beginPath(); ctx.ellipse(x, y, 52, 62, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#a37c46";
  ctx.beginPath(); ctx.ellipse(x, y + 16, 34, 40, 0, 0, Math.PI * 2); ctx.fill();
  // wing
  const flap = oiled ? Math.sin(t / 300) * 0.12 : 0.02;
  ctx.save();
  ctx.translate(x + 42, y - 18);
  ctx.rotate(-0.25 - flap);
  ctx.fillStyle = "#5f4426";
  ctx.beginPath(); ctx.ellipse(16, 22, 17, 38, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // face
  ctx.fillStyle = "#e8d5ae";
  ctx.beginPath(); ctx.ellipse(x, y - 34, 40, 32, 0, 0, Math.PI * 2); ctx.fill();
  const blink = (t % 3400) > 3250;
  for (const ex of [x - 16, x + 16]) {
    ctx.fillStyle = "#ffb84d";
    ctx.beginPath(); ctx.arc(ex, y - 38, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#1c1408";
    if (blink) ctx.fillRect(ex - 10, y - 40, 20, 3);
    else { ctx.beginPath(); ctx.arc(ex, y - 38, 5, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.fillStyle = "#c96a2e";
  ctx.beginPath();
  ctx.moveTo(x - 7, y - 24); ctx.lineTo(x + 7, y - 24); ctx.lineTo(x, y - 13);
  ctx.closePath(); ctx.fill();
  // tiny spectacles
  ctx.strokeStyle = "#c9a24b"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x - 16, y - 38, 14, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 16, y - 38, 14, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 2, y - 38); ctx.lineTo(x + 2, y - 38); ctx.stroke();
  // feet + key hook
  ctx.strokeStyle = "#c96a2e"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - 14, y + 58); ctx.lineTo(x - 14, y + 66); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 14, y + 58); ctx.lineTo(x + 14, y + 66); ctx.stroke();
  ctx.fillStyle = "#c9a24b";
  ctx.font = "bold 13px Georgia"; ctx.textAlign = "center";
  ctx.fillText("PROF. HOOT", x, y + 96);
}

function drawDoor(ctx, x, y, label) {
  ctx.fillStyle = "#3a2817";
  rr(ctx, x, y, 104, 210, 10); ctx.fill();
  ctx.strokeStyle = "#c9a24b"; ctx.lineWidth = 4;
  rr(ctx, x, y, 104, 210, 10); ctx.stroke();
  ctx.strokeStyle = "rgba(201,162,75,0.5)"; ctx.lineWidth = 2;
  rr(ctx, x + 14, y + 16, 76, 78, 8); ctx.stroke();
  rr(ctx, x + 14, y + 108, 76, 78, 8); ctx.stroke();
  ctx.fillStyle = "#ffb84d";
  ctx.beginPath(); ctx.arc(x + 86, y + 106, 6, 0, Math.PI * 2); ctx.fill();
  ctx.font = "bold 13px Georgia"; ctx.textAlign = "center";
  ctx.fillText(label, x + 52, y - 12);
}

function drawLibrary(ctx, state, t) {
  roomShell(ctx, "#2a2138", "#1a1426", "#33241c");
  // bookshelf
  ctx.fillStyle = "#3a2817";
  rr(ctx, 884, 140, 292, 290, 10); ctx.fill();
  const spineColors = ["#7a3b3b", "#3b5a7a", "#3f7a4e", "#8a6a2f", "#5a3b7a", "#a3542e", "#2e6e6a"];
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = 168 + shelf * 88;
    ctx.fillStyle = "#54391f";
    ctx.fillRect(896, sy + 62, 268, 10);
    let bx = 900;
    let i = 0;
    while (bx < 1150) {
      const bw = 16 + ((i * 13 + shelf * 7) % 14);
      ctx.fillStyle = spineColors[(i + shelf * 3) % spineColors.length];
      ctx.fillRect(bx, sy + 62 - 52 - ((i * 7) % 10), bw, 52 + ((i * 7) % 10));
      ctx.fillStyle = "rgba(255,230,170,0.75)";
      ctx.fillRect(bx + 3, sy + 22, bw - 6, 3);
      bx += bw + 3;
      i++;
    }
  }
  // desk
  ctx.fillStyle = "#54391f";
  rr(ctx, 480, 410, 300, 96, 8); ctx.fill();
  ctx.fillStyle = "#6b4a29";
  ctx.fillRect(466, 392, 328, 24);
  ctx.fillStyle = "#2c1f12";
  if (state.flags.drawerOpen) {
    rr(ctx, 560, 428, 140, 44, 6); ctx.fill();
    if (!state.flags.chartTaken) {
      ctx.fillStyle = "#f6ecd4";
      ctx.fillRect(578, 416, 104, 30);
      ctx.strokeStyle = "#8fa8e8"; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(592, 438); ctx.lineTo(618, 424); ctx.lineTo(644, 436); ctx.lineTo(668, 422);
      ctx.stroke();
    }
  } else {
    rr(ctx, 560, 428, 140, 44, 6); ctx.strokeStyle = "#c9a24b"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#8a5a30";
    for (let i = 0; i < 6; i++) ctx.fillRect(574 + i * 20, 446, 9, 5);
  }
  ctx.fillStyle = "#c9a24b";
  ctx.beginPath(); ctx.arc(630, 450, 6, 0, Math.PI * 2); ctx.fill();
  // papers + candle
  ctx.fillStyle = "#f6ecd4";
  ctx.fillRect(512, 378, 56, 18);
  ctx.fillRect(690, 380, 48, 15);
  const flick = Math.sin(t / 90) * 2;
  ctx.fillStyle = "#e8d5ae";
  ctx.fillRect(780, 362, 12, 34);
  ctx.fillStyle = "#ffb84d";
  ctx.beginPath(); ctx.ellipse(786 + flick * 0.4, 350, 7, 13 + flick, 0, 0, Math.PI * 2); ctx.fill();
  glow(ctx, 786, 356, 90, "rgba(255,190,100,0.28)");
  // globe
  ctx.strokeStyle = "#8a6a2f"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(250, 470); ctx.lineTo(250, 420); ctx.stroke();
  ctx.fillStyle = "#1d3a5f";
  ctx.beginPath(); ctx.arc(250, 356, 66, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#c9a24b"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(250, 356, 66, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#f3e9c8";
  const lyra = [[226, 330], [244, 318], [262, 332], [252, 350], [236, 356]];
  ctx.strokeStyle = "rgba(243,233,200,0.6)"; ctx.lineWidth = 1.6;
  ctx.beginPath();
  lyra.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
  for (const [x, y] of lyra) { ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill(); }
  if (!state.flags.lensTaken) {
    ctx.fillStyle = "#7fd4c1";
    ctx.beginPath(); ctx.arc(286, 382, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#dff7f0"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(286, 382, 9, 0, Math.PI * 2); ctx.stroke();
  }
  drawDoor(ctx, 88, 280, "OBSERVATORY");
  if (!state.flags.observatoryOpen) {
    ctx.fillStyle = "#ffb84d";
    ctx.beginPath(); ctx.arc(140, 386, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(136, 386, 8, 14);
  }
  drawDoor(ctx, 1128, 300, "CLOCK ROOM");
  glow(ctx, 640, 300, 340, "rgba(255,190,100,0.07)");
}

function drawObservatory(ctx, state, t) {
  roomShell(ctx, "#101a38", "#0a1024", "#2c2434");
  // dome opening + stars
  ctx.fillStyle = "#060b24";
  ctx.beginPath();
  ctx.arc(640, 210, 240, Math.PI, 0);
  ctx.closePath(); ctx.fill();
  stars(ctx, t, { x: 420, y: 30, w: 440, h: 170 });
  // Lyra constellation
  const lyra = [[560, 90], [600, 70], [645, 88], [625, 122], [585, 128]];
  ctx.strokeStyle = "rgba(160,200,255,0.75)"; ctx.lineWidth = 2;
  ctx.beginPath();
  lyra.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
  lyra.forEach(([x, y], i) => {
    const pulse = state.flags.telescopeSeen && i < 3 ? 5 + Math.sin(t / 240 + i) * 1.6 : 3.4;
    ctx.fillStyle = i < 3 ? "#ffd98a" : "#dfe9ff";
    ctx.beginPath(); ctx.arc(x, y, pulse, 0, Math.PI * 2); ctx.fill();
  });
  ctx.strokeStyle = "#3d4a73"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(640, 210, 240, Math.PI, 0); ctx.stroke();
  // telescope
  ctx.save();
  ctx.translate(680, 360);
  ctx.rotate(-0.62);
  ctx.fillStyle = "#8a6a2f";
  rr(ctx, -30, -150, 60, 190, 16); ctx.fill();
  ctx.fillStyle = "#c9a24b";
  ctx.fillRect(-34, -150, 68, 18);
  ctx.fillStyle = state.flags.lensFitted ? "#bfe8ff" : "#101830";
  ctx.beginPath(); ctx.ellipse(0, -146, 24, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "#5a4632"; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(680, 390); ctx.lineTo(620, 500); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(680, 390); ctx.lineTo(745, 500); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(680, 390); ctx.lineTo(680, 500); ctx.stroke();
  if (state.flags.lensFitted) glow(ctx, 610, 250, 80, "rgba(160,210,255,0.25)");
  // chart table
  ctx.fillStyle = "#54391f";
  rr(ctx, 150, 440, 210, 70, 8); ctx.fill();
  ctx.fillStyle = "#f6ecd4";
  ctx.fillRect(176, 420, 120, 34);
  ctx.strokeStyle = "#8fa8e8"; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(190, 444); ctx.lineTo(218, 428); ctx.lineTo(246, 442); ctx.lineTo(276, 426);
  ctx.stroke();
  ctx.fillStyle = "#c96a2e";
  ctx.beginPath(); ctx.arc(318, 436, 12, 0, Math.PI * 2); ctx.fill();
  // star safe
  ctx.fillStyle = "#232c4e";
  rr(ctx, 982, 322, 168, 156, 12); ctx.fill();
  ctx.strokeStyle = "#c9a24b"; ctx.lineWidth = 5;
  rr(ctx, 982, 322, 168, 156, 12); ctx.stroke();
  if (state.flags.safeOpen) {
    ctx.fillStyle = "#0a0f22";
    rr(ctx, 1002, 342, 128, 116, 8); ctx.fill();
    if (!state.inventory.includes("emberkey")) {
      glow(ctx, 1066, 400, 70, "rgba(255,184,77,0.4)");
      ctx.fillStyle = "#ffb84d";
      ctx.beginPath(); ctx.arc(1046, 392, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(1054, 398, 40, 9);
      ctx.fillRect(1082, 398, 8, 18);
    }
  } else {
    for (let i = 0; i < 3; i++) {
      const x = 1024 + i * 42;
      ctx.fillStyle = "#c9a24b";
      ctx.beginPath(); ctx.arc(x, 386, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#232c4e";
      ctx.font = "bold 15px Georgia"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("★", x, 387);
    }
    ctx.fillStyle = "#f3e9d2";
    ctx.font = "italic 14px Georgia";
    ctx.fillText("The sky remembers", 1066, 432);
  }
  drawDoor(ctx, 88, 280, "LIBRARY");
  glow(ctx, 640, 280, 360, "rgba(140,180,255,0.07)");
}

function drawWren(ctx, state, t) {
  const { x, y } = state;
  const bob = state.walking ? Math.abs(Math.sin(t / 110)) * 5 : Math.sin(t / 600) * 1.4;
  const dir = state.dir;
  glow(ctx, x + dir * 34, y - 52, 86, "rgba(255,196,90,0.30)");
  // shadow
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath(); ctx.ellipse(x, y + 4, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
  // cloak
  ctx.fillStyle = "#2e5a6e";
  ctx.beginPath();
  ctx.moveTo(x - 24, y);
  ctx.quadraticCurveTo(x - 28, y - 78 - bob, x, y - 92 - bob);
  ctx.quadraticCurveTo(x + 28, y - 78 - bob, x + 24, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#3f7a8c";
  ctx.beginPath();
  ctx.moveTo(x - 14, y);
  ctx.quadraticCurveTo(x - 16, y - 66 - bob, x, y - 80 - bob);
  ctx.quadraticCurveTo(x + 16, y - 66 - bob, x + 14, y);
  ctx.closePath(); ctx.fill();
  // hood + face
  ctx.fillStyle = "#24485a";
  ctx.beginPath(); ctx.arc(x, y - 96 - bob, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f0d3ae";
  ctx.beginPath(); ctx.arc(x + dir * 4, y - 94 - bob, 13.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2b2118";
  ctx.beginPath(); ctx.arc(x + dir * 9, y - 96 - bob, 2.2, 0, Math.PI * 2); ctx.fill();
  // scarf
  ctx.fillStyle = "#c96a2e";
  rr(ctx, x - 13, y - 80 - bob, 26, 9, 4); ctx.fill();
  // lantern arm
  ctx.strokeStyle = "#24485a"; ctx.lineWidth = 8; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x + dir * 14, y - 62 - bob);
  ctx.lineTo(x + dir * 32, y - 46 - bob);
  ctx.stroke();
  ctx.fillStyle = "#3a2c12";
  rr(ctx, x + dir * 32 - 9, y - 48 - bob, 18, 24, 4); ctx.fill();
  ctx.fillStyle = "#ffd98a";
  rr(ctx, x + dir * 32 - 5, y - 44 - bob, 10, 15, 3); ctx.fill();
  // satchel
  ctx.fillStyle = "#8a5a30";
  rr(ctx, x - dir * 26 - 9, y - 52 - bob, 18, 22, 4); ctx.fill();
}

export function drawScene(ctx, state, t) {
  if (state.scene === "clock") drawClockRoom(ctx, state, t);
  else if (state.scene === "library") drawLibrary(ctx, state, t);
  else drawObservatory(ctx, state, t);
  // hotspot name tags: every usable thing is labelled, as a good
  // point-and-click scene should be
  const scene = { clock: null, library: null, observatory: null };
  void scene;
  for (const h of (state.hotspotTags || [])) {
    if (h.take && state.inventory.includes(h.take)) continue;
    const [hx, hy] = h.rect;
    ctx.font = "bold 12px Georgia";
    const w = ctx.measureText(h.label).width + 14;
    ctx.fillStyle = "rgba(5,8,18,0.78)";
    rr(ctx, hx + 4, hy + 4, w, 20, 6); ctx.fill();
    ctx.strokeStyle = "rgba(127,212,193,0.85)"; ctx.lineWidth = 1.4;
    rr(ctx, hx + 4, hy + 4, w, 20, 6); ctx.stroke();
    ctx.fillStyle = "#dff7f0"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.fillText(h.label, hx + 11, hy + 14.5);
  }
  // hover highlight
  if (state.hover) {
    const [hx, hy, hw, hh] = state.hover.rect;
    ctx.strokeStyle = "rgba(127,212,193,0.9)";
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    rr(ctx, hx, hy, hw, hh, 10);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  drawWren(ctx, state, t);
  if (state.flags.clockWound && state.scene === "clock") {
    const g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, "rgba(255,190,110,0.16)");
    g.addColorStop(1, "rgba(255,190,110,0.02)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 720);
  }
}
