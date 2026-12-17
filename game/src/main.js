// TURNTABLE CAT: half the slips hide round the back — spin both cats before
// the candle dies. 48 cats, 480 differences, 1 candle. Spinning melts 2
// seconds of candle, so every turn is a dilemma: look round the back, or
// keep the light. Click a slip on either cat. SPACE/S spin, H hint, P pause,
// M mute, R restart, Enter next level.

import { LEVELS, FEATURES } from "./levels.js";
import { drawBackdrop, drawCat, drawCatBack, drawTurntable } from "./cat.js";
import { meow, chime, buzz, tick, fanfare, toggleMute, isMuted, unlockAudio } from "./audio.js";

const canvas = document.getElementById("game");
const c = canvas.getContext("2d");
const W = 1280, H = 820;
const PANELS = [{ x: 14, y: 104, w: 574, h: 648 }, { x: 692, y: 104, w: 574, h: 648 }];
const SPIN_COST = 2;   // seconds of candle every spin melts
const featureById = Object.fromEntries(FEATURES.map((f) => [f.id, f]));
const params = new URLSearchParams(location.search);
const shot = params.get("shot");

const game = {
  level: 0, found: new Set(), score: 0, combo: 0, hearts: 3, hints: 3,
  time: 75, state: "play", callout: "", calloutUntil: 0, hintId: null, hintUntil: 0,
  particles: [], marks: [], shakeUntil: 0, lastTickSecond: -1, totalFound: 0,
  angle: 0, targetAngle: 0, spins: 0,
};
let startStamp = performance.now();
let frozenT = null;

function level() { return LEVELS[game.level]; }
function left() { return level().diffs.length - game.found.size; }
function now() { return frozenT !== null ? frozenT : (performance.now() - startStamp) / 1000; }

function startLevel(index, keepScore = true) {
  game.level = Math.max(0, Math.min(LEVELS.length - 1, index));
  game.found = new Set();
  game.time = level().time;
  game.hearts = 3; game.hints = 3; game.combo = 0;
  game.state = "play"; game.hintId = null; game.marks = []; game.particles = [];
  game.angle = 0; game.targetAngle = 0;
  if (!keepScore) { game.score = 0; game.totalFound = 0; game.spins = 0; }
  say(`${level().name} — FIND 10, SPIN FOR 5!`, 1.8);
}
function say(text, seconds = 1.4) {
  game.callout = text;
  game.calloutUntil = now() + seconds;
}
function burst(x, y) {
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2, sp = 80 + (i % 5) * 36;
    game.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, born: now(), hue: (i * 47) % 360 });
  }
}
function visibleSide() { return Math.cos(game.angle) >= 0 ? "front" : "back"; }
function squash() { return Math.max(0.16, Math.abs(Math.cos(game.angle))); }
function anchorPoint(panel, id) {
  const f = featureById[id];
  const cx = panel.x + panel.w / 2;
  return { x: cx + (panel.x + f.u * panel.w - cx) * squash(), y: panel.y + f.v * panel.h };
}
function spinCats() {
  if (game.state !== "play") return;
  game.targetAngle += Math.PI;
  game.spins++;
  game.time = Math.max(0, game.time - SPIN_COST);
  say(`SPIN! CANDLE -${SPIN_COST}s`, 1.2);
  chime(2);
  if (game.time <= 0) { game.state = "over"; say("THE CANDLE DIED!", 3); buzz(); }
}

