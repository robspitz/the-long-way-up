import { clamp, getClub, money } from "./core";
import type { Game, Role } from "./types";

const RANK: Record<Role, number> = { Bench: 0, Rotation: 1, Starter: 2, Star: 3 };

/** He wears the armband at the club he is at now. */
export const isCaptain = (g: Game): boolean => !!g.clubId && g.notes["captain"] === g.clubId;
/** Years of service that a club thinks twice about before selling or lowballing. */
export const longServing = (g: Game): boolean => !g.parentClubId && g.clubSeasons >= 4;
/** How rare being sold over his head becomes for a man who has stayed. */
export const saleFactor = (g: Game): number =>
  isCaptain(g) ? 0.15 : g.clubSeasons >= 8 ? 0.2 : longServing(g) ? 0.4 : 1;

/** What the club pays to keep a man who has stayed, as a multiple of his present wage. */
export function renewalFloor(g: Game): number {
  const long = longServing(g);
  if (g.age >= 32) return long ? 0.9 : 0.7;
  return long ? 1.04 + Math.min(0.1, g.clubSeasons * 0.01) + (isCaptain(g) ? 0.03 : 0) : 0.95;
}

const MARKS = [5, 10, 12, 15, 20] as const;
const WHAT: Record<(typeof MARKS)[number], string> = {
  5: "a loyalty bonus",
  10: "a testimonial",
  12: "a statue fund",
  15: "a stand in your name",
  20: "the statue itself",
};

/** The next thing staying earns, for the summer screen. */
export function nextLoyalty(g: Game): { seasons: number; what: string } | null {
  if (g.parentClubId || !g.clubId) return null;
  const next = MARKS.find((m) => m > g.clubSeasons);
  return next ? { seasons: next, what: WHAT[next] } : null;
}

/**
 * What a club gives a man for staying, each summer: a bonus at five years, the armband, a
 * testimonial at ten, a statue fund at twelve, a stand at fifteen and the statue at twenty.
 * Each happens once at a club, and none of it throws the dice.
 */
export function loyaltySummer(g: Game): string[] {
  if (!g.clubId || g.parentClubId) return [];
  const club = getClub(g.clubId).name;
  const n = g.clubSeasons;
  if (g.notes["loyClub"] !== g.clubId) {
    g.notes["loyClub"] = g.clubId;
    for (const m of MARKS) delete g.flags[`loy${m}`];
  }
  const news: string[] = [];
  const first = (m: number) => {
    if (n < m || g.flags[`loy${m}`]) return false;
    g.flags[`loy${m}`] = g.year;
    return true;
  };
  const love = (v: number) => {
    g.meters.fans = clamp(g.meters.fans + v, 0, 100);
    g.maxFans = Math.max(g.maxFans, g.meters.fans);
  };
  const remember = (text: string) =>
    g.memories.push({ year: g.year, text, kind: "life", clubId: g.clubId, good: true });

  if (first(5)) {
    const bonus = g.wage * 6;
    g.savings += bonus;
    love(6);
    news.push(
      `Five years at ${club}. The chairman has paid a loyalty bonus of ${money(bonus)}, and presented it in an envelope, in front of a photographer, as though it were a raffle prize.`,
    );
  }
  const armband =
    !isCaptain(g) &&
    ((n >= 6 && RANK[g.role] >= 2 && g.meters.trust >= 45) || (n >= 8 && RANK[g.role] >= 1));
  if (armband) {
    g.notes["captain"] = g.clubId;
    g.flags["captain"] = g.year;
    g.meters.trust = clamp(g.meters.trust + 8, 0, 100);
    love(4);
    g.legacyPts += 1;
    remember(`Made club captain at ${club}.`);
    news.push(
      `${g.manager} has made you club captain of ${club}. The armband is too big, as they always are. Your first duty is the coin toss. Your second is the Christmas night out, which is harder.`,
    );
  } else if (isCaptain(g)) g.meters.trust = clamp(g.meters.trust + 3, 0, 100);
  if (first(10)) {
    const gate = g.wage * 12;
    g.savings += gate;
    g.flags["testimonial"] = g.year;
    g.legacyPts += 2;
    love(8);
    remember(`Ten years at ${club}, and a testimonial on a wet Tuesday to prove it.`);
    news.push(
      `Ten years at ${club}. The supporters' trust gave you a testimonial: a full house on a wet Tuesday, a brochure with an advert from every plumber in the town, and ${money(gate)} from the gate, which by tradition is yours.`,
    );
  }
  if (first(12)) {
    g.legacyPts += 2;
    love(5);
    remember(
      `The supporters at ${club} started collecting for a statue of him while he was still playing.`,
    );
    news.push(
      `Twelve years at ${club}. The supporters' trust has started a fund for a statue. There is a bucket at every turnstile. You have been asked which pose, and have said you would rather not be pointing.`,
    );
  }
  if (first(15)) {
    g.legacyPts += 3;
    g.notes["stand"] = g.clubId;
    love(6);
    remember(`Had a stand named after him at ${club} with his career still going.`);
    news.push(
      `Fifteen years at ${club}. The club has put your name on the stand behind the goal, in letters four feet high. You play towards it in the second half and try not to look up.`,
    );
  }
  if (first(20)) {
    g.legacyPts += 3;
    g.notes["statue"] = g.clubId;
    love(6);
    remember(`The statue of him outside ${club} was unveiled before he had retired.`);
    news.push(
      `Twenty years at ${club}. The statue was unveiled on Saturday, outside the main entrance. It looks a little like you and a good deal like the chairman. A pigeon was on it within the hour.`,
    );
  }
  return news;
}

/** Leaving ends the captaincy; the stand keeps the name. */
export function handBack(g: Game, oldClub: string): string | null {
  if (!oldClub || g.notes["captain"] !== oldClub) return null;
  delete g.notes["captain"];
  return `You handed the armband back at ${getClub(oldClub).name} on the way out. The kit man folded it, which he has never done for anybody.`;
}
