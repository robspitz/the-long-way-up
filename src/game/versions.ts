import type { CardDef, ChoiceDef, Game, Position } from "./types";

/**
 * Other ways the same card can happen. A card that a career meets again and again (a contract
 * year, a January, a derby) is a different situation each time: another set-up, other choices,
 * other endings. The card keeps its id, so every rule that is keyed on it still applies.
 */
export interface Version {
  /** Short key, unique within the card. The original telling is "a". */
  v: string;
  title?: string;
  body: string;
  choices: ChoiceDef[];
  when?: (g: Game) => boolean;
  pos?: Position[];
  /** The team-mate in this version leaves the club. */
  departs?: boolean;
}

export const OUTFIELD: Position[] = ["CB", "FB", "DM", "CM", "AM", "W", "ST"];
export const VERSIONS: Record<string, Version[]> = {};
export const addVersions = (id: string, list: Version[]): void => {
  (VERSIONS[id] ??= []).push(...list);
};

/** Seasons that must pass before the same card is dealt again, unless the season forces it. */
export const SPACING = 4;

/** The season a card (or one version of it) was last dealt in, or -99. */
export const lastDealt = (g: Game, key: string): number => (g.seen[`@${key}`] ?? -98) - 1;
export const stampDealt = (g: Game, key: string): void => {
  g.seen[`@${key}`] = g.seasonNo + 1;
};
/** Dealt too recently to come round again by choice. */
export const tooSoon = (g: Game, id: string): boolean => g.seasonNo - lastDealt(g, id) < SPACING;

/** Whichever of several this career has met least, and longest ago: never a repeat while one is unmet. */
export function stalest<T>(g: Game, items: T[], key: (t: T) => string): T | undefined {
  const n = (t: T) => g.seen[key(t)] ?? 0;
  const rank = [...items].sort((x, y) => n(x) - n(y) || lastDealt(g, key(x)) - lastDealt(g, key(y)));
  const first = rank[0];
  if (first === undefined) return undefined;
  const tied = rank.filter((t) => n(t) === n(first) && lastDealt(g, key(t)) === lastDealt(g, key(first)));
  // No dice: the same seed meets the same version, and the career's own rolls are left alone.
  const h = Math.imul((g.seed >>> 0) ^ Math.imul(g.seasonNo + 7, 2654435761), 40503) >>> 0;
  return tied[h % tied.length];
}

/**
 * The version of a card this career meets now. Never one it has had while a suitable one is
 * unmet; after that, the one it met longest ago. Marks the choice as dealt.
 */
export function versioned(def: CardDef, g: Game): CardDef {
  if (def.v) return def;
  const alts = (VERSIONS[def.id] ?? []).filter(
    (x) => (!x.when || x.when(g)) && (!x.pos || x.pos.includes(g.player.position)),
  );
  if (!alts.length) return def;
  const keyOf = (v: string) => `${def.id}~${v}`;
  // A career that met this card before versions existed has met the original.
  if ((g.seen[def.id] ?? 0) > 0 && !g.seen[keyOf("a")]) g.seen[keyOf("a")] = g.seen[def.id] ?? 1;
  const all: { v: string; x?: Version }[] = [{ v: "a" }, ...alts.map((x) => ({ v: x.v, x }))];
  const got = stalest(g, all, (t) => keyOf(t.v)) ?? { v: "a" };
  g.seen[keyOf(got.v)] = (g.seen[keyOf(got.v)] ?? 0) + 1;
  stampDealt(g, keyOf(got.v));
  if (!got.x) return { ...def, v: "a" };
  const { title, body, choices } = got.x;
  return { ...def, v: got.v, ...(title ? { title } : {}), body, choices, ...(got.x.departs ? { departs: true } : {}) };
}

/** How often this career has met the version of a card it would be dealt next. */
function nextCount(g: Game, def: CardDef): number {
  const alts = (VERSIONS[def.id] ?? []).filter(
    (x) => (!x.when || x.when(g)) && (!x.pos || x.pos.includes(g.player.position)),
  );
  if (!alts.length) return g.seen[def.id] ?? 0;
  const a = g.seen[`${def.id}~a`] ?? g.seen[def.id] ?? 0;
  return Math.min(a, ...alts.map((x) => g.seen[`${def.id}~${x.v}`] ?? 0));
}

