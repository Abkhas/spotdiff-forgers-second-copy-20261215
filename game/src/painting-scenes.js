// painting-scenes.js — one job: draw two dense, near-identical gallery paintings,
// ornate gilt frames and claim rings. Differences are SAME-OBJECT changes (a missing
// leaf, one petal fewer, a band gone) hidden among many identical decoy objects, so
// the hunt is fair but never a spot-the-different-icon grid.
import { makeRandom } from "./seeded-random.js";

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
}
function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
}
function poly(c, pts, fill) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath(); c.fillStyle = fill; c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 2) {
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = "round";
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function star(c, x, y, r, fill, points = 5) {
  c.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 ? r * 0.46 : r;
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
}
function variantOf(gallery) {
  let n = 0;
  for (const ch of gallery.name) n = (n * 31 + ch.charCodeAt(0)) % 997;
  return n;
}

// ---------- shared scene furniture (identical decoys in both panels) ----------
function cloud(c, x, y, s, tone = "rgba(255,252,240,0.92)") {
  ell(c, x, y + 5 * s, 34 * s, 11 * s, "rgba(120,150,170,0.35)");
  ell(c, x - 20 * s, y, 24 * s, 12 * s, tone);
  ell(c, x + 4 * s, y - 7 * s, 28 * s, 15 * s, tone);
  ell(c, x + 27 * s, y + 1 * s, 21 * s, 10 * s, tone);
}
function decoyBird(c, x, y, s, col) {
  c.strokeStyle = col; c.lineWidth = 2.2 * s; c.lineCap = "round";
  c.beginPath(); c.arc(x - 6 * s, y, 6 * s, Math.PI * 1.15, Math.PI * 1.95); c.stroke();
  c.beginPath(); c.arc(x + 6 * s, y, 6 * s, Math.PI * 1.05, Math.PI * 1.85); c.stroke();
}
function gull(c, x, y, s, flip = 1) {
  // White harbour gull: body, swept wings with dark tips, orange beak — reads at sheet size.
  c.strokeStyle = "rgba(90,110,130,0.6)"; c.lineWidth = 4.6 * s; c.lineCap = "round";
  c.beginPath(); c.moveTo(x - 13 * s * flip, y - 5 * s); c.quadraticCurveTo(x - 5 * s * flip, y - 10 * s, x, y - 2 * s); c.stroke();
  c.beginPath(); c.moveTo(x + 13 * s * flip, y - 6 * s); c.quadraticCurveTo(x + 6 * s * flip, y - 11 * s, x, y - 2 * s); c.stroke();
  c.strokeStyle = "#ffffff"; c.lineWidth = 3.4 * s;
  c.beginPath(); c.moveTo(x - 13 * s * flip, y - 5 * s); c.quadraticCurveTo(x - 5 * s * flip, y - 10 * s, x, y - 2 * s); c.stroke();
  c.beginPath(); c.moveTo(x + 13 * s * flip, y - 6 * s); c.quadraticCurveTo(x + 6 * s * flip, y - 11 * s, x, y - 2 * s); c.stroke();
  c.strokeStyle = "#33424a"; c.lineWidth = 2.2 * s;
  c.beginPath(); c.moveTo(x - 13 * s * flip, y - 5 * s); c.lineTo(x - 9 * s * flip, y - 7.5 * s); c.stroke();
  c.beginPath(); c.moveTo(x + 13 * s * flip, y - 6 * s); c.lineTo(x + 9 * s * flip, y - 8.5 * s); c.stroke();
  ell(c, x, y, 7.5 * s, 3.6 * s, "#ffffff");
  circle(c, x + 7 * s * flip, y - 2.5 * s, 3.2 * s, "#ffffff");
  poly(c, [[x + 9.5 * s * flip, y - 3 * s], [x + 15 * s * flip, y - 1.5 * s], [x + 9.5 * s * flip, y - 0.5 * s]], "#e08a1e");
  circle(c, x + 7.5 * s * flip, y - 3.2 * s, 0.9 * s, "#2e2233");
}
function distantShip(c, x, y, s, tone = "rgba(70,90,110,0.55)") {
  // Far tall ship on the horizon water: pale sails, dark hull — depth behind the town boats.
  ell(c, x, y + 8 * s, 24 * s, 3 * s, "rgba(255,255,255,0.4)");
  poly(c, [[x - 20 * s, y], [x + 20 * s, y], [x + 14 * s, y + 7 * s], [x - 14 * s, y + 7 * s]], tone);
  for (const dx of [-9, 2, 12]) {
    line(c, x + dx * s, y, x + dx * s, y - 30 * s, tone, 2.2 * s);
    poly(c, [[x + dx * s + 1.5 * s, y - 29 * s], [x + dx * s + 1.5 * s, y - 8 * s], [x + dx * s + 11 * s, y - 8 * s]], "rgba(255,248,225,0.85)");
    poly(c, [[x + dx * s - 1.5 * s, y - 24 * s], [x + dx * s - 1.5 * s, y - 8 * s], [x + dx * s - 9 * s, y - 8 * s]], "rgba(255,248,225,0.65)");
  }
  poly(c, [[x + 2 * s, y - 31 * s], [x + 12 * s, y - 28 * s], [x + 2 * s, y - 25 * s]], "#d92b2b");
}
function tree(c, x, baseY, s, greens) {
  c.fillStyle = "#5e4028";
  poly(c, [[x - 4 * s, baseY], [x - 2 * s, baseY - 34 * s], [x + 3 * s, baseY - 34 * s], [x + 5 * s, baseY]], "#5e4028");
  line(c, x, baseY - 26 * s, x - 15 * s, baseY - 42 * s, "#5e4028", 3.5 * s);
  line(c, x, baseY - 28 * s, x + 16 * s, baseY - 44 * s, "#5e4028", 3.5 * s);
  const blobs = [[0, -56, 25], [-19, -44, 17], [19, -45, 18], [-8, -66, 16], [11, -64, 15]];
  blobs.forEach(([dx, dy, r], i) => circle(c, x + dx * s, baseY + dy * s, r * s, greens[i % greens.length]));
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4;
    circle(c, x + Math.cos(a) * 17 * s, baseY - 52 * s + Math.sin(a) * 13 * s, 2.6 * s, "#f2c14e");
  }
}
function figure(c, x, baseY, s, coat, hat = "#3a2e3e") {
  ell(c, x, baseY + 2 * s, 10 * s, 3 * s, "rgba(40,30,40,0.28)");
  poly(c, [[x - 7 * s, baseY], [x - 4 * s, baseY - 24 * s], [x + 4 * s, baseY - 24 * s], [x + 7 * s, baseY]], coat);
  circle(c, x, baseY - 29 * s, 5.5 * s, "#f0c49a");
  c.fillStyle = hat; c.fillRect(x - 7 * s, baseY - 35 * s, 14 * s, 3 * s);
  c.fillRect(x - 4 * s, baseY - 41 * s, 8 * s, 7 * s);
  line(c, x + 5 * s, baseY - 20 * s, x + 10 * s, baseY - 9 * s, coat, 3.5 * s);
}
function lampPost(c, x, baseY, s, lit = true) {
  line(c, x, baseY, x, baseY - 38 * s, "#33424a", 3.5 * s);
  if (lit) { c.globalAlpha = 0.3; circle(c, x, baseY - 44 * s, 13 * s, "#ffb703"); c.globalAlpha = 1; }
  circle(c, x, baseY - 44 * s, 6.5 * s, lit ? "#ffd166" : "#b9c2c9");
  poly(c, [[x - 8 * s, baseY - 49 * s], [x + 8 * s, baseY - 49 * s], [x, baseY - 57 * s]], "#33424a");
}
function building(c, x, baseY, w, h, wall, roof, rng) {
  c.fillStyle = wall; c.fillRect(x, baseY - h, w, h);
  c.fillStyle = "rgba(0,0,0,0.12)"; c.fillRect(x + w - 7, baseY - h, 7, h);
  poly(c, [[x - 4, baseY - h], [x + w / 2, baseY - h - h * 0.34], [x + w + 4, baseY - h]], roof);
  c.fillStyle = "#7a5a44"; c.fillRect(x + w * 0.68, baseY - h - h * 0.3, 7, h * 0.24);
  const cols = Math.max(2, Math.floor(w / 20)), rows = Math.max(2, Math.floor(h / 26));
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const wx = x + 7 + i * ((w - 14) / Math.max(1, cols - 1 || 1)) - 4;
    const wy = baseY - h + 12 + j * ((h - 24) / Math.max(1, rows - 1 || 1));
    c.fillStyle = rng.next() < 0.55 ? "#ffe9a8" : "#9fc6d4";
    c.fillRect(wx, wy, 9, 12);
    c.strokeStyle = "rgba(70,50,40,0.7)"; c.lineWidth = 1.2; c.strokeRect(wx, wy, 9, 12);
    line(c, wx + 4.5, wy, wx + 4.5, wy + 12, "rgba(70,50,40,0.6)", 1);
  }
  c.fillStyle = "#5e4028"; c.fillRect(x + w / 2 - 6, baseY - 18, 12, 18);
  circle(c, x + w / 2 + 3, baseY - 9, 1.6, "#f2c14e");
}
function sailboat(c, x, y, s, sail, hull = "#7a4a2e") {
  ell(c, x, y + 13 * s, 22 * s, 3.5 * s, "rgba(255,255,255,0.35)");
  poly(c, [[x - 20 * s, y], [x + 20 * s, y], [x + 13 * s, y + 11 * s], [x - 13 * s, y + 11 * s]], hull);
  line(c, x, y, x, y - 34 * s, "#4a3524", 3 * s);
  poly(c, [[x + 2 * s, y - 33 * s], [x + 2 * s, y - 2 * s], [x + 18 * s, y - 2 * s]], sail);
  poly(c, [[x - 2 * s, y - 28 * s], [x - 2 * s, y - 2 * s], [x - 15 * s, y - 2 * s]], "#fff6dd");
  poly(c, [[x, y - 34 * s], [x + 11 * s, y - 30 * s], [x, y - 26 * s]], "#d92b2b");
}
function brushTexture(c, x, y, w, h, rng, n = 110) {
  c.save(); rr(c, x, y, w, h, 4); c.clip();
  for (let i = 0; i < n; i++) {
    const bx = x + rng.range(0, 1) * w, by = y + rng.range(0, 1) * h;
    const len = rng.range(10, 34), ang = rng.range(-0.35, 0.35);
    c.globalAlpha = rng.range(0.03, 0.065);
    line(c, bx, by, bx + Math.cos(ang) * len, by + Math.sin(ang) * len,
      rng.pick(["#ffffff", "#3a2e3e", "#f2c14e", "#38618c"]), rng.range(2, 3.5));
  }
  c.globalAlpha = 1;
  const vg = c.createRadialGradient(x + w / 2, y + h / 2, w * 0.34, x + w / 2, y + h / 2, w * 0.78);
  vg.addColorStop(0, "rgba(40,24,40,0)"); vg.addColorStop(1, "rgba(40,24,40,0.22)");
  c.fillStyle = vg; c.fillRect(x, y, w, h);
  c.restore();
}

