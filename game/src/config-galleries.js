// config-galleries.js — one job: the 16-gallery campaign table, tiers, modifiers and priced rules.
export const VIEW_W = 1024;
export const VIEW_H = 640;
export const DETAILS_PER_GALLERY = 14;
export const CLAIM_TARGET = 8;

export const TIERS = [
  { id: "obvious", label: "Obvious", points: 10, count: 5, color: "#1b9e8f" },
  { id: "subtle", label: "Subtle", points: 40, count: 5, color: "#e08a1e" },
  { id: "master", label: "Masterstroke", points: 100, count: 4, color: "#b03a7a" },
];

export const MODIFIERS = [
  { id: "none", label: "Open Wing", note: "No modifier — a clean hunt." },
  { id: "dim", label: "Dim Wing", note: "Lamps low: edges fall into shadow." },
  { id: "crowd", label: "Crowd Hour", note: "Visitors drift past; Vera claims faster." },
  { id: "scaffold", label: "Restoration Scaffolding", note: "Poles cross both canvases." },
  { id: "twin", label: "Twin Signatures", note: "Decoy signatures crowd the corners." },
];

export const TOOLS = [
  { key: "1", id: "freeze", label: "FREEZE VERA", price: 150, note: "Vera paused 8s" },
  { key: "2", id: "magnifier", label: "MAGNIFIER", price: 75, note: "pulse one unfound" },
  { key: "3", id: "wager", label: "WAGER x2", price: 0, note: "miss = Vera free claim" },
  { key: "4", id: "clue", label: "CLUE CARD", price: 200, note: "tier + quadrant" },
];

// scene: portrait | still | landscape | market | maproom. Palettes stay bright gilt/cream so
// forged details read at contact-sheet size; difficulty comes from the race, not murk.
export const GALLERIES = [
  { name: "The Gilt Portrait", scene: "portrait", sky: "#f3d9a4", far: "#c96f4a", near: "#7a3b5e", accent: "#1b9e8f", modifier: "none" },
  { name: "Pears for a Patron", scene: "still", sky: "#f7e3b0", far: "#d98e4a", near: "#8a5a2b", accent: "#b03a7a", modifier: "none" },
  { name: "Harbour at First Light", scene: "landscape", sky: "#bfe3ea", far: "#5e9db8", near: "#2e6b7a", accent: "#e4572e", modifier: "none" },
  { name: "Market of Flags", scene: "market", sky: "#f9dfae", far: "#e08a1e", near: "#9c4a2f", accent: "#1b9e8f", modifier: "none" },
  { name: "The Cartographer's Room", scene: "maproom", sky: "#efe0b8", far: "#b08948", near: "#5e4a2f", accent: "#38618c", modifier: "dim" },
  { name: "Madame in Teal", scene: "portrait", sky: "#d9ecd9", far: "#5e9c7a", near: "#274e4a", accent: "#e4572e", modifier: "crowd" },
  { name: "Vase of Paper Suns", scene: "still", sky: "#fbe8c8", far: "#e8b04a", near: "#a8642c", accent: "#38618c", modifier: "scaffold" },
  { name: "River of Small Boats", scene: "landscape", sky: "#cfe8d8", far: "#6fae8a", near: "#2f6b4f", accent: "#e08a1e", modifier: "twin" },
  { name: "Spice Rows at Noon", scene: "market", sky: "#fbe3ae", far: "#d9734a", near: "#7a3b2e", accent: "#1b9e8f", modifier: "dim" },
  { name: "Atlas of Lost Coasts", scene: "maproom", sky: "#e6ddc0", far: "#8a9c5e", near: "#4a5e3a", accent: "#b03a7a", modifier: "crowd" },
  { name: "The Violinist's Sister", scene: "portrait", sky: "#f3d3c0", far: "#c96a6a", near: "#6b2e3e", accent: "#38618c", modifier: "scaffold" },
  { name: "Clocks, Keys and Lemons", scene: "still", sky: "#eef0d0", far: "#b8b04a", near: "#6b6b2e", accent: "#e4572e", modifier: "twin" },
  { name: "Orchard Above the Sea", scene: "landscape", sky: "#bfe0ea", far: "#7ab8c9", near: "#3a7a5e", accent: "#b03a7a", modifier: "crowd" },
  { name: "Night Market Lanterns", scene: "market", sky: "#f3cf9e", far: "#c95e3a", near: "#5e2e4a", accent: "#f2c14e", modifier: "dim" },
  { name: "The Meridian Cabinet", scene: "maproom", sky: "#e8dfc8", far: "#9c7a48", near: "#4a3a5e", accent: "#1b9e8f", modifier: "scaffold" },
  { name: "Vera, Self-Portrait", scene: "portrait", sky: "#ead9f0", far: "#9c6ab8", near: "#3e2e5e", accent: "#e4572e", modifier: "twin" },
];

export function modifierOf(gallery) {
  return MODIFIERS.find((m) => m.id === gallery.modifier) || MODIFIERS[0];
}
export function tierOf(id) {
  return TIERS.find((t) => t.id === id) || TIERS[0];
}
