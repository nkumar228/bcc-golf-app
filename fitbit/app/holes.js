// Picks the hole automatically. Pure logic so it can be tested off the watch.
// - Start of a round: standing within 40 yds of a blue tee picks that hole.
// - During a round: once you've been on the green (within 25 yds of the middle), walking
//   to within 40 yds of the next tee, and 40+ yds from this green, moves to the next hole.
//   If the next tee is only a guess, moving 60+ yds off the green is enough.
import { dist } from "./yards";

export const nextHole = h => (h === 18 ? 1 : h + 1);
export const prevHole = h => (h === 1 ? 18 : h - 1);

export function step(state, G, me) {
  // state: { hole, started, onGreen } -> returns new hole or null when unchanged
  if (!state.started) {
    let best = null, bd = 40;
    for (let h = 1; h <= 18; h++) {
      if (G[h].tGuess) continue;
      const d = dist(me, G[h].t);
      if (d < bd) { bd = d; best = h; }
    }
    if (best !== null) { state.started = true; state.onGreen = false; if (best !== state.hole) { state.hole = best; return best; } }
    return null;
  }
  const g = G[state.hole], dg = dist(me, g.m);
  if (dg < 25) state.onGreen = true;
  if (!state.onGreen) return null;
  const n = nextHole(state.hole), nt = G[n];
  const ready = nt.tGuess ? dg > 60 : (dg > 40 && dist(me, nt.t) < 40);
  if (ready) { state.hole = n; state.onGreen = false; return n; }
  return null;
}