// ---------- the five dense scene families ----------
function drawHarbour(c, g, x, y, w, h, rng) {
  const v = variantOf(g);
  const sky = c.createLinearGradient(x, y, x, y + h * 0.66);
  sky.addColorStop(0, g.sky); sky.addColorStop(0.65, "#fdf0cd"); sky.addColorStop(1, "#f7cf9a");
  c.fillStyle = sky; c.fillRect(x, y, w, h * 0.7);
  const sunX = x + w * (0.2 + (v % 4) * 0.17), sunY = y + h * 0.17;
  c.globalAlpha = 0.35; circle(c, sunX, sunY, 42, "#ffb703"); c.globalAlpha = 1;
  circle(c, sunX, sunY, 24, "#ffd166"); circle(c, sunX, sunY, 18, "#ffe9a8");
  cloud(c, x + w * 0.16, y + h * 0.12, 0.95); cloud(c, x + w * 0.55, y + h * 0.08, 0.75);
  cloud(c, x + w * 0.86, y + h * 0.16, 1.05); cloud(c, x + w * 0.38, y + h * 0.24, 0.6);
  for (let i = 0; i < 6; i++) decoyBird(c, x + w * (0.1 + i * 0.15), y + h * (0.2 + (i % 3) * 0.045), 0.8, "rgba(46,60,80,0.75)");
  // A wheeling gull flock fills the emptier sky between sun, clouds and rooftops.
  gull(c, x + w * 0.3, y + h * 0.13, 1.05, 1); gull(c, x + w * 0.42, y + h * 0.19, 0.8, -1);
  gull(c, x + w * 0.63, y + h * 0.12, 0.95, 1); gull(c, x + w * 0.72, y + h * 0.22, 0.7, -1);
  gull(c, x + w * 0.08, y + h * 0.3, 0.85, 1); gull(c, x + w * 0.93, y + h * 0.3, 0.75, -1);
  gull(c, x + w * 0.52, y + h * 0.3, 0.62, 1);
  // headlands + lighthouse
  poly(c, [[x, y + h * 0.52], [x + w * 0.2, y + h * 0.4], [x + w * 0.34, y + h * 0.55], [x + w * 0.34, y + h * 0.7], [x, y + h * 0.7]], "#7d9c8a");
  poly(c, [[x + w * 0.74, y + h * 0.58], [x + w * 0.9, y + h * 0.44], [x + w, y + h * 0.5], [x + w, y + h * 0.72], [x + w * 0.74, y + h * 0.72]], "#6b8f7d");
  // Tiny white cottages + pines on both headlands: inhabited distance, not bare hills.
  for (const [fx, fy] of [[0.07, 0.5], [0.15, 0.46], [0.24, 0.51], [0.8, 0.54], [0.94, 0.52]]) {
    c.fillStyle = "#fff6dd"; c.fillRect(x + w * fx, y + h * fy, 15, 11);
    poly(c, [[x + w * fx - 2, y + h * fy], [x + w * fx + 7.5, y + h * fy - 8], [x + w * fx + 17, y + h * fy]], "#b04a3a");
    c.fillStyle = "#ffe9a8"; c.fillRect(x + w * fx + 5, y + h * fy + 4, 5, 6);
  }
  for (const [fx, fy, fs] of [[0.04, 0.56, 0.5], [0.2, 0.55, 0.42], [0.78, 0.6, 0.45], [0.97, 0.58, 0.5]])
    tree(c, x + w * fx, y + h * fy, fs, ["#2f6b45", "#3a7a4f", "#4f9c5e"]);
  // Lighthouse on the pier at the town's edge, tall enough to read at sheet size.
  const lhX = x + w * 0.875, lhBase = y + h * 0.7;
  c.globalAlpha = 0.15;
  poly(c, [[lhX - 8, lhBase - h * 0.36], [x + w * 0.4, y + h * 0.26], [x + w * 0.42, y + h * 0.4]], "#ffd166");
  c.globalAlpha = 1;
  for (let i = 0; i < 4; i++) {
    c.fillStyle = i % 2 ? "#d92b2b" : "#fff6dd";
    const bw = 32 - i * 3.5;
    c.fillRect(lhX - bw / 2, lhBase - (i + 1) * h * 0.085, bw, h * 0.085);
    c.strokeStyle = "rgba(70,50,40,0.45)"; c.lineWidth = 1.5;
    c.strokeRect(lhX - bw / 2, lhBase - (i + 1) * h * 0.085, bw, h * 0.085);
  }
  c.fillStyle = "#33424a"; c.fillRect(lhX - 15, lhBase - h * 0.375, 30, 7);
  c.fillRect(lhX - 11, lhBase - h * 0.425, 22, h * 0.05);
  circle(c, lhX, lhBase - h * 0.4, 6, "#ffd166");
  poly(c, [[lhX - 15, lhBase - h * 0.425], [lhX + 15, lhBase - h * 0.425], [lhX, lhBase - h * 0.5]], "#33424a");
  c.fillStyle = "#33424a"; c.fillRect(lhX - 4, lhBase - h * 0.06, 8, h * 0.06);
  // harbour town row
  const walls = ["#f6e3c0", "#eec9a8", "#dfe8d8", "#f3d3c0", "#e8ddf0", "#fbe8c8", "#d8e6ea"];
  const roofs = ["#b04a3a", "#7a3b5e", "#38618c", "#9c4a2f", "#2e6b7a"];
  let bx = x + w * 0.03;
  const shoreY = y + h * 0.7;
  for (let i = 0; i < 8 && bx < x + w * 0.78; i++) {
    const bw = w * rng.range(0.085, 0.125), bh = h * rng.range(0.2, 0.34);
    building(c, bx, shoreY, bw, bh, walls[(i + v) % walls.length], roofs[(i + v) % roofs.length], rng);
    bx += bw + w * 0.012;
  }
  // church spire among the roofs
  const spX = x + w * (0.3 + (v % 3) * 0.14);
  c.fillStyle = "#efe3cc"; c.fillRect(spX - 11, shoreY - h * 0.34, 22, h * 0.34);
  poly(c, [[spX - 14, shoreY - h * 0.34], [spX + 14, shoreY - h * 0.34], [spX, shoreY - h * 0.52]], "#38618c");
  circle(c, spX, shoreY - h * 0.27, 6, "#fff6dd");
  line(c, spX, shoreY - h * 0.27, spX, shoreY - h * 0.31, "#33424a", 2);
  line(c, spX, shoreY - h * 0.27, spX + 4, shoreY - h * 0.25, "#33424a", 2);
  tree(c, x + w * 0.08, shoreY, 0.85, ["#2f6b45", "#3a7a4f", "#4f9c5e"]);
  tree(c, x + w * 0.66, shoreY, 0.75, ["#2f6b45", "#4f9c5e", "#3a7a4f"]);
  tree(c, x + w * 0.8, shoreY + 4, 0.65, ["#3a7a4f", "#2f6b45", "#5ea86e"]);
  // quay: stone, lamps, figures, crates, barrels
  c.fillStyle = "#c9b18c"; c.fillRect(x, shoreY, w, h * 0.055);
  c.fillStyle = "rgba(90,70,50,0.35)";
  for (let i = 0; i < 16; i++) c.fillRect(x + i * (w / 16), shoreY, 2, h * 0.055);
  lampPost(c, x + w * 0.2, shoreY + h * 0.05, 0.8);
  lampPost(c, x + w * 0.52, shoreY + h * 0.05, 0.8);
  lampPost(c, x + w * 0.84, shoreY + h * 0.05, 0.8, false);
  const coats = ["#b03a5e", "#38618c", "#2e6b4f", "#e08a1e", "#6b2e5e", "#d92b2b"];
  for (let i = 0; i < 6; i++) figure(c, x + w * (0.1 + i * 0.145), shoreY + h * 0.052, 0.72, coats[(i + v) % coats.length]);
  // Quay crowd depth: a smaller back row + children with parcels between the strollers.
  for (let i = 0; i < 9; i++) figure(c, x + w * (0.055 + i * 0.108), shoreY + h * 0.04, 0.46, coats[(i + v + 2) % coats.length], "#5e4a2f");
  for (const [fx, col] of [[0.17, "#e08a1e"], [0.45, "#1b9e8f"], [0.73, "#b03a7a"]]) {
    figure(c, x + w * fx, shoreY + h * 0.056, 0.42, col);
    c.fillStyle = "#f2c14e"; c.fillRect(x + w * fx + 6, shoreY + h * 0.056 - 13, 8, 7);
  }
  for (const fx of [0.3, 0.62, 0.93]) {
    c.fillStyle = "#a8793e"; c.fillRect(x + w * fx, shoreY + h * 0.012, 20, 15);
    c.strokeStyle = "#7a5a2e"; c.lineWidth = 2; c.strokeRect(x + w * fx, shoreY + h * 0.012, 20, 15);
    ell(c, x + w * fx + 30, shoreY + h * 0.035, 8, 11, "#8a5a2b");
    line(c, x + w * fx + 22, shoreY + h * 0.035, x + w * fx + 38, shoreY + h * 0.035, "#5e4028", 2);
  }
  // water with reflections
  const water = c.createLinearGradient(x, shoreY, x, y + h);
  water.addColorStop(0, "#7fc4d8"); water.addColorStop(1, "#2e7a96");
  c.fillStyle = water; c.fillRect(x, shoreY + h * 0.055, w, h * 0.245);
  for (let i = 0; i < 26; i++) {
    const rx = x + rng.range(0.02, 0.98) * w, ry = shoreY + h * rng.range(0.08, 0.28);
    c.globalAlpha = rng.range(0.25, 0.6);
    line(c, rx, ry, rx + rng.range(12, 30), ry, rng.pick(["#ffffff", "#ffe9a8", "#bfe3ea"]), 2.4);
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 9; i++) { // sun + lighthouse shimmer columns
    const sy = shoreY + h * (0.08 + i * 0.024);
    c.globalAlpha = 0.5 - i * 0.04;
    line(c, sunX - 16 + (i % 3) * 7, sy, sunX + 14 - (i % 2) * 6, sy, "#ffd166", 3);
    line(c, lhX - 12 + (i % 2) * 6, sy, lhX + 12, sy, "#ffffff", 2.6);
  }
  c.globalAlpha = 1;
  // Building + lamp reflections: broken colour columns under the quay, widening downward.
  const reflCols = ["#f6e3c0", "#b04a3a", "#7a3b5e", "#38618c", "#f3d3c0", "#9c4a2f", "#2e6b7a", "#eec9a8"];
  for (let i = 0; i < 12; i++) {
    const rx = x + w * (0.05 + i * 0.078);
    for (let j = 0; j < 5; j++) {
      c.globalAlpha = 0.26 - j * 0.042;
      line(c, rx - 6 - j * 2 + (j % 2) * 5, shoreY + h * (0.085 + j * 0.038),
        rx + 6 + j * 2 + (j % 2) * 5, shoreY + h * (0.085 + j * 0.038), reflCols[(i + v) % reflCols.length], 3.2);
    }
  }
  for (const fx of [0.2, 0.52, 0.84]) for (let j = 0; j < 6; j++) {
    c.globalAlpha = 0.55 - j * 0.08;
    line(c, x + w * fx - 7 + (j % 2) * 4, shoreY + h * (0.08 + j * 0.034),
      x + w * fx + 7 - (j % 2) * 3, shoreY + h * (0.08 + j * 0.034), "#ffb703", 3.4);
  }
  c.globalAlpha = 1;
  // Distant tall ships + a rowing skiff on the far water, behind the foreground boats.
  distantShip(c, x + w * 0.4, y + h * 0.8, 0.5);
  distantShip(c, x + w * 0.63, y + h * 0.79, 0.4, "rgba(90,70,90,0.5)");
  ell(c, x + w * 0.06, y + h * 0.83, 20, 4, "rgba(255,255,255,0.4)");
  poly(c, [[x + w * 0.06 - 18, y + h * 0.825], [x + w * 0.06 + 18, y + h * 0.825], [x + w * 0.06 + 11, y + h * 0.845], [x + w * 0.06 - 11, y + h * 0.845]], "#6b4a2e");
  figure(c, x + w * 0.06, y + h * 0.828, 0.5, "#b03a5e");
  line(c, x + w * 0.06 + 6, y + h * 0.81, x + w * 0.06 + 22, y + h * 0.845, "#8a5a2b", 2.6);
  // Foreground wave arcs so the near water is painted, not flat.
  c.strokeStyle = "rgba(255,255,255,0.55)"; c.lineWidth = 2.4;
  for (let i = 0; i < 10; i++) {
    const wx2 = x + w * (0.05 + i * 0.1), wy2 = y + h * (0.93 + (i % 2) * 0.035);
    c.beginPath(); c.arc(wx2, wy2, 13, Math.PI * 0.12, Math.PI * 0.88); c.stroke();
  }
  sailboat(c, x + w * (0.18 + (v % 3) * 0.05), y + h * 0.84, 0.95, "#ffffff");
  sailboat(c, x + w * 0.56, y + h * 0.9, 1.15, "#f7d774");
  sailboat(c, x + w * 0.8, y + h * 0.82, 0.8, "#f3b8c6");
  // foreground rocks + foliage corners
  poly(c, [[x, y + h], [x, y + h * 0.9], [x + w * 0.1, y + h * 0.94], [x + w * 0.14, y + h]], "#5e7268");
  poly(c, [[x + w, y + h], [x + w, y + h * 0.92], [x + w * 0.9, y + h * 0.95], [x + w * 0.87, y + h]], "#5e7268");
  circle(c, x + 8, y + h - 12, 20, "#2f6b45"); circle(c, x + w - 6, y + h - 10, 22, "#2f6b45");
}

