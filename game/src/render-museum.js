// render-museum.js — one job: draw every screen (map, race cover, accusation, result) legibly.
import { CLAIM_TARGET, GALLERIES, TOOLS, VIEW_H, VIEW_W, modifierOf } from "./config-galleries.js";
import { accuracy, campaignGrade, comboMultiplier, remainCount } from "./campaign-state.js";
import { drawPainting } from "./painting-scenes.js";

export const PANEL_L = { x: 18, y: 126, w: 472, h: 334 };
export const PANEL_R = { x: 534, y: 126, w: 472, h: 334 };
export const TOOL_BOXES = TOOLS.map((t, i) => ({ ...t, x: 18 + i * 200, y: 478, w: 190, h: 68 }));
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
  c.fillStyle = CREAM; c.fillRect(0, 0, VIEW_W, VIEW_H);
  c.fillStyle = "#efdcb2"; c.fillRect(0, VIEW_H - 92, VIEW_W, 92);
  c.fillStyle = GILT; c.fillRect(0, VIEW_H - 96, VIEW_W, 4);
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
  c.fillStyle = PLUM; c.fillRect(0, 0, VIEW_W, 56);
  text(c, `OUT-CLAIM VERA 8–6 — ${remain} FORGED DETAIL${remain === 1 ? "" : "S"} REMAIN OR SHE BURNS THE EVIDENCE`,
    VIEW_W / 2, 29, 24, "#f7d774", "center", 900);
  // Scoreline: you | giant remain | vera + her tick
  text(c, `YOU ${race.youScore}`, 22, 84, 30, TEAL, "left", 900);
  pips(c, race.youScore, 150, 84, TEAL);
  c.fillStyle = PLUM; rr(c, 408, 62, 208, 52, 12); c.fill();
  text(c, `${remain} REMAIN`, VIEW_W / 2, 89, 38, "#ffffff", "center", 900);
  text(c, `VERA ${race.veraScore}`, 1002, 84, 30, RED, "right", 900);
  pips(c, race.veraScore, 874, 84, RED, true);
  const veraIn = race.freezeLeft > 0 ? `FROZEN ${Math.ceil(race.freezeLeft)}s` : `Vera claims in ${Math.max(0, race.veraTimer).toFixed(0)}s`;
  chip(c, veraIn, 806, 96, 200, 24, race.freezeLeft > 0 ? TEAL : RED, "#ffffff", 15);
  chip(c, `first to 8 · ${race.gallery.name}`, 18, 96, 330, 24, "#e5d5ae", INK, 14);
  // The pair: original left, Vera's second copy right, rings on both.
  const seedText = state.seedText;
  drawPainting(c, race.gallery, race.details, PANEL_L, { forgedSide: false, seedText: `${seedText}-${race.galleryIndex}`, time, pulseId: race.pulseId });
  drawPainting(c, race.gallery, race.details, PANEL_R, { forgedSide: true, seedText: `${seedText}-${race.galleryIndex}`, time, pulseId: race.pulseId });
  chip(c, "ORIGINAL", PANEL_L.x + PANEL_L.w / 2 - 59, PANEL_L.y - 13, 118, 26, PLUM, "#f7d774", 15);
  chip(c, "VERA'S SECOND COPY", PANEL_R.x + PANEL_R.w / 2 - 93, PANEL_R.y - 13, 186, 26, RED, "#ffffff", 15);
  if (race.lockLeft > 0) {
    c.fillStyle = "rgba(217,43,43,0.16)"; c.fillRect(PANEL_L.x, PANEL_L.y, PANEL_R.x + PANEL_R.w - PANEL_L.x, PANEL_L.h);
    text(c, `LOCKED ${race.lockLeft.toFixed(1)}s`, VIEW_W / 2, PANEL_L.y + PANEL_L.h / 2, 40, RED, "center", 900);
  }
  // Keyboard cursor
  const curPanel = race.cursor.side === 0 ? PANEL_L : PANEL_R;
  const cx = curPanel.x + race.cursor.x * curPanel.w, cy = curPanel.y + race.cursor.y * curPanel.h;
  c.strokeStyle = PLUM; c.lineWidth = 2.5;
  c.beginPath(); c.arc(cx, cy, 15, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.moveTo(cx - 21, cy); c.lineTo(cx - 8, cy); c.moveTo(cx + 8, cy); c.lineTo(cx + 21, cy);
  c.moveTo(cx, cy - 21); c.lineTo(cx, cy - 8); c.moveTo(cx, cy + 8); c.lineTo(cx, cy + 21); c.stroke();
  // Numbered priced options + the negative-EV warning
  for (const box of TOOL_BOXES) {
    const armed = box.id === "wager" && race.wagerArmed;
    const locked = box.id === "wager" && accuracy(race) < 0.7;
    c.fillStyle = armed ? "#ffb703" : "#fff6dd"; rr(c, box.x, box.y, box.w, box.h, 10); c.fill();
    c.strokeStyle = armed ? RED : GILT; c.lineWidth = armed ? 4 : 2.5; rr(c, box.x, box.y, box.w, box.h, 10); c.stroke();
    circleNum(c, box.key, box.x + 22, box.y + 22, armed ? RED : PLUM);
    text(c, box.label, box.x + 46, box.y + 22, 17, INK, "left", 900);
    text(c, box.price ? `−${box.price} pts · ${box.note}` : (locked ? "needs ≥70% accuracy" : box.note),
      box.x + 14, box.y + 50, 14.5, "#6b5a3a");
  }
  const warnX = 18 + 4 * 200;
  c.fillStyle = "#fde8e8"; rr(c, warnX, 478, 190, 68, 10); c.fill();
  c.strokeStyle = RED; c.lineWidth = 2.5; rr(c, warnX, 478, 190, 68, 10); c.stroke();
  text(c, "✕ WRONG CLICK", warnX + 14, 500, 17, RED, "left", 900);
  text(c, "combo reset · lock 3s", warnX + 14, 522, 14.5, INK);
  text(c, "Vera auto-claims easiest", warnX + 14, 538, 14.5, INK);
  // Footer: flash, economy, scale strip
  const flash = race.flashLeft > 0 ? race.flash : state.message;
  text(c, flash.length > 74 ? flash.slice(0, 73) + "…" : flash, 18, 570, 15.5, PLUM, "left", 700);
  text(c, `Score ${state.score} · Combo x${comboMultiplier(race)} · Acc ${Math.round(accuracy(race) * 100)}% · Wrong ${race.wrong}/3 · ${mod.label}`,
    1006, 570, 15, INK, "right", 700);
  text(c, "16 galleries · 224 forged details · 4 modifiers · accusation finale · daily seed — blind clicking is negative-EV: misses feed Vera.",
    VIEW_W / 2, 600, 15.5, "#6b5a3a", "center", 700);
  text(c, "Click either painting · Arrows + Enter claim · 1 Freeze · 2 Magnifier · 3 Wager · 4 Clue · P pause · R restart · Esc map",
    VIEW_W / 2, 626, 14, "#8a7a5a", "center");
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
  text(c, state.message, VIEW_W / 2, 542, 17, PLUM, "center", 700);
  chip(c, "D — DAILY SEED", 250, 566, 220, 38, PLUM, "#f7d774", 16);
  chip(c, "F — FREE PLAY (all open)", 500, 566, 300, 38, TEAL, "#ffffff", 16);
  text(c, `seed: ${state.seedText} · won ${won} · lost ${lost} · Vera hunts Obvious first and speeds up as details remain fewer`,
    VIEW_W / 2, 628, 14, "#8a7a5a", "center");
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
  text(c, "A / ←", ACC_PANEL_L.x + ACC_PANEL_L.w / 2, ACC_PANEL_L.y - 18, 17, TEAL, "center", 900);
  text(c, "B / →", ACC_PANEL_R.x + ACC_PANEL_R.w / 2, ACC_PANEL_R.y - 18, 17, RED, "center", 900);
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
