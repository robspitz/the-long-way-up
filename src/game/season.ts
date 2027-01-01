import { ABROAD_FILLERS } from "./abroad";
import { NONLEAGUE_FILLERS } from "./nonleague";
import { CLUBS, type League } from "./clubs";
import { clamp, clubInfo, derbyRival, getClub, myClub } from "./core";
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

/** Leagues played inside one calendar year run from spring to the first snow. */
const SUMMER_MONTHS = [
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const SUMMER_LANDS = new Set(["NOR", "SWE", "KOR", "BRA", "ARG", "CHN", "URU", "NZL", "IRL"]);
export const isSummerLeague = (L: League) => SUMMER_LANDS.has(L.country);
/** The ten months of a league's season, in the order it plays them. */
export const monthsOf = (L: League) => (isSummerLeague(L) ? SUMMER_MONTHS : MONTHS);
export const monthName = (g: Game, m: number) =>
  monthsOf(myClub(g).league)[m] ?? (g.clubId && isSummerLeague(myClub(g).league) ? "March" : "August");
/** What the mid-season transfer window is called where he plays. */
export const midWindow = (g: Game) =>
  g.clubId && isSummerLeague(myClub(g).league) ? "August" : "January";

/** Where a side of each tier tends to finish: 0 = champions, 1 = bottom. */
const BANDS: [number, number][] = [
  [0, 0.32],
  [0.15, 0.55],
  [0.35, 0.8],
  [0.6, 1],
];
const ROLE_LIFT: Record<Role, number> = { Star: 1, Starter: 0.8, Rotation: 0.4, Bench: 0.1 };

/** Sides that fill out a division's fixture list; you can play them, not sign for them. */
export const FILLERS: Record<string, string[]> = {
  sch: [
    "Partick Thistle",
    "Dunfermline Athletic",
    "Raith Rovers",
    "Livingston",
    "Ayr United",
    "Greenock Morton",
    "Inverness Caledonian Thistle",
    "Queen's Park",
    "Arbroath",
    "Stenhousemuir",
  ],
  sl1: [
    "Hamilton Academical",
    "Queen of the South",
    "Airdrieonians",
    "Alloa Athletic",
    "Cove Rangers",
    "East Fife",
    "East Kilbride",
    "Montrose",
    "Peterhead",
  ],
  lal: ["Espanyol", "Elche"],
  seg: [
    "Leganes",
    "Valladolid",
    "Castellon",
    "Andorra",
    "Ceuta",
    "Eldense",
    "Sabadell",
    "Real Sociedad B",
    "Celta Fortuna",
  ],
  prf: [
    "Cartagena",
    "Murcia",
    "Hercules",
    "Ibiza",
    "Gimnastic",
    "Alcorcon",
    "Algeciras",
    "Antequera",
    "Real Madrid Castilla",
    "Villarreal B",
    "Europa",
    "Teruel",
    "Jaen",
    "Sant Andreu",
    "Aguilas",
    "Atletico Madrileno",
    "Rayo Majadahonda",
  ],
  bun: ["SV Elversberg", "SC Paderborn"],
  bun2: [
    "Hertha BSC",
    "Hannover 96",
    "1. FC Kaiserslautern",
    "1. FC Nurnberg",
    "VfL Bochum",
    "Karlsruher SC",
    "Darmstadt 98",
    "Holstein Kiel",
    "1. FC Heidenheim",
    "Dynamo Dresden",
    "Arminia Bielefeld",
    "1. FC Magdeburg",
    "Eintracht Braunschweig",
    "Greuther Furth",
    "Energie Cottbus",
    "VfL Osnabruck",
  ],
  sa: ["Como", "Sassuolo", "Monza", "Venezia", "Frosinone"],
  sb: [
    "Sampdoria",
    "Palermo",
    "Empoli",
    "Pisa",
    "Cremonese",
    "Cesena",
    "Modena",
    "Catanzaro",
    "Benevento",
    "Avellino",
    "Padova",
    "Vicenza",
    "Mantova",
    "Carrarese",
    "Juve Stabia",
    "Sudtirol",
    "Ascoli",
    "Arezzo",
    "Virtus Entella",
  ],
  l1f: ["Paris FC", "Lorient", "Angers", "Troyes", "Le Mans"],
  l2f: [
    "Saint-Etienne",
    "Metz",
    "Guingamp",
    "Sochaux",
    "Nancy",
    "Clermont",
    "Grenoble",
    "Dijon",
    "Laval",
    "Pau",
    "Red Star",
    "Rodez",
    "Annecy",
    "Dunkerque",
    "Boulogne",
  ],
  ere: ["ADO Den Haag", "Cambuur", "Excelsior", "Telstar"],
  ed: [
    "Vitesse",
    "NAC Breda",
    "RKC Waalwijk",
    "Roda JC",
    "De Graafschap",
    "Volendam",
    "VVV-Venlo",
    "Almere City",
    "Emmen",
    "Den Bosch",
    "Dordrecht",
    "FC Eindhoven",
    "Helmond Sport",
    "MVV Maastricht",
    "TOP Oss",
    "Jong Ajax",
    "Jong PSV",
    "Jong AZ",
    "Jong FC Utrecht",
  ],
  pri: ["Nacional", "Maritimo", "Estrela da Amadora", "Alverca", "Academico de Viseu"],
  lp2: [
    "Chaves",
    "Portimonense",
    "Tondela",
    "Vizela",
    "Leixoes",
    "Academica",
    "Feirense",
    "Penafiel",
    "Torreense",
    "Uniao de Leiria",
    "Felgueiras",
    "AVS",
    "Amarante",
    "Lusitania Lourosa",
    "Benfica B",
    "Porto B",
    "Sporting CP B",
  ],
  apo: [
    "a side from Gondomar",
    "a side from Maia",
    "a side from Matosinhos",
    "a side from Valongo",
    "a side from Paredes",
    "a side from Gaia",
    "a works team from the docks",
    "a parish side from up the valley",
  ],
  leu: [
    "Bnei Yehuda",
    "Maccabi Bnei Reineh",
    "Hapoel Kfar Saba",
    "Hapoel Acre",
    "Hapoel Afula",
    "Hapoel Ra'anana",
    "Hapoel Rishon LeZion",
    "Maccabi Herzliya",
    "Maccabi Jaffa",
    "Hapoel Kfar Shalem",
    "Ironi Modi'in",
    "Maccabi Akhi Nazareth",
    "Maccabi Kiryat Gat",
    "FC Kafr Qasim",
    "FC Kiryat Yam",
  ],
  ...NONLEAGUE_FILLERS,
  ...ABROAD_FILLERS,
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
  const x = rng();
  // One or two giants in a small pond finish at the top of it nearly every year.
  const elite =
    ci.tier === 1
      ? CLUBS.filter((c) => {
          const o = clubInfo(g.clubMeta, c.id);
          return o.league.id === L.id && o.tier === 1;
        }).length
      : 99;
  const [lo, hi] = elite <= 3 ? [0, 0.12] : band;
  g.strength = lo + x * (hi - lo);
  // The division has exactly as many clubs as its format says: the modelled ones first (the
  // neighbours and old friends always among them), then real sides who fill out the list.
  const need = Math.max(1, L.size - 1);
  const must = new Set(
    [derbyRival(g)?.id, g.prevClubId, g.people.rival.clubId].filter((x): x is string => !!x),
  );
  const inLeague = shuffle(
    rng,
    CLUBS.filter((c) => c.id !== g.clubId && clubInfo(g.clubMeta, c.id).league.id === L.id),
  ).sort((x, y) => Number(must.has(y.id)) - Number(must.has(x.id)));
  const real = inLeague.slice(0, need).map((c) => ({ opp: c.id }) as { opp: string; name?: string });
  const names = new Set(CLUBS.map((c) => c.name));
  const spare: string[] = [];
  // Its own fillers first; if clubs have gone up or down since, sides from the divisions either side.
  for (const id of [L.id, L.down, L.up])
    for (const n of (id && FILLERS[id]) || [])
      if (!names.has(n) && !spare.includes(n)) spare.push(n);
  const extra = spare.slice(0, Math.max(0, need - real.length)).map((name) => ({ opp: "", name }));
  // Still short (clubs have moved divisions over the years): the best of the division below
  // came up, or the worst of the one above came down. The same ones every year.
  const short = need - real.length - extra.length;
  if (short > 0) {
    const from = (id: string | null, best: boolean) =>
      CLUBS.filter((c) => c.id !== g.clubId && clubInfo(g.clubMeta, c.id).league.id === id)
        .map((c) => ({ id: c.id, t: clubInfo(g.clubMeta, c.id).tier }))
        .sort((x, y) => (best ? x.t - y.t : y.t - x.t) || x.id.localeCompare(y.id));
    const pool = [...from(L.down, true), ...from(L.up, false)].slice(0, short);
    real.push(...pool.map((c) => ({ opp: c.id })));
  }
  const opps = shuffle(rng, [...real, ...extra]);
  if (!opps.length) opps.push({ opp: "", name: "the opposition" });
  // Whole rounds against everybody, home then away; any games left over go to a few of them.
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
    // Results rub off: a good month lifts him, a bad one drags, a little more with each game.
    const pts = gf > ga ? 3 : gf === ga ? 1 : 0;
    const d = (pts - (3 * win + 0.24)) * 0.9;
    g.form = clamp(g.form + d, 0, 100);
    g.meters.confidence = clamp(g.meters.confidence + d * 0.45, 0, 100);
    // The manager's faith in him rises and falls with the results, most of all for the men who play.
    g.meters.trust = clamp(g.meters.trust + d * 0.6 * ROLE_LIFT[g.role], 0, 100);
  }
}

