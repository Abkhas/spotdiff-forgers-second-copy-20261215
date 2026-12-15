// campaign-state.js — one job: campaign + gallery race state and every priced decision.
import { CLAIM_TARGET, GALLERIES, TOOLS, tierOf } from "./config-galleries.js";
import { forgeGallery, quadrantName } from "./difference-forge.js";
import { veraIntervalSeconds, veraNextClaim, veraTaunt } from "./vera-rival-ai.js";
import { makeRandom } from "./seeded-random.js";
import { sfx } from "./audio-synth.js";

export function newCampaign(seedText, mode = "campaign") {
  return {
    seedText, mode,
    screen: "map", // map | race | accusation | result | end
    galleryIndex: 0,
    cleared: GALLERIES.map(() => null), // null | "you" | "vera"
    burn: 0, // lose 3 galleries and Vera burns the evidence
    score: 0, toolsUsed: 0, totalClicks: 0, totalHits: 0,
    message: "Pick a gallery. First to claim 8 of 14 forged details wins it.",
    race: null, accusation: null, lastResult: null, paused: false,
  };
}

export function campaignGrade(c) {
  const won = c.cleared.filter((v) => v === "you").length;
  const acc = c.totalClicks ? c.totalHits / c.totalClicks : 1;
  let pts = won * 10 + acc * 30 - c.toolsUsed * 3 - c.burn * 8;
  if (pts >= 150) return "S — Master Curator";
  if (pts >= 120) return "A — Chief Inspector";
  if (pts >= 90) return "B — Gallery Detective";
  if (pts >= 55) return "C — Junior Curator";
  return "D — Vera keeps the keys";
}

export function startGallery(c, index) {
  const gallery = GALLERIES[index];
  const details = forgeGallery(c.seedText, index);
  c.galleryIndex = index;
  c.screen = "race";
  c.paused = false;
  c.race = {
    gallery, galleryIndex: index, details,
    youScore: 0, veraScore: 0, claimCounter: 0,
    combo: 0, wrong: 0, clicks: 0, hits: 0,
    wagerArmed: false, freezeLeft: 0, lockLeft: 0,
    veraTimer: 0, veraInterval: 0, pulseId: -1, pulseLeft: 0,
    clueText: "", flash: "", flashLeft: 0, elapsed: 0,
    galleryTimeTotal: 90, galleryTimeLeft: 90, toast: "", toastLeft: 0, toastKind: "you",
    cursor: { x: 0.5, y: 0.5, side: 0 },
  };
  c.race.veraInterval = veraIntervalSeconds(c.race);
  c.race.veraTimer = c.race.veraInterval;
  c.message = `${gallery.name}: out-claim Vera ${CLAIM_TARGET}–${CLAIM_TARGET - 2} or she burns the evidence.`;
  return c.race;
}

export function remainCount(race) {
  return race.details.filter((d) => !d.claimedBy).length;
}
export function accuracy(race) {
  return race.clicks ? race.hits / race.clicks : 1;
}
export function comboMultiplier(race) {
  return race.combo >= 5 ? 3 : race.combo >= 3 ? 2 : 1;
}

function claim(c, race, detail, who) {
  detail.claimedBy = who;
  detail.claimOrder = ++race.claimCounter;
  detail.claimedAt = race.elapsed; // renderer pops the fresh ring, then it settles
  if (who === "you") race.youScore++; else race.veraScore++;
}

function finishRace(c, race) {
  const youWonRace = race.youScore >= CLAIM_TARGET;
  // Accusation finale: panels shuffle, three clue cards name original traits.
  const rng = makeRandom(`${c.seedText}|accuse-${race.galleryIndex}`);
  const clues = rng.shuffle(race.details).slice(0, 3).map((d) =>
    `The original held ${d.original} (${quadrantName(d)}).`);
  c.accusation = {
    gallery: race.gallery, galleryIndex: race.galleryIndex, details: race.details,
    youWonRace, originalOnLeft: rng.next() < 0.5, clues, picked: null,
    youScore: race.youScore, veraScore: race.veraScore,
  };
  c.screen = "accusation";
  c.message = youWonRace
    ? "You out-claimed Vera. Now accuse: which panel is the ORIGINAL?"
    : "Vera reached 8. One accusation can still save the gallery.";
  if (youWonRace) sfx.win(); else sfx.lose();
}

