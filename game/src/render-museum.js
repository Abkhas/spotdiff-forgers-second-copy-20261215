// render-museum.js — one job: draw every screen (map, race cover, accusation, result) legibly.
import { CLAIM_TARGET, GALLERIES, TOOLS, VIEW_H, VIEW_W, modifierOf, tierOf } from "./config-galleries.js";
import { accuracy, campaignGrade, comboMultiplier, remainCount } from "./campaign-state.js";
import { drawPainting } from "./painting-scenes.js";

export const PANEL_L = { x: 18, y: 142, w: 472, h: 308 };
export const PANEL_R = { x: 534, y: 142, w: 472, h: 308 };
export const TOOL_BOXES = TOOLS.map((t, i) => ({ ...t, x: 18 + i * 200, y: 478, w: 190, h: 62 }));
export const MAP_CELLS = GALLERIES.map((g, i) => ({
  gallery: g, index: i,
  x: 36 + (i % 4) * 242, y: 150 + Math.floor(i / 4) * 96, w: 228, h: 84,
}));
export const ACC_PANEL_L = { x: 58, y: 158, w: 420, h: 296 };
export const ACC_PANEL_R = { x: 546, y: 158, w: 420, h: 296 };

const PLUM = "#3a2145", CREAM = "#f6e8c8", GILT = "#d9a441", TEAL = "#0e7c86", RED = "#d92b2b", INK = "#2e2233";

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function text(c, s, x, y, size, color = INK, align = "left", weight = 700) {
  c.fillStyle = color;
  c.font = `${weight} ${size}px Georgia, serif`;
  c.textAlign = align; c.textBaseline = "middle";
  c.fillText(s, x, y);
  c.textAlign = "left"; c.textBaseline = "alphabetic";
}
function chip(c, s, x, y, w, h, bg, fg, size = 15) {
  c.fillStyle = bg; rr(c, x, y, w, h, h / 2); c.fill();
  text(c, s, x + w / 2, y + h / 2 + 1, size, fg, "center", 900);
}
function pips(c, score, x, y, color, alignRight = false) {
  for (let i = 0; i < CLAIM_TARGET; i++) {
    const px = alignRight ? x - i * 24 : x + i * 24;
    c.beginPath(); c.arc(px, y, 9, 0, Math.PI * 2);
    c.fillStyle = i < score ? color : "#e5d5ae"; c.fill();
    c.strokeStyle = color; c.lineWidth = 2; c.stroke();
  }
}
function wall(c) {
  // Warm gallery wall: soft vertical fall of light, wainscot below the rail.
  const g = c.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, "#f8ecd0"); g.addColorStop(0.62, "#f1ddb4"); g.addColorStop(1, "#e6cda0");
  c.fillStyle = g; c.fillRect(0, 0, VIEW_W, VIEW_H);
  c.fillStyle = "rgba(122,84,40,0.16)"; c.fillRect(0, VIEW_H - 96, VIEW_W, 96);
  c.fillStyle = GILT; c.fillRect(0, VIEW_H - 100, VIEW_W, 4);
}
// Gallery-wall context behind the pair: double panel mouldings, sconce glows in the
// centre gap and at the wings, picture lights — paintings hang in a museum, not on cream.
function sconce(c, x, y) {
  const glow = c.createRadialGradient(x, y, 4, x, y, 74);
  glow.addColorStop(0, "rgba(255,205,105,0.75)"); glow.addColorStop(1, "rgba(255,205,105,0)");
  c.fillStyle = glow; c.fillRect(x - 76, y - 76, 152, 152);
  c.strokeStyle = "#8a5a1e"; c.lineWidth = 4; c.lineCap = "round";
  c.beginPath(); c.moveTo(x, y + 26); c.quadraticCurveTo(x, y + 4, x, y - 8); c.stroke();
  c.fillStyle = "#8a5a1e"; rr(c, x - 5, y + 22, 10, 18, 3); c.fill();
  c.fillStyle = "#fff3cf"; rr(c, x - 7, y - 30, 14, 24, 6); c.fill();
  c.fillStyle = "#ffb703"; c.beginPath(); c.ellipse(x, y - 36, 6, 11, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#fff8e1"; c.beginPath(); c.ellipse(x, y - 34, 3, 6, 0, 0, Math.PI * 2); c.fill();
}
function galleryWall(c) {
  for (const p of [PANEL_L, PANEL_R]) {
    c.strokeStyle = "rgba(146,104,52,0.55)"; c.lineWidth = 3;
    c.strokeRect(p.x - 14, 132, p.w + 28, p.h + 28);
    c.strokeStyle = "rgba(146,104,52,0.3)"; c.lineWidth = 1.6;
    c.strokeRect(p.x - 9, 137, p.w + 18, p.h + 18);
    const glow = c.createRadialGradient(p.x + p.w / 2, 140, 30, p.x + p.w / 2, 140, p.w * 0.62);
    glow.addColorStop(0, "rgba(255,214,120,0.42)"); glow.addColorStop(1, "rgba(255,214,120,0)");
    c.fillStyle = glow; c.fillRect(p.x - 14, 128, p.w + 28, p.h + 36);
    c.fillStyle = "#8a5a1e"; rr(c, p.x + p.w / 2 - 78, 130, 156, 8, 4); c.fill();
    c.fillStyle = "#f7d774"; rr(c, p.x + p.w / 2 - 78, 136, 156, 3, 2); c.fill();
    c.fillStyle = "#6e4514";
    c.fillRect(p.x + p.w / 2 - 60, 122, 5, 9); c.fillRect(p.x + p.w / 2 + 55, 122, 5, 9);
  }
  sconce(c, VIEW_W / 2, 296); // centre-gap sconce between the pair
  c.fillStyle = "rgba(146,104,52,0.6)"; c.fillRect(0, 451, VIEW_W, 3);
}
// Polished floor under the pair: reflection streaks in each painting's palette,
// a rope barrier on brass posts, and the viewing bench — depth in 16 spare pixels.
function galleryFloor(c, gallery) {
  const y0 = 454, y1 = 478;
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, "#7a5230"); g.addColorStop(0.35, "#5e3d24"); g.addColorStop(1, "#402a18");
  c.fillStyle = g; c.fillRect(0, y0, VIEW_W, y1 - y0);
  for (const p of [PANEL_L, PANEL_R]) {
    const cols = [gallery.sky, gallery.far, gallery.accent, gallery.near, "#f7d774"];
    for (let i = 0; i < 26; i++) {
      const x = p.x + 8 + (i * 37) % (p.w - 20);
      c.fillStyle = cols[i % cols.length];
      c.globalAlpha = 0.28 + (i % 4) * 0.07;
      c.fillRect(x, y0 + 2 + (i % 3) * 5, 16 + (i % 3) * 9, 3 + (i % 3));
    }
    c.globalAlpha = 1;
  }
  // viewing benches flanking the centre, so the claim toast never hides them
  for (const bx of [157, 867]) {
    c.fillStyle = "#2e1c10";
    rr(c, bx - 78, y0 + 6, 156, 9, 3); c.fill();
    c.fillRect(bx - 64, y0 + 14, 8, 7); c.fillRect(bx + 56, y0 + 14, 8, 7);
    c.fillStyle = "#c9973f"; rr(c, bx - 78, y0 + 6, 156, 2, 1); c.fill();
  }
  // rope barrier: brass posts + red swags across the floor line
  const posts = [52, 262, 762, 972];
  c.strokeStyle = "#c1273a"; c.lineWidth = 5.5; c.lineCap = "round";
  for (let i = 0; i < posts.length - 1; i++) {
    c.beginPath(); c.moveTo(posts[i], y0 + 5);
    c.quadraticCurveTo((posts[i] + posts[i + 1]) / 2, y0 + 19, posts[i + 1], y0 + 5); c.stroke();
  }
  for (const x of posts) {
    c.fillStyle = "#c9973f"; c.beginPath(); c.arc(x, y0 + 4, 5.5, 0, Math.PI * 2); c.fill();
    c.fillRect(x - 2, y0 + 7, 4, 13);
    c.fillStyle = "#8a5a1e"; rr(c, x - 9, y0 + 19, 18, 3, 2); c.fill();
  }
}
// Found-pips: every detail one pip, claimed filled in its tier colour and ringed
// teal (you) or red (Vera); unclaimed hollow — the whole race at a glance.
function foundPips(c, race, x, y) {
  const ordered = race.details.slice().sort((a, b) => (a.claimOrder || 99) - (b.claimOrder || 99) || a.id - b.id);
  const claimed = race.details.filter((d) => d.claimedBy).length;
  text(c, `CLAIMED ${claimed}/14`, x, y, 15, PLUM, "left", 900);
  ordered.forEach((d, i) => {
    const px = x + 118 + i * 23;
    c.beginPath(); c.arc(px, y, 8.5, 0, Math.PI * 2);
    c.fillStyle = d.claimedBy ? tierOf(d.tier).color : "rgba(255,246,221,0.65)"; c.fill();
    c.strokeStyle = d.claimedBy === "you" ? TEAL : d.claimedBy === "vera" ? RED : "#b49b62";
    c.lineWidth = d.claimedBy ? 3 : 1.8; c.stroke();
  });
}
// A framed plaque that always fits its text: measured, padded, drawn last.
function plaque(c, s, cx, cy, bg, fg, size = 15) {
  c.font = `900 ${size}px Georgia, serif`;
  const w = Math.ceil(c.measureText(s).width) + 30, h = 26;
  c.fillStyle = "rgba(58,33,69,0.3)"; rr(c, cx - w / 2 + 2, cy - h / 2 + 3, w, h, 13); c.fill();
  c.fillStyle = bg; rr(c, cx - w / 2, cy - h / 2, w, h, 13); c.fill();
  c.strokeStyle = "#f7d774"; c.lineWidth = 2; rr(c, cx - w / 2, cy - h / 2, w, h, 13); c.stroke();
  text(c, s, cx, cy + 1, size, fg, "center", 900);
}

