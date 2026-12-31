import { clamp, getClub } from "./core";
import { dailyScore } from "./daily";
import { careerSummary } from "./engine";
import { firstClubOf, historyLines } from "./history";
import type { Game, SeasonRecord } from "./types";

/** One line of a career path: a season at a club, or the part of one spent there. */
export interface PathRow {
  key: string;
  season: string;
  age: number;
  clubId: string;
  league: string;
  months: string;
  loan: boolean;
  apps: number;
  goals: number;
  cs: number | null;
  trophies: string[];
}

/** A finished career as the Hall of Fame keeps it: small enough to keep many. */
export interface HallEntry {
  id: string;
  name: string;
  nation: string;
  position: string;
  title: string;
  score: number;
  peak: number;
  apps: number;
  goals: number;
  cs: number;
  caps: number;
  seasons: number;
  trophies: string[];
  clubs: string[];
  firstClub: string;
  lastClub: string;
  from: number;
  to: number;
  age: number;
  path: PathRow[];
}

export const HALL_KEY = "the-long-way-up:hall:v1";
export const HALL_MAX = 100;

/** The road, season by season, oldest first: a split season is two lines. */
export function careerPath(history: SeasonRecord[]): PathRow[] {
  return history.flatMap((rec) =>
    historyLines(rec).map((h) => ({
      key: h.key,
      season: h.season,
      age: h.age,
      clubId: h.clubId,
      league: h.leagueName,
      months: h.months,
      loan: h.loan,
      apps: h.apps,
      goals: h.goals,
      cs: h.cs,
      trophies: h.trophies,
    })),
  );
}

/** A whole career in one number, so that two of them can be compared. */
export function legacyScore(g: Game): number {
  return Math.max(0, dailyScore(g) + clamp(g.legacyPts, -10, 20) * 20);
}

/** What goes in the Hall of Fame for a finished career; nothing for one still going. */
export function hallEntry(g: Game): HallEntry | null {
  if (!g.ending || !g.history.length) return null;
  const s = careerSummary(g);
  const from = g.year - g.history.length;
  const known = (id: string) => {
    try {
      return getClub(id).id;
    } catch {
      return "";
    }
  };
  return {
    id: `${g.seed}:${from}:${g.player.name}`,
    name: g.player.name,
    nation: g.player.nation,
    position: g.player.position,
    title: g.ending.title,
    score: legacyScore(g),
    peak: s.peak,
    apps: s.apps,
    goals: s.goals,
    cs: s.cs,
    caps: s.caps,
    seasons: s.seasons,
    trophies: s.trophies.map((t) => t.name),
    clubs: s.clubs.filter((id) => known(id) !== ""),
    firstClub: firstClubOf(g.history) ?? g.clubId,
    lastClub: g.history[g.history.length - 1]?.clubId ?? g.clubId,
    from,
    to: g.year,
    age: g.age,
    path: careerPath(g.history),
  };
}

/** Best first. The same career saved twice is one entry, with its latest numbers. */
export function addToHall(list: HallEntry[], e: HallEntry): HallEntry[] {
  return [...list.filter((x) => x.id !== e.id), e]
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .slice(0, HALL_MAX);
}

/** Where a career stands among the ones kept: 1 is the best. 0 if it is not there. */
export const hallRank = (list: HallEntry[], id: string): number =>
  list.findIndex((x) => x.id === id) + 1;

/** Reads what the device has kept, leaving out anything that is not a career. */
export function readHall(raw: string | null): HallEntry[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return (data as Partial<HallEntry>[])
      .filter(
        (x): x is HallEntry =>
          !!x &&
          typeof x.id === "string" &&
          typeof x.name === "string" &&
          typeof x.score === "number" &&
          Array.isArray(x.path) &&
          Array.isArray(x.clubs) &&
          Array.isArray(x.trophies),
      )
      .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  } catch {
    return [];
  }
}
