// Procedural painted sprites: the moth-keeper hero and every creature of
// the flooded glasshouse, drawn with canvas shapes, gradients and glow.
// No image files — the whole bestiary is code.

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}
function circle(ctx, x, y, r, color) { ellipse(ctx, x, y, r, r, color); }
function tri(ctx, x1, y1, x2, y2, x3, y3, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill();
}
function glowEye(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r * 4, 0, Math.PI * 2); ctx.fill();
  circle(ctx, x, y, r, '#fffbe8');
}
function shadow(ctx, x, y, rx) { ellipse(ctx, x, y, rx, rx * 0.22, 'rgba(0,0,0,.38)'); }

export function drawHero(ctx, x, y, t, cast = 0) {
  const bob = Math.sin(t * 2.1) * 4;
  shadow(ctx, x, y + 8, 62);
  ctx.save();
  ctx.translate(x, y + bob);
  // Translucent moth wings behind the cloak.
  for (const s of [-1, 1]) {
    const flap = Math.sin(t * 3.2 + (s > 0 ? 0.4 : 0)) * 10;
    const grad = ctx.createLinearGradient(0, -120, s * 95, -20);
    grad.addColorStop(0, 'rgba(179,136,255,.55)');
    grad.addColorStop(1, 'rgba(111,211,255,.10)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(s * 8, -118);
    ctx.quadraticCurveTo(s * 84, -160 - flap, s * 74, -80);
    ctx.quadraticCurveTo(s * 48, -42, s * 10, -62);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(234,246,239,.5)'; ctx.lineWidth = 1.6; ctx.stroke();
    circle(ctx, s * 46, -108 - flap * 0.5, 8, 'rgba(255,200,87,.75)');
    circle(ctx, s * 46, -108 - flap * 0.5, 3.6, 'rgba(70,40,110,.9)');
  }
  // Cloak.
  const cloak = ctx.createLinearGradient(0, -150, 0, 0);
  cloak.addColorStop(0, '#2a9d8f'); cloak.addColorStop(0.6, '#16697a'); cloak.addColorStop(1, '#0b3d4a');
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(0, -158);
  ctx.quadraticCurveTo(46, -140, 40, -70);
  ctx.quadraticCurveTo(52, -18, 34, 2);
  ctx.lineTo(12, -8); ctx.lineTo(0, 4); ctx.lineTo(-14, -8); ctx.lineTo(-36, 2);
  ctx.quadraticCurveTo(-52, -20, -40, -72);
  ctx.quadraticCurveTo(-46, -140, 0, -158);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(127,231,196,.65)'; ctx.lineWidth = 2; ctx.stroke();
  // Gold trim + belt + satchel.
  ctx.strokeStyle = '#ffc857'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-30, -66); ctx.quadraticCurveTo(0, -56, 30, -66); ctx.stroke();
  circle(ctx, 0, -62, 6, '#ffc857');
  ellipse(ctx, -34, -44, 13, 16, '#8a5a33');
  ellipse(ctx, -34, -52, 13, 7, '#a9713f');
  // Hood and face in shadow, two calm eyes.
  ellipse(ctx, 0, -138, 30, 34, '#0e5566');
  ellipse(ctx, 0, -132, 21, 24, '#1d3a47');
  glowEye(ctx, -8, -134, 3.2, 'rgba(127,231,196,.95)');
  glowEye(ctx, 8, -134, 3.2, 'rgba(127,231,196,.95)');
  // Antennae with amber tips.
  ctx.strokeStyle = '#d9f2e4'; ctx.lineWidth = 2.4;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(s * 10, -162);
    ctx.quadraticCurveTo(s * 26, -190, s * 38, -184 + Math.sin(t * 2.6 + s) * 3); ctx.stroke();
    circle(ctx, s * 39, -184 + Math.sin(t * 2.6 + s) * 3, 4.5, '#ffc857');
  }
  // Staff with the great lantern — the light that keeps the garden honest.
  const raise = cast * 26;
  ctx.strokeStyle = '#7a4b26'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(38, -8); ctx.lineTo(58, -168 - raise); ctx.stroke();
  const lx = 58, ly = -182 - raise;
  const halo = ctx.createRadialGradient(lx, ly, 0, lx, ly, 86 + cast * 60);
  halo.addColorStop(0, 'rgba(255,205,92,.85)');
  halo.addColorStop(0.35, 'rgba(255,170,60,.32)');
  halo.addColorStop(1, 'rgba(255,170,60,0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(lx, ly, 86 + cast * 60, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath(); ctx.roundRect(lx - 15, ly - 20, 30, 42, 7); ctx.fill();
  const glass = ctx.createLinearGradient(lx, ly - 16, lx, ly + 18);
  glass.addColorStop(0, '#fff3c4'); glass.addColorStop(1, '#ff9f43');
  ctx.fillStyle = glass;
  ctx.beginPath(); ctx.roundRect(lx - 10, ly - 15, 20, 32, 5); ctx.fill();
  circle(ctx, lx, ly, 6 + Math.sin(t * 7) * 1.2, '#fffbe8');
  tri(ctx, lx - 18, ly - 20, lx + 18, ly - 20, lx, ly - 34, '#2c1f10');
  // Arm to the staff.
  ctx.strokeStyle = '#16697a'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(24, -104); ctx.quadraticCurveTo(46, -96 - raise * 0.4, 52, -112 - raise * 0.55); ctx.stroke();
  ctx.restore();
}

