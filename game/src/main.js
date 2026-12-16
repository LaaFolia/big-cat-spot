// BIG CAT: every difference is on the cat. 12 levels, 60 differences, 90 seconds.
// Click a difference on either giant cat. H hint, P pause, M mute, R restart, Enter next.

import { LEVELS, FEATURES } from "./levels.js";
import { drawBackdrop, drawCat } from "./cat.js";
import { meow, chime, buzz, tick, fanfare, toggleMute, isMuted, unlockAudio } from "./audio.js";

const canvas = document.getElementById("game");
const c = canvas.getContext("2d");
const W = 1280, H = 820;
const PANELS = [{ x: 24, y: 136, w: 604, h: 596 }, { x: 652, y: 136, w: 604, h: 596 }];
const featureById = Object.fromEntries(FEATURES.map((f) => [f.id, f]));
const params = new URLSearchParams(location.search);
const shot = params.get("shot");

const game = {
  level: 0, found: new Set(), score: 0, combo: 0, hearts: 3, hints: 3,
  time: 90, state: "play", callout: "", calloutUntil: 0, hintId: null, hintUntil: 0,
  particles: [], marks: [], shakeUntil: 0, lastTickSecond: -1, totalFound: 0,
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
  if (!keepScore) { game.score = 0; game.totalFound = 0; }
  say(`${level().name} — FIND 5!`, 1.6);
}
function say(text, seconds = 1.4) {
  game.callout = text;
  game.calloutUntil = now() + seconds;
}
function burst(x, y) {
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2, sp = 90 + (i % 5) * 42;
    game.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, born: now(), hue: (i * 47) % 360 });
  }
}
function anchorPoint(panel, id) {
  const f = featureById[id];
  return { x: panel.x + f.u * panel.w, y: panel.y + f.v * panel.h };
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
    say(game.state === "won" ? "KING CAT BEATEN!" : "LEVEL CLEAR!", 3);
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
  say("NOT THERE!  -5s", 1.1);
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
  say(`HINT: CHECK THE ${featureById[game.hintId].label.toUpperCase()}`, 1.8);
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
  if (x > 1130 && y > 744) { useHint(); return; }              // HINT button
  for (const panel of PANELS) {
    if (x < panel.x || x > panel.x + panel.w || y < panel.y || y > panel.y + panel.h) continue;
    for (const id of level().diffs) {
      if (game.found.has(id)) continue;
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
  c.fillStyle = "#171226"; c.fillRect(0, 0, W, 128);
  text("BIG CAT", 26, 44, 58, "#ffd60a");
  text("12 LEVELS • 60 DIFFERENCES • 90 SECONDS", 28, 98, 21, "#ffffff");
  text(`LEVEL ${game.level + 1}/12`, 640, 40, 44, "#ffffff", "center");
  text(level().name, 640, 92, 30, "#7bf1a8", "center");
  text(`FOUND ${game.found.size}`, 900, 40, 40, "#7bf1a8", "center");
  text(`LEFT ${left()}`, 1085, 40, 52, "#ff5d8f", "center");
  const urgent = game.time <= 15 && game.state === "play";
  text(`${Math.ceil(game.time)}s`, 900, 94, 42, urgent && Math.floor(t * 2) % 2 ? "#ff3860" : "#ffffff", "center");
  text(`${game.score}`, 1115, 94, 38, "#ffd60a", "center");
  // timer bar
  roundRect(820, 116, 436, 8, 4, "#3a3157");
  roundRect(820, 116, 436 * Math.max(0, game.time / level().time), 8, 4, urgent ? "#ff3860" : "#2ec4b6");
}
function drawFooter() {
  c.fillStyle = "#171226"; c.fillRect(0, 740, W, 80);
  text("♥".repeat(Math.max(0, game.hearts)) + "♡".repeat(Math.max(0, 3 - game.hearts)), 28, 772, 40, "#ff5d8f");
  for (let i = 0; i < level().diffs.length; i++) {
    c.beginPath(); c.arc(210 + i * 46, 772, 17, 0, Math.PI * 2);
    c.fillStyle = i < game.found.size ? "#2ec4b6" : "#3a3157"; c.fill();
    c.lineWidth = 4; c.strokeStyle = "#ffffff"; c.stroke();
    if (i < game.found.size) text("✓", 210 + i * 46, 774, 22, "#ffffff", "center");
  }
  text(game.combo > 1 ? `COMBO x${game.combo}` : "CLICK A DIFFERENCE!", 700, 772, 30, "#ffffff", "center");
  roundRect(1052, 748, 204, 56, 16, game.hints > 0 ? "#ffd60a" : "#3a3157");
  text(`HINT x${game.hints}`, 1154, 777, 32, "#171226", "center");
}
function drawMarkers(t) {
  for (const panel of PANELS) {
    for (const id of game.found) {
      const p = anchorPoint(panel, id);
      c.beginPath(); c.arc(p.x, p.y, 52, 0, Math.PI * 2);
      c.lineWidth = 11; c.strokeStyle = "#ffffff"; c.stroke();
      c.lineWidth = 7; c.strokeStyle = "#06d6a0"; c.stroke();
      c.beginPath(); c.arc(p.x + 40, p.y - 40, 21, 0, Math.PI * 2);
      c.fillStyle = "#06d6a0"; c.fill(); c.lineWidth = 4; c.strokeStyle = "#ffffff"; c.stroke();
      text("✓", p.x + 40, p.y - 39, 26, "#ffffff", "center");
    }
    if (game.hintId && t < game.hintUntil) {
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
    const pop = 1 + Math.max(0, 0.25 - (game.calloutUntil - t)) * 0.6;
    text(game.callout, 640, 192, Math.round(54 * pop), "#ffd60a", "center");
  }
  if (game.state === "pause") {
    roundRect(440, 330, 400, 150, 26, "rgba(23,18,38,0.92)");
    text("PAUSED", 640, 385, 56, "#ffffff", "center");
    text("P to keep hunting", 640, 440, 26, "#7bf1a8", "center");
  }
  if (game.state === "clear" || game.state === "over" || game.state === "won") {
    roundRect(330, 560, 620, 168, 26, "rgba(23,18,38,0.94)");   // small banner: cats stay visible
    const title = game.state === "won" ? "YOU BEAT ALL 12 CATS!" : game.state === "clear" ? `${level().name} CLEAR!` : "THE CAT WINS THIS ONE";
    text(title, 640, 608, 42, "#ffd60a", "center");
    text(`SCORE ${game.score}   •   FOUND ${game.totalFound}/60`, 640, 660, 32, "#ffffff", "center");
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
    if (game.time <= 0) { game.time = 0; game.state = "over"; say("TIME UP!", 3); buzz(); }
  }
  c.save();
  if (t < game.shakeUntil) c.translate((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 10);
  drawHud(t);
  const alt = new Set(level().diffs);
  PANELS.forEach((panel, i) => {
    c.save();
    c.beginPath(); c.roundRect(panel.x, panel.y, panel.w, panel.h, 22); c.clip();
    drawBackdrop(c, panel.x, panel.y, panel.w, panel.h, level());
    drawCat(c, panel.x, panel.y, panel.w, panel.h, level(), i === 1 ? alt : new Set(), t);
    c.restore();
    c.beginPath(); c.roundRect(panel.x, panel.y, panel.w, panel.h, 22);
    c.lineWidth = 6; c.strokeStyle = "#ffffff"; c.stroke();
  });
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
    1: { level: 0, found: 2, time: 81, score: 300, combo: 2, callout: "FOUND!  +200" },
    2: { level: 4, found: 2, time: 47, score: 2400, combo: 3, callout: "FOUND! COMBO x3  +300" },
    3: { level: 8, found: 2, time: 23, score: 5100, combo: 0, hearts: 2, hint: true, callout: "23s LEFT — 3 TO GO!" },
    4: { level: 11, found: 2, time: 58, score: 9800, combo: 2, callout: "KING CAT: 3 TO GO!" },
  };
  const s = setups[n] || setups[1];
  startLevel(s.level, false);
  game.found = new Set(level().diffs.slice(0, s.found));
  game.totalFound = s.level * 5 + s.found;
  game.time = s.time; game.score = s.score; game.combo = s.combo;
  if (s.hearts) game.hearts = s.hearts;
  if (s.hint) { game.hintId = level().diffs[s.found]; game.hintUntil = frozenT + 99; game.hints = 2; }
  say(s.callout, 99);
  for (const id of game.found) burst(anchorPoint(PANELS[1], id).x, anchorPoint(PANELS[1], id).y);
  game.particles.forEach((p) => { p.born = frozenT - 0.38; });
}

if (shot) setupShot(Number(shot));
else startLevel(0, false);
frame();