// Player clicked at normalised panel coords. Returns a short event tag for the renderer.
export function playerClick(c, nx, ny) {
  const race = c.race;
  if (!race || c.screen !== "race" || c.paused) return "ignored";
  if (race.lockLeft > 0) { race.flash = "Locked out — false accusation!"; race.flashLeft = 1.2; return "locked"; }
  race.clicks++; c.totalClicks++;
  let best = null, bestDist = 0.085;
  for (const d of race.details) {
    if (d.claimedBy) continue;
    const dist = Math.hypot(d.x - nx, (d.y - ny) * 1.35);
    if (dist < bestDist) { bestDist = dist; best = d; }
  }
  if (best) {
    race.hits++; c.totalHits++;
    race.combo++;
    const mult = comboMultiplier(race) * (race.wagerArmed ? 2 : 1);
    const gained = tierOf(best.tier).points * mult;
    c.score += gained;
    claim(c, race, best, "you");
    race.flash = `${tierOf(best.tier).label} +${gained}${race.wagerArmed ? " WAGER PAID" : ""} — ${best.original} vs ${best.forged}`;
    race.flashLeft = 2.2;
    race.toast = `+${gained} ${tierOf(best.tier).label.toUpperCase()} — VERA ${Math.max(0, Math.ceil(race.veraTimer))}s BEHIND`;
    race.toastLeft = 2.2; race.toastKind = "you";
    race.wagerArmed = false;
    race.pulseId = -1;
    sfx.claim(comboMultiplier(race));
    if (race.youScore >= CLAIM_TARGET) finishRace(c, race);
    return "hit";
  }
  // Wrong click: strictly negative-EV, priced on the cover.
  race.wrong++;
  race.combo = 0;
  race.lockLeft = 3;
  const wagerLost = race.wagerArmed;
  race.wagerArmed = false;
  const gift = veraNextClaim(race.details);
  if (gift) claim(c, race, gift, "vera");
  race.flash = wagerLost
    ? "WAGER LOST — Vera claims free, combo reset, locked 3s!"
    : `Wrong! Combo reset, locked 3s, Vera auto-claims the easiest (${race.wrong} wrong${race.wrong >= 3 ? " — she speeds up" : ""}).`;
  race.flashLeft = 2.6;
  sfx.wrong();
  if (race.veraScore >= CLAIM_TARGET) finishRace(c, race);
  return "wrong";
}

export function useTool(c, toolId) {
  const race = c.race;
  if (!race || c.screen !== "race" || c.paused) return "ignored";
  const tool = TOOLS.find((t) => t.id === toolId);
  if (toolId === "wager") {
    if (accuracy(race) < 0.7) { race.flash = "Wager locked: needs ≥70% accuracy."; race.flashLeft = 2; return "locked"; }
    race.wagerArmed = !race.wagerArmed;
    race.flash = race.wagerArmed ? "WAGER ARMED: next find pays x2 — a miss gives Vera a free claim." : "Wager withdrawn.";
    race.flashLeft = 2.2; sfx.wager();
    return "wager";
  }
  if (c.score < tool.price) { race.flash = `${tool.label} costs ${tool.price} — score too low.`; race.flashLeft = 2; return "poor"; }
  c.score -= tool.price;
  c.toolsUsed++;
  if (toolId === "freeze") {
    race.freezeLeft = 8;
    race.flash = `FREEZE −${tool.price}: Vera paused 8s. Campaign grade drops.`;
    sfx.freeze();
  } else if (toolId === "magnifier") {
    const open = race.details.filter((d) => !d.claimedBy);
    const target = open.sort((a, b) => tierOf(b.tier).points - tierOf(a.tier).points)[0];
    race.pulseId = target ? target.id : -1;
    race.pulseLeft = 4;
    race.flash = `MAGNIFIER −${tool.price}: pulsing one unfound detail, both panels.`;
  } else if (toolId === "clue") {
    const target = veraNextClaim(race.details);
    race.clueText = target
      ? `CLUE −${tool.price}: a ${tierOf(target.tier).label} detail hides ${quadrantName(target)} — ${target.original}.`
      : "No details remain.";
    race.flash = race.clueText;
  }
  race.flashLeft = 3;
  if (toolId !== "freeze") sfx.tool();
  return "tool";
}

