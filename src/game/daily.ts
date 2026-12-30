import { CLUBS } from "./clubs";
import { rngFrom } from "./core";
import { BACKGROUNDS, NATIONS, PERSONALITIES, POSITIONS, traitsFor } from "./data";
import { DAILY_SCORE_CAP, dayBefore } from "./dailyDay";
import { careerSummary, newGame } from "./engine";
import type { Game, PlayerSetup } from "./types";

/**
 * The Daily Challenge: one career a day, the same for everybody. The date (UK time) is the
 * seed, so the start, the club and the dice are identical; only the decisions differ.
 */

export { DAILY_SCORE_CAP, dayBefore, dayLabel, isDay, ukDay } from "./dailyDay";

export function dailySeed(day: string): number {
  let h = 2166136261;
  for (const ch of `lwu-daily:${day}`) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/** Where a daily career may begin: the middle of the English pyramid, where the long way starts. */
const START_LEAGUES = ["l1", "l2", "nl"];

export interface DailySpec {
  day: string;
  seed: number;
  setup: Omit<PlayerSetup, "name">;
  startClub: string;
}

/** Everything about today's start that is the same for every player. */
export function dailySpec(day: string): DailySpec {
  const seed = dailySeed(day);
  const r = rngFrom(seed ^ 0x9e3779b9).rng;
  const at = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)] as T;
  const nations = NATIONS.filter((n) => n.lvl >= 60);
  const position = at(POSITIONS).id;
  const clubs = CLUBS.filter((c) => START_LEAGUES.includes(c.league));
  return {
    day,
    seed,
    startClub: at(clubs).id,
    setup: {
      nation: at(nations).name,
      position,
      foot: at(["Left", "Right", "Right", "Both"] as const),
      trait: at(traitsFor(position)).id,
      personality: at(PERSONALITIES).id,
      background: at(BACKGROUNDS).id,
      mode: "open",
      pace: "quick",
    },
  };
}

/** Starts today's career. Only the name is the player's own; it is the name on the leaderboard. */
export function startDaily(name: string, day: string, scored: boolean): Game {
  const spec = dailySpec(day);
  const r = rngFrom(spec.seed);
  const g = newGame({ ...spec.setup, name }, r.rng, { startClub: spec.startClub });
  g.seed = spec.seed;
  g.challenge = null;
  g.rngState = r.state();
  g.daily = { day, scored };
  return g;
}

const MAJOR_POT = /title$|Champions League|Libertadores|World Cup|Euros|Copa America/;

/**
 * The daily score: a whole career in one number. Longevity counts, quality counts more,
 * and silverware most of all. Worked out the same way mid-career, as a running total.
 */
export function dailyScore(g: Game): number {
  const s = careerSummary(g);
  const gk = g.player.position === "GK";
  let pts = s.apps * 2 + (gk ? s.cs * 5 : s.goals * 5) + s.assists * 3;
  pts += s.caps * 10 + s.intlGoals * 8;
  pts += Math.round(Math.max(0, s.peak - 50) ** 2 * 3);
  for (const t of s.trophies)
    pts +=
      t.name === "Ballon d'Or" || t.name === "World Cup"
        ? 2500
        : MAJOR_POT.test(t.name)
          ? 600
          : 250;
  return Math.max(0, Math.min(DAILY_SCORE_CAP, Math.round(pts)));
}

/** Consecutive days played, counted from the last day and today's date. */
export function nextStreak(prev: { last: string; n: number } | null, day: string) {
  if (!prev) return { last: day, n: 1 };
  if (prev.last === day) return prev;
  return { last: day, n: prev.last === dayBefore(day) ? prev.n + 1 : 1 };
}
/** The streak as it stands today: gone if a day has been missed. */
export function liveStreak(prev: { last: string; n: number } | null, day: string): number {
  if (!prev) return 0;
  return prev.last === day || prev.last === dayBefore(day) ? prev.n : 0;
}
