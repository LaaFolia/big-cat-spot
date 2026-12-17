// Drawing one GIANT cat that fills its panel. `alt` is the set of feature ids changed
// in the right-hand picture; everything else is drawn identically, in sync.

const INK = "#26202e";

function shape(c, fill, strokeWidth = 7) {
  c.fillStyle = fill; c.fill();
  c.lineWidth = strokeWidth; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke();
}
function ellipse(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); shape(c, fill);
}
function circle(c, x, y, r, fill) { ellipse(c, x, y, r, r, fill); }
function line(c, x1, y1, x2, y2, width, colour) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.lineWidth = width; c.strokeStyle = colour; c.lineCap = "round"; c.stroke();
}
function star(c, x, y, r, fill) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); shape(c, fill, 5);
}
function heart(c, x, y, s, fill) {
  c.beginPath();
  c.moveTo(x, y + s * 0.85);
  c.bezierCurveTo(x - s * 1.25, y, x - s * 0.72, y - s, x, y - s * 0.32);
  c.bezierCurveTo(x + s * 0.72, y - s, x + s * 1.25, y, x, y + s * 0.85);
  shape(c, fill, 5);
}

export function drawBackdrop(c, x, y, w, h, level) {
  const grad = c.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, level.bg1); grad.addColorStop(1, level.bg2);
  c.fillStyle = grad; c.fillRect(x, y, w, h);
  c.save();
  c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.globalAlpha = 0.12; c.fillStyle = "#ffffff"; c.strokeStyle = "#ffffff";
  for (let i = 0; i < 8; i++) {
    const px = x + ((i * 173) % w), py = y + ((i * 211) % (h - 90)) + 30;
    if (level.pattern === "stars") { star(c, px, py, 20, "#ffffff"); }
    else if (level.pattern === "moons") {
      c.beginPath(); c.arc(px, py, 22, 0, Math.PI * 2); c.fill();
      c.globalCompositeOperation = "destination-out";
      c.beginPath(); c.arc(px + 13, py - 6, 18, 0, Math.PI * 2); c.fill();
      c.globalCompositeOperation = "source-over";
    } else if (level.pattern === "yarn") {
      c.lineWidth = 5; c.beginPath(); c.arc(px, py, 21, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.arc(px, py, 12, 0.4, Math.PI * 1.5); c.stroke();
      c.beginPath(); c.moveTo(px + 16, py + 14); c.quadraticCurveTo(px + 44, py + 30, px + 58, py + 12); c.stroke();
    } else { // fish
      c.beginPath(); c.ellipse(px, py, 30, 14, -0.3, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.moveTo(px + 26, py - 4); c.lineTo(px + 48, py - 18); c.lineTo(px + 46, py + 12); c.closePath(); c.fill();
    }
  }
  c.globalAlpha = 0.32;
  c.beginPath(); c.ellipse(x + w / 2, y + h - 42, w * 0.44, 52, 0, 0, Math.PI * 2); c.fillStyle = "#ffffff"; c.fill();
  c.restore();
}

export function drawCat(c, x, y, w, h, level, alt, t) {
  const cx = x + w / 2;
  const bob = Math.sin(t * 1.7) * 5;
  const headY = y + h * 0.44 + bob;
  const R = w * 0.375;                       // the head alone is most of the panel
  const blink = (t % 3.7) > 3.55;
  const has = (id) => alt.has(id);

  // tail, swaying behind the body on the right
  const sway = Math.sin(t * 2.1) * 14;
  c.beginPath();
  c.moveTo(cx + R * 0.72, y + h * 0.94);
  c.bezierCurveTo(cx + R * 1.32, y + h * 0.92, cx + R * 1.3 + sway, y + h * 0.62, cx + R * 1.08 + sway, y + h * 0.7);
  c.lineWidth = 52; c.strokeStyle = INK; c.lineCap = "round"; c.stroke();
  c.lineWidth = 38; c.strokeStyle = level.fur; c.stroke();
  // tail tip: striped normally, one big contrasting tip when changed
  const tipX = cx + R * 1.08 + sway, tipY = y + h * 0.7;
  if (has("tail")) circle(c, tipX, tipY, 30, "#ffffff");
  else { circle(c, tipX, tipY, 21, level.dark); circle(c, tipX - 6, tipY + 30, 19, level.dark); }

  // body and belly
  ellipse(c, cx, y + h * 0.97, R * 1.02, h * 0.34, level.fur);
  if (has("patch")) heart(c, cx, y + h * 0.9, 58, level.belly);
  else ellipse(c, cx, y + h * 0.93, R * 0.52, h * 0.17, level.belly);

  // front paws with toe beans (one bean vanishes when changed)
  for (const side of [-1, 1]) {
    const pawX = cx + side * R * 0.58, pawY = y + h * 0.955;
    ellipse(c, pawX, pawY, 62, 40, level.fur);
    const beans = side < 0 && has("paw") ? 3 : 4;
    for (let i = 0; i < beans; i++)
      ellipse(c, pawX - 33 + i * 22, pawY - 8, 8, 11, "#ff8fab");
    ellipse(c, pawX, pawY + 16, 20, 13, "#ff8fab");
  }

  // ears
  for (const side of [-1, 1]) {
    const ex = cx + side * R * 0.72, ey = headY - R * 0.78;
    c.beginPath();
    c.moveTo(ex - side * 18, ey + 86);
    c.lineTo(ex + side * 66, ey - 74);
    c.lineTo(ex + side * 118, ey + 58);
    c.closePath(); shape(c, level.fur);
    c.beginPath();
    c.moveTo(ex + side * 22, ey + 52);
    c.lineTo(ex + side * 62, ey - 34);
    c.lineTo(ex + side * 92, ey + 42);
    c.closePath();
    shape(c, side < 0 && has("earL") ? "#00c2a8" : "#ffb3c6", 5);
  }
  // the giant head
  circle(c, cx, headY, R, level.fur);
  if (has("earR")) star(c, x + w * 0.825, y + h * 0.285 + bob, 30, "#ffd60a");   // gold earring appears
  if (has("bow")) {                                                              // bow appears / grows
    const bx = x + w * 0.7, by = y + h * 0.115 + bob;
    ellipse(c, bx - 40, by, 44, 28, "#ff3860", -0.5);
    ellipse(c, bx + 40, by, 44, 28, "#ff3860", 0.5);
    circle(c, bx, by, 19, "#ffd60a");
  } else {
    const bx = x + w * 0.7, by = y + h * 0.115 + bob;
    ellipse(c, bx - 24, by, 27, 17, "#4cc9f0", -0.5);
    ellipse(c, bx + 24, by, 27, 17, "#4cc9f0", 0.5);
    circle(c, bx, by, 12, "#ffffff");
  }

  // forehead stripes: three, or two when changed
  const stripes = has("stripes") ? [-0.34, 0.34] : [-0.38, 0, 0.38];
  for (const s of stripes)
    line(c, cx + s * R, headY - R * 0.94, cx + s * R * 0.92, headY - R * 0.62, 17, level.dark);
  // cheek stripes
  for (const side of [-1, 1]) {
    line(c, cx + side * R * 0.98, headY + R * 0.08, cx + side * R * 0.74, headY + R * 0.16, 13, level.dark);
    line(c, cx + side * R * 0.95, headY + R * 0.34, cx + side * R * 0.73, headY + R * 0.38, 13, level.dark);
  }

  // eyes: huge, glossy; colour / pupil / wink changes hide here
  for (const side of [-1, 1]) {
    const ex = cx + side * R * 0.36, ey = headY - R * 0.06;
    const changed = side < 0 ? has("eyeL") : has("eyeR");
    if (blink || (side > 0 && changed && level.name === "KING CAT")) {
      c.beginPath(); c.arc(ex, ey - 6, 34, 0.15 * Math.PI, 0.85 * Math.PI);
      c.lineWidth = 11; c.strokeStyle = INK; c.lineCap = "round"; c.stroke();
      continue;
    }
    ellipse(c, ex, ey, 47, 56, "#ffffff");
    const iris = changed && side < 0 ? "#4361ee" : level.eye;
    circle(c, ex, ey + 4, changed && side > 0 ? 20 : 31, iris);
    circle(c, ex, ey + 4, changed && side > 0 ? 9 : 16, INK);
    circle(c, ex - 11, ey - 12, 10, "#ffffff");
    circle(c, ex + 13, ey + 16, 5, "#ffffff");
    c.beginPath(); c.arc(ex, ey - 52, 40, Math.PI * 1.12, Math.PI * 1.62);   // brow
    c.lineWidth = 10; c.strokeStyle = INK; c.lineCap = "round"; c.stroke();
  }

  // muzzle, nose, mouth
  ellipse(c, cx, headY + R * 0.42, R * 0.42, R * 0.3, level.belly);
  if (has("nose")) heart(c, cx, headY + R * 0.2, 30, "#8338ec");
  else {
    c.beginPath();
    c.moveTo(cx - 30, headY + R * 0.13); c.lineTo(cx + 30, headY + R * 0.13); c.lineTo(cx, headY + R * 0.3);
    c.closePath(); shape(c, "#ff5d8f", 5);
  }
  c.beginPath(); c.arc(cx - 30, headY + R * 0.3, 30, 0.1 * Math.PI, 0.95 * Math.PI);
  c.lineWidth = 8; c.strokeStyle = INK; c.lineCap = "round"; c.stroke();
  c.beginPath(); c.arc(cx + 30, headY + R * 0.3, 30, 0.05 * Math.PI, 0.9 * Math.PI); c.stroke();
  if (has("tooth")) {                                   // one cheeky fang
    c.beginPath();
    c.moveTo(cx - R * 0.21, headY + R * 0.38); c.lineTo(cx - R * 0.1, headY + R * 0.38);
    c.lineTo(cx - R * 0.155, headY + R * 0.56); c.closePath(); shape(c, "#ffffff", 4);
  }
  if (has("tongue")) ellipse(c, cx + R * 0.14, headY + R * 0.52, 30, 40, "#ff8fab");

  // whiskers: three a side; one side loses / droops one when changed
  for (const side of [-1, 1]) {
    const changed = side < 0 ? has("whiskerL") : has("whiskerR");
    const count = changed && side < 0 ? 2 : 3;
    for (let i = 0; i < count; i++) {
      const droop = changed && side > 0 ? 34 : 0;
      const y0 = headY + R * (0.22 + i * 0.13);
      line(c, cx + side * R * 0.34, y0, cx + side * R * 1.12, y0 - 26 + i * 30 + droop, 7, "#ffffff");
      line(c, cx + side * R * 0.34, y0, cx + side * R * 1.12, y0 - 26 + i * 30 + droop, 2.5, INK);
    }
  }

  c.beginPath(); c.ellipse(cx - R * 0.66, headY + R * 0.34, 42, 24, 0, 0, Math.PI * 2);
  c.fillStyle = has("blush") ? "#ff8fab" : "rgba(255,143,171,0.35)"; c.fill();
  c.beginPath(); c.ellipse(cx + R * 0.66, headY + R * 0.34, 42, 24, 0, 0, Math.PI * 2);
  c.fillStyle = "rgba(255,143,171,0.35)"; c.fill();
  if (has("freckles"))
    for (const [dx, dy] of [[-26, 0], [0, 12], [26, 0], [-13, -14], [15, -13]]) {
      c.beginPath(); c.arc(cx + R * 0.56 + dx, headY + R * 0.3 + dy, 7, 0, Math.PI * 2);
      c.fillStyle = level.dark; c.fill();
    }

  // collar, bell and tag
  c.beginPath();
  c.ellipse(cx, headY + R * 0.55, R * 0.78, R * 0.42, 0, Math.PI * 0.2, Math.PI * 0.8);
  c.lineWidth = 34; c.strokeStyle = INK; c.stroke();
  c.lineWidth = 24; c.strokeStyle = has("collar") ? "#00b8a9" : level.collar; c.stroke();
  if (has("bell")) star(c, cx, headY + R * 1.02, 36, "#c0c8d4");
  else {
    circle(c, cx, headY + R * 1.02, 34, "#ffd60a");
    line(c, cx - 24, headY + R * 1.02 + 10, cx + 24, headY + R * 1.02 + 10, 6, INK);
    circle(c, cx, headY + R * 1.02 + 20, 7, INK);
  }
  if (level.name.startsWith("KING CAT")) {              // the final cat wears a crown
    const cy = headY - R * 1.02;
    c.beginPath();
    c.moveTo(cx - 84, cy + 44); c.lineTo(cx - 84, cy - 30); c.lineTo(cx - 42, cy + 8);
    c.lineTo(cx, cy - 52); c.lineTo(cx + 42, cy + 8); c.lineTo(cx + 84, cy - 30); c.lineTo(cx + 84, cy + 44);
    c.closePath(); shape(c, "#ffd60a");
    circle(c, cx, cy + 20, 13, "#e63946"); circle(c, cx - 48, cy + 24, 10, "#4361ee"); circle(c, cx + 48, cy + 24, 10, "#2ec4b6");
  }
}

// The wooden turntable both cats stand on: a fat pedestal with a spin arrow,
// so the screenshot reads "these cats rotate" in two seconds.
export function drawTurntable(c, x, y, w, h, angle, sideLabel) {
  const cx = x + w / 2, baseY = y + h - 26;
  c.beginPath(); c.ellipse(cx, baseY, w * 0.46, 44, 0, 0, Math.PI * 2);
  shape(c, "#8a5a2b", 7);
  c.beginPath(); c.ellipse(cx, baseY - 14, w * 0.46, 44, 0, 0, Math.PI * 2);
  shape(c, "#c98a4b", 7);
  c.beginPath(); c.ellipse(cx, baseY - 14, w * 0.34, 30, 0, 0, Math.PI * 2);
  c.lineWidth = 5; c.strokeStyle = "#8a5a2b"; c.stroke();
  // spokes sweep round as the table turns
  for (let i = 0; i < 6; i++) {
    const a = angle + (i * Math.PI) / 3;
    line(c, cx, baseY - 14, cx + Math.cos(a) * w * 0.44, baseY - 14 + Math.sin(a) * 40, 6, "#8a5a2b");
  }
  // big curved spin arrow over the pedestal rim
  c.beginPath(); c.ellipse(cx, baseY - 14, w * 0.47, 48, 0, Math.PI * 1.08, Math.PI * 1.62);
  c.lineWidth = 13; c.strokeStyle = "#ffd60a"; c.lineCap = "round"; c.stroke();
  const ax = cx + Math.cos(Math.PI * 1.62) * w * 0.47, ay = baseY - 14 + Math.sin(Math.PI * 1.62) * 48;
  c.beginPath(); c.moveTo(ax - 4, ay - 26); c.lineTo(ax + 30, ay + 4); c.lineTo(ax - 22, ay + 12);
  c.closePath(); shape(c, "#ffd60a", 5);
  c.font = "900 34px \"Arial Black\", Arial, sans-serif";
  c.textAlign = "center"; c.textBaseline = "middle";
  c.lineWidth = 6; c.strokeStyle = INK; c.lineJoin = "round";
  c.strokeText(sideLabel, cx, baseY + 2);
  c.fillStyle = "#ffffff"; c.fillText(sideLabel, cx, baseY + 2);
}

// The BACK of the same giant cat: no face, just ears, stripes, collar, patch,
// tail rings and paw — the five slips that hide round here live on these.
export function drawCatBack(c, x, y, w, h, level, alt, t) {
  const cx = x + w / 2;
  const bob = Math.sin(t * 1.7) * 5;
  const headY = y + h * 0.42 + bob;
  const R = w * 0.375;
  const has = (id) => alt.has(id);

  // tail curling up the right side, ringed — one ring count changes
  const sway = Math.sin(t * 2.1) * 14;
  c.beginPath();
  c.moveTo(cx + R * 0.72, y + h * 0.94);
  c.bezierCurveTo(cx + R * 1.32, y + h * 0.92, cx + R * 1.3 + sway, y + h * 0.62, cx + R * 1.08 + sway, y + h * 0.7);
  c.lineWidth = 52; c.strokeStyle = INK; c.lineCap = "round"; c.stroke();
  c.lineWidth = 38; c.strokeStyle = level.fur; c.stroke();
  const tipX = cx + R * 1.08 + sway, tipY = y + h * 0.7;
  const rings = has("backTail") ? 1 : 3;
  for (let i = 0; i < rings; i++) circle(c, tipX - i * 4, tipY + i * 34, 22 - i * 2, level.dark);
  if (has("backTail")) star(c, tipX, tipY - 6, 30, "#ffd60a");

  // body: one big back, patch shape is a slip
  ellipse(c, cx, y + h * 0.97, R * 1.02, h * 0.34, level.fur);
  if (has("backPatch")) heart(c, x + w * 0.5, y + h * 0.88, 58, level.belly);
  else ellipse(c, x + w * 0.5, y + h * 0.88, R * 0.42, h * 0.11, level.belly);
  if (has("backStar")) star(c, x + w * 0.28, y + h * 0.82, 40, "#ffd60a");
  else circle(c, x + w * 0.28, y + h * 0.82, 28, level.dark);
  if (has("backSpot")) heart(c, x + w * 0.72, y + h * 0.82, 42, "#ff3860");
  else circle(c, x + w * 0.72, y + h * 0.82, 32, level.dark);

  // back paws: one turns teal when changed
  for (const side of [-1, 1]) {
    const pawX = cx + side * R * 0.58, pawY = y + h * 0.955;
    ellipse(c, pawX, pawY, 62, 40, side < 0 && has("backPaw") ? "#00c2a8" : level.fur);
    for (let i = 0; i < 4; i++) line(c, pawX - 30 + i * 20, pawY - 22, pawX - 30 + i * 20, pawY + 6, 6, INK);
  }

  // ears from behind: inner ear hidden, one ear tip changes colour
  for (const side of [-1, 1]) {
    const ex = cx + side * R * 0.72, ey = headY - R * 0.78;
    c.beginPath();
    c.moveTo(ex - side * 18, ey + 86);
    c.lineTo(ex + side * 66, ey - 74);
    c.lineTo(ex + side * 118, ey + 58);
    c.closePath(); shape(c, level.fur);
    c.beginPath();
    c.moveTo(ex + side * 30, ey + 30);
    c.lineTo(ex + side * 64, ey - 52);
    c.lineTo(ex + side * 96, ey + 34);
    c.closePath();
    shape(c, side < 0 && has("backEar") ? "#00c2a8" : level.dark, 5);
  }

  // back of the giant head: stripes run down it, count is a slip
  circle(c, cx, headY, R, level.fur);
  const stripes = has("backStripe") ? [-0.42, 0.42] : [-0.46, 0, 0.46];
  for (const s of stripes) {
    c.beginPath();
    c.moveTo(cx + s * R, headY - R * 0.92);
    c.quadraticCurveTo(cx + s * R * 1.12, headY - R * 0.2, cx + s * R * 0.8, headY + R * 0.55);
    c.lineWidth = 20; c.strokeStyle = level.dark; c.lineCap = "round"; c.stroke();
  }
  // fur pattern so the back reads as a cat, not a blank oval: shoulder
  // swirls, spine dashes and pale patches, identical in both pictures
  c.globalAlpha = 0.18; c.fillStyle = level.belly;
  for (const [dx, dy, rx, ry] of [[-0.52, -0.18, 0.3, 0.2], [0.55, 0.28, 0.32, 0.22], [-0.2, 0.62, 0.36, 0.18]]) {
    c.beginPath(); c.ellipse(cx + dx * R, headY + dy * R, rx * R, ry * R, dx, 0, Math.PI * 2); c.fill();
  }
  c.globalAlpha = 1;
  c.globalAlpha = 0.55;
  for (let i = 0; i < 4; i++)
    line(c, cx - 20, headY - R * 0.55 + i * R * 0.34, cx + 20, headY - R * 0.55 + i * R * 0.34, 11, level.dark);
  c.globalAlpha = 1;
  if (has("backBow")) {
    const bx = x + w * 0.72, by = y + h * 0.18 + bob;
    ellipse(c, bx - 44, by, 48, 30, "#ff3860", -0.5);
    ellipse(c, bx + 44, by, 48, 30, "#ff3860", 0.5);
    circle(c, bx, by, 20, "#ffd60a");
  } else {
    const bx = x + w * 0.72, by = y + h * 0.18 + bob;
    ellipse(c, bx - 26, by, 29, 18, "#4cc9f0", -0.5);
    ellipse(c, bx + 26, by, 29, 18, "#4cc9f0", 0.5);
    circle(c, bx, by, 13, "#ffffff");
  }

  // collar from behind, plus a scarf knot that grows when changed
  c.beginPath();
  c.ellipse(cx, headY + R * 0.55, R * 0.78, R * 0.42, 0, Math.PI * 0.15, Math.PI * 0.85);
  c.lineWidth = 34; c.strokeStyle = INK; c.stroke();
  c.lineWidth = 24; c.strokeStyle = has("backCollar") ? "#00b8a9" : level.collar; c.stroke();
  const kx = x + w * 0.68, ky = y + h * 0.72 + bob;
  if (has("backScarf")) {
    circle(c, kx, ky, 34, "#ff3860");
    c.beginPath(); c.moveTo(kx, ky + 20); c.lineTo(kx + 54, ky + 120); c.lineTo(kx + 6, ky + 132);
    c.closePath(); shape(c, "#ff3860", 5);
  } else circle(c, kx, ky, 20, level.collar);
  if (level.name.startsWith("KING CAT")) {
    const cy = headY - R * 1.02;
    c.beginPath();
    c.moveTo(cx - 84, cy + 44); c.lineTo(cx - 84, cy - 30); c.lineTo(cx - 42, cy + 8);
    c.lineTo(cx, cy - 52); c.lineTo(cx + 42, cy + 8); c.lineTo(cx + 84, cy - 30); c.lineTo(cx + 84, cy + 44);
    c.closePath(); shape(c, "#ffd60a");
    circle(c, cx, cy + 20, 13, "#e63946");
  }
}