function drawHound(ctx, x, y, t, flash) {
  shadow(ctx, x, y + 6, 74);
  ctx.save(); ctx.translate(x, y + Math.sin(t * 3.4) * 2);
  const body = flash ? '#ffd9d2' : '#5d7a3a';
  const dark = flash ? '#ffb3a6' : '#3c5225';
  ellipse(ctx, 0, -52, 66, 36, body);
  ellipse(ctx, -52, -78, 30, 26, body); // head, facing left toward hero
  tri(ctx, -80, -70, -104, -58, -78, -48, dark); // snout
  for (let i = 0; i < 4; i++) tri(ctx, -92 + i * 9, -52, -88 + i * 9, -40, -84 + i * 9, -52, '#f3e5c3'); // teeth
  tri(ctx, -66, -100, -52, -128, -42, -98, dark); // ear
  tri(ctx, -38, -102, -28, -124, -20, -98, dark);
  glowEye(ctx, -62, -84, 3.4, 'rgba(255,93,79,.95)');
  // Thorn ridge along the spine.
  for (let i = 0; i < 6; i++) {
    const bx = -34 + i * 17;
    tri(ctx, bx, -82 + Math.sin(i) * 4, bx + 7, -116 - (i % 2) * 12, bx + 14, -80, flash ? '#ffe9b0' : '#8a5a33');
  }
  // Legs with root claws.
  ctx.strokeStyle = dark; ctx.lineWidth = 13; ctx.lineCap = 'round';
  for (const lx of [-42, -18, 30, 52]) {
    ctx.beginPath(); ctx.moveTo(lx, -34); ctx.lineTo(lx + (lx < 0 ? -6 : 6), -4); ctx.stroke();
  }
  // Vine tail with a rose.
  ctx.strokeStyle = '#3c5225'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(62, -62); ctx.quadraticCurveTo(96, -84, 88, -118 + Math.sin(t * 4) * 6); ctx.stroke();
  circle(ctx, 88, -122 + Math.sin(t * 4) * 6, 11, '#ff5d8f');
  circle(ctx, 88, -122 + Math.sin(t * 4) * 6, 5, '#ffd1e0');
  ctx.restore();
}

