/** Dates for the Daily Challenge. No game imports, so the server can use it cheaply. */

/** Today's date in the UK, as YYYY-MM-DD. The challenge turns over at midnight there. */
export function ukDay(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (t: string) => parts.find((x) => x.type === t)?.value ?? "01";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** The day before a YYYY-MM-DD date. */
export function dayBefore(day: string): string {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

export const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);

/** "Wed 30 Dec" */
export function dayLabel(day: string): string {
  const d = new Date(`${day}T12:00:00Z`);
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(d);
}

/** The most a career could honestly score; the server refuses anything above it. */
export const DAILY_SCORE_CAP = 40000;

/** What a daily score is made of: sent with the score so the server can add it up itself. */
export interface DailyParts {
  gk: boolean;
  seasons: number;
  /** His age when the career ended. */
  age: number;
  apps: number;
  goals: number;
  cs: number;
  assists: number;
  caps: number;
  intlGoals: number;
  /** Peak overall rating. */
  peak: number;
  /** Ballons d'Or and World Cups. */
  top: number;
  /** League titles and the big continental and international cups. */
  major: number;
  /** Every other trophy. */
  other: number;
}

/** The daily score, from its parts: the one formula, used by the game and by the server. */
export function scoreFromParts(p: DailyParts): number {
  let pts = p.apps * 2 + (p.gk ? p.cs * 5 : p.goals * 5) + p.assists * 3;
  pts += p.caps * 10 + p.intlGoals * 8;
  pts += Math.round(Math.max(0, p.peak - 50) ** 2 * 3);
  pts += p.top * 2500 + p.major * 600 + p.other * 250;
  return Math.max(0, Math.min(DAILY_SCORE_CAP, Math.round(pts)));
}

/**
 * Whether those parts could be a career: null if so, otherwise what is wrong with them. A
 * career starts at sixteen and plays one season a year, so games, goals, caps and medals are
 * all bounded by how long it lasted.
 */
export function implausible(p: DailyParts): string | null {
  const ints = [p.seasons, p.age, p.apps, p.goals, p.cs, p.assists, p.caps, p.intlGoals, p.top, p.major, p.other];
  if (ints.some((n) => !Number.isInteger(n) || n < 0)) return "counts must be whole numbers";
  if (p.age < 16 || p.age > 60) return "age";
  if (p.seasons > 42 || p.seasons > p.age - 15) return "more seasons than years";
  if (p.apps > p.seasons * 70) return "more games than a season holds";
  if (p.goals > Math.min(p.apps * 2, p.seasons * 75)) return "more goals than games allow";
  if (p.gk && p.goals > p.seasons * 2) return "a goalkeeper's goals";
  if (p.cs > p.apps) return "more clean sheets than games";
  if (!p.gk && p.cs > p.apps * 0.7) return "clean sheets";
  if (p.assists > Math.min(p.apps, p.seasons * 45)) return "more assists than games allow";
  if (p.caps > p.seasons * 18) return "more caps than a career holds";
  if (p.intlGoals > p.caps * 2) return "more international goals than caps allow";
  if (!(p.peak >= 30 && p.peak <= 99)) return "peak rating";
  if (p.apps > 0 && p.peak < 40) return "peak rating";
  if (p.top > p.seasons + Math.ceil(p.seasons / 4)) return "more of the great prizes than years";
  if (p.top > 0 && p.peak < 72) return "a great prize without the player to win it";
  if (p.major > p.seasons * 3) return "more major trophies than seasons allow";
  if (p.other > p.seasons * 4) return "more trophies than seasons allow";
  if (p.top + p.major + p.other > 0 && p.apps < 1) return "trophies without a game";
  return null;
}
