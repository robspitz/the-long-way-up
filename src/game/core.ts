import {
  CLUB_BY_ID,
  CLUBS,
  LEAGUE_BY_ID,
  NEIGHBOURS,
  RIVALS,
  type Club,
  type League,
} from "./clubs";
import { NAMED_DERBIES } from "./abroad";
import { ATTRS, ATTR_WEIGHTS, NATION_BY_NAME, type Nation } from "./data";
import type { Cat, Game, Position, Rng, Role } from "./types";

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const rnd = (r: Rng, a: number, b: number) => a + r() * (b - a);
export const rint = (r: Rng, a: number, b: number) => Math.floor(rnd(r, a, b + 1));
export function pick<T>(r: Rng, arr: readonly T[]): T {
  const v = arr[Math.min(arr.length - 1, Math.floor(r() * arr.length))];
  if (v === undefined) throw new Error("pick from empty list");
  return v;
}
export const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/** Small seeded generator, used by tests and balancing runs. */
export function seeded(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Same generator, but its state can be read back and saved with the career. */
export function rngFrom(state: number): { rng: Rng; state: () => number } {
  let a = state >>> 0;
  return {
    rng: () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    state: () => a,
  };
}

export function overallOf(attrs: number[]): number {
  let s = 0;
  ATTR_WEIGHTS.forEach((w, i) => {
    s += w * (attrs[i] ?? 0);
  });
  return s;
}
export const overall = (g: Game) => overallOf(g.attrs);
export const ovrInt = (g: Game) => Math.round(overall(g));

export function attrDefs(pos: Position): [string, Cat][] {
  return ATTRS[pos];
}
export function catAvg(g: Game, cat: Cat | "ovr"): number {
  if (cat === "ovr") return overall(g);
  const defs = attrDefs(g.player.position);
  const vals = g.attrs.filter((_, i) => defs[i]?.[1] === cat);
  if (!vals.length) return overall(g);
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

export interface ClubInfo {
  club: Club;
  league: League;
  tier: number;
  rating: number;
}
export function getClub(id: string): Club {
  const c = CLUB_BY_ID[id];
  if (!c) throw new Error(`unknown club ${id}`);
  return c;
}
export function getLeague(id: string): League {
  const l = LEAGUE_BY_ID[id];
  if (!l) throw new Error(`unknown league ${id}`);
  return l;
}
export function clubInfo(meta: Game["clubMeta"], id: string): ClubInfo {
  const club = getClub(id);
  const m = meta[id];
  const league = getLeague(m?.league ?? club.league);
  const tier = m?.tier ?? club.tier;
  const rating = league.base + league.spread * (3 - tier);
  return { club, league, tier, rating };
}
/** Clubs that play in another country's league. */
const OWN_LAND: Record<string, string> = {
  "auckland-fc": "New Zealand",
  "wellington-phoenix": "New Zealand",
};
/** The country a club is actually in, for labels. */
export const landOf = (ci: ClubInfo) => OWN_LAND[ci.club.id] ?? ci.league.countryName;
export const myClub = (g: Game) => clubInfo(g.clubMeta, g.clubId);

export function rivalOf(g: Game, id: string): Club {
  const r = RIVALS[id];
  const me = clubInfo(g.clubMeta, id);
  if (r) {
    const ri = clubInfo(g.clubMeta, r);
    if (ri.league.id === me.league.id) return ri.club;
  }
  const sameAll = CLUBS.filter(
    (c) => c.id !== id && clubInfo(g.clubMeta, c.id).league.id === me.league.id,
  );
  const local = sameAll.filter((c) => c.nw === me.club.nw);
  const same = me.club.nw && local.length ? local : sameAll;
  const idx = same.length ? Math.abs(hash(id)) % same.length : 0;
  return same[idx] ?? me.club;
}
/** A real derby: the old enemy in the same division or, in the North West, a neighbour. */
export function derbyRival(g: Game): Club | null {
  if (!g.clubId) return null;
  const me = clubInfo(g.clubMeta, g.clubId);
  const r = RIVALS[g.clubId];
  if (r && clubInfo(g.clubMeta, r).league.id === me.league.id) return getClub(r);
  // Otherwise the nearest genuine neighbour who happens to be in the division this year.
  const local = (NEIGHBOURS[g.clubId] ?? []).find(
    (id) => CLUBS.some((c) => c.id === id) && clubInfo(g.clubMeta, id).league.id === me.league.id,
  );
  return local ? getClub(local) : null;
}
/** A derby famous enough to have a name: what it is called and the scene before it, or null. */
export function namedDerby(g: Game): { name: string; body: string } | null {
  const r = derbyRival(g);
  if (!r) return null;
  const d = NAMED_DERBIES.find(
    ([x, y]) => (x === g.clubId && y === r.id) || (y === g.clubId && x === r.id),
  );
  return d ? { name: d[2], body: d[3] } : null;
}
/** Two clubs who cannot stand each other: old enemies, or neighbours. */
export function isRivalClub(a: string, b: string): boolean {
  if (!a || !b || a === b) return false;
  return (
    RIVALS[a] === b ||
    RIVALS[b] === a ||
    (NEIGHBOURS[a] ?? []).includes(b) ||
    (NEIGHBOURS[b] ?? []).includes(a)
  );
}
function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

export const isNW = (g: Game) => g.player.mode === "northwest";

export function nationOf(g: Game): Nation {
  const n = NATION_BY_NAME[g.player.nation];
  if (!n) throw new Error("unknown nation");
  return n;
}
/** Home is the passport's countries plus wherever you grew up playing. */
export function isHome(g: Game, country: string): boolean {
  return country === (g.base || "ENG") || nationOf(g).home.includes(country);
}
export function isAbroadNow(g: Game): boolean {
  return !isHome(g, myClub(g).league.country);
}
export function settledNow(g: Game): number {
  const c = myClub(g).league.country;
  return isHome(g, c) ? 100 : (g.settled[c] ?? 30);
}

export function roleFor(diff: number): Role {
  return diff >= 4 ? "Star" : diff >= -2 ? "Starter" : diff >= -7 ? "Rotation" : "Bench";
}
export const ROLE_RANK: Record<Role, number> = { Bench: 0, Rotation: 1, Starter: 2, Star: 3 };

const TIER_WAGE = [2.6, 1.5, 1, 0.7];
const ROLE_WAGE: Record<Role, number> = { Star: 1.7, Starter: 1, Rotation: 0.6, Bench: 0.35 };
export function youthWage(age: number): number {
  return age <= 17 ? 0.25 : age === 18 ? 0.45 : age === 19 ? 0.7 : age === 20 ? 0.85 : 1;
}
/** What a club pays its first team, as multiples of the league's typical starter wage. */
const BAND: [number, number] = [0.3, 2.4];
export function wageFor(ci: ClubInfo, role: Role, ovr: number, age: number, media: number): number {
  const tierMult = TIER_WAGE[ci.tier - 1] ?? 1;
  const edge = Math.exp(clamp(ovr - ci.rating, -8, 10) / 14);
  const mult = clamp(ROLE_WAGE[role] * edge * (1 + media / 1000), BAND[0], BAND[1]);
  return roundMoney(Math.max(120, ci.league.wage * tierMult * mult * youthWage(age)));
}
/** The first-team range at a club. Under-21s are paid a fraction of it: see youthWage. */
export function wageBand(ci: ClubInfo): [number, number] {
  const t = TIER_WAGE[ci.tier - 1] ?? 1;
  return [roundMoney(ci.league.wage * t * BAND[0]), roundMoney(ci.league.wage * t * BAND[1])];
}
/** One number for what he is worth, used by every screen. */
export function marketValue(g: Game): number {
  return valueOf(overall(g), g.age, g.lastRating);
}
/** "a 7.20 average", "an 8.00 average". */
/**
 * A passage split into whole sentences. A full stop inside a number ("a 7.12 average") or an
 * abbreviation with no space after it is not the end of one.
 */
export function sentences(text: string): string[] {
  const out: string[] = [];
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    if (!".!?".includes(text[i] ?? " ")) continue;
    let j = i + 1;
    while (j < text.length && ".!?".includes(text[j] ?? " ")) j++;
    while (j < text.length && "\"')’”".includes(text[j] ?? " ")) j++;
    if (j < text.length && !/\s/.test(text[j] ?? " ")) {
      i = j - 1;
      continue;
    }
    out.push(text.slice(start, j).trim());
    start = j;
    i = j - 1;
  }
  const rest = text.slice(start).trim();
  if (rest) out.push(rest);
  return out.filter(Boolean);
}

export function aRating(r: number): string {
  const t = r.toFixed(2);
  return `${t.startsWith("8") ? "an" : "a"} ${t}`;
}
export function roundMoney(v: number): number {
  const a = Math.abs(v);
  const step = a >= 1e6 ? 1e5 : a >= 1e5 ? 5000 : a >= 1e4 ? 500 : a >= 1000 ? 50 : 10;
  return Math.round(v / step) * step;
}
export function valueOf(ovr: number, age: number, rating: number): number {
  const ageF =
    age < 22 ? 1.3 : age < 28 ? 1.15 : age < 31 ? 0.85 : age < 34 ? 0.45 : age < 37 ? 0.18 : 0.05;
  const formF = rating > 0 ? clamp(1 + (rating - 6.8) * 0.25, 0.75, 1.4) : 0.9;
  return roundMoney(Math.max(5000, 50000 * Math.pow(1.2, ovr - 50) * ageF * formF));
}

export function money(v: number): string {
  const a = Math.abs(v);
  const s = v < 0 ? "-" : "";
  if (a >= 1e6) return `${s}£${(a / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace(/\.0$/, "")}m`;
  if (a >= 1000) return `${s}£${(a / 1000).toFixed(a >= 1e4 ? 0 : 1).replace(/\.0$/, "")}k`;
  return `${s}£${Math.round(a)}`;
}
/** Money to the pound, for the places where the last few thousand matter. */
export function pounds(v: number): string {
  return `${v < 0 ? "-" : ""}£${Math.abs(Math.round(v)).toLocaleString("en-GB")}`;
}
export function compact(n: number): string {
  if (n >= 1e6) return `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, "")}m`;
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 1e4 ? 0 : 1).replace(/\.0$/, "")}k`;
  return `${Math.round(n)}`;
}
export const wageText = (w: number) => `${money(w)}/wk`;

export function initials(name: string): string {
  const words = name
    .replace(/[.&]/g, " ")
    .split(/[\s-]+/)
    .filter((w) => w && !/^(FC|AFC|SC|CP|05|1|of|La|de)$/i.test(w));
  if (words.length >= 2)
    return words
      .slice(0, 3)
      .map((w) => w[0] ?? "")
      .join("")
      .toUpperCase();
  return (words[0] ?? name).slice(0, 3).toUpperCase();
}

export function seasonLabel(year: number): string {
  return `${year}/${String((year + 1) % 100).padStart(2, "0")}`;
}

/** Fill [a|b|c] alternations and {token} placeholders. */
const AN_NOT = /^(uni|use|usu|eur|one$|once$|one-|u-|uk$|ufo|uefa|utili|uten|ura|uru|uzb|ewe)/i;
const AN_H = /^(hour|honest|honou?r|heir)/i;
/**
 * "a" or "an", decided by the word that turned up: a club or a job filled into a sentence
 * does not know what came before it ("an Accrington Stanley shirt", "a Wrexham one").
 */
export function articles(text: string): string {
  return text.replace(/\b([Aa]) (8\d*|11|18)\b/g, "$1n $2").replace(/\b([Aa])(n?) ([A-Za-z][\w'-]*)/g, (m, a: string, n: string, w: string, at: number) => {
    // A capital A in mid-sentence is a name (Serie A, Group A), not an article.
    if (a === "A" && !/(^|[.!?:;,]\s+|["'(\u2018\u201c]\s*|\n\s*|\u00b7\s*)$/.test(text.slice(Math.max(0, at - 3), at)))
      return m;
    const caps = w.length > 1 && w === w.toUpperCase();
    const vowel = (/^[aeiou]/i.test(w) && !AN_NOT.test(w)) || AN_H.test(w);
    // Initials are said letter by letter (an FA Cup tie, a UEFA man): left as written.
    if (caps && !/^[AEIO]/.test(w)) return m;
    if (caps && text === text.toUpperCase()) return vowel === !!n ? m : `${a}${vowel ? (a === "A" ? "N" : "n") : ""} ${w}`;
    // Initials that begin with a vowel sound take "an" (an AC Milan scout); never the reverse.
    if (caps) return n ? m : `${a}n ${w}`;
    return vowel === !!n ? m : `${a}${vowel ? "n" : ""} ${w}`;
  });
}

export function fill(text: string, ctx: Record<string, string>, r: Rng): string {
  return articles(
    text
      .replace(/\[([^[\]]*\|[^[\]]*)\]/g, (_, body: string) => pick(r, body.split("|")))
      .replace(/\{(\w+)\}/g, (m, k: string) => ctx[k] ?? m),
  );
}

/** One of several ways of saying it: whichever this career has heard least. */
export function fresh(g: Game, key: string, opts: string[], rng: Rng): string {
  const count = (i: number) => g.seen[`${key}:${i}`] ?? 0;
  const least = Math.min(...opts.map((_, i) => count(i)));
  let idxs = opts.map((_, i) => i).filter((i) => count(i) === least);
  // Never the line he heard last time, while there is another to choose.
  const last = (g.seen[`${key}:last`] ?? 0) - 1;
  if (idxs.length > 1) idxs = idxs.filter((i) => i !== last);
  else if (idxs[0] === last && opts.length > 1)
    idxs = opts.map((_, i) => i).filter((i) => i !== last);
  const i = pick(rng, idxs);
  g.seen[`${key}:${i}`] = count(i) + 1;
  g.seen[`${key}:last`] = i + 1;
  return opts[i] ?? "";
}

/** A line shown on its own starts with a capital, whatever sentence it was lifted from. */
export const capFirst = (s: string): string =>
  s.replace(/^(\s*['"‘“(]?)([a-z])/, (_, a: string, b: string) => a + b.toUpperCase());