/** Writes in the result of a game that was told in several parts. */
export function settle(g: Game, i: number, gf: number, ga: number, mine: number): void {
  const m = g.fixtures[i];
  if (!m) return;
  m.gf = gf;
  m.ga = ga;
  m.mine = Math.min(gf, mine);
  m.done = true;
  m.star = true;
  m.app = true;
  m.pos = posAfter(g, i);
}

/** A collapse: how many of the last eight league games were lost, once eight have been played. */
export function recentLosses(g: Game, span = 8): number {
  const done = g.fixtures.filter((m) => m.done);
  if (done.length < span) return 0;
  return done.slice(-span).filter((m) => m.gf < m.ga).length;
}

export type FixKind = "any" | "rival" | "old" | "away" | "home" | "first" | "last" | "them";

/** Finds the league game a match moment belongs to, and makes the opponent fit the story. */
export function placeMoment(g: Game, kind: FixKind, target: number, used: Set<number>): number {
  const total = g.fixtures.length;
  let i = kind === "first" ? 0 : kind === "last" ? total - 1 : clamp(target, 0, total - 1);
  while (used.has(i) && i < total - 1) i++;
  while (used.has(i) && i > 0) i--;
  used.add(i);
  const f = g.fixtures[i];
  if (!f) return i;
  const want =
    kind === "rival"
      ? (derbyRival(g)?.id ?? null)
      : kind === "old"
        ? g.prevClubId
        : kind === "them"
          ? g.people.rival.clubId || null
          : null;
  // A club in another division is not on the fixture list, whatever the story would like.
  const there =
    !!want && clubInfo(g.clubMeta, want).league.id === myClub(g).league.id && want !== g.clubId;
  if (want && there && f.opp !== want) {
    // The two games swap opponents, so nobody is met more often than the fixture list says.
    const free = (x: Match, k: number) => x.opp === want && k !== i && !x.done && !used.has(k);
    const other =
      g.fixtures.find((x, k) => k > i && free(x, k)) ?? g.fixtures.find((x, k) => free(x, k));
    if (other) {
      other.opp = f.opp;
      if (f.name) other.name = f.name;
      else delete other.name;
      f.opp = want;
      delete f.name;
    } else if (!g.fixtures.some((x) => x.opp === want)) {
      f.opp = want;
      delete f.name;
    } else {
      // Every meeting with them is spoken for: the story moves to one of those games instead.
      const k = g.fixtures.findIndex((x) => x.opp === want && !x.done);
      if (k >= 0) {
        used.delete(i);
        used.add(k);
        return k;
      }
    }
  }
  if (kind === "rival" || kind === "home") f.home = true;
  if (kind === "away") f.home = false;
  return i;
}