function drawWraith(ctx, x, y, t, flash) {
  shadow(ctx, x, y + 4, 48);
  ctx.save(); ctx.translate(x, y - 14 + Math.sin(t * 1.9) * 8);
  const grad = ctx.createLinearGradient(0, -160, 0, 0);
  grad.addColorStop(0, flash ? '#ffffff' : 'rgba(216,199,255,.95)');
  grad.addColorStop(0.6, flash ? '#e6dcff' : 'rgba(150,120,220,.75)');
  grad.addColorStop(1, 'rgba(90,70,160,.05)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, -162);
  ctx.quadraticCurveTo(48, -150, 42, -88);
  ctx.quadraticCurveTo(52, -40, 30, -6);
  ctx.lineTo(16, -26); ctx.lineTo(4, -2); ctx.lineTo(-10, -28); ctx.lineTo(-24, -4);
  ctx.quadraticCurveTo(-48, -44, -40, -92);
  ctx.quadraticCurveTo(-46, -150, 0, -162);
  ctx.closePath(); ctx.fill();
  // Hollow face.
  ellipse(ctx, 0, -128, 24, 28, 'rgba(24,16,48,.92)');
  glowEye(ctx, -9, -132, 3.2, 'rgba(255,214,92,.95)');
  glowEye(ctx, 9, -132, 3.2, 'rgba(255,214,92,.95)');
  ellipse(ctx, 0, -112, 6, 10, 'rgba(10,6,26,.95)');
  // Pollen motes drifting off the shroud.
  for (let i = 0; i < 9; i++) {
    const a = t * 0.9 + i * 2.4;
    circle(ctx, Math.cos(a) * (44 + i * 3), -90 + Math.sin(a * 1.7) * 44, 2.6, 'rgba(255,224,138,.85)');
  }
  // Claw arms.
  ctx.strokeStyle = 'rgba(190,165,255,.9)'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(s * 34, -96);
    ctx.quadraticCurveTo(s * 66, -82 + Math.sin(t * 2.4 + s) * 7, s * 74, -56); ctx.stroke();
    for (let i = 0; i < 3; i++) tri(ctx, s * (70 + i * 5), -58, s * (76 + i * 6), -38, s * (78 + i * 5), -58, '#e8defc');
  }
  ctx.restore();
}

function drawTortoise(ctx, x, y, t, flash) {
  shadow(ctx, x, y + 6, 82);
  ctx.save(); ctx.translate(x, y);
  const shell = flash ? '#ffe2c4' : '#4a6b4f';
  const shellDark = flash ? '#ffc79a' : '#2f4a38';
  // Legs.
  ctx.fillStyle = '#5d7a52';
  for (const lx of [-52, 38]) { ctx.beginPath(); ctx.roundRect(lx, -34, 26, 34, 9); ctx.fill(); }
  // Great thorned shell dome.
  const grad = ctx.createRadialGradient(-18, -112, 12, 0, -70, 105);
  grad.addColorStop(0, flash ? '#fff1dc' : '#7fae7a');
  grad.addColorStop(1, shellDark);
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.ellipse(0, -38, 84, 66, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,26,.55)'; ctx.lineWidth = 2.5;
  for (const [hx, hy, hr] of [[-38, -78, 20], [2, -96, 24], [42, -74, 19], [-8, -58, 17], [30, -48, 14]]) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.5;
      const px = hx + Math.cos(a) * hr, py = hy + Math.sin(a) * hr * 0.8;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.stroke();
  }
  // Thorns + a small flowering tree on the shell.
  for (let i = 0; i < 7; i++) {
    const bx = -62 + i * 20;
    tri(ctx, bx, -86 + Math.abs(i - 3) * 9, bx + 6, -122 + Math.abs(i - 3) * 7, bx + 12, -84 + Math.abs(i - 3) * 9, '#8a5a33');
  }
  ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(16, -100); ctx.quadraticCurveTo(22, -130, 34, -142); ctx.stroke();
  circle(ctx, 40, -150, 17, '#ff9db1'); circle(ctx, 24, -140, 13, '#ffc2d1'); circle(ctx, 52, -136, 12, '#ff7a9e');
  // Head poking out, unimpressed.
  ellipse(ctx, -84, -46, 24, 19, flash ? '#ffe2c4' : '#7d9b6a');
  glowEye(ctx, -92, -52, 3, 'rgba(255,200,87,.9)');
  ctx.strokeStyle = '#2f4a38'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-104, -38); ctx.lineTo(-88, -38); ctx.stroke();
  ctx.restore();
}