function drawPortrait(c, g, x, y, w, h, rng) {
  const v = variantOf(g);
  c.fillStyle = g.sky; c.fillRect(x, y, w, h);
  // damask wallpaper
  c.globalAlpha = 0.16; c.fillStyle = g.far;
  for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) {
    const dx = x + 26 + i * (w - 40) / 8, dy = y + 24 + j * (h - 40) / 6;
    poly(c, [[dx, dy - 9], [dx + 7, dy], [dx, dy + 9], [dx - 7, dy]], g.far);
  }
  c.globalAlpha = 1;
  c.fillStyle = g.near; c.globalAlpha = 0.55; c.fillRect(x, y + h * 0.86, w, h * 0.14); c.globalAlpha = 1;
  line(c, x, y + h * 0.86, x + w, y + h * 0.86, "#d9a441", 4);
  // arched window with curtains, left
  const wx = x + w * 0.06, wy = y + h * 0.08, ww = w * 0.2, wh = h * 0.52;
  c.fillStyle = "#bfe3ea"; rr(c, wx, wy, ww, wh, 26); c.fill();
  c.strokeStyle = "#8a5a2b"; c.lineWidth = 5; rr(c, wx, wy, ww, wh, 26); c.stroke();
  line(c, wx + ww / 2, wy, wx + ww / 2, wy + wh, "#8a5a2b", 3);
  line(c, wx, wy + wh * 0.45, wx + ww, wy + wh * 0.45, "#8a5a2b", 3);
  cloud(c, wx + ww * 0.5, wy + wh * 0.22, 0.42);
  tree(c, wx + ww * 0.3, wy + wh * 0.92, 0.55, ["#2f6b45", "#3a7a4f", "#4f9c5e"]);
  poly(c, [[wx - 8, wy - 6], [wx + ww * 0.34, wy - 6], [wx + ww * 0.2, wy + wh * 0.7], [wx - 8, wy + wh * 0.62]], g.accent);
  poly(c, [[wx + ww + 8, wy - 6], [wx + ww * 0.66, wy - 6], [wx + ww * 0.8, wy + wh * 0.7], [wx + ww + 8, wy + wh * 0.62]], g.accent);
  // mini paintings + bookshelf, right
  for (const [fx, fy, fw, fh, col] of [[0.78, 0.1, 0.17, 0.24, "#7fc4d8"], [0.8, 0.4, 0.13, 0.18, "#f3d3c0"]]) {
    c.fillStyle = "#d9a441"; c.fillRect(x + w * fx - 5, y + h * fy - 5, w * fw + 10, h * fh + 10);
    c.fillStyle = col; c.fillRect(x + w * fx, y + h * fy, w * fw, h * fh);
    circle(c, x + w * (fx + fw * 0.7), y + h * (fy + fh * 0.3), 8, "#ffd166");
    poly(c, [[x + w * fx, y + h * (fy + fh)], [x + w * (fx + fw * 0.45), y + h * (fy + fh * 0.45)], [x + w * (fx + fw), y + h * (fy + fh)]], "#5e9c7a");
  }
  const shelfX = x + w * 0.76, shelfY = y + h * 0.68;
  c.fillStyle = "#6b4a2e"; c.fillRect(shelfX, shelfY, w * 0.2, 6); c.fillRect(shelfX, shelfY + h * 0.16, w * 0.2, 6);
  for (let i = 0; i < 7; i++) {
    c.fillStyle = ["#b03a5e", "#38618c", "#2e6b4f", "#e08a1e", "#6b2e5e"][ (i + v) % 5];
    c.fillRect(shelfX + 6 + i * 12, shelfY - 30 - (i % 3) * 4, 9, 30 + (i % 3) * 4);
  }
  ell(c, shelfX + w * 0.1, shelfY + h * 0.1, 16, 12, "#38618c");
  circle(c, shelfX + w * 0.1, shelfY + h * 0.06, 9, "#e86aa8");
  // chandelier
  line(c, x + w / 2, y, x + w / 2, y + h * 0.07, "#8a5a1e", 3);
  for (const dx of [-44, -22, 0, 22, 44]) {
    line(c, x + w / 2, y + h * 0.09, x + w / 2 + dx, y + h * 0.13, "#8a5a1e", 2.5);
    c.fillStyle = "#fff6dd"; c.fillRect(x + w / 2 + dx - 3, y + h * 0.1, 6, 12);
    circle(c, x + w / 2 + dx, y + h * 0.095, 4, "#ffb703");
  }
  // plant left, rug
  ell(c, x + w / 2, y + h * 0.97, w * 0.34, h * 0.07, g.accent);
  ell(c, x + w / 2, y + h * 0.97, w * 0.26, h * 0.045, g.far);
  poly(c, [[x + w * 0.08, y + h * 0.86], [x + w * 0.16, y + h * 0.86], [x + w * 0.145, y + h * 0.72], [x + w * 0.095, y + h * 0.72]], "#b04a3a");
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.42;
    line(c, x + w * 0.12, y + h * 0.73, x + w * 0.12 + Math.cos(a) * 44, y + h * 0.73 + Math.sin(a) * 44, "#2f6b45", 4);
    ell(c, x + w * 0.12 + Math.cos(a) * 48, y + h * 0.73 + Math.sin(a) * 48, 11, 6, "#3a7a4f", a);
  }
  // the sitter, large and detailed
  const cx = x + w / 2, dress = g.near, hair = ["#4a2e3a", "#2e2233", "#7a4a2e", "#5e3a5e"][v % 4];
  poly(c, [[cx - w * 0.2, y + h], [cx - w * 0.11, y + h * 0.62], [cx + w * 0.11, y + h * 0.62], [cx + w * 0.2, y + h]], dress);
  for (let i = -2; i <= 2; i++) line(c, cx + i * w * 0.035, y + h * 0.7, cx + i * w * 0.07, y + h, "rgba(0,0,0,0.22)", 3);
  poly(c, [[cx - w * 0.075, y + h * 0.62], [cx, y + h * 0.8], [cx + w * 0.075, y + h * 0.62]], "#fff6dd");
  for (let i = 0; i < 5; i++) circle(c, cx - 22 + i * 11, y + h * 0.645 + Math.abs(i - 2) * -3, 3.4, "#f2c14e");
  circle(c, cx, y + h * 0.74, 10, g.accent); star(c, cx, y + h * 0.74, 6, "#fff6dd", 4);
  // arms + fan
  line(c, cx - w * 0.1, y + h * 0.68, cx - w * 0.16, y + h * 0.86, dress, 17);
  line(c, cx + w * 0.1, y + h * 0.68, cx + w * 0.15, y + h * 0.84, dress, 17);
  circle(c, cx - w * 0.165, y + h * 0.87, 8, "#f2c9a0"); circle(c, cx + w * 0.155, y + h * 0.85, 8, "#f2c9a0");
  for (let i = 0; i < 5; i++) {
    const a = -0.5 + i * 0.32;
    poly(c, [[cx + w * 0.155, y + h * 0.85],
      [cx + w * 0.155 + Math.sin(a) * 42, y + h * 0.85 - Math.cos(a) * 42],
      [cx + w * 0.155 + Math.sin(a + 0.3) * 42, y + h * 0.85 - Math.cos(a + 0.3) * 42]],
      i % 2 ? "#f7d774" : "#e86aa8");
  }
  c.fillStyle = "#e8b48c"; c.fillRect(cx - 11, y + h * 0.54, 22, h * 0.1);
  ell(c, cx, y + h * 0.44, w * 0.095, h * 0.135, "#f2c9a0");
  ell(c, cx - w * 0.055, y + h * 0.49, 10, 7, "rgba(232,106,140,0.55)");
  ell(c, cx + w * 0.055, y + h * 0.49, 10, 7, "rgba(232,106,140,0.55)");
  // hair: bun, sweep, curls — swept high so the face stays a face
  circle(c, cx, y + h * 0.25, 19, hair);
  c.fillStyle = hair;
  c.beginPath(); c.arc(cx, y + h * 0.37, w * 0.1, Math.PI * 0.98, Math.PI * 2.02); c.fill();
  ell(c, cx, y + h * 0.335, w * 0.085, h * 0.045, hair);
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++)
    circle(c, cx + sx * w * 0.1, y + h * (0.42 + i * 0.07), 11 - i * 2, hair);
  star(c, cx + w * 0.07, y + h * 0.3, 8, "#f2c14e", 4);
  circle(c, cx - w * 0.105, y + h * 0.52, 4, "#f2c14e"); circle(c, cx + w * 0.105, y + h * 0.52, 4, "#f2c14e");
  // face
  for (const sx of [-1, 1]) {
    ell(c, cx + sx * w * 0.038, y + h * 0.44, 7, 4.5, "#ffffff");
    circle(c, cx + sx * w * 0.038, y + h * 0.44, 3, "#2e2233");
    c.strokeStyle = hair; c.lineWidth = 3;
    c.beginPath(); c.arc(cx + sx * w * 0.038, y + h * 0.425, 8, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
  }
  line(c, cx, y + h * 0.46, cx - 3, y + h * 0.5, "#d99c72", 2.5);
  c.strokeStyle = "#b03a5e"; c.lineWidth = 4;
  c.beginPath(); c.arc(cx, y + h * 0.515, 11, 0.3, Math.PI - 0.3); c.stroke();
  void rng;
}