function findDifference(id, panel) {
  game.found.add(id);
  game.totalFound++;
  game.combo++;
  const gained = 100 * game.combo;
  game.score += gained;
  const p = anchorPoint(panel, id);
  burst(p.x, p.y);
  if (game.hintId === id) game.hintId = null;
  if (left() === 0) {
    game.score += Math.ceil(game.time) * 10;
    game.state = game.level === LEVELS.length - 1 ? "won" : "clear";
    say(game.state === "won" ? "ALL 480 SLIPS FOUND!" : "LEVEL CLEAR!", 3);
    fanfare();
  } else {
    say(game.combo > 1 ? `FOUND! COMBO x${game.combo}  +${gained}` : `FOUND!  +${gained}`, 1.3);
    meow(true); chime(game.combo);
  }
}
function wrongClick(x, y) {
  game.combo = 0;
  game.hearts--;
  game.time = Math.max(0, game.time - 5);
  game.shakeUntil = now() + 0.35;
  game.marks.push({ x, y, until: now() + 0.7 });
  say("NOT THERE!  CANDLE -5s", 1.1);
  buzz(); meow(false);
  if (game.hearts <= 0 || game.time <= 0) { game.state = "over"; say("OUT OF LUCK!", 3); }
}
function useHint() {
  if (game.state !== "play" || game.hints <= 0) return;
  const remaining = level().diffs.filter((id) => !game.found.has(id));
  if (!remaining.length) return;
  game.hints--;
  game.score = Math.max(0, game.score - 50);
  game.hintId = remaining[0];
  game.hintUntil = now() + 2.4;
  const f = featureById[game.hintId];
  say(f.side !== visibleSide()
    ? `HINT: SPIN! IT HIDES ROUND THE ${f.side.toUpperCase()}`
    : `HINT: CHECK THE ${f.label.toUpperCase()}`, 1.8);
  chime(1);
}

canvas.addEventListener("pointerdown", (event) => {
  unlockAudio();
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * W;
  const y = ((event.clientY - rect.top) / rect.height) * H;
  if (game.state === "clear") { startLevel(game.level + 1); return; }
  if (game.state === "over" || game.state === "won") { startLevel(0, false); return; }
  if (game.state !== "play") return;
  if (x > 1130 && y > 752) { useHint(); return; }              // HINT button
  if (x > 588 && x < 692 && y > 560) { spinCats(); return; }    // SPIN button under the candle
  for (const panel of PANELS) {
    if (x < panel.x || x > panel.x + panel.w || y < panel.y || y > panel.y + panel.h) continue;
    for (const id of level().diffs) {
      if (game.found.has(id)) continue;
      if (featureById[id].side !== visibleSide()) continue;    // hidden round the other side
      const p = anchorPoint(panel, id);
      if (Math.hypot(x - p.x, y - p.y) <= level().radius) { findDifference(id, panel); return; }
    }
    wrongClick(x, y);
    return;
  }
});

window.addEventListener("keydown", (event) => {
  unlockAudio();
  const key = event.key.toLowerCase();
  if (key === "h") useHint();
  else if (key === "s" || key === " ") { event.preventDefault(); spinCats(); }
  else if (key === "m") say(toggleMute() ? "SOUND OFF" : "SOUND ON", 1);
  else if (key === "r") startLevel(game.level);
  else if (key === "p" && (game.state === "play" || game.state === "pause")) {
    game.state = game.state === "play" ? "pause" : "play";
    say(game.state === "pause" ? "PAUSED" : "GO!", 1);
  } else if (key === "enter") {
    if (game.state === "clear") startLevel(game.level + 1);
    else if (game.state === "over" || game.state === "won") startLevel(0, false);
  } else if (key === "arrowright") startLevel(Math.min(LEVELS.length - 1, game.level + 1));
  else if (key === "arrowleft") startLevel(Math.max(0, game.level - 1));
});

// ---- drawing -------------------------------------------------------------
function text(str, x, y, size, colour = "#ffffff", align = "left", weight = 900) {
  c.font = `${weight} ${size}px "Arial Black", Arial, sans-serif`;
  c.textAlign = align; c.textBaseline = "middle";
  c.lineWidth = Math.max(3, size / 9); c.strokeStyle = "#171226"; c.lineJoin = "round";
  c.strokeText(str, x, y);
  c.fillStyle = colour; c.fillText(str, x, y);
}
function roundRect(x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
}

