// Twin Conservatory — the glasshouse itself, drawn with Canvas 2D only.
// drawConservatory(ctx, level, mutations) paints one 600x504 panel at the
// current transform origin. `mutations` is a Set of diff keys; the left
// panel passes an empty set, the right panel passes the level's keys.

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, rot, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -len * 0.28, len, 0);
  ctx.quadraticCurveTo(len * 0.45, len * 0.28, 0, 0);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(len - 3, 0);
  ctx.stroke();
  ctx.restore();
}

function flower(ctx, x, y, r, petal, centre) {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ellipse(ctx, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72,
      r * 0.62, r * 0.4, a, petal);
  }
  circle(ctx, x, y, r * 0.42, centre);
}

function pottedPlant(ctx, x, y, s, potColor, pal, blooms) {
  // pot
  ctx.beginPath();
  ctx.moveTo(x - 20 * s, y);
  ctx.lineTo(x + 20 * s, y);
  ctx.lineTo(x + 15 * s, y + 30 * s);
  ctx.lineTo(x - 15 * s, y + 30 * s);
  ctx.closePath();
  ctx.fillStyle = potColor;
  ctx.fill();
  ctx.fillRect(x - 23 * s, y - 6 * s, 46 * s, 8 * s);
  // foliage fan
  const angles = [-2.5, -2.05, -1.57, -1.1, -0.65];
  angles.forEach((a, i) => {
    leaf(ctx, x, y - 4 * s, (44 + (i % 3) * 9) * s, a,
      i % 2 ? pal.leaf : pal.leafDark);
  });
  if (blooms) {
    flower(ctx, x - 16 * s, y - 34 * s, 8 * s, blooms, '#fff59d');
    flower(ctx, x + 14 * s, y - 44 * s, 7 * s, blooms, '#fff59d');
    flower(ctx, x + 2 * s, y - 24 * s, 6 * s, blooms, '#ffffff');
  }
}

function drawSkyAndRoof(ctx, level, mut) {
  const pal = level.palette;
  const grad = ctx.createLinearGradient(0, 0, 0, 504);
  grad.addColorStop(0, pal.skyTop);
  grad.addColorStop(0.55, pal.skyBottom);
  grad.addColorStop(0.56, pal.ground);
  grad.addColorStop(1, pal.ground);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 600, 504);

  // distant tree blobs outside the glass
  const blobs = [[60, 210, 70], [150, 160, 55], [470, 170, 62], [550, 230, 66], [300, 130, 48]];
  for (const [x, y, r] of blobs) {
    circle(ctx, x, y, r, pal.leafDark + '55');
    circle(ctx, x - r * 0.4, y + 12, r * 0.6, pal.leaf + '44');
  }

  // sun / moon orb — a diff can shrink and pale it
  const orbR = mut.has('skyOrb') ? 17 : 26;
  const glow = ctx.createRadialGradient(524, 66, 4, 524, 66, 58);
  glow.addColorStop(0, pal.orb);
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(458, 0, 132, 132);
  circle(ctx, 524, 66, orbR, pal.orb);
  if (mut.has('skyOrb')) circle(ctx, 532, 60, 13, pal.skyTop);

  // arched glass roof: concentric arcs + radial panes
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 600, 300);
  ctx.clip();
  ctx.fillStyle = pal.glass;
  ctx.fillRect(0, 0, 600, 300);
  ctx.strokeStyle = pal.frame;
  for (const r of [150, 225, 300, 375]) {
    ctx.lineWidth = r === 375 ? 7 : 3;
    ctx.beginPath();
    ctx.arc(300, 330, r, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  ctx.lineWidth = 3;
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(300 + Math.cos(a) * 140, 330 + Math.sin(a) * 140);
    ctx.lineTo(300 + Math.cos(a) * 382, 330 + Math.sin(a) * 382);
    ctx.stroke();
  }
  // glass shine streaks
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(120, 40); ctx.lineTo(70, 190); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(430, 26); ctx.lineTo(392, 140); ctx.stroke();
  ctx.restore();

  // side walls
  ctx.strokeStyle = pal.frame;
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 594, 498);
  ctx.lineWidth = 3;
  for (const x of [100, 200, 400, 500]) {
    ctx.beginPath(); ctx.moveTo(x, 300); ctx.lineTo(x, 504); ctx.stroke();
  }
  // back-wall planks below the glass, so the lower band is not flat
  ctx.strokeStyle = 'rgba(0,0,0,0.16)';
  ctx.lineWidth = 3;
  for (const y of [336, 378, 420]) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(600, y); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  for (const y of [339, 381, 423]) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(600, y); ctx.stroke();
  }
}

