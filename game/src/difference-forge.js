// difference-forge.js — one job: forge exactly 14 fair, readable differences per gallery.
import { DETAILS_PER_GALLERY, TIERS } from "./config-galleries.js";
import { makeRandom } from "./seeded-random.js";

// Each kind is drawn by painting-scenes.js in an original and a forged form. The clue text
// names the original trait, which is what the accusation finale asks the player to trust.
export const DETAIL_KINDS = [
  { kind: "moon", original: "a gold crescent moon", forged: "a silver full moon" },
  { kind: "star", original: "a five-point gold star", forged: "a teal diamond star" },
  { kind: "flower", original: "a pink five-petal flower", forged: "a blue three-petal flower" },
  { kind: "flag", original: "a red triangular flag", forged: "a teal rectangular flag" },
  { kind: "lamp", original: "a lit amber lamp", forged: "an unlit grey lamp" },
  { kind: "bird", original: "a bird flying left", forged: "a bird flying right" },
  { kind: "fruit", original: "a round orange fruit", forged: "a striped green fruit" },
  { kind: "window", original: "a window with cross panes", forged: "a window with one pane" },
  { kind: "hat", original: "a tall plum hat", forged: "a flat teal cap" },
  { kind: "key", original: "a brass key pointing up", forged: "a silver key pointing down" },
  { kind: "boat", original: "a boat with a white sail", forged: "a boat with a red sail" },
  { kind: "clock", original: "a clock showing noon", forged: "a clock showing six" },
  { kind: "cat", original: "a black cat sitting", forged: "a white cat standing" },
  { kind: "umbrella", original: "a striped umbrella open", forged: "a plain umbrella closed" },
  { kind: "candle", original: "a candle with a tall flame", forged: "a candle snuffed out" },
  { kind: "gem", original: "a cut ruby gem", forged: "a round sapphire gem" },
  { kind: "ribbon", original: "a bow ribbon", forged: "a straight ribbon" },
  { kind: "leaf", original: "a green oak leaf", forged: "a gold maple leaf" },
];

// Spread slots: a jittered 5x3 lattice minus one cell, so details cover the whole canvas
// and never stack. Positions are normalised (0..1) inside a painting panel.
function spreadSlots(rng) {
  const cells = [];
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 5; col++) cells.push({ col, row });
  const chosen = rng.shuffle(cells).slice(0, DETAILS_PER_GALLERY);
  return chosen.map((c) => ({
    x: 0.09 + c.col * 0.205 + rng.range(-0.028, 0.028),
    y: 0.14 + c.row * 0.34 + rng.range(-0.05, 0.05),
  }));
}

export function forgeGallery(seedText, galleryIndex) {
  const rng = makeRandom(`${seedText}|gallery-${galleryIndex}`);
  const kinds = rng.shuffle(DETAIL_KINDS).slice(0, DETAILS_PER_GALLERY);
  const slots = spreadSlots(rng);
  const tierBag = [];
  for (const tier of TIERS) for (let i = 0; i < tier.count; i++) tierBag.push(tier.id);
  const tiers = rng.shuffle(tierBag);
  return kinds.map((k, i) => ({
    id: i,
    kind: k.kind,
    original: k.original,
    forged: k.forged,
    tier: tiers[i],
    x: slots[i].x,
    y: slots[i].y,
    // Masterstrokes are drawn a touch smaller; obvious ones bold. All stay readable.
    size: tiers[i] === "obvious" ? 1.18 : tiers[i] === "subtle" ? 0.98 : 0.82,
    claimedBy: null, // null | "you" | "vera"
    claimOrder: 0,
  }));
}

export function quadrantName(detail) {
  const ns = detail.y < 0.5 ? "upper" : "lower";
  const ew = detail.x < 0.5 ? "left" : "right";
  return `${ns}-${ew}`;
}