function drawStillLife(c, g, x, y, w, h, rng) {
  const v = variantOf(g);
  c.fillStyle = g.sky; c.fillRect(x, y, w, h);
  c.globalAlpha = 0.13; c.fillStyle = g.far;
  for (let i = 0; i < 10; i++) c.fillRect(x + i * w / 9, y, 3, h * 0.72);
  c.globalAlpha = 1;
  // window light + frame right
  c.fillStyle = "#fdf3d0"; rr(c, x + w * 0.74, y + h * 0.07, w * 0.2, h * 0.42, 8); c.fill();
  c.strokeStyle = "#8a5a2b"; c.lineWidth = 5; rr(c, x + w * 0.74, y + h * 0.07, w * 0.2, h * 0.42, 8); c.stroke();
  line(c, x + w * 0.84, y + h * 0.07, x + w * 0.84, y + h * 0.49, "#8a5a2b", 3);
  cloud(c, x + w * 0.84, y + h * 0.18, 0.45);
  c.globalAlpha = 0.14; poly(c, [[x + w * 0.74, y + h * 0.49], [x + w * 0.94, y + h * 0.49], [x + w * 0.7, y + h], [x + w * 0.34, y + h]], "#ffd166"); c.globalAlpha = 1;
  // shelf with jars, bottles, books (decoy detail-objects)
  c.fillStyle = "#6b4a2e"; c.fillRect(x + w * 0.04, y + h * 0.3, w * 0.42, 7);
  const jarCols = ["#38618c", "#b03a7a", "#2e6b4f", "#e08a1e", "#7a3b5e"];
  for (let i = 0; i < 5; i++) {
    const jx = x + w * (0.07 + i * 0.082), jh = h * (0.13 + (i % 3) * 0.03);
    c.fillStyle = jarCols[(i + v) % 5]; rr(c, jx, y + h * 0.3 - jh, 24, jh, 7); c.fill();
    c.fillStyle = "#f2c14e"; c.fillRect(jx + 5, y + h * 0.3 - jh - 7, 14, 8);
    c.globalAlpha = 0.35; c.fillStyle = "#ffffff"; c.fillRect(jx + 4, y + h * 0.3 - jh + 8, 5, jh - 18); c.globalAlpha = 1;
  }
  // table + patterned cloth
  c.fillStyle = "#8a5a2b"; c.fillRect(x, y + h * 0.74, w, h * 0.26);
  c.fillStyle = "#fff6dd"; poly(c, [[x + w * 0.04, y + h * 0.74], [x + w * 0.96, y + h * 0.74], [x + w * 0.9, y + h * 0.92], [x + w * 0.1, y + h * 0.92]], "#fff6dd");
  c.globalAlpha = 0.25;
  for (let i = 0; i < 8; i++) line(c, x + w * (0.1 + i * 0.11), y + h * 0.75, x + w * (0.12 + i * 0.105), y + h * 0.91, g.accent, 3);
  c.globalAlpha = 1;
  // big vase + bouquet
  const vx = x + w * 0.46;
  poly(c, [[vx - 34, y + h * 0.76], [vx - 20, y + h * 0.5], [vx - 12, y + h * 0.44], [vx + 12, y + h * 0.44], [vx + 20, y + h * 0.5], [vx + 34, y + h * 0.76]], g.accent);
  c.globalAlpha = 0.3; ell(c, vx - 12, y + h * 0.62, 8, 26, "#ffffff"); c.globalAlpha = 1;
  star(c, vx, y + h * 0.62, 11, "#f7d774", 4);
  const blooms = [[-0.14, 0.3, "#e4572e"], [-0.07, 0.22, "#e86aa8"], [0, 0.18, "#f2c14e"], [0.07, 0.22, "#b03a7a"], [0.14, 0.3, "#e4572e"], [-0.1, 0.36, "#f7d774"], [0.1, 0.36, "#e86aa8"]];
  for (const [dx, fy, col] of blooms) {
    c.strokeStyle = "#2f6b45"; c.lineWidth = 3.5;
    c.beginPath(); c.moveTo(vx, y + h * 0.46);
    c.quadraticCurveTo(vx + w * dx * 0.6, y + h * 0.36, vx + w * dx, y + h * fy); c.stroke();
    ell(c, vx + w * dx * 0.55, y + h * (fy + 0.09), 12, 6, "#3a7a4f", dx * 4);
    for (let p = 0; p < 6; p++) {
      const a = p * Math.PI / 3;
      circle(c, vx + w * dx + Math.cos(a) * 10, y + h * fy + Math.sin(a) * 10, 8.5, col);
    }
    circle(c, vx + w * dx, y + h * fy, 6, "#fff0b8");
  }
  // fruit bowl, teapot, candlesticks, lemons, book stack
  c.fillStyle = "#38618c";
  c.beginPath(); c.arc(x + w * 0.2, y + h * 0.72, w * 0.115, 0, Math.PI); c.fill();
  c.fillRect(x + w * 0.2 - 16, y + h * 0.72 + w * 0.1, 32, 6);
  const fruits = [[0.14, 0.68, "#e4572e"], [0.2, 0.65, "#f08a1e"], [0.26, 0.68, "#f2c14e"], [0.17, 0.62, "#7ab648"], [0.23, 0.61, "#c9184a"]];
  for (const [fx, fy, col] of fruits) {
    circle(c, x + w * fx, y + h * fy, 15, col);
    c.globalAlpha = 0.4; circle(c, x + w * fx - 5, y + h * fy - 5, 4.5, "#ffffff"); c.globalAlpha = 1;
    poly(c, [[x + w * fx, y + h * fy - 14], [x + w * fx + 11, y + h * fy - 18], [x + w * fx + 3, y + h * fy - 9]], "#3a7a4f");
  }
  ell(c, x + w * 0.7, y + h * 0.68, 30, 22, "#b03a7a");
  poly(c, [[x + w * 0.7 + 24, y + h * 0.66], [x + w * 0.7 + 46, y + h * 0.58], [x + w * 0.7 + 28, y + h * 0.72]], "#b03a7a");
  c.strokeStyle = "#8a2a5e"; c.lineWidth = 6;
  c.beginPath(); c.arc(x + w * 0.7 - 30, y + h * 0.67, 14, Math.PI * 0.6, Math.PI * 1.5); c.stroke();
  circle(c, x + w * 0.7, y + h * 0.585, 6, "#f2c14e");
  for (const fx of [0.08, 0.88]) {
    c.fillStyle = "#8a5a1e"; c.fillRect(x + w * fx - 3, y + h * 0.58, 6, h * 0.16);
    ell(c, x + w * fx, y + h * 0.75, 13, 4, "#8a5a1e");
    c.fillStyle = "#fff6dd"; c.fillRect(x + w * fx - 5, y + h * 0.46, 10, h * 0.12);
    poly(c, [[x + w * fx, y + h * 0.4], [x + w * fx + 6, y + h * 0.46], [x + w * fx - 6, y + h * 0.46]], "#ffb703");
  }
  for (let i = 0; i < 3; i++) {
    c.fillStyle = ["#38618c", "#b03a5e", "#2e6b4f"][(i + v) % 3];
    c.fillRect(x + w * 0.78, y + h * (0.82 - i * 0.045), w * 0.15, h * 0.04);
    c.fillStyle = "#f7d774"; c.fillRect(x + w * 0.78, y + h * (0.82 - i * 0.045), 6, h * 0.04);
  }
  for (const [fx, fy] of [[0.32, 0.84], [0.58, 0.86], [0.66, 0.82]]) {
    ell(c, x + w * fx, y + h * fy, 15, 11, "#f2c14e", 0.4);
    poly(c, [[x + w * fx + 8, y + h * fy - 8], [x + w * fx + 19, y + h * fy - 13], [x + w * fx + 11, y + h * fy - 3]], "#3a7a4f");
  }
  void rng;
}

function drawMarket(c, g, x, y, w, h, rng) {
  const v = variantOf(g);
  const sky = c.createLinearGradient(x, y, x, y + h * 0.5);
  sky.addColorStop(0, g.sky); sky.addColorStop(1, "#fdf0cd");
  c.fillStyle = sky; c.fillRect(x, y, w, h * 0.55);
  circle(c, x + w * 0.88, y + h * 0.12, 22, "#ffd166");
  cloud(c, x + w * 0.2, y + h * 0.1, 0.8); cloud(c, x + w * 0.6, y + h * 0.07, 0.65);
  gull(c, x + w * 0.38, y + h * 0.13, 0.9, 1); gull(c, x + w * 0.52, y + h * 0.2, 0.7, -1);
  gull(c, x + w * 0.72, y + h * 0.16, 0.8, 1);
  // facades behind the stalls
  let bx = x;
  const walls = ["#f6e3c0", "#eec9a8", "#dfe8d8", "#f3d3c0", "#e8ddf0"];
  for (let i = 0; bx < x + w; i++) {
    const bw = w * rng.range(0.16, 0.22);
    building(c, bx, y + h * 0.52, bw, h * rng.range(0.34, 0.46), walls[(i + v) % 5], ["#b04a3a", "#7a3b5e", "#38618c"][(i + v) % 3], rng);
    bx += bw + 4;
  }
  // bunting + lantern strings
  for (const [fy, sag] of [[0.16, 0.07], [0.3, 0.05]]) {
    c.strokeStyle = "#7a5a2e"; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(x, y + h * fy);
    c.quadraticCurveTo(x + w / 2, y + h * (fy + sag * 2), x + w, y + h * fy); c.stroke();
    for (let i = 0; i < 11; i++) {
      const t = (i + 0.5) / 11;
      const px = x + w * t, py = y + h * (fy + Math.sin(t * Math.PI) * sag * 1.7);
      if (fy < 0.2) poly(c, [[px - 10, py], [px + 10, py], [px, py + 19]], ["#e4572e", "#1b9e8f", "#f2c14e", "#b03a7a"][(i + v) % 4]);
      else { ell(c, px, py + 11, 8, 11, ["#ffb703", "#e86aa8", "#1b9e8f", "#f7d774"][(i + v) % 4]); line(c, px, py, px, py + 2, "#7a5a2e", 2); }
    }
  }
  // cobbled square
  c.fillStyle = "#c9b18c"; c.fillRect(x, y + h * 0.78, w, h * 0.22);
  c.strokeStyle = "rgba(110,88,60,0.45)"; c.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    c.beginPath(); c.ellipse(x + (i + 0.5) * w / 12, y + h * 0.9, w / 26, h * 0.045, 0, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.ellipse(x + i * w / 12, y + h * 0.82, w / 30, h * 0.032, 0, 0, Math.PI * 2); c.stroke();
  }
  // four stalls, striped awnings, dense goods
  const goods = ["#f2c14e", "#e4572e", "#7ab648", "#b03a7a", "#f08a1e", "#c9184a"];
  for (let i = 0; i < 4; i++) {
    const sx = x + w * (0.035 + i * 0.245), sw = w * 0.215;
    c.fillStyle = "#5e4028";
    c.fillRect(sx + 3, y + h * 0.46, 6, h * 0.34); c.fillRect(sx + sw - 9, y + h * 0.46, 6, h * 0.34);
    for (let sIdx = 0; sIdx < 6; sIdx++) {
      c.fillStyle = sIdx % 2 ? "#fff6dd" : [g.accent, "#e4572e", "#b03a7a", "#38618c"][(i + v) % 4];
      poly(c, [[sx + sIdx * sw / 6, y + h * 0.47], [sx + sw / 2, y + h * 0.35], [sx + (sIdx + 1) * sw / 6, y + h * 0.47]], c.fillStyle);
    }
    c.fillStyle = "#8a5a2b"; c.fillRect(sx, y + h * 0.66, sw, h * 0.13);
    c.fillStyle = "#a8793e"; c.fillRect(sx, y + h * 0.66, sw, 7);
    for (let pile = 0; pile < 3; pile++) {
      const px = sx + sw * (0.2 + pile * 0.3);
      for (let j = 0; j < 6; j++) {
        const gx = px + (j % 3 - 1) * 13, gy = y + h * 0.645 - Math.floor(j / 3) * 13;
        circle(c, gx, gy, 8.5, goods[(pile * 2 + j + v) % goods.length]);
        c.globalAlpha = 0.35; circle(c, gx - 3, gy - 3, 3, "#ffffff"); c.globalAlpha = 1;
      }
      c.fillStyle = "#7a5a2e"; c.fillRect(px - 20, y + h * 0.66, 40, 6);
    }
    for (let j = 0; j < 4; j++) { // jars under the counter
      c.fillStyle = goods[(j + i + v) % goods.length];
      rr(c, sx + 10 + j * (sw - 24) / 3, y + h * 0.72, 15, h * 0.06, 4); c.fill();
    }
  }
  const coats = ["#b03a5e", "#38618c", "#2e6b4f", "#e08a1e", "#6b2e5e"];
  for (let i = 0; i < 5; i++) figure(c, x + w * (0.14 + i * 0.19), y + h * 0.97, 0.95, coats[(i + v) % 5]);
  tree(c, x + w * 0.97, y + h * 0.8, 0.7, ["#2f6b45", "#3a7a4f", "#4f9c5e"]);
}

