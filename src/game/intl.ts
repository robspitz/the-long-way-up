import { nationOf, overall } from "./core";
import type { CapMark, Game, Position } from "./types";

/** Caps that get a presentation, a cap in a box and a line in the paper. */
export const CAP_MARKS = [1, 10, 25, 50, 75, 100, 125, 150];

/** Goals per cap by position: strikers score, centre-halves wait for corners, keepers do not. */
const RATE: Record<Position, number> = {
  GK: 0,
  CB: 0.05,
  FB: 0.055,
  DM: 0.06,
  CM: 0.09,
  AM: 0.17,
  W: 0.2,
  ST: 0.36,
};

function roll(seed: number, n: number): number {
  let h = (seed ^ Math.imul(n + 1, 2654435761)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const ORD = (n: number) => (n === 1 ? "first" : `${n}th`);

function markFor(g: Game, n: number): CapMark {
  const nat = g.player.nation;
  const parent = g.people.family.parent;
  const texts: Record<number, string> = {
    1: `Your first cap for ${nat}. An actual cap, with a tassel, in a box, handed over by a man in a blazer who got your name nearly right. ${parent.charAt(0).toUpperCase() + parent.slice(1)} cried in the stand and denies it.`,
    10: `Ten caps for ${nat}. No ceremony, but the kit man has given you a peg of your own, and that is the real honour.`,
    25: `Twenty-five caps for ${nat}. A framed shirt, presented at the team hotel between the soup and the chicken.`,
    50: `Fifty caps for ${nat}. A golden cap, presented on the pitch before kick-off, with your family lined up beside you trying to work out where to look. The crowd stood. You pretended to have something in your eye.`,
    75: `Seventy-five caps for ${nat}. A silver salver this time. Nobody knows what a salver is for, including the man who presented it.`,
    100: `One hundred caps for ${nat}. A guard of honour from both teams, a golden cap with "100" stitched on it, and a short film on the big screen featuring three haircuts you had hoped were lost. Very few people have ever done this. You are now one of them.`,
    125: `A hundred and twenty-five caps for ${nat}. They have run out of things to give you and have settled on a painting. It looks a bit like you.`,
    150: `A hundred and fifty caps for ${nat}. The federation has named a meeting room after you. It seats eight.`,
  };
  return {
    n,
    title: n === 1 ? "International debut" : n === 100 ? "A hundred caps" : `${n} caps`,
    text: texts[n] ?? `Your ${ORD(n)} cap for ${nat}.`,
  };
}

export interface Awarded {
  caps: number;
  goals: number;
  mark: CapMark | null;
}

/**
 * The one place caps are handed out: counts them, works out the goals that came with them,
 * and notices a milestone. Uses the career seed, not the dice, so the season plays the same.
 */
export function awardCaps(g: Game, n: number): Awarded {
  const before = g.caps;
  const nat = nationOf(g);
  const edge = Math.min(1.3, Math.max(0.5, 0.9 + (overall(g) - nat.lvl) / 20));
  const rate = RATE[g.player.position] * edge;
  let goals = 0;
  for (let i = 0; i < n; i++) if (roll(g.seed, before + i) < rate) goals++;
  g.caps = before + n;
  g.intlGoals = (g.intlGoals ?? 0) + goals;
  const crossed = CAP_MARKS.filter((m) => before < m && g.caps >= m);
  const top = crossed[crossed.length - 1];
  const mark = top ? markFor(g, top) : null;
  if (mark && (mark.n === 1 || mark.n >= 50))
    g.memories.push({
      year: g.year + 1,
      text:
        mark.n === 1
          ? `Won his first cap for ${g.player.nation}.`
          : `Won his ${ORD(mark.n)} cap for ${g.player.nation}, and was given a golden one to prove it.`,
      kind: "life",
      clubId: g.clubId,
      good: true,
    });
  return { caps: n, goals, mark };
}

/** "3 caps, 1 goal" */
export function capsLine(caps: number, goals: number): string {
  const c = `${caps} cap${caps === 1 ? "" : "s"}`;
  return goals > 0 ? `${c}, ${goals} goal${goals === 1 ? "" : "s"}` : c;
}

export interface Watch {
  /** 0-1: how far along the road to a call-up. */
  pct: number;
  need: number;
  ovr: number;
  label: string;
  line: string;
}

/** For the uncapped: how far off the phone call is, and what would bring it closer. */
export function callUpWatch(g: Game): Watch | null {
  if (g.caps > 0 || g.intlActive) return null;
  const nat = nationOf(g);
  const ovr = Math.round(overall(g));
  // Interest starts four below the squad's level; three above it you are hard to leave out.
  const need = nat.lvl - 4;
  const sure = nat.lvl + 3;
  const pct = Math.min(1, Math.max(0.03, (ovr - (need - 20)) / (sure - (need - 20))));
  const gap = need - ovr;
  const playing = g.role === "Star" || g.role === "Starter";
  let label: string;
  let line: string;
  if (g.age > 36) {
    label = "Ship sailed";
    line = `${nat.name} do not hand out debuts at ${g.age}. It was a good dream and it cost nothing.`;
  } else if (gap > 12) {
    label = "Not on the radar";
    line = `${nat.name} pick from players rated about ${need} and up. You are ${ovr}. Keep going; nobody is watching yet, which takes the pressure off.`;
  } else if (gap > 5) {
    label = "A long shot";
    line = `About ${gap} points short of ${nat.name}'s reckoning (${need}). A scout has your name in a notebook, spelled wrong.`;
  } else if (gap > 0) {
    label = "Getting warm";
    line = `${gap} point${gap === 1 ? "" : "s"} off being in the conversation for ${nat.name} (${need}). One good season would do it.`;
  } else if (!playing) {
    label = "Good enough, not playing";
    line = `You are good enough for ${nat.name} on paper. They pick players who start every week, and you don't. Get in the team and the phone rings.`;
  } else if (ovr < sure) {
    label = "In the conversation";
    line = `In the conversation for ${nat.name}. Every point above ${need} and every headline shortens the odds; at ${sure} you would be hard to leave out.`;
  } else {
    label = "Any day now";
    line = `${nat.name} have run out of reasons not to pick you. Keep your phone charged.`;
  }
  return { pct, need, ovr, label, line };
}

/**
 * What the report's international box says. An uncapped player who wasn't picked gets the
 * call-up watch and nothing else, because the season's line would only say the same thing twice.
 */
export function intlBox(
  g: Game,
  r: { intlCalled: boolean; intlText: string },
): { text: string | null; watch: Watch | null } {
  const watch = r.intlCalled ? null : callUpWatch(g);
  return { text: watch ? null : r.intlText, watch };
}