export function render(c, state, time) {
  wall(c);
  if (state.screen === "map") renderMap(c, state, time);
  else if (state.screen === "race") renderRace(c, state, time);
  else if (state.screen === "accusation") renderAccusation(c, state, time);
  else renderResult(c, state, time);
  if (state.paused) {
    c.fillStyle = "rgba(46,34,51,0.72)"; c.fillRect(0, 0, VIEW_W, VIEW_H);
    text(c, "PAUSED", VIEW_W / 2, 290, 54, "#ffffff", "center", 900);
    text(c, "P resume · R restart gallery · Esc museum map", VIEW_W / 2, 340, 20, CREAM, "center");
  }
}

function renderRace(c, state, time) {
  const race = state.race;
  const remain = remainCount(race);
  const mod = modifierOf(race.gallery);
  // Headline decision + number + loss, one line, readable shrunk.
  c.fillStyle = PLUM; c.fillRect(0, 0, VIEW_W, 52);
  text(c, `OUT-CLAIM VERA 8–6 — ${remain} FORGED DETAIL${remain === 1 ? "" : "S"} REMAIN OR SHE BURNS THE EVIDENCE`,
    VIEW_W / 2, 27, 24, "#f7d774", "center", 900);
  // Scoreline: you | giant remain | vera + her tick. Chips sit in their own row
  // (y 104–128) and the panel plaques straddle the frames below it (centre y 143),
  // so no label is ever clipped by the score bar.
  text(c, `YOU ${race.youScore}`, 22, 79, 30, TEAL, "left", 900);
  pips(c, race.youScore, 150, 79, TEAL);
  c.fillStyle = PLUM; rr(c, 408, 54, 208, 46, 12); c.fill();
  text(c, `${remain} REMAIN`, VIEW_W / 2, 78, 38, "#ffffff", "center", 900);
  text(c, `VERA ${race.veraScore}`, 1002, 79, 30, RED, "right", 900);
  pips(c, race.veraScore, 874, 79, RED, true);
  const veraIn = race.freezeLeft > 0 ? `FROZEN ${Math.ceil(race.freezeLeft)}s` : `Vera claims in ${Math.max(0, race.veraTimer).toFixed(0)}s`;
  chip(c, veraIn, 806, 104, 200, 26, race.freezeLeft > 0 ? TEAL : RED, "#ffffff", 15);
  chip(c, `first to 8 · ${race.gallery.name}`, 18, 104, 330, 26, "#e5d5ae", INK, 14);
  // Two draining clocks stacked centre: Vera's next claim over the gallery closing.
  const frac = race.freezeLeft > 0 ? 1 : Math.max(0, Math.min(1, race.veraTimer / Math.max(0.1, race.veraInterval)));
  c.fillStyle = PLUM; rr(c, 372, 103, 280, 14, 7); c.fill();
  c.fillStyle = race.freezeLeft > 0 ? TEAL : frac < 0.3 ? RED : "#e08a1e";
  if (frac > 0.02) { rr(c, 374, 105, 276 * frac, 10, 5); c.fill(); }
  text(c, race.freezeLeft > 0 ? "VERA FROZEN" : "VERA'S NEXT CLAIM", VIEW_W / 2, 110, 11.5, "#ffffff", "center", 900);
  const gLeft = Math.max(0, race.galleryTimeLeft ?? 90), gTotal = race.galleryTimeTotal ?? 90;
  const gFrac = Math.max(0, Math.min(1, gLeft / gTotal));
  c.fillStyle = PLUM; rr(c, 372, 119, 280, 12, 6); c.fill();
  c.fillStyle = gLeft <= 15 ? RED : TEAL;
  if (gFrac > 0.02) { rr(c, 374, 121, 276 * gFrac, 8, 4); c.fill(); }
  text(c, `GALLERY CLOSES ${Math.floor(gLeft / 60)}:${String(Math.floor(gLeft % 60)).padStart(2, "0")}`,
    VIEW_W / 2, 125, 10.5, "#ffffff", "center", 900);
  galleryWall(c);
  // The pair: original left, Vera's second copy right, rings on both.
  const seedText = state.seedText;
  drawPainting(c, race.gallery, race.details, PANEL_L, { forgedSide: false, seedText: `${seedText}-${race.galleryIndex}`, time, pulseId: race.pulseId, elapsed: race.elapsed });
  drawPainting(c, race.gallery, race.details, PANEL_R, { forgedSide: true, seedText: `${seedText}-${race.galleryIndex}`, time, pulseId: race.pulseId, elapsed: race.elapsed });
  galleryFloor(c, race.gallery);
  plaque(c, "ORIGINAL", PANEL_L.x + PANEL_L.w / 2, PANEL_L.y + 1, PLUM, "#f7d774", 15);
  plaque(c, "VERA'S SECOND COPY", PANEL_R.x + PANEL_R.w / 2, PANEL_R.y + 1, RED, "#ffffff", 15);
  if (race.lockLeft > 0) {
    c.fillStyle = "rgba(217,43,43,0.16)"; c.fillRect(PANEL_L.x, PANEL_L.y, PANEL_R.x + PANEL_R.w - PANEL_L.x, PANEL_L.h);
    text(c, `LOCKED ${race.lockLeft.toFixed(1)}s`, VIEW_W / 2, PANEL_L.y + PANEL_L.h / 2, 40, RED, "center", 900);
  }
  // Claim toast: the last claim pops over the pair — points, tier, Vera's deficit.
  const toastText = race.toastLeft > 0 ? race.toast : (race.flashLeft > 0 ? race.flash : "");
  if (toastText) {
    const bg = race.toastLeft > 0 && race.toastKind === "vera" ? RED : PLUM;
    c.font = "900 18px Georgia, serif";
    const tw = Math.min(760, Math.ceil(c.measureText(toastText).width) + 44);
    c.fillStyle = "rgba(46,34,51,0.35)"; rr(c, VIEW_W / 2 - tw / 2 + 3, 439, tw, 36, 18); c.fill();
    c.fillStyle = bg; rr(c, VIEW_W / 2 - tw / 2, 436, tw, 36, 18); c.fill();
    c.strokeStyle = "#f7d774"; c.lineWidth = 2.5; rr(c, VIEW_W / 2 - tw / 2, 436, tw, 36, 18); c.stroke();
    text(c, toastText, VIEW_W / 2, 455, 18, "#f7d774", "center", 900);
  }
  // Keyboard cursor: a curator's magnifying lens
  const curPanel = race.cursor.side === 0 ? PANEL_L : PANEL_R;
  const cx = curPanel.x + race.cursor.x * curPanel.w, cy = curPanel.y + race.cursor.y * curPanel.h;
  c.fillStyle = "rgba(255,255,255,0.14)";
  c.beginPath(); c.arc(cx, cy, 17, 0, Math.PI * 2); c.fill();
  c.strokeStyle = PLUM; c.lineWidth = 3.5;
  c.beginPath(); c.arc(cx, cy, 17, 0, Math.PI * 2); c.stroke();
  c.lineWidth = 5; c.lineCap = "round";
  c.beginPath(); c.moveTo(cx + 12, cy + 12); c.lineTo(cx + 24, cy + 24); c.stroke();
  c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 2.5;
  c.beginPath(); c.arc(cx, cy, 12, Math.PI * 1.05, Math.PI * 1.45); c.stroke();
  // Numbered priced options + the negative-EV warning
  for (const box of TOOL_BOXES) {
    const armed = box.id === "wager" && race.wagerArmed;
    const locked = box.id === "wager" && accuracy(race) < 0.7;
    c.fillStyle = armed ? "#ffb703" : "#fff6dd"; rr(c, box.x, box.y, box.w, box.h, 10); c.fill();
    c.strokeStyle = armed ? RED : GILT; c.lineWidth = armed ? 4 : 2.5; rr(c, box.x, box.y, box.w, box.h, 10); c.stroke();
    circleNum(c, box.key, box.x + 22, box.y + 20, armed ? RED : PLUM);
    text(c, box.label, box.x + 46, box.y + 20, 17, INK, "left", 900);
    text(c, box.price ? `−${box.price} pts · ${box.note}` : (locked ? "needs ≥70% accuracy" : box.note),
      box.x + 14, box.y + 45, 14.5, "#6b5a3a");
  }
  const warnX = 18 + 4 * 200;
  c.fillStyle = "#fde8e8"; rr(c, warnX, 478, 190, 62, 10); c.fill();
  c.strokeStyle = RED; c.lineWidth = 2.5; rr(c, warnX, 478, 190, 62, 10); c.stroke();
  text(c, "✕ WRONG CLICK", warnX + 14, 494, 17, RED, "left", 900);
  text(c, "combo reset · lock 3s", warnX + 14, 514, 14.5, INK);
  text(c, "Vera auto-claims easiest", warnX + 14, 528, 14.5, INK);
  // Economy as chips + found-pips, then ONE footer line. Controls live on the map
  // and pause overlay, so the race frame carries no text wall.
  chip(c, `SCORE ${state.score}`, 18, 550, 150, 30, PLUM, "#f7d774", 15);
  chip(c, `COMBO x${comboMultiplier(race)}`, 176, 550, 128, 30, "#e5d5ae", INK, 15);
  chip(c, `ACC ${Math.round(accuracy(race) * 100)}%`, 312, 550, 104, 30, "#e5d5ae", INK, 15);
  chip(c, `WRONG ${race.wrong}/3`, 424, 550, 124, 30, race.wrong ? "#fde8e8" : "#e5d5ae", race.wrong ? RED : INK, 15);
  foundPips(c, race, 566, 565);
  text(c, `16 galleries · 224 forged details · 4 modifiers · accusation finale — blind clicking is negative-EV: misses feed Vera.`,
    VIEW_W / 2, 606, 16, "#5e4a2f", "center", 700);
}
function circleNum(c, n, x, y, bg) {
  c.beginPath(); c.arc(x, y, 14, 0, Math.PI * 2); c.fillStyle = bg; c.fill();
  text(c, n, x, y + 1, 16, "#ffffff", "center", 900);
}

