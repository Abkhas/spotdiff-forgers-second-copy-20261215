// difference-forge.js — one job: forge exactly 14 fair, readable differences per gallery.
import { DETAILS_PER_GALLERY, TIERS } from "./config-galleries.js";
import { makeRandom } from "./seeded-random.js";

// Each kind is drawn by painting-scenes.js as the SAME object in both panels; Vera's
// copy quietly loses or moves one part (a petal, a stripe, a collar). The clue text
// names the original trait, which is what the accusation finale asks the player to trust.
export const DETAIL_KINDS = [
  { kind: "moon", original: "a gold crescent with a companion star", forged: "the same crescent, its star gone" },
  { kind: "star", original: "a gold star with a ruby centre", forged: "the same star, centre plain" },
  { kind: "flower", original: "a pink flower with five petals", forged: "the same flower, four petals" },
  { kind: "flag", original: "a red flag with a white stripe", forged: "the same flag, stripe gone" },
  { kind: "lamp", original: "a lamp lit amber with a halo", forged: "the same lamp unlit" },
  { kind: "bird", original: "a blue bird with three wing feathers", forged: "the same bird, two feathers" },
  { kind: "fruit", original: "an orange with its leaf on", forged: "the same orange, leaf gone" },
  { kind: "window", original: "a window with cross panes", forged: "the same window, mullion gone" },
  { kind: "hat", original: "a plum top hat with a gold band", forged: "the same hat, band gone" },
  { kind: "key", original: "a brass key with two teeth", forged: "the same key, one tooth" },
  { kind: "boat", original: "a boat whose white sail bears a red stripe", forged: "the same boat, stripe gone" },
  { kind: "clock", original: "a clock with its minute hand past the hour", forged: "the same clock, minute hand mirrored" },
  { kind: "cat", original: "a black cat wearing a red collar and bell", forged: "the same cat, collar gone" },
  { kind: "umbrella", original: "a red-and-white striped umbrella", forged: "the same umbrella, one panel repainted red" },
  { kind: "candle", original: "a candle with a tall flame", forged: "the same candle snuffed to a wisp" },
  { kind: "gem", original: "a ruby cut with bright facet lines", forged: "the same ruby, facets polished away" },
  { kind: "ribbon", original: "a pink bow with two equal loops", forged: "the same bow, one loop tied smaller" },
  { kind: "leaf", original: "a green leaf with its veins drawn", forged: "the same leaf, veins gone" },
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
    // Top row starts low enough that claim chips clear the frame plaque.
    y: 0.175 + c.row * 0.33 + rng.range(-0.03, 0.03),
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
