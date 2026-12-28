import { CLUBS, type League } from "./clubs";
import { clamp, clubInfo, getClub, myClub, rivalOf } from "./core";
import type { Card, Fx, Game, Match, Position, Rng, Role, TableView } from "./types";

export const MONTHS = [
  "August",
  "September",
  "October",
  "November",
  "December",
  "January",
  "February",
  "March",
  "April",
  "May",
];

/** Where a side of each tier tends to finish: 0 = champions, 1 = bottom. */
const BANDS: [number, number][] = [
  [0, 0.32],
  [0.15, 0.55],
  [0.35, 0.8],
  [0.6, 1],
];
const ROLE_LIFT: Record<Role, number> = { Star: 1, Starter: 0.8, Rotation: 0.4, Bench: 0.1 };

/** Sides that fill out the lower divisions' fixture lists; you can play them, not sign for them. */
const FILLERS: Record<string, string[]> = {
  nln: [
    "Chorley",
    "Southport",
    "Curzon Ashton",
    "Buxton",
    "Warrington Town",
    "Chester",
    "Spennymoor Town",
    "Darlington",
    "South Shields",
    "Alfreton Town",
    "Hereford",
    "Marine",
    "Radcliffe",
    "Scarborough Athletic",
    "Kidderminster Harriers",
    "Farsley Celtic",
  ],
  nl: [
    "Aldershot Town",
    "Boreham Wood",
    "Eastleigh",
    "Woking",
    "Solihull Moors",
    "Sutton United",
    "Yeovil Town",
    "Wealdstone",
    "Braintree Town",
    "Tamworth",
    "Boston United",
    "Maidenhead United",
  ],
  npl: [
    "Hyde United",
    "Ashton United",
    "Lancaster City",
    "Bamber Bridge",
    "Workington",
    "Guiseley",
    "Whitby Town",
    "Matlock Town",
    "Gainsborough Trinity",
    "Warrington Rylands",
    "Prescot Cables",
    "Morpeth Town",
    "Ilkeston Town",
    "Leek Town",
    "Worksop Town",
    "Stockton Town",
  ],
};
export const oppName = (m: { opp: string; name?: string }) =>
  m.opp ? getClub(m.opp).name : (m.name ?? "the opposition");

function shuffle<T>(rng: Rng, arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const x = a[i] as T;
    a[i] = a[j] as T;
    a[j] = x;
  }
  return a;
}

/** Draws up the league season: every game, in order, against real clubs in the division. */
export function makeFixtures(g: Game, rng: Rng): void {
  const ci = myClub(g);
  const L = ci.league;
  const band = BANDS[ci.tier - 1] ?? [0.3, 0.8];
  g.strength = band[0] + rng() * (band[1] - band[0]);
  const real = CLUBS.filter(
    (c) => c.id !== g.clubId && clubInfo(g.clubMeta, c.id).league.id === L.id,
  ).map((c) => ({ opp: c.id }) as { opp: string; name?: string });
  const want = Math.min(L.size - 1, Math.ceil(L.games / 2));
  const extra = (FILLERS[L.id] ?? [])
    .filter((n) => !CLUBS.some((c) => c.name === n))
    .slice(0, Math.max(0, want - real.length))
    .map((name) => ({ opp: "", name }));
  const opps = shuffle(rng, [...real, ...extra]);
  if (!opps.length) opps.push({ opp: "", name: "the opposition" });
  const list: { opp: string; name?: string; home: boolean }[] = [];
  let round = 0;
  while (list.length < L.games) {
    opps.forEach((o, k) => {
      if (list.length < L.games) list.push({ ...o, home: (k + round) % 2 === 0 });
    });
    round++;
  }
  g.fixtures = list.map((f, i) => ({
    m: Math.min(9, Math.floor((i * 10) / L.games)),
    opp: f.opp,
    ...(f.name ? { name: f.name } : {}),
    home: f.home,
    gf: 0,
    ga: 0,
    mine: 0,
    done: false,
    pos: 0,
  }));
}

/** League position after the game at this index, worked out from points per game. */
function posAfter(g: Game, upto: number): number {
  const n = myClub(g).league.size;
  const total = g.fixtures.length;
  let pts = 0;
  let k = 0;
  for (let i = 0; i <= upto; i++) {
    const m = g.fixtures[i];
    if (!m || !m.done) break;
    pts += m.gf > m.ga ? 3 : m.gf === m.ga ? 1 : 0;
    k++;
  }
  // Points taken off by the league count from the first day.
  pts -= g.deduction ?? 0;
  // Early tables lie, so the first few weeks are pulled towards mid-table.
  const prior = 6 * (1 - k / Math.max(1, total));
  const ppg = (pts + 1.38 * prior) / Math.max(1, k + prior);
  return clamp(Math.round(1 + ((2.1 - ppg) / 1.32) * (n - 1)), 1, n);
}

