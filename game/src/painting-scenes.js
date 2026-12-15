// painting-scenes.js — one job: draw the two near-identical paintings, gilt frames and claim rings.
import { makeRandom } from "./seeded-random.js";

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
}
function poly(c, pts, fill) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath(); c.fillStyle = fill; c.fill();
}
function star(c, x, y, r, fill, points = 5) {
  c.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
}

// ---- scene backdrops: rich enough to study, identical in both panels ----
function drawBackdrop(c, g, x, y, w, h, seedText) {
  const rng = makeRandom(seedText + "|backdrop");
  const grad = c.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, g.sky); grad.addColorStop(1, "#fff6dd");
  c.fillStyle = grad; c.fillRect(x, y, w, h);
  // distant band + ground
  c.fillStyle = g.far; c.globalAlpha = 0.55;
  c.beginPath(); c.moveTo(x, y + h * 0.58);
  for (let i = 0; i <= 6; i++) c.lineTo(x + (w / 6) * i, y + h * (0.5 + rng.range(-0.07, 0.07)));
  c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); c.fill();
  c.globalAlpha = 1;
  c.fillStyle = g.near; c.globalAlpha = 0.28; c.fillRect(x, y + h * 0.82, w, h * 0.18); c.globalAlpha = 1;
  // clouds, same in both copies, kept pale so forged details stay the loudest marks
  for (const [fx, fy, s] of [[0.18, 0.13, 1], [0.52, 0.09, 0.8], [0.84, 0.15, 1.1]]) {
    c.fillStyle = "rgba(255,255,255,0.75)";
    c.beginPath();
    c.ellipse(x + w * fx, y + h * fy, 34 * s, 13 * s, 0, 0, Math.PI * 2);
    c.ellipse(x + w * fx + 22 * s, y + h * fy + 4, 24 * s, 10 * s, 0, 0, Math.PI * 2);
    c.fill();
  }
  if (g.scene === "portrait") drawPortrait(c, g, x, y, w, h);
  else if (g.scene === "still") drawStillLife(c, g, x, y, w, h);
  else if (g.scene === "landscape") drawLandscape(c, g, x, y, w, h, rng);
  else if (g.scene === "market") drawMarket(c, g, x, y, w, h, rng);
  else drawMapRoom(c, g, x, y, w, h, rng);
  // decoy speckles: identical texture both panels so the eye must compare, not scan for lone marks
  for (let i = 0; i < 46; i++) {
    const dx = x + rng.range(0.03, 0.97) * w, dy = y + rng.range(0.05, 0.95) * h;
    c.globalAlpha = 0.16;
    circle(c, dx, dy, rng.range(2, 5), rng.pick([g.accent, g.far, g.near, "#ffffff"]));
    c.globalAlpha = 1;
  }
}
function drawPortrait(c, g, x, y, w, h) {
  // arch, shoulders, head, hair, collar — a sitter worth studying
  c.fillStyle = g.far; c.globalAlpha = 0.35;
  c.beginPath(); c.arc(x + w / 2, y + h * 0.52, w * 0.3, Math.PI, 0); c.lineTo(x + w * 0.8, y + h); c.lineTo(x + w * 0.2, y + h); c.closePath(); c.fill();
  c.globalAlpha = 1;
  poly(c, [[x + w * 0.24, y + h], [x + w * 0.36, y + h * 0.66], [x + w * 0.64, y + h * 0.66], [x + w * 0.76, y + h]], g.near);
  poly(c, [[x + w * 0.42, y + h * 0.66], [x + w * 0.5, y + h * 0.8], [x + w * 0.58, y + h * 0.66]], "#fff6dd");
  circle(c, x + w / 2, y + h * 0.44, w * 0.115, "#f2c9a0");
  c.fillStyle = "#4a2e3a";
  c.beginPath(); c.arc(x + w / 2, y + h * 0.4, w * 0.125, Math.PI * 0.95, Math.PI * 2.05); c.fill();
  circle(c, x + w * 0.465, y + h * 0.45, 3.2, "#2e2233");
  circle(c, x + w * 0.535, y + h * 0.45, 3.2, "#2e2233");
  c.strokeStyle = "#b03a5e"; c.lineWidth = 3;
  c.beginPath(); c.arc(x + w / 2, y + h * 0.5, 9, 0.25, Math.PI - 0.25); c.stroke();
  circle(c, x + w / 2, y + h * 0.72, 8, g.accent);
}
function drawStillLife(c, g, x, y, w, h) {
  c.fillStyle = g.near; c.globalAlpha = 0.5; c.fillRect(x, y + h * 0.74, w, h * 0.05); c.globalAlpha = 1;
  // vase
  poly(c, [[x + w * 0.44, y + h * 0.74], [x + w * 0.47, y + h * 0.5], [x + w * 0.53, y + h * 0.5], [x + w * 0.56, y + h * 0.74]], g.accent);
  c.strokeStyle = "#3a7a4f"; c.lineWidth = 4;
  for (const dx of [-0.09, -0.04, 0.02, 0.08]) {
    c.beginPath(); c.moveTo(x + w * 0.5, y + h * 0.52);
    c.quadraticCurveTo(x + w * (0.5 + dx), y + h * 0.38, x + w * (0.5 + dx * 1.5), y + h * 0.28); c.stroke();
    circle(c, x + w * (0.5 + dx * 1.5), y + h * 0.27, 13, dx < 0 ? "#e4572e" : "#b03a7a");
    circle(c, x + w * (0.5 + dx * 1.5), y + h * 0.27, 6, "#f2c14e");
  }
  // bowl of fruit + bottle
  c.fillStyle = "#38618c";
  c.beginPath(); c.arc(x + w * 0.24, y + h * 0.72, w * 0.11, 0, Math.PI); c.fill();
  circle(c, x + w * 0.19, y + h * 0.68, 13, "#e4572e");
  circle(c, x + w * 0.26, y + h * 0.66, 13, "#f2c14e");
  circle(c, x + w * 0.23, y + h * 0.62, 12, "#7ab648");
  c.fillStyle = g.near;
  rr(c, x + w * 0.72, y + h * 0.44, w * 0.07, h * 0.3, 8); c.fill();
  rr(c, x + w * 0.74, y + h * 0.36, w * 0.03, h * 0.1, 4); c.fill();
}
function drawLandscape(c, g, x, y, w, h, rng) {
  c.fillStyle = "#7fc4d8"; c.globalAlpha = 0.8; c.fillRect(x, y + h * 0.66, w, h * 0.34); c.globalAlpha = 1;
  c.strokeStyle = "#ffffff"; c.lineWidth = 2.5; c.globalAlpha = 0.7;
  for (let i = 0; i < 9; i++) {
    const wy = y + h * rng.range(0.7, 0.95), wx = x + rng.range(0.05, 0.85) * w;
    c.beginPath(); c.moveTo(wx, wy); c.quadraticCurveTo(wx + 16, wy - 5, wx + 32, wy); c.stroke();
  }
  c.globalAlpha = 1;
  for (const tx of [0.12, 0.3, 0.62]) {
    c.fillStyle = "#6b4a2e"; c.fillRect(x + w * tx - 4, y + h * 0.52, 8, h * 0.16);
    circle(c, x + w * tx, y + h * 0.46, 26, "#3a7a4f");
    circle(c, x + w * tx - 16, y + h * 0.52, 17, "#4f9c5e");
    circle(c, x + w * tx + 16, y + h * 0.52, 17, "#2f6b45");
  }
  poly(c, [[x + w * 0.78, y + h * 0.62], [x + w * 0.86, y + h * 0.5], [x + w * 0.94, y + h * 0.62]], "#fff6dd");
  c.fillStyle = g.near; c.fillRect(x + w * 0.82, y + h * 0.62, w * 0.08, h * 0.07);
}
function drawMarket(c, g, x, y, w, h, rng) {
  for (let i = 0; i < 4; i++) {
    const sx = x + w * (0.06 + i * 0.24), sw = w * 0.2;
    poly(c, [[sx, y + h * 0.44], [sx + sw / 2, y + h * 0.3], [sx + sw, y + h * 0.44]], i % 2 ? g.accent : "#e4572e");
    c.fillStyle = "#8a5a2b"; c.fillRect(sx + 4, y + h * 0.62, sw - 8, h * 0.16);
    for (let j = 0; j < 5; j++) circle(c, sx + 14 + j * (sw - 24) / 4, y + h * 0.6, 8, rng.pick(["#f2c14e", "#e4572e", "#7ab648", "#b03a7a"]));
    c.fillStyle = "#5e4a2f"; c.fillRect(sx + 2, y + h * 0.44, 5, h * 0.34); c.fillRect(sx + sw - 7, y + h * 0.44, 5, h * 0.34);
  }
  c.strokeStyle = "#7a5a2e"; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(x, y + h * 0.14); c.quadraticCurveTo(x + w / 2, y + h * 0.26, x + w, y + h * 0.14); c.stroke();
  for (let i = 0; i < 9; i++) {
    const t = i / 8, bx = x + w * t, by = y + h * (0.14 + Math.sin(t * Math.PI) * 0.055);
    poly(c, [[bx - 9, by], [bx + 9, by], [bx, by + 18]], ["#e4572e", "#1b9e8f", "#f2c14e", "#b03a7a"][i % 4]);
  }
}
function drawMapRoom(c, g, x, y, w, h, rng) {
  c.fillStyle = "#f7ecc8"; rr(c, x + w * 0.1, y + h * 0.12, w * 0.8, h * 0.62, 10); c.fill();
  c.strokeStyle = g.far; c.lineWidth = 3; rr(c, x + w * 0.1, y + h * 0.12, w * 0.8, h * 0.62, 10); c.stroke();
  c.strokeStyle = "#8a9c5e"; c.lineWidth = 3;
  c.beginPath();
  for (let i = 0; i <= 8; i++) {
    const px = x + w * (0.16 + i * 0.085), py = y + h * (0.42 + Math.sin(i * 1.3) * 0.13);
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.stroke();
  c.strokeStyle = "#38618c"; c.setLineDash([6, 6]);
  c.beginPath(); c.moveTo(x + w * 0.16, y + h * 0.64);
  c.quadraticCurveTo(x + w * 0.5, y + h * 0.3, x + w * 0.84, y + h * 0.6); c.stroke();
  c.setLineDash([]);
  star(c, x + w * 0.84, y + h * 0.24, 17, "#e4572e", 4);
  for (let i = 0; i < 7; i++) circle(c, x + rng.range(0.16, 0.84) * w, y + rng.range(0.2, 0.68) * h, 4, g.accent);
  c.fillStyle = g.near; c.fillRect(x + w * 0.08, y + h * 0.82, w * 0.84, h * 0.05);
}

// ---- the 14 forged details, original vs forged form ----
export function drawDetail(c, detail, forged, cx, cy, s) {
  c.save(); c.translate(cx, cy); c.scale(s, s);
  c.lineWidth = 3; c.lineJoin = "round";
  const k = detail.kind;
  if (k === "moon") {
    if (!forged) {
      c.fillStyle = "#f2c14e";
      c.beginPath(); c.arc(0, 0, 15, Math.PI * 0.32, Math.PI * 1.68);
      c.quadraticCurveTo(10, 0, Math.cos(Math.PI * 0.32) * 15, Math.sin(Math.PI * 0.32) * 15);
      c.closePath(); c.fill();
    }
    else circle(c, 0, 0, 14, "#c9d4e0");
  } else if (k === "star") {
    if (!forged) star(c, 0, 0, 16, "#f2b705"); else poly(c, [[0, -16], [11, 0], [0, 16], [-11, 0]], "#1b9e8f");
  } else if (k === "flower") {
    const petals = forged ? 3 : 5, col = forged ? "#38618c" : "#e86aa8";
    for (let i = 0; i < petals; i++) { const a = (i / petals) * Math.PI * 2; circle(c, Math.cos(a) * 9, Math.sin(a) * 9, 8, col); }
    circle(c, 0, 0, 6, "#f2c14e");
  } else if (k === "flag") {
    c.fillStyle = "#5e4a2f"; c.fillRect(-2, -17, 4, 34);
    if (!forged) poly(c, [[2, -17], [24, -9], [2, -1]], "#e4572e");
    else { c.fillStyle = "#1b9e8f"; c.fillRect(2, -17, 21, 14); }
  } else if (k === "lamp") {
    c.fillStyle = "#5e4a2f"; c.fillRect(-2, -2, 4, 18);
    circle(c, 0, -9, 11, forged ? "#9aa3ad" : "#ffb703");
    if (!forged) { c.globalAlpha = 0.35; circle(c, 0, -9, 17, "#ffb703"); c.globalAlpha = 1; }
  } else if (k === "bird") {
    const d = forged ? 1 : -1;
    c.fillStyle = forged ? "#b03a7a" : "#38618c";
    c.beginPath(); c.ellipse(0, 2, 14, 8, 0, 0, Math.PI * 2); c.fill();
    circle(c, d * 12, -4, 6, forged ? "#b03a7a" : "#38618c");
    poly(c, [[d * 17, -4], [d * 25, -1], [d * 17, 1]], "#f2c14e");
    poly(c, [[-d * 12, 2], [-d * 22, -4], [-d * 20, 7]], "#2e2233");
  } else if (k === "fruit") {
    circle(c, 0, 3, 13, forged ? "#7ab648" : "#f08a1e");
    if (forged) { c.strokeStyle = "#2f6b45"; c.beginPath(); c.moveTo(-10, -4); c.lineTo(10, 10); c.moveTo(-12, 4); c.lineTo(6, 15); c.stroke(); }
    c.strokeStyle = "#6b4a2e"; c.beginPath(); c.moveTo(0, -9); c.lineTo(3, -16); c.stroke();
    poly(c, [[3, -16], [14, -13], [4, -8]], "#3a7a4f");
  } else if (k === "window") {
    c.fillStyle = "#bfe3ea"; c.fillRect(-13, -16, 26, 32);
    c.strokeStyle = "#5e4a2f"; c.lineWidth = 4; c.strokeRect(-13, -16, 26, 32);
    if (!forged) { c.beginPath(); c.moveTo(0, -16); c.lineTo(0, 16); c.moveTo(-13, 0); c.lineTo(13, 0); c.stroke(); }
  } else if (k === "hat") {
    if (!forged) { c.fillStyle = "#6b2e5e"; c.fillRect(-10, -18, 20, 24); c.fillRect(-17, 4, 34, 6); c.fillStyle = "#f2c14e"; c.fillRect(-10, -2, 20, 5); }
    else { c.fillStyle = "#1b9e8f"; c.beginPath(); c.arc(0, 4, 15, Math.PI, 0); c.fill(); c.fillRect(-4, 2, 24, 6); }
  } else if (k === "key") {
    const d = forged ? 1 : -1, col = forged ? "#c9d4e0" : "#d9a441";
    c.strokeStyle = col; c.lineWidth = 5;
    circle(c, 0, d * -11, 8, "rgba(0,0,0,0)"); c.beginPath(); c.arc(0, d * -11, 8, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(0, d * -3); c.lineTo(0, d * 16); c.moveTo(0, d * 10); c.lineTo(8, d * 10); c.moveTo(0, d * 16); c.lineTo(8, d * 16); c.stroke();
  } else if (k === "boat") {
    poly(c, [[-16, 8], [16, 8], [10, 17], [-10, 17]], "#8a5a2b");
    c.fillStyle = "#5e4a2f"; c.fillRect(-2, -17, 4, 25);
    poly(c, [[2, -17], [2, 6], [17, 6]], forged ? "#e4572e" : "#ffffff");
    poly(c, [[-2, -13], [-2, 6], [-14, 6]], forged ? "#ffffff" : "#f2c14e");
  } else if (k === "clock") {
    circle(c, 0, 0, 16, "#fff6dd");
    c.strokeStyle = "#5e4a2f"; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 16, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 3.5; c.beginPath(); c.moveTo(0, 0);
    if (!forged) c.lineTo(0, -11); else c.lineTo(0, 11);
    c.moveTo(0, 0); c.lineTo(8, 4); c.stroke();
  } else if (k === "cat") {
    const col = forged ? "#f4f1e8" : "#2e2233";
    if (!forged) {
      c.fillStyle = col; c.beginPath(); c.ellipse(0, 7, 12, 10, 0, 0, Math.PI * 2); c.fill();
      circle(c, 0, -7, 9, col);
      poly(c, [[-8, -12], [-5, -20], [-1, -13]], col); poly(c, [[8, -12], [5, -20], [1, -13]], col);
    } else {
      c.fillStyle = col; c.beginPath(); c.ellipse(0, 2, 15, 8, 0, 0, Math.PI * 2); c.fill();
      circle(c, 13, -6, 8, col);
      poly(c, [[7, -11], [10, -19], [13, -12]], col);
      c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-22, -8, -18, -16); c.stroke();
      c.fillStyle = col; c.fillRect(-11, 7, 5, 11); c.fillRect(7, 7, 5, 11);
    }
    circle(c, forged ? 15 : -3.5, forged ? -7 : -8, 1.8, "#f2c14e");
    if (!forged) circle(c, 3.5, -8, 1.8, "#f2c14e");
  } else if (k === "umbrella") {
    if (!forged) {
      for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? "#ffffff" : "#e4572e"; c.beginPath(); c.moveTo(0, -4); c.arc(0, -4, 19, Math.PI + i * Math.PI / 4, Math.PI + (i + 1) * Math.PI / 4); c.closePath(); c.fill(); }
      c.strokeStyle = "#5e4a2f"; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -4); c.lineTo(0, 14); c.arc(5, 14, 5, Math.PI, 0, true); c.stroke();
    } else {
      poly(c, [[0, -19], [7, 10], [-7, 10]], "#38618c");
      c.strokeStyle = "#5e4a2f"; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 10); c.lineTo(0, 17); c.stroke();
    }
  } else if (k === "candle") {
    c.fillStyle = "#fff6dd"; c.fillRect(-6, -2, 12, 19);
    c.strokeStyle = "#d9c9a0"; c.strokeRect(-6, -2, 12, 19);
    if (!forged) { poly(c, [[0, -19], [6, -6], [-6, -6]], "#ffb703"); circle(c, 0, -8, 3.5, "#e4572e"); }
    else { c.strokeStyle = "#9aa3ad"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, -4); c.quadraticCurveTo(6, -10, 2, -16); c.stroke(); }
  } else if (k === "gem") {
    if (!forged) poly(c, [[-13, -6], [-5, -15], [6, -15], [14, -6], [0, 16]], "#c9184a");
    else circle(c, 0, 0, 13, "#38618c");
    star(c, -4, -5, 5, "#ffffff", 4);
  } else if (k === "ribbon") {
    if (!forged) {
      poly(c, [[0, 0], [-17, -10], [-17, 10]], "#b03a7a");
      poly(c, [[0, 0], [17, -10], [17, 10]], "#b03a7a");
      circle(c, 0, 0, 6, "#8a2a5e");
    } else { c.fillStyle = "#1b9e8f"; c.fillRect(-16, -5, 32, 10); poly(c, [[16, -5], [22, 0], [16, 5]], "#147a6e"); }
  } else if (k === "leaf") {
    c.fillStyle = forged ? "#e8a13a" : "#3a9c4f";
    c.beginPath(); c.moveTo(0, -17);
    c.quadraticCurveTo(15, -4, 8, 10); c.quadraticCurveTo(3, 16, 0, 17);
    c.quadraticCurveTo(-3, 16, -8, 10); c.quadraticCurveTo(-15, -4, 0, -17); c.fill();
    c.strokeStyle = "#5e4a2f"; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(0, -14); c.lineTo(0, 18); c.stroke();
  }
  c.restore();
}