function drawVines(ctx, level, mut) {
  const pal = level.palette;
  const vines = [
    { x: 150, len: 120, sway: 18 }, { x: 240, len: 88, sway: -14 },
    { x: 368, len: 96, sway: 12 }, { x: 452, len: 128, sway: -18 },
  ];
  for (const v of vines) {
    ctx.strokeStyle = pal.leafDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(v.x, 0);
    ctx.quadraticCurveTo(v.x + v.sway, v.len * 0.55, v.x + v.sway * 0.4, v.len);
    ctx.stroke();
    for (let i = 1; i <= 5; i++) {
      const t = i / 5;
      const x = v.x + v.sway * Math.sin(t * 1.4) * 0.8;
      const y = v.len * t;
      leaf(ctx, x, y, 24, i % 2 ? -0.5 : 2.6, i % 2 ? pal.leaf : pal.leafLight);
    }
  }
  // the vine flower that can change colour (204,112)
  const petal = mut.has('vineFlower') ? '#42a5f5' : '#ff8a65';
  flower(ctx, 204, 112, 15, petal, '#fff59d');
  flower(ctx, 368, 84, 10, '#ba68c8', '#ffffff');
  flower(ctx, 150, 66, 9, '#ffd54f', '#ff8f00');
}

function lantern(ctx, x, y, lit, pal) {
  ctx.strokeStyle = pal.frame;
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(x, y - 78); ctx.lineTo(x, y - 22); ctx.stroke();
  if (lit) {
    const glow = ctx.createRadialGradient(x, y, 4, x, y, 52);
    glow.addColorStop(0, 'rgba(255,214,120,0.85)');
    glow.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 52, y - 52, 104, 104);
  }
  ctx.fillStyle = '#37474f';
  ctx.beginPath();
  ctx.moveTo(x - 17, y - 14); ctx.lineTo(x + 17, y - 14);
  ctx.lineTo(x + 11, y - 26); ctx.lineTo(x - 11, y - 26);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = lit ? '#ffd97a' : '#546e7a';
  ctx.fillRect(x - 14, y - 14, 28, 34);
  ctx.strokeStyle = '#263238';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x - 14, y - 14, 28, 34);
  ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(x, y + 20); ctx.stroke();
  if (lit) ellipse(ctx, x, y + 4, 5, 9, 0, '#ff9800');
  ctx.fillStyle = '#37474f';
  ctx.fillRect(x - 10, y + 20, 20, 6);
}

function hangingPlant(ctx, x, y, pal) {
  ctx.strokeStyle = pal.frame;
  ctx.lineWidth = 2.5;
  for (const dx of [-20, 0, 20]) {
    ctx.beginPath(); ctx.moveTo(x, y - 92); ctx.lineTo(x + dx, y - 8); ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(x, y - 6, 27, 0, Math.PI);
  ctx.closePath();
  ctx.fillStyle = '#a1887f';
  ctx.fill();
  for (let i = 0; i < 7; i++) {
    const a = -2.7 + i * 0.42;
    leaf(ctx, x, y - 8, 40 + (i % 3) * 8, a, i % 2 ? pal.leafLight : pal.leaf);
  }
  // trailing strands
  for (const dx of [-22, -8, 10, 24]) {
    ctx.strokeStyle = pal.leafDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + dx, y + 12);
    ctx.quadraticCurveTo(x + dx + 6, y + 38, x + dx - 2, y + 58);
    ctx.stroke();
    leaf(ctx, x + dx - 2, y + 52, 15, 1.1, pal.leaf);
  }
}

