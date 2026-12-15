// input-keyboard-mouse.js — one job: mouse + keyboard into campaign actions.
import { ACC_PANEL_L, ACC_PANEL_R, MAP_CELLS, PANEL_L, PANEL_R, TOOL_BOXES } from "./render-museum.js";
import { newCampaign, pickAccusation, playerClick, startGallery, useTool } from "./campaign-state.js";
import { dailySeedText } from "./seeded-random.js";

function inside(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }
function panelNorm(x, y, r) { return { nx: (x - r.x) / r.w, ny: (y - r.y) / r.h }; }

export function bindInput(canvas, getState, setState) {
  const toGame = (ev) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) * (canvas.width / rect.width),
      y: (ev.clientY - rect.top) * (canvas.height / rect.height),
    };
  };
  canvas.addEventListener("pointerdown", (ev) => {
    const state = getState();
    const { x, y } = toGame(ev);
    if (state.paused) return;
    if (state.screen === "map") {
      for (const cell of MAP_CELLS) {
        if (!inside(x, y, cell)) continue;
        const unlocked = cell.index === 0 || state.cleared[cell.index - 1] !== null || state.cleared[cell.index] !== null || state.mode === "free";
        if (unlocked) startGallery(state, cell.index);
        else state.message = "That wing is sealed — clear the gallery before it first (or press F for free play).";
        return;
      }
      if (y > 565 && y < 615 && x > 240 && x < 480) setState(newCampaign(dailySeedText(), "campaign"));
      if (y > 565 && y < 615 && x > 490 && x < 810) setState(newCampaign(`free-${Date.now()}`, "free"));
      return;
    }
    if (state.screen === "race") {
      for (const box of TOOL_BOXES) if (inside(x, y, box)) { useTool(state, box.id); return; }
      if (inside(x, y, PANEL_L)) { const p = panelNorm(x, y, PANEL_L); state.race.cursor = { x: p.nx, y: p.ny, side: 0 }; playerClick(state, p.nx, p.ny); }
      else if (inside(x, y, PANEL_R)) { const p = panelNorm(x, y, PANEL_R); state.race.cursor = { x: p.nx, y: p.ny, side: 1 }; playerClick(state, p.nx, p.ny); }
      return;
    }
    if (state.screen === "accusation") {
      if (inside(x, y, ACC_PANEL_L)) pickAccusation(state, true);
      else if (inside(x, y, ACC_PANEL_R)) pickAccusation(state, false);
      return;
    }
    if (state.screen === "result") { state.screen = "map"; return; }
    if (state.screen === "end") setState(newCampaign(dailySeedText(), "campaign"));
  });

  window.addEventListener("keydown", (ev) => {
    const state = getState();
    const key = ev.key.toLowerCase();
    if (key === "p") { state.paused = !state.paused; return; }
    if (state.paused) return;
    if (state.screen === "map") {
      if (key === "d") setState(newCampaign(dailySeedText(), "campaign"));
      else if (key === "f") setState(newCampaign(`free-${Date.now()}`, "free"));
      else if (key === "enter") {
        const next = state.cleared.findIndex((v) => v === null);
        startGallery(state, next < 0 ? 0 : next);
      }
      return;
    }
    if (state.screen === "race") {
      const race = state.race;
      const step = ev.shiftKey ? 0.012 : 0.04;
      if (key === "arrowleft") race.cursor.x = Math.max(0.02, race.cursor.x - step);
      else if (key === "arrowright") race.cursor.x = Math.min(0.98, race.cursor.x + step);
      else if (key === "arrowup") race.cursor.y = Math.max(0.03, race.cursor.y - step);
      else if (key === "arrowdown") race.cursor.y = Math.min(0.97, race.cursor.y + step);
      else if (key === "tab") { ev.preventDefault(); race.cursor.side = 1 - race.cursor.side; }
      else if (key === "enter" || key === " ") { ev.preventDefault(); playerClick(state, race.cursor.x, race.cursor.y); }
      else if (key === "1") useTool(state, "freeze");
      else if (key === "2") useTool(state, "magnifier");
      else if (key === "3" || key === "w") useTool(state, "wager");
      else if (key === "4" || key === "c") useTool(state, "clue");
      else if (key === "r") startGallery(state, race.galleryIndex);
      else if (key === "escape") { state.screen = "map"; state.race = null; }
      return;
    }
    if (state.screen === "accusation") {
      if (key === "a" || key === "arrowleft") pickAccusation(state, true);
      else if (key === "b" || key === "arrowright") pickAccusation(state, false);
      return;
    }
    if (key === "enter" || key === " ") {
      if (state.screen === "result") state.screen = "map";
      else if (state.screen === "end") setState(newCampaign(dailySeedText(), "campaign"));
    }
  });
}
