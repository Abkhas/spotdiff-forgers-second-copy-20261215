// main-game-loop.js — one job: boot, fit canvas to window, run the frame loop.
import { VIEW_H, VIEW_W } from "./config-galleries.js";
import { newCampaign, tickRace } from "./campaign-state.js";
import { render } from "./render-museum.js";
import { bindInput } from "./input-keyboard-mouse.js";
import { dailySeedText } from "./seeded-random.js";
import { shotState } from "./shot-seeded-states.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const shot = params.get("shot");
const seed = params.get("seed") || dailySeedText();

let state = shot ? shotState(shot, `shot-${seed}`) : newCampaign(seed, "campaign");
if (!shot) state.message = "Daily seed loaded. Press Enter for gallery 1, F for free play, or click a gallery.";

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}
window.addEventListener("resize", fitCanvas);
fitCanvas();
bindInput(canvas, () => state, (next) => { state = next; });

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) tickRace(state, dt); // shot states stay frozen exactly as seeded
  render(ctx, state, shot ? 1200 : now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