function drawModifier(c, modifier, x, y, w, h, time) {
  if (modifier === "dim") {
    const g = c.createRadialGradient(x + w / 2, y + h / 2, w * 0.22, x + w / 2, y + h / 2, w * 0.62);
    g.addColorStop(0, "rgba(30,16,40,0)"); g.addColorStop(1, "rgba(30,16,40,0.42)");
    c.fillStyle = g; c.fillRect(x, y, w, h);
  } else if (modifier === "crowd") {
    for (let i = 0; i < 7; i++) {
      const hx = x + w * (0.08 + i * 0.14) + Math.sin(time / 900 + i * 1.7) * 5;
      c.fillStyle = "rgba(46,34,51,0.82)";
      circle(c, hx, y + h - 26, 13, "rgba(46,34,51,0.82)");
      c.beginPath(); c.ellipse(hx, y + h + 4, 19, 22, 0, Math.PI, 0); c.fill();
    }
  } else if (modifier === "scaffold") {
    c.strokeStyle = "rgba(122,90,46,0.85)"; c.lineWidth = 7;
    for (const fx of [0.18, 0.5, 0.82]) { c.beginPath(); c.moveTo(x + w * fx, y); c.lineTo(x + w * fx, y + h); c.stroke(); }
    c.lineWidth = 5;
    for (const fy of [0.3, 0.68]) { c.beginPath(); c.moveTo(x, y + h * fy); c.lineTo(x + w, y + h * fy); c.stroke(); }
  } else if (modifier === "twin") {
    c.fillStyle = "rgba(46,34,51,0.75)";
    c.font = "italic 700 17px Georgia, serif";
    c.fillText("Vera ✒", x + 14, y + h - 14);
    c.fillText("Vera ✒", x + w - 78, y + 26);
    c.fillText("V. ✒", x + w - 62, y + h - 14);
  }
}