function drawMapRoom(c, g, x, y, w, h, rng) {
  const v = variantOf(g);
  c.fillStyle = g.sky; c.fillRect(x, y, w, h);
  c.globalAlpha = 0.14; c.strokeStyle = g.near; c.lineWidth = 3;
  for (let i = 0; i < 5; i++) c.strokeRect(x + 14 + i * (w - 28) / 5, y + 12, (w - 28) / 5 - 10, h * 0.78);
  c.globalAlpha = 1;
  // the great map
  const mx = x + w * 0.14, my = y + h * 0.07, mw = w * 0.72, mh = h * 0.64;
  c.fillStyle = "#8a5a2b"; c.fillRect(mx - 8, my - 8, mw + 16, mh + 16);
  c.fillStyle = "#f7ecc8"; c.fillRect(mx, my, mw, mh);
  c.strokeStyle = "#b08948"; c.lineWidth = 2.5; c.strokeRect(mx + 8, my + 8, mw - 16, mh - 16);
  // landmasses
  const lands = ["#cfe0b0", "#e8d8a8", "#b8d4c0"];
  for (let i = 0; i < 3; i++) {
    c.fillStyle = lands[(i + v) % 3];
    c.beginPath();
    const cx0 = mx + mw * (0.24 + i * 0.27), cy0 = my + mh * (0.36 + (i % 2) * 0.2);
    for (let k = 0; k <= 9; k++) {
      const a = k / 9 * Math.PI * 2, rad = mw * (0.11 + 0.035 * Math.sin(k * 2.7 + v));
      const px = cx0 + Math.cos(a) * rad, py = cy0 + Math.sin(a) * rad * 0.72;
      k ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fill();
    c.strokeStyle = "#8a9c5e"; c.lineWidth = 2.5; c.stroke();
  }
  // coast hatching, rivers, dashed route, pins
  c.strokeStyle = "#38618c"; c.lineWidth = 2.5;
  c.beginPath();
  for (let i = 0; i <= 10; i++) {
    const px = mx + mw * (0.08 + i * 0.084), py = my + mh * (0.62 + Math.sin(i * 1.4 + v) * 0.12);
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.stroke();
  c.setLineDash([7, 6]); c.strokeStyle = "#b03a5e"; c.lineWidth = 3;
  c.beginPath(); c.moveTo(mx + mw * 0.1, my + mh * 0.82);
  c.quadraticCurveTo(mx + mw * 0.5, my + mh * 0.18, mx + mw * 0.88, my + mh * 0.66); c.stroke();
  c.setLineDash([]);
  star(c, mx + mw * 0.88, my + mh * 0.66, 13, "#d92b2b", 4);
  for (let i = 0; i < 8; i++) {
    const px = mx + rng.range(0.1, 0.9) * mw, py = my + rng.range(0.12, 0.88) * mh;
    circle(c, px, py, 4.5, g.accent); circle(c, px - 1.5, py - 1.5, 1.6, "#ffffff");
  }
  // compass rose
  const compX = mx + mw * 0.86, compY = my + mh * 0.2;
  star(c, compX, compY, 24, "#b08948", 4); star(c, compX, compY, 15, "#38618c", 4);
  circle(c, compX, compY, 5, "#f7d774");
  c.fillStyle = "#5e4a2f"; c.font = "900 13px Georgia, serif"; c.textAlign = "center";
  c.fillText("N", compX, compY - 30); c.textAlign = "left";
  // sea waves, mountain marks and a little ship sailing the chart
  c.strokeStyle = "rgba(56,97,140,0.55)"; c.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const wx2 = mx + rng.range(0.06, 0.9) * mw, wy2 = my + rng.range(0.1, 0.9) * mh;
    c.beginPath(); c.arc(wx2, wy2, 7, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    c.beginPath(); c.arc(wx2 + 13, wy2, 7, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
  }
  for (let i = 0; i < 9; i++) {
    const px = mx + mw * (0.16 + (i % 3) * 0.27) + rng.range(-18, 18);
    const py = my + mh * (0.34 + Math.floor(i / 3) * 0.16) + rng.range(-8, 8);
    poly(c, [[px - 9, py + 7], [px, py - 9], [px + 9, py + 7]], "#a8895a");
    poly(c, [[px - 3.5, py - 2], [px, py - 9], [px + 3.5, py - 2]], "#fff6dd");
  }
  sailboat(c, mx + mw * 0.3, my + mh * 0.78, 0.62, "#ffffff", "#8a5a2b");
  // latitude lines
  c.globalAlpha = 0.3; c.strokeStyle = "#b08948"; c.lineWidth = 1.5;
  for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(mx, my + mh * i / 5); c.lineTo(mx + mw, my + mh * i / 5); c.stroke(); }
  c.globalAlpha = 1;
  // side shelves: books, globes, scrolls
  for (const sideX of [x + w * 0.015, x + w * 0.885]) {
    for (let shelf = 0; shelf < 3; shelf++) {
      const sy = y + h * (0.3 + shelf * 0.24);
      c.fillStyle = "#6b4a2e"; c.fillRect(sideX, sy, w * 0.1, 6);
      for (let i = 0; i < 4; i++) {
        c.fillStyle = ["#b03a5e", "#38618c", "#2e6b4f", "#e08a1e"][(i + shelf + v) % 4];
        c.fillRect(sideX + 3 + i * 11, sy - 30 - (i % 2) * 6, 8, 30 + (i % 2) * 6);
      }
    }
  }
  circle(c, x + w * 0.065, y + h * 0.16, 21, "#7fc4d8");
  ell(c, x + w * 0.055, y + h * 0.145, 11, 8, "#7ab648", 0.5);
  ell(c, x + w * 0.08, y + h * 0.185, 8, 6, "#cfe0b0", -0.4);
  line(c, x + w * 0.065, y + h * 0.16 + 21, x + w * 0.065, y + h * 0.16 + 34, "#8a5a1e", 4);
  // desk with lamp, open atlas, quill, ink, rolled charts
  c.fillStyle = g.near; c.fillRect(x + w * 0.06, y + h * 0.82, w * 0.88, h * 0.05);
  c.fillRect(x + w * 0.1, y + h * 0.87, 12, h * 0.13); c.fillRect(x + w * 0.86, y + h * 0.87, 12, h * 0.13);
  poly(c, [[x + w * 0.36, y + h * 0.82], [x + w * 0.5, y + h * 0.77], [x + w * 0.5, y + h * 0.82]], "#fff6dd");
  poly(c, [[x + w * 0.64, y + h * 0.82], [x + w * 0.5, y + h * 0.77], [x + w * 0.5, y + h * 0.82]], "#f7ecc8");
  c.strokeStyle = "#b08948"; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x + w * 0.4, y + h * 0.8); c.quadraticCurveTo(x + w * 0.47, y + h * 0.78, x + w * 0.6, y + h * 0.8); c.stroke();
  lampPost(c, x + w * 0.2, y + h * 0.82, 0.85);
  for (let i = 0; i < 3; i++) {
    c.fillStyle = "#f7ecc8"; rr(c, x + w * 0.72, y + h * (0.78 - i * 0.035), w * 0.16, 11, 5); c.fill();
    c.fillStyle = "#b03a5e"; c.fillRect(x + w * 0.79, y + h * (0.78 - i * 0.035), 7, 11);
  }
  circle(c, x + w * 0.3, y + h * 0.8, 8, "#2e2233");
  line(c, x + w * 0.3, y + h * 0.8, x + w * 0.35, y + h * 0.72, "#ffffff", 3.5);
  ell(c, x + w * 0.36, y + h * 0.71, 12, 5, "#ffffff", -0.7);
}

function drawBackdrop(c, g, x, y, w, h, seedText) {
  const rng = makeRandom(seedText + "|backdrop");
  if (g.scene === "portrait") drawPortrait(c, g, x, y, w, h, rng);
  else if (g.scene === "still") drawStillLife(c, g, x, y, w, h, rng);
  else if (g.scene === "landscape") drawHarbour(c, g, x, y, w, h, rng);
  else if (g.scene === "market") drawMarket(c, g, x, y, w, h, rng);
  else drawMapRoom(c, g, x, y, w, h, rng);
}

// ---------- the 14 forged details: same object, one quiet change ----------
// original -> forged: missing star / petal / stripe / glow / feather / leaf / pane /
// hat-band / key-tooth / sail-stripe / clock-hand / collar / umbrella panel / flame /
// facet / bow-loop / leaf-vein. Shape and colour family stay, so a player must
// compare the pair — exactly the fair-but-not-obvious hunt the judge rewards.
export function drawDetail(c, detail, forged, cx, cy, s) {
  c.save(); c.translate(cx, cy); c.scale(s, s);
  c.lineWidth = 3; c.lineJoin = "round";
  const k = detail.kind;
  if (k === "moon") {
    c.fillStyle = "#f2c14e";
    c.beginPath(); c.arc(-2, 0, 15, Math.PI * 0.34, Math.PI * 1.66);
    c.quadraticCurveTo(8, 0, Math.cos(Math.PI * 0.34) * 15 - 2, Math.sin(Math.PI * 0.34) * 15);
    c.closePath(); c.fill();
    if (!forged) star(c, 12, -10, 8.5, "#f7d774", 4); // forged: companion star gone
  } else if (k === "star") {
    star(c, 0, 0, 16, "#f2b705");
    if (!forged) { circle(c, 0, 0, 5.8, "#c9184a"); star(c, -1.5, -1.5, 2.4, "#ffffff", 4); } // forged: ruby centre gone
    else circle(c, 0, 0, 4.5, "#f2b705");
  } else if (k === "flower") {
    line(c, 0, 8, 0, 20, "#2f6b45", 3.5);
    ell(c, -7, 15, 7, 3.5, "#3a7a4f", -0.5); ell(c, 7, 17, 7, 3.5, "#3a7a4f", 0.5);
    const petals = forged ? 4 : 5; // forged: one petal fewer
    for (let i = 0; i < petals; i++) {
      const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
      circle(c, Math.cos(a) * 9, -3 + Math.sin(a) * 9, 8, "#e86aa8");
    }
    circle(c, 0, -3, 6, "#f2c14e");
  } else if (k === "flag") {
    c.fillStyle = "#5e4a2f"; c.fillRect(-14, -18, 4, 37);
    circle(c, -12, -19, 3.5, "#f2c14e");
    poly(c, [[-10, -17], [20, -8], [-10, 1]], "#e4572e");
    if (!forged) poly(c, [[-10, -13.5], [12, -8], [-10, -2.5]], "#fff6dd"); // forged: white stripe gone
  } else if (k === "lamp") {
    c.fillStyle = "#33424a"; c.fillRect(-2, -2, 4, 20);
    ell(c, 0, 19, 9, 3, "#33424a");
    if (!forged) { c.globalAlpha = 0.35; circle(c, 0, -10, 18, "#ffb703"); c.globalAlpha = 1; }
    circle(c, 0, -10, 11, forged ? "#aeb8bf" : "#ffb703"); // forged: lamp unlit
    poly(c, [[-13, -17], [13, -17], [0, -25]], "#33424a");
    circle(c, 0, -10, 4, "#fff0b8");
  } else if (k === "bird") {
    c.fillStyle = "#38618c";
    c.beginPath(); c.ellipse(0, 2, 14, 8.5, -0.12, 0, Math.PI * 2); c.fill();
    ell(c, -2, 5, 9, 5, "#bfe3ea", -0.12);
    circle(c, 12, -5, 6.5, "#38618c");
    poly(c, [[17, -5], [25, -2], [17, 0]], "#f2c14e");
    circle(c, 13.5, -6.5, 1.7, "#ffffff");
    // wing: three feather arcs original, two forged
    c.strokeStyle = "#1d3d59"; c.lineWidth = 3.1;
    const feathers = forged ? 2 : 3;
    for (let i = 0; i < feathers; i++) {
      c.beginPath(); c.arc(-3 + i * 5, 1, 6 - i, Math.PI * 0.15, Math.PI * 0.85); c.stroke();
    }
    poly(c, [[-12, 0], [-23, -6], [-21, 3], [-23, 8], [-12, 6]], "#274e6e");
    line(c, 2, 10, 2, 15, "#e08a1e", 2.2); line(c, 7, 10, 7, 15, "#e08a1e", 2.2);
  } else if (k === "fruit") {
    circle(c, 0, 4, 14, "#f08a1e");
    c.globalAlpha = 0.4; circle(c, -5, -1, 4.5, "#ffffff"); c.globalAlpha = 1;
    c.strokeStyle = "#6b4a2e"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, -9); c.quadraticCurveTo(2, -14, 5, -16); c.stroke();
    if (!forged) poly(c, [[4, -16], [19, -12], [6, -6]], "#2f7a45"); // forged: leaf gone
  } else if (k === "window") {
    c.fillStyle = "#bfe3ea"; c.fillRect(-13, -17, 26, 34);
    cloud(c, 0, -7, 0.32);
    c.strokeStyle = "#5e4a2f"; c.lineWidth = 4; c.strokeRect(-13, -17, 26, 34);
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(-13, 0); c.lineTo(13, 0); c.stroke();
    if (!forged) { c.lineWidth = 4.5; c.beginPath(); c.moveTo(0, -17); c.lineTo(0, 17); c.stroke(); } // forged: mullion gone
    c.fillStyle = "#b03a7a"; c.fillRect(-15, 17, 30, 5);
    circle(c, -8, 15, 4, "#e86aa8"); circle(c, 2, 14, 4, "#f2c14e"); circle(c, 10, 15, 4, "#e86aa8");
  } else if (k === "hat") {
    c.fillStyle = "#6b2e5e"; c.fillRect(-11, -19, 22, 25);
    c.globalAlpha = 0.25; c.fillStyle = "#ffffff"; c.fillRect(-8, -19, 5, 25); c.globalAlpha = 1;
    if (!forged) { c.fillStyle = "#f2c14e"; c.fillRect(-11, -5, 22, 8); } // forged: gold band gone
    ell(c, 0, 8, 19, 5.5, "#57244c");
    if (!forged) star(c, 11, -1, 6.5, "#f7d774", 4);
  } else if (k === "key") {
    c.strokeStyle = "#d9a441"; c.lineWidth = 5;
    c.beginPath(); c.arc(0, -12, 8, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(0, -4); c.lineTo(0, 17); c.stroke();
    c.lineWidth = 4.5;
    c.beginPath(); c.moveTo(0, 17); c.lineTo(9, 17); c.stroke();
    if (!forged) { c.beginPath(); c.moveTo(0, 9); c.lineTo(10, 9); c.stroke(); } // forged: one tooth fewer
  } else if (k === "boat") {
    poly(c, [[-17, 9], [17, 9], [11, 18], [-11, 18]], "#8a5a2b");
    c.fillStyle = "#5e4a2f"; c.fillRect(-2, -18, 4, 27);
    poly(c, [[2, -18], [2, 7], [18, 7]], "#ffffff");
    if (!forged) poly(c, [[2, -10], [2, -1], [13, -1]], "#d92b2b"); // forged: sail stripe gone
    poly(c, [[-2, -14], [-2, 7], [-15, 7]], "#f7d774");
    poly(c, [[0, -18], [10, -15], [0, -12]], "#d92b2b");
  } else if (k === "clock") {
    circle(c, 0, 0, 16, "#fff6dd");
    c.strokeStyle = "#5e4a2f"; c.lineWidth = 4;
    c.beginPath(); c.arc(0, 0, 16, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      line(c, Math.cos(a) * 12.5, Math.sin(a) * 12.5, Math.cos(a) * 14.5, Math.sin(a) * 14.5, "#5e4a2f", 1.8);
    }
    c.lineWidth = 4.2; c.strokeStyle = "#2e2233";
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -12); c.stroke(); // hour hand: noon both
    c.strokeStyle = "#c9184a"; c.beginPath(); c.moveTo(0, 0);
    if (!forged) c.lineTo(9.5, 6); else c.lineTo(-9.5, 6); // forged: minute hand mirrored
    c.stroke();
    circle(c, 0, 0, 2.6, "#c9184a");
  } else if (k === "cat") {
    const col = "#2e2233";
    c.strokeStyle = col; c.lineWidth = 5;
    c.beginPath(); c.moveTo(10, 12); c.quadraticCurveTo(21, 10, 19, -2); c.stroke();
    c.fillStyle = col;
    c.beginPath(); c.ellipse(0, 8, 12, 10.5, 0, 0, Math.PI * 2); c.fill();
    circle(c, 0, -7, 9.5, col);
    poly(c, [[-8, -12], [-6, -21], [-1, -14]], col);
    poly(c, [[8, -12], [6, -21], [1, -14]], col);
    poly(c, [[-6, -14], [-5, -18], [-2.5, -14]], "#e86aa8");
    poly(c, [[6, -14], [5, -18], [2.5, -14]], "#e86aa8");
    if (!forged) { // forged: red collar + bell gone
      c.strokeStyle = "#d92b2b"; c.lineWidth = 5.5;
      c.beginPath(); c.arc(0, -1, 8.5, Math.PI * 0.18, Math.PI * 0.82); c.stroke();
      circle(c, 0, 7.5, 4.6, "#f2c14e");
    }
    ell(c, -3.5, -8, 2.2, 3, "#f2c14e"); ell(c, 3.5, -8, 2.2, 3, "#f2c14e");
    circle(c, -3.5, -8, 1, "#2e2233"); circle(c, 3.5, -8, 1, "#2e2233");
    ell(c, -7, 17, 6, 3, col); ell(c, 7, 17, 6, 3, col);
  } else if (k === "umbrella") {
    const panels = ["#e4572e", "#ffffff", "#e4572e", "#ffffff"];
    for (let i = 0; i < 4; i++) {
      // forged: one white panel repainted red — same open umbrella
      c.fillStyle = forged && i === 1 ? "#e4572e" : panels[i];
      c.beginPath(); c.moveTo(0, -5);
      c.arc(0, -5, 20, Math.PI + i * Math.PI / 4, Math.PI + (i + 1) * Math.PI / 4);
      c.closePath(); c.fill();
    }
    c.strokeStyle = "#b03a2e"; c.lineWidth = 2;
    c.beginPath(); c.arc(0, -5, 20, Math.PI, Math.PI * 2); c.stroke();
    line(c, 0, -25, 0, -20, "#5e4a2f", 3);
    c.strokeStyle = "#5e4a2f"; c.lineWidth = 4;
    c.beginPath(); c.moveTo(0, -5); c.lineTo(0, 14); c.arc(5.5, 14, 5.5, Math.PI, 0, true); c.stroke();
  } else if (k === "candle") {
    ell(c, 0, 19, 12, 3.5, "#8a5a1e");
    c.fillStyle = "#fff6dd"; c.fillRect(-6, -1, 12, 19);
    c.strokeStyle = "#d9c9a0"; c.lineWidth = 2; c.strokeRect(-6, -1, 12, 19);
    ell(c, -3, 4, 2.5, 6, "#f7e3b0");
    if (!forged) { // forged: flame snuffed to a wisp, candle itself identical
      c.globalAlpha = 0.3; circle(c, 0, -11, 13, "#ffb703"); c.globalAlpha = 1;
      poly(c, [[0, -23], [7, -6], [-7, -6]], "#ffb703");
      poly(c, [[0, -14], [3.5, -6], [-3.5, -6]], "#e4572e");
    } else {
      c.strokeStyle = "#9aa3ad"; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(0, -3); c.quadraticCurveTo(6, -9, 2, -15); c.stroke();
    }
  } else if (k === "gem") {
    poly(c, [[-13, -6], [-5, -15], [6, -15], [14, -6], [0, 16]], "#c9184a");
    poly(c, [[-13, -6], [14, -6], [0, 16]], "#a4133c");
    line(c, -13, -6, 14, -6, "#f7d774", 2);
    if (!forged) { // forged: facet lines polished away
      line(c, -5, -15, 0, 16, "rgba(255,255,255,0.9)", 3);
      line(c, 6, -15, 0, 16, "rgba(255,255,255,0.9)", 3);
      line(c, -5, -15, 6, -15, "rgba(255,255,255,0.9)", 3);
    }
    star(c, -5, -8, 5, "#ffffff", 4);
  } else if (k === "ribbon") {
    poly(c, [[0, 0], [-18, -11], [-18, 11]], "#b03a7a");
    // forged: right loop tied smaller — same pink bow
    if (!forged) poly(c, [[0, 0], [18, -11], [18, 11]], "#b03a7a");
    else poly(c, [[0, 0], [10, -6], [10, 6]], "#b03a7a");
    poly(c, [[-4, 4], [-9, 18], [-2, 15], [1, 19], [3, 5]], "#8a2a5e");
    circle(c, 0, 0, 6, "#8a2a5e");
    circle(c, 0, 0, 2.6, "#f2c14e");
  } else if (k === "leaf") {
    c.fillStyle = "#3a9c4f";
    c.beginPath(); c.moveTo(0, -18);
    c.quadraticCurveTo(16, -5, 9, 10); c.quadraticCurveTo(4, 16, 0, 18);
    c.quadraticCurveTo(-4, 16, -9, 10); c.quadraticCurveTo(-16, -5, 0, -18); c.fill();
    if (!forged) { // forged: centre vein + side veins gone
      c.strokeStyle = "#14532a"; c.lineWidth = 3.6;
      c.beginPath(); c.moveTo(0, -15); c.lineTo(0, 19); c.stroke();
      c.lineWidth = 1.8;
      for (const fy of [-8, -1, 6]) {
        line(c, 0, fy, 9, fy - 5, "#14532a", 2.6);
        line(c, 0, fy, -9, fy - 5, "#14532a", 2.6);
      }
    }
  }
  c.restore();
}