const WORDS: Record<string, number> = { nil: 0, one: 1, two: 2, three: 3, four: 4, five: 5 };
const SCORE_RE = /(?<![\d-])(\d)-(\d)(?![\d-])/;
const WORD_RE = /\b(one|two|three|four|five|nil)-(nil|one|two|three)\b/i;
/** A scoreline mentioned in the write-up ("win 1-0", "three-nil up"), if there is one. */
export function scoreIn(text: string): [number, number] | null {
  const m = SCORE_RE.exec(text);
  if (m) return [Number(m[1]), Number(m[2])];
  const w = WORD_RE.exec(text);
  if (w) return [WORDS[(w[1] ?? "").toLowerCase()] ?? 0, WORDS[(w[2] ?? "").toLowerCase()] ?? 0];
  return null;
}

/** "Two-nil down at half-time": the score a story says the game has reached, as [yours, theirs]. */
export function stateIn(text: string): [number, number] | null {
  const m =
    /(?<![\d-])(\d)-(\d)(?![\d-])\s+(down|up|behind|ahead)/i.exec(text) ??
    /\b(one|two|three|nil)-(nil|one|two)\s+(down|up|behind|ahead)/i.exec(text);
  if (m) {
    const num = (x: string) => WORDS[x.toLowerCase()] ?? Number(x);
    const hi = Math.max(num(m[1] ?? "0"), num(m[2] ?? "0"));
    const lo = Math.min(num(m[1] ?? "0"), num(m[2] ?? "0"));
    return /down|behind/i.test(m[3] ?? "") ? [lo, hi] : [hi, lo];
  }
  const one = /\b(one|two|three|a goal) (up|down|behind|ahead)\b/i.exec(text);
  if (one) {
    const n = one[1]?.toLowerCase() === "a goal" ? 1 : (WORDS[(one[1] ?? "").toLowerCase()] ?? 1);
    return /down|behind/i.test(one[2] ?? "") ? [0, n] : [n, 0];
  }
  // Any other score the story states: "It's 0-1" is his side behind, "1-0, twenty left" ahead.
  const any = SCORE_RE.exec(text);
  if (any) {
    const x = Number(any[1]);
    const y = Number(any[2]);
    if (x === y) return [x, y];
    const near = text.slice(Math.max(0, any.index - 70), any.index + 70);
    if (/\b(down|behind|trailing|losing|they lead|to them)\b/i.test(near))
      return [Math.min(x, y), Math.max(x, y)];
    if (/\b(up|ahead|leading|in front)\b/i.test(near)) return [Math.max(x, y), Math.min(x, y)];
    return [x, y];
  }
  if (/\b(goalless|nil-nil|no score)\b/i.test(text)) return [0, 0];
  return null;
}