function drawStag(ctx, x, y, t, flash) {
  shadow(ctx, x, y + 6, 70);
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2.6) * 2);
  const body = flash ? '#e8fbff' : '#7fc8d8';
  const dark = flash ? '#c4eef7' : '#4a8fa8';
  ellipse(ctx, 4, -84, 62, 34, body);
  // Legs, glass-thin.
  ctx.strokeStyle = dark; ctx.lineWidth = 10; ctx.lineCap = 'round';
  for (const [lx, bend] of [[-40, -8], [-20, 6], [36, -6], [54, 8]]) {
    ctx.beginPath(); ctx.moveTo(lx, -62); ctx.lineTo(lx + bend, -32); ctx.lineTo(lx + bend - 3, -2); ctx.stroke();
  }
  // Neck and head.
  ctx.strokeStyle = body; ctx.lineWidth = 24;
  ctx.beginPath(); ctx.moveTo(-44, -96); ctx.quadraticCurveTo(-70, -128, -72, -152); ctx.stroke();
  ellipse(ctx, -76, -158, 24, 17, body);
  tri(ctx, -96, -152, -116, -142, -94, -138, dark);
  glowEye(ctx, -82, -162, 3.2, 'rgba(160,240,255,.95)');
  // Crystal antlers — the pride of the glasshouse.
  ctx.strokeStyle = flash ? '#ffffff' : '#bdeffc'; ctx.lineWidth = 5;
  for (const s of [0, 1]) {
    const bx = -72 + s * 16;
    ctx.beginPath(); ctx.moveTo(bx, -172);
    ctx.quadraticCurveTo(bx - 6 + s * 22, -212, bx + 4 + s * 34, -238); ctx.stroke();
    for (const [fx, fy, len] of [[-2, -196, 26], [6, -216, 22], [14, -230, 16]]) {
      ctx.beginPath(); ctx.moveTo(bx + fx + s * 14, fy);
      ctx.lineTo(bx + fx + s * 14 - len * 0.6, fy - len); ctx.stroke();
    }
    tri(ctx, bx + 2 + s * 32, -252, bx - 4 + s * 32, -232, bx + 10 + s * 32, -232, 'rgba(189,239,252,.9)');
  }
  // Facet shine + tail.
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-30, -104); ctx.lineTo(6, -78); ctx.lineTo(38, -100); ctx.stroke();
  tri(ctx, 62, -96, 84, -78, 60, -70, dark);
  ctx.restore();
}

function drawSporecap(ctx, x, y, t, flash) {
  shadow(ctx, x, y + 6, 56);
  ctx.save(); ctx.translate(x, y);
  // Stalk body.
  const grad = ctx.createLinearGradient(0, -110, 0, 0);
  grad.addColorStop(0, flash ? '#fff6e0' : '#e8dcc0');
  grad.addColorStop(1, flash ? '#ffe9bd' : '#b8a67e');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-24, 0); ctx.quadraticCurveTo(-30, -70, -16, -104);
  ctx.lineTo(16, -104); ctx.quadraticCurveTo(30, -70, 24, 0);
  ctx.closePath(); ctx.fill();
  // Little arms.
  ctx.strokeStyle = '#c9b78f'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(s * 22, -62);
    ctx.quadraticCurveTo(s * 48, -52 + Math.sin(t * 3 + s) * 6, s * 54, -34); ctx.stroke();
  }
  glowEye(ctx, -9, -76, 3, 'rgba(140,255,170,.9)');
  glowEye(ctx, 9, -76, 3, 'rgba(140,255,170,.9)');
  ellipse(ctx, 0, -60, 7, 5, '#6b5a3a');
  // The great cap.
  const cap = ctx.createRadialGradient(-16, -138, 10, 0, -112, 86);
  cap.addColorStop(0, flash ? '#ffd9e8' : '#c65b8f');
  cap.addColorStop(1, flash ? '#ffb3d1' : '#7e3560');
  ctx.fillStyle = cap;
  ctx.beginPath(); ctx.ellipse(0, -104, 72, 44, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,235,.6)'; ctx.lineWidth = 2; ctx.stroke();
  for (const [sx, sy, sr] of [[-40, -122, 9], [-8, -140, 12], [28, -128, 10], [48, -110, 7], [-56, -108, 6]]) {
    circle(ctx, sx, sy, sr, 'rgba(255,240,246,.85)');
  }
  // Spore puffs.
  for (let i = 0; i < 6; i++) {
    const ph = (t * 0.35 + i / 6) % 1;
    circle(ctx, Math.sin(i * 7 + t) * 44, -140 - ph * 56, 3 + ph * 7, `rgba(190,255,205,${0.5 * (1 - ph)})`);
  }
  ctx.restore();
}