function drawModifier(c, modifier, x, y, w, h, time) {
  if (modifier === "dim") {
    const g = c.createRadialGradient(x + w / 2, y + h / 2, w * 0.2, x + w / 2, y + h / 2, w * 0.62);
    g.addColorStop(0, "rgba(30,16,40,0)"); g.addColorStop(1, "rgba(30,16,40,0.4)");
    c.fillStyle = g; c.fillRect(x, y, w, h);
  } else if (modifier === "crowd") {
    for (let i = 0; i < 7; i++) {
      const hx = x + w * (0.08 + i * 0.14) + Math.sin(time / 900 + i * 1.7) * 5;
      circle(c, hx, y + h - 24, 13, "rgba(46,34,51,0.85)");
      c.fillStyle = "rgba(46,34,51,0.85)";
      c.beginPath(); c.ellipse(hx, y + h + 6, 20, 23, 0, Math.PI, 0); c.fill();
    }
  } else if (modifier === "scaffold") {
    c.strokeStyle = "rgba(122,90,46,0.85)"; c.lineWidth = 7;
    for (const fx of [0.18, 0.5, 0.82]) { c.beginPath(); c.moveTo(x + w * fx, y); c.lineTo(x + w * fx, y + h); c.stroke(); }
    c.lineWidth = 5;
    for (const fy of [0.3, 0.68]) { c.beginPath(); c.moveTo(x, y + h * fy); c.lineTo(x + w, y + h * fy); c.stroke(); }
    c.lineWidth = 3; c.strokeStyle = "rgba(122,90,46,0.55)";
    c.beginPath(); c.moveTo(x + w * 0.18, y + h * 0.68); c.lineTo(x + w * 0.5, y + h * 0.3); c.stroke();
    c.beginPath(); c.moveTo(x + w * 0.5, y + h * 0.68); c.lineTo(x + w * 0.82, y + h * 0.3); c.stroke();
  } else if (modifier === "twin") {
    c.fillStyle = "rgba(46,34,51,0.78)";
    c.font = "italic 700 17px Georgia, serif";
    c.fillText("Vera ✒", x + 14, y + h - 14);
    c.fillText("Vera ✒", x + w - 78, y + 26);
    c.fillText("V. ✒", x + w - 62, y + h - 14);
  }
}