function drawClockAndSign(ctx, level, mut) {
  const pal = level.palette;
  // wall clock (300,92)
  circle(ctx, 300, 92, 37, '#5d4037');
  circle(ctx, 300, 92, 31, '#fff8e1');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 300 + Math.cos(a) * 25, 92 + Math.sin(a) * 25, i % 3 ? 1.8 : 3, '#5d4037');
  }
  const moved = mut.has('clockHands');
  const hourA = moved ? -0.5 : -1.9;          // ~10 vs ~4
  const minA = moved ? 2.4 : 0.35;            // ~37min vs ~4min
  ctx.strokeStyle = '#263238';
  ctx.lineCap = 'round';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(300, 92);
  ctx.lineTo(300 + Math.cos(hourA) * 17, 92 + Math.sin(hourA) * 17); ctx.stroke();
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(300, 92);
  ctx.lineTo(300 + Math.cos(minA) * 25, 92 + Math.sin(minA) * 25); ctx.stroke();
  circle(ctx, 300, 92, 4, '#c62828');

  // wooden sign (300,176)
  ctx.fillStyle = pal.wood;
  ctx.fillRect(228, 156, 144, 40);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(228, 156, 144, 40);
  ctx.fillStyle = '#fff8e1';
  ctx.font = 'bold 27px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(mut.has('signLetter') ? level.signAlt : level.sign, 300, 177);
  ctx.strokeStyle = pal.frame;
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(248, 156); ctx.lineTo(248, 128); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(352, 156); ctx.lineTo(352, 128); ctx.stroke();
}

function drawShelves(ctx, level, mut) {
  const pal = level.palette;
  // left shelf unit
  ctx.fillStyle = pal.wood;
  for (const y of [252, 318, 384]) ctx.fillRect(18, y, 158, 9);
  for (const x of [24, 164]) ctx.fillRect(x, 216, 8, 196);
  // right shelf unit
  for (const y of [252, 318, 384]) ctx.fillRect(424, y, 158, 9);
  for (const x of [428, 568]) ctx.fillRect(x, 216, 8, 196);

  // left pots; the middle one (92,288) can change colour
  pottedPlant(ctx, 58, 222, 0.8, '#c96f4a', pal, '#ff7fa5');
  pottedPlant(ctx, 128, 222, 0.7, '#7e9c59', pal, null);
  pottedPlant(ctx, 92, 288, 0.9, mut.has('potColor') ? '#3f7fbf' : '#c96f4a', pal, '#ffd54f');
  pottedPlant(ctx, 52, 354, 0.75, '#8d6e63', pal, '#ba68c8');
  pottedPlant(ctx, 134, 354, 0.8, '#b5533c', pal, null);

  // right pots + the glass jar (512,322) that can change colour
  pottedPlant(ctx, 466, 222, 0.75, '#7e9c59', pal, '#ffab91');
  pottedPlant(ctx, 540, 222, 0.8, '#c96f4a', pal, null);
  pottedPlant(ctx, 462, 288, 0.8, '#b5533c', pal, '#81d4fa');
  const jar = mut.has('jarColor') ? '#66bb6a' : '#ffb74d';
  ctx.fillStyle = jar;
  ctx.beginPath();
  ctx.roundRect(494, 290, 36, 42, 12);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.roundRect(500, 296, 8, 30, 4);
  ctx.fill();
  ctx.fillStyle = '#6d4c41';
  ctx.fillRect(494, 284, 36, 9);
  flower(ctx, 512, 312, 9, '#ffffff', '#ff9800');
  pottedPlant(ctx, 468, 354, 0.8, '#8d6e63', pal, '#ff7fa5');
  pottedPlant(ctx, 544, 354, 0.72, '#5d8a66', pal, '#ffd54f');
}

