// shot-seeded-states.js — one job: seeded mid-game states for screenshots (?shot=cover|map|late|finale).
// These are real game states reached through the same claim path, frozen for the camera.
import { newCampaign, startGallery } from "./campaign-state.js";

function claimInOrder(race, plan) {
  // plan: array of "you"|"vera"; claims take details in tier-mixed order so rings spread.
  const order = race.details.slice().sort((a, b) => (a.id * 5) % 14 - (b.id * 5) % 14);
  plan.forEach((who, i) => {
    const d = order[i];
    d.claimedBy = who;
    d.claimOrder = race.claimCounter + 1;
    d.claimedAt = i * 0.9; // settled rings for the camera; the last is mid-pop
    race.claimCounter++;
    if (who === "you") race.youScore++; else race.veraScore++;
  });
  race.elapsed = plan.length * 0.9 - 0.55;
}

export function shotState(name, seedText) {
  const c = newCampaign(seedText, "campaign");
  if (name === "map") {
    c.cleared = c.cleared.map((_, i) => (i < 6 ? "you" : i === 6 ? "vera" : null));
    c.burn = 1; c.score = 2840; c.totalClicks = 62; c.totalHits = 54; c.toolsUsed = 3;
    c.message = "6 galleries sealed, 1 burned. Gallery 8 waits: River of Small Boats, Twin Signatures.";
    return c;
  }
  if (name === "late") {
    c.cleared = c.cleared.map((_, i) => (i < 10 ? "you" : null));
    c.score = 5120; c.totalClicks = 96; c.totalHits = 84;
    const race = startGallery(c, 12); // Orchard Above the Sea, Crowd Hour
    claimInOrder(race, ["you", "vera", "you", "you", "vera", "you", "vera", "you", "vera", "you", "vera", "you", "vera"]);
    race.combo = 5; race.clicks = 8; race.hits = 7; race.wrong = 1;
    race.wagerArmed = true; race.veraTimer = 3; race.veraInterval = 4;
    race.galleryTimeLeft = 12;
    race.toast = "MATCH POINT 7–6 · WAGER x2 + combo x3 — MASTERSTROKE PAYS 600";
    race.toastLeft = 99; race.toastKind = "you";
    race.flash = ""; race.flashLeft = 0;
    return c;
  }
  if (name === "finale") {
    c.score = 3980; c.totalClicks = 70; c.totalHits = 61;
    const race = startGallery(c, 10);
    claimInOrder(race, ["you", "vera", "you", "vera", "you", "you", "vera", "you", "vera", "you", "vera", "you", "vera", "you"]);
    race.youScore = 8; race.veraScore = 6;
    const rngClues = race.details.slice(2, 5).map((d, i) =>
      `The original held ${d.original} (${d.y < 0.5 ? "upper" : "lower"}-${d.x < 0.5 ? "left" : "right"}).`);
    c.accusation = {
      gallery: race.gallery, galleryIndex: 10, details: race.details,
      youWonRace: true, originalOnLeft: false, clues: rngClues, picked: null,
      youScore: 8, veraScore: 6,
    };
    c.screen = "accusation";
    return c;
  }
  // cover: mid-race, YOU 5 — VERA 4, 5 remain, Vera claims in 4s
  c.cleared = c.cleared.map((_, i) => (i < 2 ? "you" : null));
  c.score = 1240; c.totalClicks = 20; c.totalHits = 17;
  const race = startGallery(c, 2); // Harbour at First Light
  claimInOrder(race, ["you", "vera", "you", "you", "vera", "you", "vera", "you", "vera"]);
  race.combo = 3; race.clicks = 6; race.hits = 5; race.wrong = 1;
  race.veraTimer = 4; race.veraInterval = 6;
  race.galleryTimeLeft = 47;
  // Last claim is a Masterstroke you just took — swap it into claim slot 9 so the
  // toast, ring and +100 pill all tell the same true story.
  const last = race.details.find((d) => d.claimOrder === 9);
  const master = race.details.find((d) => !d.claimedBy && d.tier === "master");
  if (last && master && last.tier !== "master") {
    master.claimedBy = "you"; master.claimOrder = 9; master.claimedAt = last.claimedAt;
    last.claimedBy = null; last.claimOrder = 0;
  }
  race.toast = "+100 MASTERSTROKE — VERA 4s BEHIND";
  race.toastLeft = 99; race.toastKind = "you";
  race.flash = ""; race.flashLeft = 0;
  return c;
}