function renderMap(c, state, time) {
  const won = state.cleared.filter((v) => v === "you").length;
  const lost = state.cleared.filter((v) => v === "vera").length;
  c.fillStyle = PLUM; c.fillRect(0, 0, VIEW_W, 96);
  text(c, "THE FORGER'S SECOND COPY", VIEW_W / 2, 36, 38, "#f7d774", "center", 900);
  text(c, "16 galleries · 224 forged details · out-claim Vera 8–6 in each, then accuse the original — lose 3 and she burns the evidence",
    VIEW_W / 2, 72, 17, CREAM, "center");
  chip(c, `SEALED ${won}/16`, 36, 108, 150, 30, TEAL, "#ffffff", 16);
  chip(c, `BURN METER ${state.burn}/3 ${"🔥".repeat(state.burn)}`, 200, 108, 210, 30, state.burn ? RED : "#e5d5ae", state.burn ? "#ffffff" : INK, 16);
  chip(c, `SCORE ${state.score}`, 424, 108, 170, 30, PLUM, "#f7d774", 16);
  chip(c, `GRADE ${campaignGrade(state)}`, 608, 108, 380, 30, "#e5d5ae", INK, 15);
  for (const cell of MAP_CELLS) {
    const status = state.cleared[cell.index];
    const unlocked = cell.index === 0 || state.cleared[cell.index - 1] !== null || status !== null || state.mode === "free";
    c.fillStyle = status === "you" ? "#d8f0e8" : status === "vera" ? "#f8d8d8" : unlocked ? "#fff6dd" : "#e9ddc0";
    rr(c, cell.x, cell.y, cell.w, cell.h, 10); c.fill();
    c.strokeStyle = status === "you" ? TEAL : status === "vera" ? RED : GILT;
    c.lineWidth = 2.5; rr(c, cell.x, cell.y, cell.w, cell.h, 10); c.stroke();
    text(c, `${cell.index + 1}. ${cell.gallery.name}`, cell.x + 12, cell.y + 24, 16.5, INK, "left", 900);
    text(c, `${cell.gallery.scene} · 14 details · first to 8`, cell.x + 12, cell.y + 48, 14, "#6b5a3a");
    text(c, status === "you" ? "✓ SEALED" : status === "vera" ? "✕ BURNED" : unlocked ? `▶ ${modifierOf(cell.gallery).label}` : "🔒 sealed wing",
      cell.x + 12, cell.y + 68, 14.5, status === "you" ? TEAL : status === "vera" ? RED : PLUM, "left", 900);
  }
  text(c, state.message, VIEW_W / 2, 529, 16.5, PLUM, "center", 700);
  chip(c, "D — DAILY SEED", 250, 566, 220, 38, PLUM, "#f7d774", 16);
  chip(c, "F — FREE PLAY (all open)", 500, 566, 300, 38, TEAL, "#ffffff", 16);
  text(c, `Click either painting · Arrows + Enter claim · 1 Freeze · 2 Magnifier · 3 Wager · 4 Clue · P pause · R restart · Esc map · seed ${state.seedText}`,
    VIEW_W / 2, 628, 13.5, "#8a7a5a", "center");
  void time;
}