function drawMoth(ctx, x, y, t, flash, boss = false) {
  shadow(ctx, x, y + 6, boss ? 96 : 66);
  ctx.save(); ctx.translate(x, y - 26 + Math.sin(t * 1.8) * 9);
  const s = boss ? 1.45 : 1;
  ctx.scale(s, s);
  // Vast patterned wings.
  for (const side of [-1, 1]) {
    const flap = Math.sin(t * 2.6) * 8;
    const grad = ctx.createLinearGradient(0, -110, side * 130, -30);
    grad.addColorStop(0, flash ? '#f3e8ff' : '#4a3566');
    grad.addColorStop(0.6, flash ? '#e2d0ff' : '#6a4a8f');
    grad.addColorStop(1, flash ? '#d8c2ff' : '#2e2148');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(side * 10, -118);
    ctx.quadraticCurveTo(side * 128, -176 - flap, side * 138, -96);
    ctx.quadraticCurveTo(side * 96, -58, side * 14, -70);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,200,87,.75)'; ctx.lineWidth = 2.4; ctx.stroke();
    // Eye-spots that watch you back.
    circle(ctx, side * 82, -118 - flap * 0.4, 17, 'rgba(255,200,87,.9)');
    circle(ctx, side * 82, -118 - flap * 0.4, 10, '#2e2148');
    circle(ctx, side * 82, -118 - flap * 0.4, 4, '#ff5d8f');
    ctx.beginPath();
    ctx.moveTo(side * 12, -66);
    ctx.quadraticCurveTo(side * 96, -52, side * 104, 6);
    ctx.quadraticCurveTo(side * 52, 22, side * 12, -18);
    ctx.closePath();
    ctx.fillStyle = flash ? '#e9dcff' : 'rgba(84,60,122,.92)'; ctx.fill(); ctx.stroke();
  }
  // Furred body + masked face.
  ellipse(ctx, 0, -78, 25, 56, flash ? '#efe6ff' : '#3a2c54');
  ellipse(ctx, 0, -132, 23, 26, flash ? '#ffffff' : '#e9defc');
  glowEye(ctx, -9, -136, 3.4, 'rgba(255,93,143,.95)');
  glowEye(ctx, 9, -136, 3.4, 'rgba(255,93,143,.95)');
  ctx.strokeStyle = '#3a2c54'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(0, -118, 8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // Crown of antennae / moon halo for the boss.
  if (boss) {
    const halo = ctx.createRadialGradient(0, -168, 4, 0, -168, 74);
    halo.addColorStop(0, 'rgba(220,245,255,.95)');
    halo.addColorStop(0.55, 'rgba(150,210,255,.35)');
    halo.addColorStop(1, 'rgba(150,210,255,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(0, -168, 74, 0, Math.PI * 2); ctx.fill();
    circle(ctx, 0, -168, 30, '#eaf7ff');
    circle(ctx, 12, -176, 26, 'rgba(90,130,180,.35)');
    circle(ctx, -10, -158, 5, 'rgba(120,160,200,.5)');
    circle(ctx, 6, -182, 4, 'rgba(120,160,200,.5)');
  }
  ctx.strokeStyle = '#d9c8ff'; ctx.lineWidth = 3;
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(side * 8, -154);
    ctx.quadraticCurveTo(side * 34, -188, side * 52, -178 + Math.sin(t * 2.2 + side) * 4); ctx.stroke();
    circle(ctx, side * 53, -178 + Math.sin(t * 2.2 + side) * 4, 5, '#ffc857');
  }
  ctx.restore();
}