/** What a league game is being played for, going by the table as it stands before it. */
export interface Stake {
  kind: "title" | "up" | "playoff" | "europe" | "down";
  text: string;
}
export function stakeAt(g: Game, i: number, euroPlaces = 0): Stake | null {
  const L = myClub(g).league;
  const prev = g.fixtures[i - 1];
  const pos = prev?.done ? prev.pos : 0;
  if (!pos) return null;
  const left = g.fixtures.length - i;
  // In a ten-club league three places is a third of the table: the reach shrinks with the division.
  const reach = Math.min(left <= 1 ? 1 : left <= 4 ? 2 : 3, Math.max(1, Math.floor(L.size / 6)));
  const trouble = L.size - L.downN - L.rpo + 1;
  if (L.downN + L.rpo > 0 && L.down && pos >= trouble - reach)
    return { kind: "down", text: "stay in the division" };
  if (L.up) {
    if (pos <= L.autoUp + reach)
      return { kind: "up", text: pos <= 1 + (reach > 1 ? 1 : 0) ? "go up as champions" : "go up" };
    if (L.po > 0 && pos <= L.autoUp + L.po + reach)
      return { kind: "playoff", text: "make the play-offs" };
    return null;
  }
  if (pos <= 1 + reach) return { kind: "title", text: "win the league" };
  if (euroPlaces > 0 && pos <= euroPlaces + reach)
    return { kind: "europe", text: "play in Europe next season" };
  return null;
}