function renderAccusation(c, state, time) {
  const acc = state.accusation;
  c.fillStyle = PLUM; c.fillRect(0, 0, VIEW_W, 92);
  text(c, "ACCUSATION FINALE — WHICH PANEL IS THE ORIGINAL?", VIEW_W / 2, 36, 31, "#f7d774", "center", 900);
  text(c, `Race finished YOU ${acc.youScore} — VERA ${acc.veraScore}. ${acc.youWonRace ? "Accuse wrong and the gallery flips to Vera." : "Accuse right and the gallery is saved."} Clues name original traits:`,
    VIEW_W / 2, 70, 16.5, CREAM, "center");
  const leftForged = !acc.originalOnLeft;
  const seedText = `${state.seedText}-${acc.galleryIndex}`;
  drawPainting(c, acc.gallery, acc.details, ACC_PANEL_L, { forgedSide: leftForged, seedText, time, showRings: false });
  drawPainting(c, acc.gallery, acc.details, ACC_PANEL_R, { forgedSide: !leftForged, seedText, time, showRings: false });
  chip(c, "PANEL A — accuse", ACC_PANEL_L.x + 90, ACC_PANEL_L.y + ACC_PANEL_L.h + 14, 240, 36, TEAL, "#ffffff", 17);
  chip(c, "PANEL B — accuse", ACC_PANEL_R.x + 90, ACC_PANEL_R.y + ACC_PANEL_R.h + 14, 240, 36, RED, "#ffffff", 17);
  text(c, "A / ←", ACC_PANEL_L.x + ACC_PANEL_L.w / 2, ACC_PANEL_L.y - 24, 17, TEAL, "center", 900);
  text(c, "B / →", ACC_PANEL_R.x + ACC_PANEL_R.w / 2, ACC_PANEL_R.y - 24, 17, RED, "center", 900);
  acc.clues.forEach((clue, i) => {
    const x = 58 + i * 312;
    c.fillStyle = "#fff6dd"; rr(c, x, 546, 296, 72, 10); c.fill();
    c.strokeStyle = GILT; c.lineWidth = 2.5; rr(c, x, 546, 296, 72, 10); c.stroke();
    text(c, `CLUE ${i + 1}`, x + 14, 564, 14, RED, "left", 900);
    wrapText(c, clue, x + 14, 586, 268, 15, INK);
  });
}