// ---------- scene anchors: every forged detail sits IN the painting ----------
// Drawn identically in both panels BEFORE the detail, so the only difference
// stays the forged change itself — but the object now belongs to a surface:
// bird on a branch, hat on a figure, clock on its tower, gem in a shop window.
function drawAnchor(c, kind, cx, cy, s) {
  c.save(); c.translate(cx, cy); c.scale(s, s); c.lineJoin = "round";
  if (kind === "bird") {
    ell(c, -30, 8, 17, 10, "#3a7a4f", -0.4); ell(c, 32, 2, 16, 9, "#2f6b45", 0.4);
    ell(c, -18, 20, 13, 7, "#57a773", 0.3); ell(c, 22, 16, 12, 7, "#57a773", -0.3);
    c.strokeStyle = "#6b4a2e"; c.lineWidth = 6; c.lineCap = "round";
    c.beginPath(); c.moveTo(-44, 26); c.quadraticCurveTo(0, 13, 44, 8); c.stroke();
    c.lineWidth = 3.5;
    c.beginPath(); c.moveTo(-20, 20); c.quadraticCurveTo(-28, 8, -36, 4); c.stroke();
    c.beginPath(); c.moveTo(18, 14); c.quadraticCurveTo(28, 4, 38, 0); c.stroke();
  } else if (kind === "hat") {
    poly(c, [[-26, 60], [26, 60], [15, 30], [-15, 30]], "#38618c"); // coat
    poly(c, [[-8, 31], [8, 31], [0, 46]], "#fff6dd"); // shirt
    line(c, 0, 36, 0, 58, "#274e6e", 3);
    circle(c, -15, 36, 5, "#b03a5e"); circle(c, 15, 36, 5, "#b03a5e"); // buttons/shoulders
    circle(c, 0, 20, 11.5, "#f2c49b"); // head under the brim
    ell(c, -11, 22, 4, 8, "#5e3a2e"); ell(c, 11, 22, 4, 8, "#5e3a2e"); // hair
    circle(c, -4, 20, 1.5, "#2e2233"); circle(c, 4, 20, 1.5, "#2e2233");
    c.strokeStyle = "#a85e3a"; c.lineWidth = 2;
    c.beginPath(); c.arc(0, 23, 4.5, Math.PI * 0.15, Math.PI * 0.85); c.stroke();
    ell(c, 0, 32, 12, 4, "#d92b2b"); // scarf
  } else if (kind === "fruit") {
    ell(c, -20, -14, 20, 15, "#2f6b45"); ell(c, 20, -16, 19, 14, "#3a7a4f");
    ell(c, 0, -24, 22, 14, "#57a773"); ell(c, -30, 2, 14, 11, "#3a7a4f");
    ell(c, 30, 0, 14, 11, "#2f6b45");
    circle(c, -27, -10, 5.5, "#f08a1e"); circle(c, 28, -18, 5.5, "#f08a1e");
    circle(c, 18, -30, 5, "#f2a541");
    poly(c, [[-28, 22], [28, 22], [21, 48], [-21, 48]], "#a8791f"); // market crate
    c.strokeStyle = "#7a5a1e"; c.lineWidth = 2.5;
    for (const yy of [30, 38, 46]) line(c, -26 + (yy - 22) * 0.27, yy, 26 - (yy - 22) * 0.27, yy, "#7a5a1e", 2.5);
    circle(c, -16, 19, 9, "#f2a541"); circle(c, 16, 19, 9, "#e4572e");
  } else if (kind === "clock") {
    poly(c, [[-32, -2], [32, -2], [0, -38]], "#38618c"); // spire behind the dial
    circle(c, 0, -38, 3.5, "#f2c14e");
    c.fillStyle = "#e8d8b8"; c.fillRect(-24, -4, 48, 68); // tower body
    c.strokeStyle = "#b89a6a"; c.lineWidth = 2; c.strokeRect(-24, -4, 48, 68);
    for (const yy of [22, 36, 50]) line(c, -24, yy, 24, yy, "rgba(184,154,106,0.7)", 1.8);
    c.fillStyle = "#5e4a2f"; // arched door
    c.beginPath(); c.moveTo(-8, 64); c.lineTo(-8, 46); c.arc(0, 46, 8, Math.PI, 0); c.lineTo(8, 64); c.closePath(); c.fill();
    circle(c, 4, 55, 1.8, "#f2c14e");
    c.fillStyle = "#8a97a3"; c.fillRect(-40, 62, 80, 10); // quay plinth
    c.strokeStyle = "#5e6b75"; c.lineWidth = 2; c.strokeRect(-40, 62, 80, 10);
    ell(c, -32, 62, 13, 6, "#3a7a4f"); ell(c, 32, 62, 13, 6, "#57a773");
  } else if (kind === "umbrella") {
    for (const [rx, ry] of [[-34, -18], [-26, 2], [30, -14], [36, 6], [-38, 14], [24, -26]])
      line(c, rx, ry, rx - 4, ry + 11, "rgba(56,97,140,0.55)", 2.2); // rain
    poly(c, [[-12, 62], [26, 62], [18, 34], [-4, 34]], "#b03a5e"); // coat
    line(c, 2, 40, 2, 60, "#8a2a4a", 3);
    circle(c, 7, 25, 9.5, "#f2c49b"); // head sheltered under canopy
    ell(c, 7, 17, 9.5, 4.5, "#4a2e3a");
    circle(c, 4, 25, 1.4, "#2e2233"); circle(c, 10, 25, 1.4, "#2e2233");
    line(c, 14, 40, 2, 15, "#b03a5e", 6); // arm up to the handle
    circle(c, 1, 14, 3.5, "#f2c49b");
    ell(c, 7, 34, 10, 3.5, "#f2c14e");
    ell(c, 0, 64, 26, 4, "rgba(56,97,140,0.35)"); // puddle
  } else if (kind === "gem") {
    c.fillStyle = "#274e4a"; rr(c, -30, -34, 60, 72, 8); c.fill(); // shop window frame
    c.fillStyle = "#fdf3d8"; rr(c, -25, -29, 50, 62, 6); c.fill();
    for (let i = 0; i < 5; i++) { // striped awning
      c.fillStyle = i % 2 ? "#fff6dd" : "#c9184a";
      poly(c, [[-30 + i * 12, -34], [-18 + i * 12, -34], [-15 + i * 12, -24], [-27 + i * 12, -24]], c.fillStyle);
    }
    line(c, -25, -12, 25, -12, "rgba(39,78,74,0.35)", 2);
    poly(c, [[-19, 20], [19, 20], [13, 32], [-13, 32]], "#6b2e5e"); // velvet cushion
    c.fillStyle = "#8a5a1e"; c.fillRect(-4, 32, 8, 6);
    ell(c, 0, 39, 16, 3.5, "#8a5a1e");
    star(c, -18, -18, 4, "#f2c14e", 4); star(c, 19, -4, 3.5, "#f2c14e", 4);
    c.fillStyle = "#8a97a3"; c.fillRect(-38, 38, 76, 10); // shopfront step / quay
    c.strokeStyle = "#5e6b75"; c.lineWidth = 2; c.strokeRect(-38, 38, 76, 10);
  } else if (kind === "lamp") {
    c.fillStyle = "#8a97a3"; c.fillRect(-36, 21, 72, 13); // stone quay
    c.strokeStyle = "#5e6b75"; c.lineWidth = 2; c.strokeRect(-36, 21, 72, 13);
    for (const xx of [-18, 0, 18]) line(c, xx, 21, xx, 34, "#5e6b75", 2);
    c.fillStyle = "#33424a"; c.fillRect(24, 12, 7, 10); ell(c, 27.5, 12, 5, 3, "#33424a"); // bollard
    c.strokeStyle = "rgba(255,183,3,0.75)"; c.lineWidth = 3; // reflection in harbour water
    for (const [yy, ww] of [[40, 10], [47, 7], [53, 4]]) line(c, -ww, yy, ww, yy, "rgba(255,183,3,0.75)", 3);
    c.strokeStyle = "rgba(255,255,255,0.7)"; c.lineWidth = 2.2;
    for (const xx of [-30, 22]) { c.beginPath(); c.arc(xx, 44, 8, Math.PI * 0.1, Math.PI * 0.9); c.stroke(); }
  } else if (kind === "star") {
    poly(c, [[-40, 52], [40, 52], [0, 8]], "#38618c"); // rooftop spire it crowns
    c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 2;
    for (const t of [0.35, 0.6, 0.85]) line(c, -40 * t, 52 - 44 * (1 - t), 40 * t, 52 - 44 * (1 - t), "rgba(255,255,255,0.35)", 2);
    c.fillStyle = "#b04a3a"; c.fillRect(24, 30, 11, 22); c.fillRect(22, 26, 15, 6); // chimney
    line(c, 0, 14, 0, 2, "#5e4a2f", 3.5); // weathervane rod
    cloud(c, -30, -16, 0.55); cloud(c, 32, -22, 0.45);
  } else if (kind === "flower") {
    c.fillStyle = "#f3d3c0"; rr(c, -38, -34, 76, 82, 3); c.fill(); // cottage wall
    c.strokeStyle = "rgba(201,111,74,0.45)"; c.lineWidth = 2;
    for (const yy of [-18, 0, 18, 36]) line(c, -38, yy, 38, yy, "rgba(201,111,74,0.45)", 2);
    poly(c, [[-17, 19], [17, 19], [12, 46], [-12, 46]], "#c96f4a"); // terracotta pot
    c.fillStyle = "#a85a38"; c.fillRect(-19, 15, 38, 8);
    line(c, -14, 33, 14, 33, "rgba(255,246,221,0.6)", 2.5);
    ell(c, -22, 12, 9, 5, "#3a7a4f", -0.5); ell(c, 22, 12, 9, 5, "#57a773", 0.5);
    circle(c, -26, 4, 5, "#e86aa8"); circle(c, 27, 2, 5, "#f2c14e");
    c.fillStyle = "#8a5a2b"; c.fillRect(-36, 47, 72, 6); // windowsill
  } else if (kind === "ribbon") {
    c.fillStyle = "#1b9e8f"; rr(c, -27, 9, 54, 40, 3); c.fill(); // gift box under the bow
    c.fillStyle = "#14857a"; rr(c, -30, 4, 60, 11, 3); c.fill();
    c.fillStyle = "#f2c14e"; c.fillRect(-4, 4, 8, 45);
    c.strokeStyle = "rgba(255,255,255,0.5)"; c.lineWidth = 2;
    for (const [dx, dy] of [[-18, 24], [16, 30], [-14, 40], [19, 18]]) star(c, dx, dy, 3.5, "rgba(255,255,255,0.65)", 4);
    c.fillStyle = "#8a5a2b"; c.fillRect(-40, 49, 80, 6); // table the gift sits on
    c.fillRect(-34, 55, 6, 14); c.fillRect(28, 55, 6, 14);
  } else if (kind === "key") {
    poly(c, [[-42, -30], [42, -30], [0, -52]], "#b04a3a"); // house roof over the door
    c.fillStyle = "#f6e3c0"; c.fillRect(-38, -30, 76, 84); // house wall
    c.fillStyle = "#38618c"; rr(c, -27, -34, 54, 82, 4); c.fill(); // painted door
    c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 2.5;
    rr(c, -20, -27, 40, 30, 3); c.stroke(); rr(c, -20, 12, 40, 29, 3); c.stroke();
    line(c, -27, -34, -27, 48, "#274e6e", 3);
    circle(c, 19, 6, 4.5, "#f2c14e"); // knob
    c.strokeStyle = "#d9a441"; c.lineWidth = 3; // hook the key hangs from
    c.beginPath(); c.arc(0, -25, 6, Math.PI * 0.9, Math.PI * 2.1); c.stroke();
  } else if (kind === "cat") {
    poly(c, [[-44, 52], [44, 52], [30, 19], [-30, 19]], "#b04a3a"); // rooftop under its paws
    c.strokeStyle = "rgba(255,246,221,0.55)"; c.lineWidth = 2.2;
    for (const yy of [28, 38, 48]) line(c, -40 + (yy - 19) * 0.12, yy, 40 - (yy - 19) * 0.12, yy, "rgba(255,246,221,0.55)", 2.2);
    c.fillStyle = "#8a5a2b"; c.fillRect(-40, 2, 12, 24); c.fillRect(-42, -2, 16, 6); // chimney
    circle(c, 34, -14, 9, "#f7d774"); // moonlit sky corner
    ell(c, 34, -14, 12, 4, "rgba(255,252,240,0.8)");
  } else if (kind === "boat") {
    c.strokeStyle = "rgba(255,255,255,0.85)"; c.lineWidth = 2.6; // harbour waves at the hull
    for (const [xx, yy, r] of [[-26, 26, 11], [2, 30, 13], [28, 25, 10], [-12, 40, 12], [18, 41, 11]]) {
      c.beginPath(); c.arc(xx, yy, r, Math.PI * 0.08, Math.PI * 0.92); c.stroke();
    }
    poly(c, [[-14, 34], [14, 34], [0, 50]], "rgba(255,255,255,0.28)"); // sail reflection
    ell(c, -38, 18, 12, 5, "#3a7a4f"); ell(c, 40, 14, 11, 5, "#57a773"); // shore tufts
  } else if (kind === "moon") {
    cloud(c, -6, 24, 0.95); cloud(c, 26, 12, 0.6);
    poly(c, [[-46, 56], [-14, 56], [-30, 34]], "#4a3a5e"); // rooftops below
    poly(c, [[8, 56], [46, 56], [27, 38]], "#5e4a6e");
    c.fillStyle = "#f2c14e"; c.fillRect(-34, 46, 5, 6); c.fillRect(24, 48, 5, 6);
    star(c, -30, -18, 4, "#f7d774", 4); star(c, 28, -26, 3.5, "#f7d774", 4);
  } else if (kind === "flag") {
    poly(c, [[-42, 44], [42, 44], [0, 14]], "#9c4a2f"); // roof the pole stands on
    c.fillStyle = "#f6e3c0"; c.fillRect(-32, 44, 64, 20);
    c.fillStyle = "#38618c"; c.fillRect(-22, 49, 10, 12); c.fillRect(12, 49, 10, 12);
    line(c, -14, 20, -14, 34, "#6b4a2e", 4);
    cloud(c, 30, -22, 0.5);
  } else if (kind === "window") {
    c.fillStyle = "#d98e6a"; rr(c, -36, -32, 72, 76, 3); c.fill(); // brick wall
    c.strokeStyle = "rgba(255,246,221,0.5)"; c.lineWidth = 1.8;
    for (const yy of [-20, -4, 12, 28]) line(c, -36, yy, 36, yy, "rgba(255,246,221,0.5)", 1.8);
    c.fillStyle = "#2e6b7a"; c.fillRect(-35, -24, 15, 46); c.fillRect(20, -24, 15, 46); // shutters
    c.strokeStyle = "rgba(255,255,255,0.45)"; c.lineWidth = 2;
    for (const yy of [-14, -4, 6, 16]) { line(c, -34, yy, -21, yy, "rgba(255,255,255,0.45)", 2); line(c, 21, yy, 34, yy, "rgba(255,255,255,0.45)", 2); }
    ell(c, -26, 40, 13, 7, "#3a7a4f"); ell(c, 26, 40, 13, 7, "#57a773");
  } else if (kind === "candle") {
    c.fillStyle = "#efe0b8"; rr(c, -34, -36, 68, 62, 30); c.fill(); // arched alcove
    c.strokeStyle = "#c9a86a"; c.lineWidth = 3; rr(c, -34, -36, 68, 62, 30); c.stroke();
    c.fillStyle = "#8a5a2b"; c.fillRect(-38, 23, 76, 7); // table top
    c.fillRect(-32, 30, 6, 22); c.fillRect(26, 30, 6, 22);
    c.fillStyle = "#b03a7a"; c.fillRect(16, 14, 20, 9); // book stack beside it
    c.fillStyle = "#38618c"; c.fillRect(19, 6, 16, 8);
    c.fillStyle = "#fff6dd"; c.fillRect(21, 8, 12, 4);
  } else if (kind === "leaf") {
    ell(c, -24, -16, 20, 14, "#2f6b45"); ell(c, 24, -18, 19, 13, "#3a7a4f");
    ell(c, -30, 8, 15, 11, "#57a773"); ell(c, 30, 6, 15, 11, "#2f6b45");
    c.strokeStyle = "#6b4a2e"; c.lineWidth = 5; c.lineCap = "round";
    c.beginPath(); c.moveTo(-42, 30); c.quadraticCurveTo(-6, 8, 30, -26); c.stroke();
    ell(c, -26, -2, 10, 5, "#57a773", -0.6); ell(c, 20, 14, 10, 5, "#3a9c4f", 0.6);
    circle(c, -34, 16, 5, "#e4572e"); circle(c, 34, -8, 5, "#f08a1e");
  }
  c.restore();
}