// "The stadium loses its mind" is not a defeat, and "a circle drawn round you" is not a draw.
const LOSE_RE =
  /\b(lose|loses|lost|defeat|defeated|beaten)\b(?! (?:its|his|their|your|the) (?:mind|head|voice|minds|heads|voices|plot|footing|count)| count| for words)/gi;
const WIN_RE = /\b(win|wins|won|winner|victory)\b/gi;
// "It finishes level" is a draw too, however the choice itself went.
const DRAW_RE =
  /\b(draw|draws|drew|a point|nil-nil|goalless|finish(?:es|ed)? level|ends? level|ended level|all square|honours even|a share of the points)\b/gi;
/** How the write-up says the game ended, if it says. The result word nearest the score wins. */
export function resultIn(text: string): "W" | "D" | "L" | null {
  const sc = SCORE_RE.exec(text) ?? WORD_RE.exec(text);
  const at = sc ? sc.index : -1;
  let best: { r: "W" | "D" | "L"; d: number } | null = null;
  const seen = new Set<string>();
  for (const [re, r] of [
    [LOSE_RE, "L"],
    [WIN_RE, "W"],
    [DRAW_RE, "D"],
  ] as const) {
    re.lastIndex = 0;
    for (let m = re.exec(text); m; m = re.exec(text)) {
      // "It feels like a win" is not a win.
      if (/(like|as) an? $/i.test(text.slice(Math.max(0, m.index - 8), m.index))) continue;
      seen.add(r);
      const d = at < 0 ? 0 : Math.abs(m.index - at);
      if (!best || d < best.d) best = { r, d };
    }
  }
  if (!best) return null;
  // Without a score to anchor it, two different result words settle nothing.
  if (at < 0 && seen.size > 1) return null;
  return best.r;
}

/**
 * A result the write-up states outright for his own side ("Stockport County win", "A win, all
 * the same", "A draw"): this is what happened, however his own part in it went.
 */
export function statedResult(text: string, club: string): "W" | "D" | "L" | null {
  const c = club.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const found = new Set<"W" | "D" | "L">();
  if (
    new RegExp(`${c}(?: still| hold on and| somehow)? (?:win|won|go through|are through)\\b`).test(text) ||
    /(?:^|[.!?] )A win\b/.test(text)
  )
    found.add("W");
  if (
    new RegExp(`${c}(?: still)? (?:lose|lost|are beaten|go out|are out)\\b`).test(text) ||
    /(?:^|[.!?] )(?:A defeat|Beaten)\b/.test(text)
  )
    found.add("L");
  if (new RegExp(`${c} draw\\b`).test(text) || /(?:^|[.!?] )A draw\b/.test(text)) found.add("D");
  return found.size === 1 ? ([...found][0] ?? null) : null;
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
  if (!m) return;
  const [a, b] = card.score ?? [0, 0];
  const sc = scoreIn(text);
  let res: "W" | "D" | "L" | null = sc && sc[0] === sc[1] ? "D" : resultIn(text);
  if (res === "D" && sc && sc[0] !== sc[1]) res = null;
  // Without a score to go on, a stray word never turns something that came off into a defeat,
  // or something that didn't into a win.
  if (!sc && ((success === true && res === "L") || (success === false && res === "W"))) res = null;
  // What the words say outright about his side's result is the result: a chance he missed in a
  // game they won is still a game they won, on the strip, in the table and in the report.
  const stated = statedResult(text, myClub(g).club.name);
  if (stated && !(sc && sc[0] === sc[1] && stated !== "D") && !(sc && sc[0] !== sc[1] && stated === "D"))
    res = stated;
  if (res === null) {
    if (success !== null) res = success ? "W" : "L";
    else {
      const t = (fx.form ?? 0) + (fx.trust ?? 0) + (fx.fans ?? 0) + (fx.star ? 10 : 0);
      res = t > 2 ? "W" : t < -2 ? "L" : null;
    }
  }
  let gf = a;
  let ga = b;
  if (sc) {
    const hi = Math.max(sc[0], sc[1]);
    const lo = Math.min(sc[0], sc[1]);
    gf = res === "L" ? lo : hi;
    ga = res === "L" ? hi : lo;
  } else if (res === "W") gf = Math.max(a, b) + 1;
  else if (res === "L") ga = Math.max(a, b) + 1;
  else if (res === "D") gf = ga = Math.max(a, b);
  const scored = fx.star && g.player.position !== "GK" ? fx.star : 0;
  if (scored > gf) {
    // His goals have to be on the scoreboard; the result stays what the story said.
    const up = scored - gf;
    gf = scored;
    if (res !== "W") ga += up;
  }
  if (res === "W" && ga >= gf) ga = Math.max(0, gf - 1);
  if (res === "L" && ga <= gf) ga = gf + 1;
  if (res === "D") ga = gf;
  // Goals already on the board at the start of the story stay there: 3-0 down never ends 3-2 up.
  if (ga < b) {
    ga = b;
    if (res === "W") gf = Math.max(gf, ga + 1);
    else if (res === "D") gf = ga;
  }
  if (gf < a) {
    gf = a;
    if (res === "L") ga = Math.max(ga, gf + 1);
    else if (res === "D") ga = gf = Math.max(gf, ga);
  }
  m.gf = gf;
  m.ga = ga;
  m.mine = scored;
  m.done = true;
  m.star = true;
  m.app = true;
  m.pos = posAfter(g, card.fix);
}