function wrapText(c, s, x, y, maxW, size, color) {
  c.font = `700 ${size}px Georgia, serif`;
  const words = s.split(" ");
  let line = "", ly = y;
  for (const word of words) {
    if (c.measureText(line + word).width > maxW && line) {
      text(c, line.trim(), x, ly, size, color); line = ""; ly += size + 3;
    }
    line += word + " ";
  }
  if (line.trim()) text(c, line.trim(), x, ly, size, color);
}

function renderResult(c, state, time) {
  renderMap(c, state, time);
  c.fillStyle = "rgba(46,34,51,0.62)"; c.fillRect(0, 0, VIEW_W, VIEW_H);
  const r = state.lastResult || { won: false, title: "", note: "" };
  c.fillStyle = CREAM; rr(c, 212, 190, 600, 250, 18); c.fill();
  c.strokeStyle = r.won ? TEAL : RED; c.lineWidth = 5; rr(c, 212, 190, 600, 250, 18); c.stroke();
  text(c, state.screen === "end" ? (state.burn >= 3 ? "THE EVIDENCE BURNS" : "THE MUSEUM IS SAFE") : r.title,
    VIEW_W / 2, 245, 30, r.won ? TEAL : RED, "center", 900);
  wrapText(c, state.screen === "end"
    ? `Sealed ${state.cleared.filter((v) => v === "you").length}/16 galleries · Score ${state.score} · Grade ${campaignGrade(state)} · Accuracy ${state.totalClicks ? Math.round(state.totalHits / state.totalClicks * 100) : 100}%`
    : r.note, 262, 300, 500, 18, INK);
  text(c, `Score ${state.score} · Burn ${state.burn}/3 · Grade ${campaignGrade(state)}`, VIEW_W / 2, 362, 18, PLUM, "center", 900);
  chip(c, state.screen === "end" ? "ENTER — NEW CAMPAIGN" : "ENTER — MUSEUM MAP", 362, 388, 300, 40, PLUM, "#f7d774", 16);
}