function drawBirdcage(ctx, level, mut) {
  const pal = level.palette;
  const x = 442, y = 198;
  ctx.strokeStyle = pal.frame;
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(x, y - 96); ctx.lineTo(x, y - 52); ctx.stroke();
  circle(ctx, x, y - 56, 6, pal.frame);
  // dome + bars
  ctx.strokeStyle = '#455a64';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y - 6, 34, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 2;
  for (let i = -3; i <= 3; i++) {
    const bx = x + i * 10;
    const top = y - 6 - Math.sqrt(Math.max(0, 34 * 34 - (i * 10) ** 2));
    ctx.beginPath(); ctx.moveTo(bx, top); ctx.lineTo(bx, y + 40); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(x - 36, y + 40); ctx.lineTo(x + 36, y + 40); ctx.stroke();
  ctx.fillStyle = '#607d8b';
  ctx.fillRect(x - 38, y + 40, 76, 8);
  // perch + bird (can vanish)
  ctx.strokeStyle = pal.wood;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - 26, y + 22); ctx.lineTo(x + 26, y + 22); ctx.stroke();
  if (!mut.has('cageBirdGone')) {
    ellipse(ctx, x, y + 8, 13, 10, -0.3, '#42a5f5');
    circle(ctx, x + 11, y - 2, 7.5, '#64b5f6');
    ctx.beginPath();
    ctx.moveTo(x + 18, y - 2); ctx.lineTo(x + 26, y); ctx.lineTo(x + 18, y + 3);
    ctx.closePath(); ctx.fillStyle = '#ffb300'; ctx.fill();
    circle(ctx, x + 13, y - 4, 1.8, '#10222e');
    leaf(ctx, x - 10, y + 12, 20, 2.7, '#1e88e5');
  }
}

function drawFountain(ctx, level, mut) {
  const pal = level.palette;
  const cx = 300;
  // basin
  ellipse(ctx, cx, 392, 96, 26, 0, '#90a4ae');
  ellipse(ctx, cx, 386, 96, 26, 0, '#b0bec5');
  ellipse(ctx, cx, 386, 82, 20, 0, pal.water);
  // pedestal + upper bowl
  ctx.fillStyle = '#90a4ae';
  ctx.fillRect(cx - 11, 330, 22, 52);
  ellipse(ctx, cx, 332, 46, 13, 0, '#b0bec5');
  ellipse(ctx, cx, 330, 38, 10, 0, pal.water);
  ctx.fillRect(cx - 5, 300, 10, 28);
  circle(ctx, cx, 296, 9, '#90a4ae');
  // falling sheets
  ctx.strokeStyle = 'rgba(190,235,255,0.75)';
  ctx.lineWidth = 3;
  for (const dx of [-38, -20, 20, 38]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, 336);
    ctx.quadraticCurveTo(cx + dx * 1.25, 362, cx + dx * 1.5, 384);
    ctx.stroke();
  }
  // central splash — taller and fuller, or short and sparse
  const tall = !mut.has('fountainSplash');
  ctx.strokeStyle = 'rgba(220,245,255,0.95)';
  ctx.lineWidth = 3.5;
  const reach = tall ? 46 : 22;
  for (const a of [-1.15, -0.75, -1.57, -2.35, -1.95]) {
    ctx.beginPath();
    ctx.moveTo(cx, 292);
    ctx.quadraticCurveTo(
      cx + Math.cos(a) * reach * 0.7, 292 + Math.sin(a) * reach,
      cx + Math.cos(a) * reach * 1.25, 292 + Math.sin(a) * reach * 0.35);
    ctx.stroke();
  }
  const drops = tall
    ? [[-40, 268], [-22, 252], [0, 246], [24, 254], [42, 270], [-12, 262], [14, 264]]
    : [[-18, 278], [0, 272], [18, 280]];
  for (const [dx, dy] of drops) circle(ctx, cx + dx, dy, 3.4, '#e1f5fe');
  // ripples
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2;
  ellipse(ctx, cx - 34, 388, 22, 5, 0, 'rgba(0,0,0,0)');
  ctx.beginPath(); ctx.ellipse(cx - 34, 388, 22, 5, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx + 40, 390, 17, 4, 0, 0, Math.PI * 2); ctx.stroke();

  // frog on the rim (252,348) — can hop away
  if (!mut.has('frogGone')) {
    ellipse(ctx, 252, 352, 17, 12, 0, '#43a047');
    circle(ctx, 243, 340, 6, '#43a047');
    circle(ctx, 261, 340, 6, '#43a047');
    circle(ctx, 243, 339, 2.6, '#10222e');
    circle(ctx, 261, 339, 2.6, '#10222e');
    ctx.strokeStyle = '#2e7d32';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(252, 350, 8, 0.25, Math.PI - 0.25); ctx.stroke();
    ellipse(ctx, 252, 356, 10, 6, 0, '#c5e1a5');
  }

  // bird on the rim (342,302) — can change colour
  const body = mut.has('birdColor') ? '#42a5f5' : '#ef5350';
  const wing = mut.has('birdColor') ? '#1e88e5' : '#c62828';
  ellipse(ctx, 342, 306, 16, 12, -0.35, body);
  circle(ctx, 356, 294, 9, body);
  ctx.beginPath();
  ctx.moveTo(364, 294); ctx.lineTo(374, 297); ctx.lineTo(364, 300);
  ctx.closePath(); ctx.fillStyle = '#ffb300'; ctx.fill();
  circle(ctx, 358, 292, 2.2, '#10222e');
  ellipse(ctx, 340, 306, 10, 6, -0.5, wing);
  leaf(ctx, 328, 312, 24, 2.85, wing);
  ctx.strokeStyle = '#6d4c41';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(340, 317); ctx.lineTo(340, 326); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(348, 316); ctx.lineTo(348, 325); ctx.stroke();
}