/** Hands the season's goals out to actual games, so the ticker and the totals agree. */
export function spreadGoals(g: Game, total: number, rng: Rng, from = 0): number {
  const all = g.fixtures.filter((m) => m.done);
  let left = total - carried(g) - offGoals(g) - all.reduce((a, m) => a + m.mine, 0);
  // Games already shown with their scorers keep them: new goals go into the games since, and
  // when every game has been shown the rest are handed back, to be counted off the league.
  const ms = g.fixtures.filter((m, i) => m.done && i >= Math.max(from, firstOwn(g)));
  if (!ms.length) return Math.max(0, left);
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
  return Math.max(0, left);
}

/**
 * His goals this season, counted one way for every screen: the ones marked on the league games
 * played so far, plus any scored in cup ties (which have no league game to sit on).
 */
export function goalsSoFar(g: Game): number {
  if (g.player.position === "GK") return 0;
  const marked = g.fixtures.reduce((a, m) => a + (m.done ? m.mine : 0), 0);
  return carried(g) + marked + offGoals(g);
}
/**
 * Goals scored in stories that sit on no league game (a cup tie, a big match still being told):
 * counted the moment they go in, and never moved onto a league game afterwards.
 */
export function offGoals(g: Game): number {
  if (g.player.position === "GK") return 0;
  const kept = g.flags["offG"];
  if (kept !== undefined) return kept;
  // A season begun before this was kept: work it out the way the count used to.
  const told = g.fixtures.reduce((a, m) => a + (m.done && m.star ? m.mine : 0), 0);
  return Math.max(0, g.work.goals - told);
}
/** Goals marked on the games of a club he left in the mid-season window: still his, still counted. */
export const carried = (g: Game): number =>
  g.flags["janMove"] === g.year ? (g.flags["janGoals"] ?? 0) : 0;
/** After a mid-season move, the first game that is his: the new club's earlier ones are not. */
const firstOwn = (g: Game): number =>
  g.flags["janMove"] === g.year || g.flags["late"] === g.year ? (g.flags["janK"] ?? 0) : 0;

