import { LEAGUES } from "./clubs";
import type { League } from "./clubs";
import { isContinental } from "./europe";
import type { SeasonRecord } from "./types";

/** The second domestic cup, by league: only where the country really plays one. */
export const LEAGUE_CUPS: Record<string, string> = {
  pl: "League Cup",
  ch: "League Cup",
  l1: "League Cup",
  l2: "League Cup",
  spl: "Scottish League Cup",
  sch: "Scottish League Cup",
  sl1: "Scottish League Cup",
  pri: "Taca da Liga",
  isr: "Toto Cup",
  j1: "J.League Cup",
  wal: "Welsh League Cup",
};
const LCUP_NAMES = new Set(Object.values(LEAGUE_CUPS));

export const leagueCupOf = (L: League): string | null => LEAGUE_CUPS[L.id] ?? null;

/** A number from 0 to 1 that is the same for the same career, year and purpose: no dice thrown. */
export function honourUnit(seed: number, year: number, salt: number): number {
  let h =
    (seed ^ Math.imul(year + 11, 0x9e3779b1) ^ Math.imul(salt + 1, 0x85ebca6b)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0;
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

/** How much likelier the domestic cup is in a season a top club also wins its league. */
export const CHAMPIONS_CUP_LIFT = 3.5;

/**
 * How often a club gets to the league cup final. Title contenders in the top division do it
 * about one year in five; everybody else, hardly ever.
 */
export function leagueCupFinalChance(L: League, tier: number): number {
  const byTier = [0.2, 0.07, 0.025, 0.008][tier - 1] ?? 0.008;
  const top = LEAGUE_CUPS[L.id] !== undefined && L.up === null;
  const above = L.up !== null ? LEAGUES.find((x) => x.id === L.up) : undefined;
  const second = !top && above !== undefined && above.up === null && LEAGUE_CUPS[above.id] !== undefined;
  return byTier * (top ? 1 : second ? 0.12 : 0.03);
}

/**
 * Scales how often the final is reached, against how often the cup used to be handed over
 * unseen. Set by simulation (scripts/treble-rate.ts): trebles at elite clubs stay at 2-4%.
 */
export const CUP_FINAL_REACH = 0.75;

/**
 * How often a club gets to the final of its main domestic cup. The table and the cup run are
 * known by then: a top side winning its league is the likeliest finalist of all.
 */
export function cupFinalChance(L: League, tier: number, place: number, runs: number): number {
  const lowCup = L.cup === "EFL Trophy" || L.cup === "FA Trophy";
  const champions = place === 1 && tier === 1 && L.up === null;
  const win =
    ([0.07, 0.03, 0.01, 0.004][tier - 1] ?? 0.01) *
      (lowCup ? 2.2 : L.base >= 76 ? 1 : 1.3) *
      (champions ? CHAMPIONS_CUP_LIFT : 1) +
    runs * 0.06;
  return Math.min(0.85, win * CUP_FINAL_REACH);
}

export function reachesLeagueCupFinal(seed: number, year: number, L: League, tier: number): boolean {
  return honourUnit(seed, year, 41) < leagueCupFinalChance(L, tier);
}

export type TrophyKind = "league" | "cup" | "lcup" | "euro" | "intl" | "award";
const INTL =
  /^(World Cup|Euros|Copa America|Africa Cup of Nations|Asian Cup|Gold Cup|OFC Nations Cup)$/;

export function trophyKind(name: string): TrophyKind {
  if (name === "Ballon d'Or") return "award";
  if (INTL.test(name)) return "intl";
  if (name.endsWith(" title")) return "league";
  if (LCUP_NAMES.has(name)) return "lcup";
  if (isContinental(name)) return "euro";
  return "cup";
}

export interface Honour {
  name: string;
  /** How many different competitions were won. */
  n: number;
}

/** More than one club trophy in one season has a name of its own. */
export function seasonHonour(trophies: string[]): Honour | null {
  const kinds = new Set(
    trophies.map(trophyKind).filter((k) => k !== "intl" && k !== "award"),
  );
  const n = kinds.size;
  if (n < 2) return null;
  const league = kinds.has("league");
  const name =
    n >= 4 ? "Quadruple" : n === 3 ? (league ? "Treble" : "Cup Treble") : league ? "Double" : "Cup Double";
  return { name, n };
}

/** Every Double, Treble and Quadruple of the career, in order. */
export function careerHonours(
  history: SeasonRecord[],
): { season: string; clubId: string; name: string; n: number; trophies: string[] }[] {
  const out = [];
  for (const r of history) {
    const club = r.trophies.filter((t) => !["intl", "award"].includes(trophyKind(t)));
    const h = seasonHonour(club);
    if (h) out.push({ season: r.season, clubId: r.clubId, name: h.name, n: h.n, trophies: club });
  }
  return out;
}