function butterfly(ctx, x, y, color, flip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ellipse(ctx, -11, -8, 13, 8, -0.6, color);
  ellipse(ctx, 11, -8, 13, 8, 0.6, color);
  ellipse(ctx, -9, 7, 10, 6.5, 0.5, color + 'cc');
  ellipse(ctx, 9, 7, 10, 6.5, -0.5, color + 'cc');
  circle(ctx, -12, -9, 3, '#ffffff');
  circle(ctx, 12, -9, 3, '#ffffff');
  ellipse(ctx, 0, 0, 3.4, 12, 0, '#263238');
  ctx.strokeStyle = '#263238';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(0, -11); ctx.quadraticCurveTo(-8, -20, -13, -21); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -11); ctx.quadraticCurveTo(8, -20, 13, -21); ctx.stroke();
  ctx.restore();
}

function drawGround(ctx, level, mut) {
  const pal = level.palette;
  // soil bed strip
  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  ctx.fillRect(0, 428, 600, 76);
  // stone path to the fountain; one stone (300,468) can change
  const stones = [
    [300, 496, 52, 13], [300, 468, 44, 12], [300, 442, 36, 10], [300, 420, 29, 9],
  ];
  stones.forEach(([x, y, rx, ry], i) => {
    const changed = i === 1 && mut.has('pathStone');
    ellipse(ctx, x, y, rx, ry, 0, changed ? '#7e57c2' : pal.path);
    ellipse(ctx, x - rx * 0.3, y - 3, rx * 0.4, ry * 0.45, 0, 'rgba(255,255,255,0.35)');
  });
  // grass tufts
  ctx.strokeStyle = pal.leaf;
  ctx.lineWidth = 2.4;
  for (const x of [36, 84, 150, 216, 384, 452, 520, 566]) {
    for (const dx of [-6, 0, 6]) {
      ctx.beginPath();
      ctx.moveTo(x + dx, 500);
      ctx.quadraticCurveTo(x + dx * 1.6, 484, x + dx * 2.2, 476);
      ctx.stroke();
    }
  }
  // flower beds; the big bloom (168,408) can change colour
  const bed = [
    [52, 446, '#ff7fa5'], [96, 462, '#ffd54f'], [140, 448, '#ba68c8'],
    [196, 464, '#ffab91'], [404, 462, '#81d4fa'], [448, 446, '#ff7fa5'],
    [540, 462, '#ffd54f'], [566, 440, '#ba68c8'],
  ];
  for (const [x, y, c] of bed) {
    leaf(ctx, x, y + 12, 22, -2.2, pal.leafDark);
    leaf(ctx, x, y + 12, 22, -0.9, pal.leaf);
    flower(ctx, x, y, 11, c, '#fff59d');
  }
  leaf(ctx, 168, 430, 34, -2.3, pal.leafDark);
  leaf(ctx, 168, 430, 34, -0.8, pal.leaf);
  flower(ctx, 168, 408, 21, mut.has('flowerColor') ? '#ffd54f' : '#ff5c8a', '#fff59d');

  // mushrooms; an extra one (388,466) can sprout
  const shroom = (x, y, s, cap) => {
    ctx.fillStyle = '#f5e6c8';
    ctx.fillRect(x - 5 * s, y, 10 * s, 16 * s);
    ctx.beginPath();
    ctx.arc(x, y + 2 * s, 15 * s, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = cap;
    ctx.fill();
    circle(ctx, x - 6 * s, y - 6 * s, 3 * s, '#ffffff');
    circle(ctx, x + 5 * s, y - 9 * s, 2.4 * s, '#ffffff');
  };
  shroom(214, 478, 1, '#e4572e');
  shroom(238, 488, 0.7, '#c62828');
  if (mut.has('extraMushroom')) shroom(388, 466, 1.15, '#7e57c2');
  else shroom(388, 486, 0.55, '#8d6e63');
}

function drawTeaTable(ctx, level, mut) {
  const pal = level.palette;
  const x = 140, y = 410;
  // table
  ellipse(ctx, x, y + 22, 52, 13, 0, pal.wood);
  ctx.fillStyle = pal.wood;
  ctx.fillRect(x - 4, y + 24, 8, 38);
  ellipse(ctx, x, y + 64, 26, 7, 0, pal.wood);
  ctx.fillStyle = '#fff8e1';
  ellipse(ctx, x, y + 19, 48, 11, 0, '#fff8e1');
  // teapot
  ellipse(ctx, x - 22, y + 6, 17, 13, 0, '#26a69a');
  circle(ctx, x - 22, y - 8, 5, '#00796b');
  ctx.beginPath();
  ctx.moveTo(x - 38, y + 2); ctx.lineTo(x - 50, y - 6); ctx.lineTo(x - 36, y + 10);
  ctx.closePath(); ctx.fillStyle = '#26a69a'; ctx.fill();
  ctx.strokeStyle = '#00796b';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x - 6, y + 6, 9, -1.2, 1.2); ctx.stroke();
  // cup (112,418) — can change colour, with steam
  const cup = mut.has('teaCupColor') ? '#7e57c2' : '#ef5350';
  ctx.fillStyle = cup;
  ctx.beginPath();
  ctx.moveTo(x - 2, y + 2); ctx.lineTo(x + 26, y + 2);
  ctx.lineTo(x + 22, y + 18); ctx.lineTo(x + 2, y + 18);
  ctx.closePath(); ctx.fill();
  ellipse(ctx, x + 12, y + 2, 14, 4, 0, '#6d4c41');
  ctx.strokeStyle = cup;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x + 29, y + 10, 7, -1.3, 1.3); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 2.4;
  for (const dx of [6, 16]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y - 4);
    ctx.quadraticCurveTo(x + dx - 5, y - 14, x + dx + 2, y - 24);
    ctx.stroke();
  }
  // little cake stand
  ctx.fillStyle = '#b0bec5';
  ctx.fillRect(x + 36, y + 8, 4, 12);
  ellipse(ctx, x + 38, y + 8, 15, 4, 0, '#cfd8dc');
  flower(ctx, x + 38, y - 2, 8, '#ff7fa5', '#ffffff');
}