/** Of several cards that would all do, the one whose next version this career has met least. */
export function freshest(g: Game, defs: CardDef[]): CardDef | undefined {
  if (!defs.length) return undefined;
  const least = Math.min(...defs.map((d) => nextCount(g, d)));
  return stalest(
    g,
    defs.filter((d) => nextCount(g, d) === least),
    (d) => d.id,
  );
}

/* ------------------------------------------------------------------ last time */

interface Recall {
  /** Cards that are the same occasion share a key: every kind of cup final is "a final". */
  key: string;
  /** "Your third ___." */
  noun: string;
  /** Whether it is a thing that is won or lost: only then is a result said back. */
  result?: boolean;
}
const R = (key: string, noun: string, result = false): Recall => ({ key, noun, ...(result ? { result } : {}) });
const FINAL = R("final", "final", true);
export const RECALL: Record<string, Recall> = {
  contract_year: R("contract_year", "contract year"),
  final_day: R("final_day", "last day of a season with nothing on it"),
  derby: R("derby", "derby", true),
  bm_derby_1: R("derby", "derby", true),
  po_semi: R("po_semi", "play-off semi-final", true),
  bm_playoff_1: R("po_final", "play-off final", true),
  bm_decider_1: R("decider", "last-day decider", true),
  bm_final_1: FINAL,
  cup_final: FINAL,
  cup_final_pen: FINAL,
  lcup_final: FINAL,
  euro_final: R("euro_final", "European final", true),
  euro_q: R("euro_q", "July qualifier"),
  injury: R("injury", "spell in the treatment room"),
  slump_dropped: R("slump_dropped", "time left out of a losing side"),
  slump_sack: R("slump_sack", "mid-season sacking"),
};
const NTH = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"];

/** What is remembered of the last time: how many before, the year, how it went, and where. */
export function lastTime(g: Game, id: string): { n: number; year?: number; ok?: boolean; club?: string } | null {
  const r = RECALL[id];
  if (!r) return null;
  const raw = g.notes[`last:${r.key}`];
  if (raw) {
    const [n, year, ok, club] = raw.split("|");
    return {
      n: Number(n) || 1,
      ...(Number(year) ? { year: Number(year) } : {}),
      ...(ok === "1" ? { ok: true } : ok === "0" ? { ok: false } : {}),
      ...(club ? { club } : {}),
    };
  }
  // Only a time he actually played through is remembered: a card dealt and never reached is not.
  return null;
}

/** Noted as the choice is made: only what the save can vouch for is ever said back. */
export function noteLastTime(g: Game, id: string, ok: boolean | null, clubName: string): void {
  const r = RECALL[id];
  if (!r) return;
  const before = lastTime(g, id)?.n ?? 0;
  g.notes[`last:${r.key}`] = [before + 1, g.year, ok === null ? "" : ok ? 1 : 0, clubName].join("|");
}

/** "Your second final. You lost the first one." Only from what the save holds. */
export function recallLine(g: Game, id: string, clubName: string): string | null {
  const r = RECALL[id];
  const last = lastTime(g, id);
  if (!r || !last || last.year === g.year) return null;
  const n = last.n + 1;
  const nth = NTH[n] ?? `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : n % 10 === 1 ? "st" : n % 10 === 2 ? "nd" : n % 10 === 3 ? "rd" : "th"}`;
  const open = `Your ${nth} ${r.noun}.`;
  if (last.year === undefined) return open;
  const where = last.club && last.club !== clubName ? `at ${last.club} in ${last.year}` : `in ${last.year}`;
  if (!r.result || last.ok === undefined) return `${open} The last was ${where}.`;
  const verb = last.ok ? "won" : "lost";
  if (last.n === 1) return `${open} You ${verb} the first one.`;
  return `${open} You ${verb} the last one, ${where}.`;
}