function drawHud(t) {
  c.fillStyle = "#171226"; c.fillRect(0, 0, W, 96);
  text("TURNTABLE CAT", 24, 34, 46, "#ffd60a");
  text("48 CATS \u2022 480 DIFFERENCES \u2022 1 CANDLE", 26, 76, 21, "#ffffff");
  text(`CAT ${game.level + 1}/48`, 640, 34, 42, "#ffffff", "center");
  text(level().name, 640, 76, 24, "#7bf1a8", "center");
  text(`FOUND ${game.found.size}`, 905, 34, 38, "#7bf1a8", "center");
  text(`LEFT ${left()}`, 1095, 34, 50, "#ff5d8f", "center");
  const urgent = game.time <= 15 && game.state === "play";
  text(`${Math.ceil(game.time)}s`, 905, 76, 36, urgent && Math.floor(t * 2) % 2 ? "#ff3860" : "#ffffff", "center");
  text(`${game.score}`, 1115, 76, 34, "#ffd60a", "center");
  roundRect(820, 92, 436, 6, 3, "#3a3157");
  roundRect(820, 92, 436 * Math.max(0, game.time / level().time), 6, 3, urgent ? "#ff3860" : "#2ec4b6");
}
function drawFooter() {
  c.fillStyle = "#171226"; c.fillRect(0, 752, W, 68);
  text("♥".repeat(Math.max(0, game.hearts)) + "♡".repeat(Math.max(0, 3 - game.hearts)), 28, 786, 36, "#ff5d8f");
  for (let i = 0; i < level().diffs.length; i++) {
    c.beginPath(); c.arc(196 + i * 40, 786, 15, 0, Math.PI * 2);
    c.fillStyle = i < game.found.size ? "#2ec4b6" : i >= 5 ? "#7b2ff7" : "#3a3157"; c.fill();
    c.lineWidth = 4; c.strokeStyle = "#ffffff"; c.stroke();
    if (i < game.found.size) text("✓", 196 + i * 40, 788, 19, "#ffffff", "center");
  }
  text(game.combo > 1 ? `COMBO x${game.combo}` : "5 FRONT + 5 ROUND THE BACK!", 830, 786, 27, "#ffffff", "center");
  roundRect(1052, 760, 204, 52, 16, game.hints > 0 ? "#ffd60a" : "#3a3157");
  text(`HINT x${game.hints}`, 1154, 787, 30, "#171226", "center");
}
// The one candle, standing between the two turntables. Wax and flame shrink
// as it burns; the SPIN button under it states the dilemma in plain words.
function drawCandle(t) {
  const cx = 640, frac = Math.max(0, game.time / level().time);
  c.fillStyle = "#171226"; c.fillRect(588, 96, 104, 656);
  const glow = c.createRadialGradient(cx, 300, 10, cx, 300, 190);
  glow.addColorStop(0, `rgba(255,190,60,${0.25 + frac * 0.45})`);
  glow.addColorStop(1, "rgba(255,190,60,0)");
  c.fillStyle = glow; c.fillRect(500, 110, 280, 380);
  const waxH = 60 + frac * 230, waxY = 540 - waxH;
  roundRect(cx - 30, waxY, 60, waxH, 12, "#fff3d6");
  c.beginPath(); c.ellipse(cx, waxY + 4, 30, 11, 0, 0, Math.PI * 2); c.fillStyle = "#ffe3a3"; c.fill();
  c.fillStyle = "#fff3d6";
  c.beginPath(); c.ellipse(cx - 30, waxY + 34, 9, 26, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.ellipse(cx + 31, waxY + 22, 8, 18, 0, 0, Math.PI * 2); c.fill();
  const flicker = Math.sin(t * 11) * 4 + Math.sin(t * 23) * 2;
  const flameH = 34 + frac * 62;
  c.beginPath();
  c.moveTo(cx, waxY - flameH);
  c.quadraticCurveTo(cx + 24 + flicker, waxY - flameH * 0.35, cx + 10, waxY - 6);
  c.quadraticCurveTo(cx, waxY + 4, cx - 10, waxY - 6);
  c.quadraticCurveTo(cx - 24 + flicker, waxY - flameH * 0.35, cx, waxY - flameH);
  c.fillStyle = "#ff9f1c"; c.fill();
  c.beginPath(); c.ellipse(cx, waxY - flameH * 0.32, 9, flameH * 0.3, 0, 0, Math.PI * 2);
  c.fillStyle = "#ffe66d"; c.fill();
  roundRect(596, 566, 88, 92, 18, "#ffd60a");
  text("SPIN", cx, 598, 30, "#171226", "center");
  text("-2s", cx, 634, 26, "#e63946", "center");
  text(visibleSide().toUpperCase(), cx, 700, 24, "#7bf1a8", "center");
}
function drawMarkers(t) {
  for (const panel of PANELS) {
    for (const id of game.found) {
      if (featureById[id].side !== visibleSide()) continue;
      const p = anchorPoint(panel, id);
      c.beginPath(); c.arc(p.x, p.y, 40, 0, Math.PI * 2);
      c.lineWidth = 10; c.strokeStyle = "#ffffff"; c.stroke();
      c.lineWidth = 7; c.strokeStyle = "#06d6a0"; c.stroke();
      c.beginPath(); c.arc(p.x + 31, p.y - 31, 17, 0, Math.PI * 2);
      c.fillStyle = "#06d6a0"; c.fill(); c.lineWidth = 4; c.strokeStyle = "#ffffff"; c.stroke();
      text("✓", p.x + 31, p.y - 30, 21, "#ffffff", "center");
    }
    if (game.hintId && t < game.hintUntil && featureById[game.hintId].side === visibleSide()) {
      const p = anchorPoint(panel, game.hintId);
      const r = 58 + Math.sin(t * 7) * 10;
      c.beginPath(); c.arc(p.x, p.y, r, 0, Math.PI * 2);
      c.lineWidth = 9; c.setLineDash([18, 13]); c.strokeStyle = "#ffd60a"; c.stroke(); c.setLineDash([]);
    }
  }
  for (const mark of game.marks) {
    if (t > mark.until) continue;
    c.lineWidth = 11; c.strokeStyle = "#ff3860"; c.lineCap = "round";
    c.beginPath();
    c.moveTo(mark.x - 26, mark.y - 26); c.lineTo(mark.x + 26, mark.y + 26);
    c.moveTo(mark.x + 26, mark.y - 26); c.lineTo(mark.x - 26, mark.y + 26);
    c.stroke();
  }
  game.particles = game.particles.filter((p) => t - p.born < 0.8);
  for (const p of game.particles) {
    const age = t - p.born;
    c.beginPath();
    c.arc(p.x + p.vx * age, p.y + p.vy * age + 240 * age * age, 7 - age * 6, 0, Math.PI * 2);
    c.fillStyle = `hsl(${p.hue} 95% 62%)`; c.fill();
  }
}
function drawOverlay(t) {
  if (t < game.calloutUntil && game.callout) {
    const pop = 1 + Math.max(0, 0.25 - (game.calloutUntil - t)) * 0.35;
    const size = Math.round(42 * pop);
    c.font = `900 ${size}px "Arial Black", Arial, sans-serif`;
    const w = c.measureText(game.callout).width + 44;
    roundRect(640 - w / 2, 116, w, 56, 28, "rgba(23,18,38,0.92)");
    text(game.callout, 640, 145, size, "#ffd60a", "center");
  }
  if (game.state === "pause") {
    roundRect(440, 330, 400, 150, 26, "rgba(23,18,38,0.92)");
    text("PAUSED", 640, 385, 56, "#ffffff", "center");
    text("P to keep hunting", 640, 440, 26, "#7bf1a8", "center");
  }
  if (game.state === "clear" || game.state === "over" || game.state === "won") {
    roundRect(330, 560, 620, 168, 26, "rgba(23,18,38,0.94)");   // small banner: cats stay visible
    const title = game.state === "won" ? "ALL 48 CATS BEATEN!" : game.state === "clear" ? `${level().name} CLEAR!` : "THE CANDLE DIED";
    text(title, 640, 608, 42, "#ffd60a", "center");
    text(`SCORE ${game.score}   •   FOUND ${game.totalFound}/480   •   SPINS ${game.spins}`, 640, 660, 30, "#ffffff", "center");
    text(game.state === "clear" ? "ENTER / CLICK: NEXT CAT" : "ENTER / CLICK: PLAY AGAIN", 640, 700, 25, "#7bf1a8", "center");
  }
}

let lastFrame = performance.now();
function frame() {
  const t = now();
  const dt = Math.min(0.05, (performance.now() - lastFrame) / 1000);
  lastFrame = performance.now();
  if (game.state === "play" && frozenT === null) {
    game.time -= dt;
    const second = Math.ceil(game.time);
    if (game.time <= 10.5 && second !== game.lastTickSecond && second > 0) { game.lastTickSecond = second; tick(); }
    if (game.time <= 0) { game.time = 0; game.state = "over"; say("THE CANDLE DIED!", 3); buzz(); }
  }
  // both turntables turn together, easing into the new side
  game.angle += (game.targetAngle - game.angle) * Math.min(1, dt * 5.5);
  if (Math.abs(game.targetAngle - game.angle) < 0.002) game.angle = game.targetAngle;
  c.save();
  if (t < game.shakeUntil) c.translate((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 10);
  drawHud(t);
  const alt = new Set(level().diffs);
  PANELS.forEach((panel, i) => {
    c.save();
    c.beginPath(); c.roundRect(panel.x, panel.y, panel.w, panel.h, 22); c.clip();
    drawBackdrop(c, panel.x, panel.y, panel.w, panel.h, level());
    // the cat squashes sideways mid-spin, then opens out on its other side
    const cx = panel.x + panel.w / 2;
    c.save();
    c.translate(cx, 0); c.scale(squash(), 1); c.translate(-cx, 0);
    const draw = visibleSide() === "front" ? drawCat : drawCatBack;
    draw(c, panel.x, panel.y, panel.w, panel.h, level(), i === 1 ? alt : new Set(), t);
    c.restore();
    drawTurntable(c, panel.x, panel.y, panel.w, panel.h, game.angle,
      visibleSide() === "front" ? "FRONT — 5 SLIPS" : "BACK — 5 SLIPS");
    // candlelight dies from the edges in as the wax runs out
    const frac = Math.max(0, game.time / level().time);
    if (frac < 0.45) {
      const dark = c.createRadialGradient(cx, panel.y + panel.h / 2, panel.w * 0.18, cx, panel.y + panel.h / 2, panel.w * 0.72);
      dark.addColorStop(0, "rgba(10,6,24,0)");
      dark.addColorStop(1, `rgba(10,6,24,${(0.45 - frac) * 1.15})`);
      c.fillStyle = dark; c.fillRect(panel.x, panel.y, panel.w, panel.h);
    }
    c.restore();
    c.beginPath(); c.roundRect(panel.x, panel.y, panel.w, panel.h, 22);
    c.lineWidth = 6; c.strokeStyle = "#ffffff"; c.stroke();
  });
  drawCandle(t);
  drawMarkers(t);
  drawFooter();
  drawOverlay(t);
  c.restore();
  requestAnimationFrame(frame);
}

// deterministic screenshot states: two panels, found markers, several left, counter visible
function setupShot(n) {
  frozenT = 1.25;
  const setups = {
    1: { level: 0, found: 3, time: 63, score: 600, combo: 3, angle: 0, callout: "FOUND! SPIN FOR 5 MORE!" },
    2: { level: 16, found: 8, time: 41, score: 8400, combo: 4, angle: Math.PI, callout: "BACK SLIPS FOUND! 2 LEFT!" },
    3: { level: 39, found: 6, time: 12, score: 15900, combo: 0, hearts: 2, angle: 0.85, callout: "CANDLE DYING — SPIN -2s!" },
    4: { level: 47, found: 7, time: 34, score: 24800, combo: 5, angle: Math.PI, callout: "KING CAT: 3 TO GO!" },
  };
  const s = setups[n] || setups[1];
  startLevel(s.level, false);
  game.found = new Set(level().diffs.slice(0, s.found));
  game.totalFound = s.level * 10 + s.found;
  game.time = s.time; game.score = s.score; game.combo = s.combo;
  game.angle = s.angle; game.targetAngle = s.angle; game.spins = s.found;
  if (s.hearts) game.hearts = s.hearts;
  say(s.callout, 99);
  for (const id of game.found)
    if (featureById[id].side === visibleSide()) burst(anchorPoint(PANELS[1], id).x, anchorPoint(PANELS[1], id).y);
  game.particles.forEach((p) => { p.born = frozenT - 0.38; });
}

if (shot) setupShot(Number(shot));
else startLevel(0, false);
frame();