function scoreFor(res: "W" | "D" | "L", rng: Rng): [number, number] {
  if (res === "D") {
    const x = rng();
    const n = x < 0.3 ? 0 : x < 0.8 ? 1 : x < 0.96 ? 2 : 3;
    return [n, n];
  }
  const hi = 1 + (rng() < 0.5 ? 1 : 0) + (rng() < 0.22 ? 1 : 0) + (rng() < 0.06 ? 1 : 0);
  const lo = Math.floor(rng() * hi);
  return res === "W" ? [hi, lo] : [lo, hi];
}

/** Plays every league game before the given index that hasn't been played yet. */
export function playTo(g: Game, upTo: number, rng: Rng): void {
  const end = Math.min(upTo, g.fixtures.length);
  for (let i = 0; i < end; i++) {
    const m = g.fixtures[i];
    if (!m || m.done) continue;
    const lift = ((g.form - 50) / 50) * 0.05 * ROLE_LIFT[g.role];
    const s = clamp(g.strength - lift, 0, 1);
    const win = clamp(0.62 - 0.44 * s + (m.home ? 0.05 : -0.05), 0.08, 0.85);
    const x = rng();
    const [gf, ga] = scoreFor(x < win ? "W" : x < win + 0.24 ? "D" : "L", rng);
    m.gf = gf;
    m.ga = ga;
    m.done = true;
    m.pos = posAfter(g, i);
  }
}

export type FixKind = "any" | "rival" | "old" | "away" | "home" | "first" | "last";

/** Finds the league game a match moment belongs to, and makes the opponent fit the story. */
export function placeMoment(g: Game, kind: FixKind, target: number, used: Set<number>): number {
  const total = g.fixtures.length;
  let i = kind === "first" ? 0 : kind === "last" ? total - 1 : clamp(target, 0, total - 1);
  while (used.has(i) && i < total - 1) i++;
  while (used.has(i) && i > 0) i--;
  used.add(i);
  const f = g.fixtures[i];
  if (!f) return i;
  const want = kind === "rival" ? rivalOf(g, g.clubId).id : kind === "old" ? g.prevClubId : null;
  if (want && want !== g.clubId && f.opp !== want) {
    const other = g.fixtures.find((x, k) => x.opp === want && k > i && !used.has(k));
    if (other) {
      other.opp = f.opp;
      if (f.name) other.name = f.name;
    }
    f.opp = want;
    delete f.name;
  }
  if (kind === "rival" || kind === "home") f.home = true;
  if (kind === "away") f.home = false;
  return i;
}

const WORDS: Record<string, number> = { nil: 0, one: 1, two: 2, three: 3, four: 4, five: 5 };
/** A scoreline mentioned in the write-up ("win 1-0", "three-nil up"), if there is one. */
export function scoreIn(text: string): [number, number] | null {
  const m = /(?<![\d-])(\d)-(\d)(?![\d-])/.exec(text);
  if (m) return [Number(m[1]), Number(m[2])];
  const w = /\b(one|two|three|four|five|nil)-(nil|one|two|three)\b/i.exec(text);
  if (w) return [WORDS[(w[1] ?? "").toLowerCase()] ?? 0, WORDS[(w[2] ?? "").toLowerCase()] ?? 0];
  return null;
}

/** Settles the league game a match moment was played in, so the result matches the story. */
export function resolveMoment(
  g: Game,
  card: Card,
  success: boolean | null,
  text: string,
  fx: Fx,
): void {
  if (card.fix === undefined) return;
  const m = g.fixtures[card.fix];
  if (!m || m.done) return;
  const [a, b] = card.score ?? [0, 0];
  let good = success;
  if (good === null) {
    if (/\b(lose|lost|defeat|beaten)\b/i.test(text)) good = false;
    else if (/\b(win|won|winner)\b/i.test(text)) good = true;
    else {
      const t = (fx.form ?? 0) + (fx.trust ?? 0) + (fx.fans ?? 0) + (fx.star ? 10 : 0);
      good = t > 2 ? true : t < -2 ? false : null;
    }
  }
  const sc = scoreIn(text);
  let gf = a;
  let ga = b;
  if (sc) {
    const hi = Math.max(sc[0], sc[1]);
    const lo = Math.min(sc[0], sc[1]);
    gf = good === false ? lo : hi;
    ga = good === false ? hi : lo;
  } else if (good === true) gf = a + 1;
  else if (good === false) ga = b + 1;
  const scored = fx.star && g.player.position !== "GK" ? fx.star : 0;
  if (scored > gf) gf = scored;
  if (good === true && ga >= gf) ga = Math.max(0, gf - 1);
  m.gf = gf;
  m.ga = ga;
  m.mine = scored;
  m.done = true;
  m.star = true;
  m.pos = posAfter(g, card.fix);
}