// Draw one framed painting. forgedSide=true draws Vera's second copy (altered details).
export function drawPainting(c, gallery, details, rect, opts) {
  const { forgedSide, seedText, time = 0, showRings = true, pulseId = -1, dimUnclaimed = false } = opts;
  const { x, y, w, h } = rect;
  // gilt frame
  c.fillStyle = "#8a5a1e"; rr(c, x - 9, y - 9, w + 18, h + 18, 10); c.fill();
  c.fillStyle = "#d9a441"; rr(c, x - 5, y - 5, w + 10, h + 10, 8); c.fill();
  c.save();
  rr(c, x, y, w, h, 4); c.clip();
  drawBackdrop(c, gallery, x, y, w, h, seedText);
  for (const d of details) {
    const cx = x + d.x * w, cy = y + d.y * h;
    // soft paper halo so each detail sits in the scene, identical both sides
    c.globalAlpha = 0.2; circle(c, cx, cy, 21 * d.size, "#fff6dd"); c.globalAlpha = 1;
    drawDetail(c, d, forgedSide, cx, cy, d.size);
  }
  drawModifier(c, gallery.modifier, x, y, w, h, time);
  if (dimUnclaimed) { c.fillStyle = "rgba(246,232,200,0.18)"; c.fillRect(x, y, w, h); }
  c.restore();
  if (!showRings) return;
  for (const d of details) {
    if (!d.claimedBy) continue;
    const cx = x + d.x * w, cy = y + d.y * h;
    const mine = d.claimedBy === "you";
    c.strokeStyle = mine ? "#0e7c86" : "#d92b2b";
    c.lineWidth = 5;
    c.beginPath(); c.arc(cx, cy, 27, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = "#ffffff"; c.lineWidth = 1.6;
    c.beginPath(); c.arc(cx, cy, 31, 0, Math.PI * 2); c.stroke();
    // numbered chip: claim order, readable at sheet size
    circle(c, cx + 24, cy - 24, 12, mine ? "#0e7c86" : "#d92b2b");
    c.fillStyle = "#ffffff"; c.font = "900 14px Georgia, serif";
    c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(String(d.claimOrder), cx + 24, cy - 23);
    c.textAlign = "left"; c.textBaseline = "alphabetic";
  }
  if (pulseId >= 0) {
    const d = details[pulseId];
    if (d && !d.claimedBy) {
      const cx = x + d.x * w, cy = y + d.y * h;
      const r = 34 + Math.sin(time / 160) * 7;
      c.strokeStyle = "#ffb703"; c.lineWidth = 5; c.setLineDash([9, 7]);
      c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
    }
  }
}