/** A number from 0 to 1 that is always the same for the same game: no dice are thrown for it. */
function unit(g: Game, i: number, k: number): number {
  let h = (g.seed ^ Math.imul(g.year, 0x9e3779b1) ^ Math.imul(i + 1, 0x85ebca6b) ^ Math.imul(k + 1, 0xc2b2ae35)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0;
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

/**
 * Settles his part in every game played since the last look: whether he played (`share` is
 * how often he does) and, for an outfield player, which of his side's goals were his (`p`
 * each). It is done once, as the game is played, and a game already settled is never touched:
 * goals and clean sheets are read off these games and nothing else.
 */
export function markGames(g: Game, share: number, p: number): void {
  const own = firstOwn(g);
  const outfield = g.player.position !== "GK";
  g.fixtures.forEach((m, i) => {
    if (!m.done || m.app !== undefined) return;
    if (i < own) {
      m.app = false;
      return;
    }
    if (m.star || m.mine > 0) {
      m.app = true;
      return;
    }
    m.app = unit(g, i, 0) < share;
    if (!m.app || !outfield || p <= 0) return;
    let n = 0;
    for (let k = 0; k < m.gf; k++) if (unit(g, i, k + 1) < p) n += 1;
    m.mine = n;
  });
}

/** League games he has played this season for the club he is at now. */
export const gamesPlayed = (g: Game): number => g.fixtures.filter((m) => m.done && m.app).length;
/** Clean sheets kept in stories with no league game to sit on (a cup tie, a final). */
export const offSheets = (g: Game): number => g.flags["offCs"] ?? 0;
/**
 * Clean sheets this season, counted one way for every screen: league games he played in that
 * ended with nothing conceded, the ones he brought from a club he left in mid-season, and
 * any kept in the cups.
 */
export function sheetsSoFar(g: Game): number {
  const league = g.fixtures.filter((m) => m.done && m.app && m.ga === 0).length;
  return (g.flags["janMove"] === g.year ? (g.flags["janCs"] ?? 0) : 0) + league + offSheets(g);
}

/** Marks goals on recent league games until the count reaches the target. Never takes one away. */
export function topUpGoals(g: Game, target: number, from = 0): void {
  let left = target - goalsSoFar(g);
  // A game with a story still to come is left alone: the story decides what he did in it.
  const held = new Set(g.cards.map((c) => c.fix).filter((x): x is number => x !== undefined));
  // Only games he has not been shown yet: a goal never turns up on a result already read.
  const own = Math.max(firstOwn(g), from);
  let n = 0;
  while (left > 0 && n++ < 60) {
    // A game told as a story keeps exactly the goals the story gave him.
    const open = g.fixtures
      .filter((m, i) => m.done && !m.star && m.gf > m.mine && !held.has(i) && i >= own)
      .slice(-4);
    const m = open[(left * 13 + g.year * 5 + n) % Math.max(1, open.length)];
    if (!m) return;
    m.mine += 1;
    left -= 1;
  }
}

const NUM: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17,
  eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60,
  seventy: 70, eighty: 80, ninety: 90,
  first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9,
  tenth: 10, eleventh: 11, twelfth: 12, twentieth: 20, thirtieth: 30, fortieth: 40, fiftieth: 50,
  sixtieth: 60, seventieth: 70, eightieth: 80, ninetieth: 90,
};
const numOf = (w: string): number | null => {
  const t = w.toLowerCase().replace(/(st|nd|rd|th)$/, (x) => (/^\d/.test(w) ? "" : x));
  if (/^\d+$/.test(t)) return Number(t);
  const parts = t.split("-");
  let n = 0;
  for (const p of parts) {
    const v = NUM[p];
    if (v === undefined) return null;
    n += v;
  }
  return n;
};
const N = "(\\d{1,3}(?:st|nd|rd|th)?|[a-z]+(?:-[a-z]+)?)";
const CLOCK: [RegExp, (n: number) => number][] = [
  [new RegExp(`\\b(?:a|one) hundred and ${N} minutes?\\b`, "i"), (n) => 100 + n],
  [new RegExp(`^${N} minutes[.,]`, "i"), (n) => n],
  [new RegExp(`\\b${N} minutes? (?:gone|in\\b|played|on the clock)`, "i"), (n) => n],
  [new RegExp(`\\b${N} minutes? (?:left|to go|remaining|from time|to play)`, "i"), (n) => 90 - n],
  [new RegExp(`\\b${N} minute\\b`, "i"), (n) => n],
];
/**
 * The minute a match story says it has reached ("Ninety minutes gone", "ten minutes left",
 * "half-time"), so the clock on the board can never disagree with the words under it.
 */
export function minuteIn(text: string): number | null {
  let best: [number, number] | null = null;
  const take = (at: number, min: number) => {
    if (min < 0 || min > 120) return;
    if (!best || at < best[0]) best = [at, min];
  };
  for (const [re, fn] of CLOCK) {
    const m = re.exec(text);
    if (!m) continue;
    const n = numOf(m[1] ?? "");
    if (n !== null && n > 0) take(m.index, fn(n));
  }
  const fixed: [RegExp, number][] = [
    [/\bhalf[- ]time\b/i, 45],
    [/\b(?:stoppage|injury|added) time\b|\blast minute\b|\bminutes? added\b/i, 90],
    [/\b(?:on|past|at|around) the hour\b|\ban hour (?:gone|played|in\b)|\bthe hour mark\b/i, 60],
  ];
  for (const [re, min] of fixed) {
    const m = re.exec(text);
    if (m) take(m.index, min);
  }
  return best ? (best as [number, number])[1] : null;
}

/** How the league season actually went, month by month, in a sentence for the report. */
export function seasonArc(g: Game, club: string): string | null {
  const L = myClub(g).league;
  const names = monthsOf(L);
  const months = names
    .map((name, mi) => {
      const ms = g.fixtures.filter((m) => m.done && m.m === mi);
      const last = ms[ms.length - 1];
      return {
        name,
        n: ms.length,
        w: ms.filter((m) => m.gf > m.ga).length,
        pts: ms.reduce((a, m) => a + (m.gf > m.ga ? 3 : m.gf === m.ga ? 1 : 0), 0),
        pos: last?.pos ?? 0,
        mine: ms.reduce((a, m) => a + m.mine, 0),
      };
    })
    .filter((x) => x.n >= 2);
  if (months.length < 3) return null;
  const ppg = (x: { pts: number; n: number }) => x.pts / x.n;
  const best = months.reduce((a, x) => (ppg(x) > ppg(a) ? x : a));
  const worst = months.reduce((a, x) => (ppg(x) < ppg(a) ? x : a));
  const early = months[1] ?? months[0];
  if (!early) return null;
  const ord = (n: number) => {
    const t = n % 100;
    return `${n}${t > 10 && t < 14 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th")}`;
  };
  const was = early.pos >= L.size ? "bottom" : early.pos === 1 ? "top" : ord(early.pos);
  // Where they finished is said once, further down the report.
  const parts = [`${club} were ${was} at the end of ${early.name}.`];
  if (ppg(best) - ppg(worst) >= 0.5)
    parts.push(
      `The best month was ${best.name} (${best.w} win${best.w === 1 ? "" : "s"} from ${best.n}), the worst ${worst.name} (${worst.pts} point${worst.pts === 1 ? "" : "s"} from ${worst.n}).`,
    );
  else parts.push("It was much the same from one month to the next.");
  const hot = months.reduce((a, x) => (x.mine > a.mine ? x : a));
  if (g.player.position !== "GK" && hot.mine >= 3)
    parts.push(`His own best spell came in ${hot.name}: ${hot.mine} league goals.`);
  return parts.join(" ");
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
    month: monthName(g, last?.m ?? 0),
  };
}

export function tableView(L: League, place: number): TableView {
  return {
    place,
    size: L.size,
    up: L.autoUp,
    playoff: L.po,
    down: L.downN,
    rpo: L.rpo,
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
  // A handful of games from the bench is a handful of games, however well they went.
  if (v.share < 0.3) return "fringe";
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
  // The big words are for players who played: most weeks for the biggest, half of them for the rest.
  if (key === "outstanding" && v.share < 0.6) return v.share >= 0.45 ? "strong" : "solid";
  if (key === "strong" && v.share < 0.45) return "solid";
  if ((key === "outstanding" || key === "strong") && !v.hadBreak && v.age <= 24 && v.share >= 0.6)
    if (roleUp || v.dOvr >= 3) return "breakthrough";
  return key;
}
