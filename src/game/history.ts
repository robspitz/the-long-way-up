import type { SeasonRecord } from "./types";

/** One line of the career history: a whole season at a club, or the part of one spent there. */
export interface HistoryLine {
  key: string;
  season: string;
  age: number;
  clubId: string;
  leagueName: string;
  loan: boolean;
  /** "Aug–Jan" for part of a season; empty for a whole one. */
  months: string;
  apps: number;
  goals: number;
  assists: number;
  cs: number | null;
  saves?: number;
  conceded?: number;
  /** The season's rating and overall sit on the line for the club he finished at. */
  rating: number | null;
  ovr: number | null;
  trophies: string[];
  caps: number;
  intlGoals: number;
}

const short = (m: string) => m.slice(0, 3);
const part = (n: number, a: number, of: number) => (of > 0 ? Math.round((n * a) / of) : 0);

/**
 * The lines a season makes in the career history, oldest first. A season split by a mid-season
 * move or loan makes two: each club with its months and its own share of the numbers, which
 * always add back up to the season's totals.
 */
export function historyLines(h: SeasonRecord): HistoryLine[] {
  const whole: HistoryLine = {
    key: h.season,
    season: h.season,
    age: h.age,
    clubId: h.clubId,
    leagueName: h.leagueName,
    loan: h.loan,
    months: "",
    apps: h.apps,
    goals: h.goals,
    assists: h.assists,
    cs: h.cs,
    ...(h.saves !== undefined ? { saves: h.saves } : {}),
    ...(h.conceded !== undefined ? { conceded: h.conceded } : {}),
    rating: h.rating,
    ovr: h.ovr,
    trophies: h.trophies,
    caps: h.caps ?? 0,
    intlGoals: h.intlGoals ?? 0,
  };
  if (!h.janFrom) return [whole];
  // Saves from before the months were recorded: an August-to-May season with a January window.
  const [m0, mid, m9] = h.janSpan ?? ["August", "January", "May"];
  const a = Math.min(h.apps, Math.max(0, h.janApps ?? 0));
  const goalsA = Math.min(h.goals, h.janGoals ?? part(h.goals, a, h.apps));
  const assistsA = part(h.assists, a, h.apps);
  const csA = h.cs === null ? null : part(h.cs, a, h.apps);
  const savesA = h.saves === undefined ? undefined : part(h.saves, a, h.apps);
  const concA = h.conceded === undefined ? undefined : part(h.conceded, a, h.apps);
  const first: HistoryLine = {
    key: `${h.season}:a`,
    season: h.season,
    age: h.age,
    clubId: h.janFrom,
    leagueName: h.janLeague ?? "",
    loan: h.janLoan ?? false,
    months: `${short(m0)}–${short(mid)}`,
    apps: a,
    goals: goalsA,
    assists: assistsA,
    cs: csA,
    ...(savesA !== undefined ? { saves: savesA } : {}),
    ...(concA !== undefined ? { conceded: concA } : {}),
    rating: null,
    ovr: null,
    trophies: [],
    caps: 0,
    intlGoals: 0,
  };
  const second: HistoryLine = {
    ...whole,
    key: `${h.season}:b`,
    months: `${short(mid)}–${short(m9)}`,
    apps: h.apps - a,
    goals: h.goals - goalsA,
    assists: h.assists - assistsA,
    cs: h.cs === null || csA === null ? null : h.cs - csA,
    ...(h.saves !== undefined && savesA !== undefined ? { saves: h.saves - savesA } : {}),
    ...(h.conceded !== undefined && concA !== undefined ? { conceded: h.conceded - concA } : {}),
  };
  return [first, second];
}