/** Hands the season's goals out to actual games, so the ticker and the totals agree. */
export function spreadGoals(g: Game, total: number, rng: Rng): void {
  const ms = g.fixtures.filter((m) => m.done);
  if (!ms.length) return;
  let left = total - ms.reduce((a, m) => a + m.mine, 0);
  let guard = 0;
  while (left > 0 && guard++ < 400) {
    const open = ms.filter((m) => m.gf > m.mine);
    const m =
      open.length && rng() < 0.9
        ? open[Math.floor(rng() * open.length)]
        : ms[Math.floor(rng() * ms.length)];
    if (!m) break;
    if (m.gf <= m.mine) {
      // He scored in a game the team didn't: add the goal without changing the result.
      if (m.gf <= m.ga) m.ga += 1;
      m.gf += 1;
    }
    m.mine += 1;
    left -= 1;
  }
}

export interface SoFar {
  played: number;
  total: number;
  w: number;
  d: number;
  l: number;
  pos: number;
  size: number;
  month: string;
}
export function seasonSoFar(g: Game): SoFar {
  const done = g.fixtures.filter((m) => m.done);
  const last = done[done.length - 1];
  return {
    played: done.length,
    total: g.fixtures.length,
    w: done.filter((m) => m.gf > m.ga).length,
    d: done.filter((m) => m.gf === m.ga).length,
    l: done.filter((m) => m.gf < m.ga).length,
    pos: last?.pos ?? 0,
    size: g.clubId ? myClub(g).league.size : 0,
    month: MONTHS[last?.m ?? 0] ?? "August",
  };
}

export function tableView(L: League, place: number): TableView {
  return {
    place,
    size: L.size,
    up: L.up ? (L.id === "nl" ? 1 : 2) : 0,
    playoff: L.up ? 4 : 0,
    down: L.down ? (L.id === "l2" ? 2 : 3) : 0,
  };
}

export type VerdictKey =
  "unused" | "fringe" | "difficult" | "mixed" | "solid" | "strong" | "breakthrough" | "outstanding";
export const VERDICT_LABEL: Record<VerdictKey, string> = {
  unused: "Unused",
  fringe: "On the fringes",
  difficult: "Difficult season",
  mixed: "Mixed season",
  solid: "Solid season",
  strong: "Strong season",
  breakthrough: "Breakthrough season",
  outstanding: "Outstanding season",
};
export interface VerdictIn {
  apps: number;
  share: number;
  rating: number;
  goals: number;
  assists: number;
  pos: Position;
  roleFrom: Role;
  roleTo: Role;
  /** Overall points gained over the season. */
  dOvr: number;
  trophies: number;
  age: number;
  /** Fractional wage rise over the season. */
  wageUp: number;
  /** He has already had his breakthrough year. */
  hadBreak: boolean;
}
const RANK: Record<Role, number> = { Bench: 0, Rotation: 1, Starter: 2, Star: 3 };

/** The judgement on a season, from what actually happened rather than one number. */
export function verdictFor(v: VerdictIn): VerdictKey {
  if (v.apps === 0) return "unused";
  const roleUp = RANK[v.roleTo] > RANK[v.roleFrom];
  if (v.share < 0.3 && v.rating < 7.4 && !roleUp) return "fringe";
  const attacker = v.pos === "ST" || v.pos === "W" || v.pos === "AM";
  let score =
    v.rating +
    (roleUp ? 0.15 : 0) +
    (v.dOvr >= 3 ? 0.1 : 0) +
    (v.trophies ? 0.1 : 0) +
    (v.wageUp >= 0.3 ? 0.05 : 0);
  if ((attacker && v.goals >= 12) || v.goals + v.assists >= 20) score = Math.max(score, 7.1);
  if (v.roleTo === "Star" && roleUp) score = Math.max(score, 7.1);
  if (roleUp || v.wageUp >= 0.5) score = Math.max(score, 6.75);
  const key: VerdictKey =
    score >= 7.6
      ? "outstanding"
      : score >= 7.05
        ? "strong"
        : score >= 6.7
          ? "solid"
          : score >= 6.4
            ? "mixed"
            : "difficult";
  if ((key === "outstanding" || key === "strong") && !v.hadBreak && v.age <= 24)
    if (roleUp || v.dOvr >= 3) return "breakthrough";
  return key;
}