function drawWateringCan(ctx, level, mut) {
  if (mut.has('wateringCanGone')) {
    // only a damp ring remains where it stood
    ellipse(ctx, 488, 472, 34, 8, 0, 'rgba(60,40,20,0.35)');
    return;
  }
  const x = 488, y = 446;
  ctx.fillStyle = '#43a047';
  ctx.beginPath();
  ctx.roundRect(x - 26, y - 16, 52, 42, 9);
  ctx.fill();
  ellipse(ctx, x, y - 16, 26, 8, 0, '#66bb6a');
  ellipse(ctx, x, y - 17, 15, 5, 0, '#2e7d32');
  // spout + rose head
  ctx.strokeStyle = '#43a047';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 22, y + 12); ctx.lineTo(x - 52, y - 14); ctx.stroke();
  ellipse(ctx, x - 56, y - 17, 11, 7, -0.7, '#2e7d32');
  // handle
  ctx.strokeStyle = '#2e7d32';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x + 28, y + 2, 17, -1.25, 1.25); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y - 20, 20, Math.PI, Math.PI * 2); ctx.stroke();
  flower(ctx, x, y + 6, 10, '#ffd54f', '#ffffff');
}

function monstera(ctx, x, y, s, flip, pal, missingLobe) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip * s, s);
  ctx.strokeStyle = pal.leafDark;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 60); ctx.quadraticCurveTo(6, 20, 0, -6); ctx.stroke();
  // big split leaf
  ctx.beginPath();
  ctx.moveTo(0, -64);
  ctx.bezierCurveTo(52, -58, 62, -6, 34, 30);
  ctx.bezierCurveTo(18, 50, -18, 50, -34, 30);
  ctx.bezierCurveTo(-62, -6, -52, -58, 0, -64);
  ctx.fillStyle = pal.leafDark;
  ctx.fill();
  // slits cut with background-ish wedges
  ctx.fillStyle = pal.ground;
  const slits = missingLobe ? [-38, -14, 12] : [-38, -14, 12, 36];
  for (const sy of slits) {
    ctx.beginPath();
    ctx.moveTo(58, sy);
    ctx.lineTo(8, sy + 12);
    ctx.lineTo(58, sy + 20);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-58, sy + 6);
    ctx.lineTo(-8, sy + 16);
    ctx.lineTo(-58, sy + 24);
    ctx.closePath(); ctx.fill();
  }
  if (missingLobe) {
    // the whole upper-right lobe is gone
    ctx.beginPath();
    ctx.moveTo(6, -66); ctx.lineTo(66, -66); ctx.lineTo(66, -18); ctx.lineTo(20, -30);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = pal.leafLight;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, 44); ctx.stroke();
  ctx.restore();
}