export function tickRace(c, dt) {
  const race = c.race;
  if (!race || c.screen !== "race" || c.paused) return;
  race.elapsed += dt;
  if (race.flashLeft > 0) race.flashLeft -= dt;
  if (race.toastLeft > 0) race.toastLeft -= dt;
  // The gallery clock never pauses — Freeze stops Vera, not the museum closing.
  race.galleryTimeLeft -= dt;
  if (race.galleryTimeLeft <= 0) {
    race.galleryTimeLeft = 0;
    race.flash = "The gallery closes — accusation decides it.";
    finishRace(c, race);
    return;
  }
  if (race.lockLeft > 0) race.lockLeft -= dt;
  if (race.pulseLeft > 0) { race.pulseLeft -= dt; if (race.pulseLeft <= 0) race.pulseId = -1; }
  if (race.freezeLeft > 0) { race.freezeLeft -= dt; return; }
  race.veraTimer -= dt;
  // Audible countdown in Vera's last three seconds — pressure you can hear.
  const whole = Math.ceil(race.veraTimer);
  if (whole <= 3 && whole >= 1 && race.lastTickSecond !== whole) {
    race.lastTickSecond = whole;
    sfx.tick();
  }
  if (race.veraTimer <= 0) {
    const target = veraNextClaim(race.details);
    if (target) {
      claim(c, race, target, "vera");
      race.flash = `Vera claims a ${tierOf(target.tier).label}. ${veraTaunt(race)}`;
      race.flashLeft = 2.2;
      race.toast = `VERA CLAIMS +${tierOf(target.tier).points} ${tierOf(target.tier).label.toUpperCase()} — ${veraTaunt(race)}`;
      race.toastLeft = 2.2; race.toastKind = "vera";
      sfx.vera();
    }
    race.veraInterval = veraIntervalSeconds(race);
    race.veraTimer = race.veraInterval;
    if (race.veraScore >= CLAIM_TARGET) finishRace(c, race);
  }
}

export function pickAccusation(c, pickedLeft) {
  const acc = c.accusation;
  if (!acc || acc.picked !== null) return;
  acc.picked = pickedLeft;
  const correct = pickedLeft === acc.originalOnLeft;
  // Winning the race then accusing wrong flips the gallery; losing the race then accusing
  // right saves it. Either way the accusation is the finale, never a formality.
  const youTakeGallery = acc.youWonRace === correct ? acc.youWonRace : correct;
  const finalYou = acc.youWonRace ? correct : correct;
  void youTakeGallery;
  if (finalYou) {
    c.cleared[acc.galleryIndex] = "you";
    c.score += 300;
    c.lastResult = { won: true, title: "ORIGINAL SEALED +300", note: "The clues held. Vera's second copy goes to the vault." };
    sfx.win();
  } else {
    c.cleared[acc.galleryIndex] = "vera";
    c.burn++;
    c.lastResult = {
      won: false,
      title: acc.youWonRace ? "WRONG ACCUSATION — GALLERY FLIPS TO VERA" : "VERA BURNS THE EVIDENCE",
      note: `Burn meter ${c.burn}/3. ${c.burn >= 3 ? "Three galleries burned — the trail is ash." : "Lose 3 galleries and the evidence burns."}`,
    };
    sfx.lose();
  }
  const allDone = c.cleared.every((v) => v !== null);
  c.screen = c.burn >= 3 || allDone ? "end" : "result";
  c.message = c.lastResult.title;
}