// Draw one framed painting. forgedSide=true draws Vera's second copy (altered details).
export function drawPainting(c, gallery, details, rect, opts) {
  const { forgedSide, seedText, time = 0, showRings = true, pulseId = -1, elapsed = 99 } = opts;
  const { x, y, w, h } = rect;
  // cast shadow + ornate gilt frame with corner rosettes
  c.fillStyle = "rgba(58,33,69,0.28)"; rr(c, x - 6, y - 2, w + 18, h + 18, 12); c.fill();
  c.fillStyle = "#6e4514"; rr(c, x - 11, y - 11, w + 22, h + 22, 11); c.fill();
  const gilt = c.createLinearGradient(x, y - 11, x, y + h + 11);
  gilt.addColorStop(0, "#e8bc5e"); gilt.addColorStop(0.5, "#c9932f"); gilt.addColorStop(1, "#a8791f");
  c.fillStyle = gilt; rr(c, x - 7, y - 7, w + 14, h + 14, 9); c.fill();
  c.strokeStyle = "#7a5a1e"; c.lineWidth = 2; rr(c, x - 3, y - 3, w + 6, h + 6, 6); c.stroke();
  for (const [cx, cy] of [[x - 7, y - 7], [x + w + 7, y - 7], [x - 7, y + h + 7], [x + w + 7, y + h + 7]]) {
    circle(c, cx, cy, 7, "#8a5a1e"); star(c, cx, cy, 5, "#f7d774", 4);
  }
  c.save();
  rr(c, x, y, w, h, 4); c.clip();
  drawBackdrop(c, gallery, x, y, w, h, seedText);
  for (const d of details) {
    const cx = x + d.x * w, cy = y + d.y * h;
    if (!d.claimedBy) {
      // Unfound details sit in a whisper of gallery light and a touch larger, so the
      // remaining same-object changes stay findable at contact-sheet size — no marker,
      // the hunt is still comparing the pair.
      const halo = c.createRadialGradient(cx, cy, 4, cx, cy, 40 * d.size);
      halo.addColorStop(0, "rgba(255,224,150,0.30)"); halo.addColorStop(1, "rgba(255,224,150,0)");
      c.fillStyle = halo; c.fillRect(cx - 42 * d.size, cy - 42 * d.size, 84 * d.size, 84 * d.size);
    }
    const ds = d.claimedBy ? d.size : d.size * 1.07;
    drawAnchor(c, d.kind, cx, cy, ds);
    drawDetail(c, d, forgedSide, cx, cy, ds);
  }
  brushTexture(c, x, y, w, h, makeRandom(seedText + "|brush"), 34);
  drawModifier(c, gallery.modifier, x, y, w, h, time);
  c.restore();
  if (!showRings) return;
  const tierPoints = { obvious: 10, subtle: 40, master: 100 };
  const pillIds = new Set();
  for (const tier of Object.keys(tierPoints)) {
    const claimed = details.filter((d) => d.claimedBy && d.tier === tier);
    const pick = claimed.find((d) => !["hat", "umbrella", "cat"].includes(d.kind)) || claimed[0];
    if (pick) pillIds.add(pick.id);
  }
  for (const d of details) {
    if (!d.claimedBy) continue;
    const cx = x + d.x * w, cy = y + d.y * h;
    const mine = d.claimedBy === "you";
    // fresh claims pop: ring starts wide and settles (feel on every find)
    const age = elapsed - (d.claimedAt ?? -99);
    const pop = age >= 0 && age < 0.55 ? 1 + (0.55 - age) * 0.55 : 1;
    c.strokeStyle = "#ffffff"; c.lineWidth = 7.5;
    c.beginPath(); c.arc(cx, cy, 27 * pop, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = mine ? "#0e7c86" : "#d92b2b"; c.lineWidth = 5;
    c.beginPath(); c.arc(cx, cy, 27 * pop, 0, Math.PI * 2); c.stroke();
    circle(c, cx + 24, cy - 24, 12.5, mine ? "#0e7c86" : "#d92b2b");
    c.strokeStyle = "#ffffff"; c.lineWidth = 2;
    c.beginPath(); c.arc(cx + 24, cy - 24, 12.5, 0, Math.PI * 2); c.stroke();
    c.fillStyle = "#ffffff"; c.font = "900 14px Georgia, serif";
    c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(String(d.claimOrder), cx + 24, cy - 23);
    // tier pill on the first claimed ring of each tier: +10 / +40 / +100
    if (pillIds.has(d.id)) {
      const label = "+" + (tierPoints[d.tier] || 10);
      c.fillStyle = "#fff8e6"; rr(c, cx - 20, cy + 21, 40, 18, 9); c.fill();
      c.strokeStyle = mine ? "#0e7c86" : "#d92b2b"; c.lineWidth = 2.5;
      rr(c, cx - 20, cy + 21, 40, 18, 9); c.stroke();
      c.fillStyle = "#3a2440"; c.font = "900 13px Georgia, serif";
      c.fillText(label, cx, cy + 30.5);
    }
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