export function drawConservatory(ctx, level, mutations) {
  const pal = level.palette;
  const mut = mutations;
  drawSkyAndRoof(ctx, level, mut);
  drawVines(ctx, level, mut);
  lantern(ctx, 110, 122, !mut.has('lanternLeftDark'), pal);
  lantern(ctx, 492, 122, !mut.has('lanternDark'), pal);
  if (!mut.has('hangingPlantGone')) hangingPlant(ctx, 72, 158, pal);
  hangingPlant(ctx, 530, 168, pal);
  drawClockAndSign(ctx, level, mut);
  drawShelves(ctx, level, mut);
  drawBirdcage(ctx, level, mut);
  drawGround(ctx, level, mut);
  drawFountain(ctx, level, mut);
  drawTeaTable(ctx, level, mut);
  drawWateringCan(ctx, level, mut);
  monstera(ctx, 34, 440, 0.8, 1, pal, false);
  monstera(ctx, 566, 436, 0.86, -1, pal, mut.has('monsteraLeaf'));
  // butterflies — one (412,148) can vanish
  butterfly(ctx, 182, 206, '#ff7fa5', 1);
  if (!mut.has('butterflyGone')) butterfly(ctx, 412, 148, '#ffb020', -1);
  butterfly(ctx, 248, 262, '#64b5f6', 1);
  // season tint wash
  ctx.fillStyle = pal.overlay;
  ctx.fillRect(0, 0, 600, 504);
}
