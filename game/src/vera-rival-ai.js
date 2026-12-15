// vera-rival-ai.js — one job: Vera the Forger's claim clock and hunting order.
const TIER_RANK = { obvious: 0, subtle: 1, master: 2 };

// Vera hunts Obvious first, then Subtle, then Masterstrokes — stated on the cover so the
// player races her for the easy points and saves masterstrokes for wager turns.
export function veraNextClaim(details) {
  const open = details.filter((d) => !d.claimedBy);
  if (!open.length) return null;
  open.sort((a, b) => TIER_RANK[a.tier] - TIER_RANK[b.tier] || a.id - b.id);
  return open[0];
}

// Seconds until Vera's next claim. She speeds up as the remain counter drops, in later
// galleries, under Crowd Hour, and after the player has made 3 wrong accusations.
export function veraIntervalSeconds(state) {
  const remain = state.details.filter((d) => !d.claimedBy).length;
  let base = 10.5 - state.galleryIndex * 0.28;
  base *= 0.62 + (remain / 14) * 0.55;
  if (state.gallery.modifier === "crowd") base *= 0.82;
  if (state.wrong >= 3) base *= 0.74;
  return Math.max(3.4, base);
}

export function veraTaunt(state) {
  if (state.veraScore >= 7) return "One more and the evidence burns.";
  if (state.youScore >= 7) return "Careful, curator. I forged that one too.";
  if (state.wrong >= 3) return "Three false accusations. I work faster now.";
  if (state.wagerArmed) return "A wager? How generous of you.";
  return "Tick. Another detail is mine.";
}