function drawWarden(ctx, x, y, t, flash) {
  shadow(ctx, x, y + 6, 76);
  ctx.save(); ctx.translate(x, y);
  const bark = flash ? '#e8d8bd' : '#5d4630';
  const barkDark = flash ? '#d9c39c' : '#3f2f20';
  // Root legs.
  ctx.strokeStyle = barkDark; ctx.lineWidth = 17; ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(s * 18, -66);
    ctx.quadraticCurveTo(s * 34, -32, s * 42, -4); ctx.stroke();
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(s * 42, -4); ctx.lineTo(s * 58, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 42, -4); ctx.lineTo(s * 30, 1); ctx.stroke();
    ctx.lineWidth = 17;
  }
  // Trunk torso with a hollow heart.
  const grad = ctx.createLinearGradient(-40, 0, 40, 0);
  grad.addColorStop(0, barkDark); grad.addColorStop(0.5, bark); grad.addColorStop(1, barkDark);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-38, -58); ctx.quadraticCurveTo(-44, -140, -26, -182);
  ctx.lineTo(26, -182); ctx.quadraticCurveTo(44, -140, 38, -58);
  ctx.quadraticCurveTo(0, -44, -38, -58);
  ctx.closePath(); ctx.fill();
  ellipse(ctx, 0, -118, 15, 22, '#1d1409');
  const heart = ctx.createRadialGradient(0, -118, 0, 0, -118, 30);
  heart.addColorStop(0, 'rgba(255,170,70,.95)'); heart.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = heart;
  ctx.beginPath(); ctx.arc(0, -118, 30, 0, Math.PI * 2); ctx.fill();
  circle(ctx, 0, -118, 7 + Math.sin(t * 3.4) * 1.4, '#ffd98a');
  // Branch arms, one raised.
  ctx.strokeStyle = bark; ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(-34, -158); ctx.quadraticCurveTo(-78, -140, -88, -96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(34, -158); ctx.quadraticCurveTo(76, -176, 84, -216 + Math.sin(t * 1.7) * 5); ctx.stroke();
  ctx.lineWidth = 7;
  for (const [bx, by, dx, dy] of [[-88, -96, -104, -76], [-88, -96, -78, -72], [84, -216, 102, -232], [84, -216, 70, -240]]) {
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(dx, dy); ctx.stroke();
  }
  // Canopy crown + face in the bark.
  for (const [cx, cy, cr, col] of [[-38, -204, 34, '#3f7a4a'], [0, -226, 42, '#4c8f57'], [40, -202, 33, '#35703f'], [-14, -196, 28, '#5aa865'], [22, -214, 26, '#6fbf73']]) {
    circle(ctx, cx, cy, cr, flash ? '#bfe8c4' : col);
  }
  for (let i = 0; i < 8; i++) circle(ctx, -52 + i * 15, -196 - Math.sin(i * 2.2) * 22, 4.5, i % 2 ? '#ff9db1' : '#ffc857');
  glowEye(ctx, -12, -166, 3.2, 'rgba(255,200,87,.95)');
  glowEye(ctx, 12, -166, 3.2, 'rgba(255,200,87,.95)');
  ctx.strokeStyle = '#241809'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(-10, -148); ctx.quadraticCurveTo(0, -142, 10, -148); ctx.stroke();
  ctx.restore();
}

export function drawEnemy(ctx, enemy, x, y, t) {
  const flash = enemy.flash > 0.35;
  const lungeX = enemy.lunge > 0 ? -Math.sin(enemy.lunge * Math.PI) * 34 : 0;
  ctx.save();
  if (enemy.dead) ctx.globalAlpha = 0.16;
  const draw = {
    hound: drawHound, wraith: drawWraith, tortoise: drawTortoise,
    stag: drawStag, sporecap: drawSporecap, warden: drawWarden,
  }[enemy.sprite];
  if (enemy.sprite === 'moth') drawMoth(ctx, x + lungeX, y, t, flash, false);
  else if (enemy.sprite === 'vesper') drawMoth(ctx, x + lungeX, y, t, flash, true);
  else if (draw) draw(ctx, x + lungeX, y, t, flash);
  ctx.restore();
}

export function enemyScale(enemy) {
  return enemy.sprite === 'vesper' ? 1.04 : enemy.sprite === 'warden' ? 1.02 : 0.96;
}
