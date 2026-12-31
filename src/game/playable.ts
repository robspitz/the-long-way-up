import type { Card, Game } from "./types";

/**
 * Playable moments (prototype): an optional timing shot in place of the dice on a big chance.
 * Nothing here is saved in a career. The switch lives on the device under its own key, and a
 * moment that is skipped is decided by the text exactly as it always was.
 */
export const PLAYABLE_KEY = "the-long-way-up:playable";

/** What came back from a moment that was played rather than rolled. */
export interface Played {
  success: boolean;
  /** He squared it instead of shooting: the goal becomes an assist. */
  pass?: boolean;
  /** Dead centre of the gold. */
  perfect?: boolean;
}

export interface ShotSpec {
  /** A goalkeeper's version: time the dive rather than the shot. */
  keeper: boolean;
  penalty: boolean;
  /** Centre of the green zone across the goal, 0 to 1. */
  at: number;
  /** Width of the green zone, as a share of the goal. */
  width: number;
  /** Width of the gold core inside it. */
  gold: number;
  /** Milliseconds for the marker to cross the goal once. */
  period: number;
  /** A square ball is on. */
  canPass: boolean;
  /** Width of the zone when passing: easier than shooting. */
  passWidth: number;
}

export type ShotResult = "perfect" | "goal" | "saved" | "wide" | "held" | "save" | "beaten";

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** A steady number from 0 to 1 for a string: the same moment always looks the same. */
function unit(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10_000) / 10_000;
}

const BIG_RE =
  /penalt|shoot-out|from the spot|semi-final|\bfinal\b(?! day| whistle| third| ball| minute| word)|derby|decider|promotion|relegation|stay up|play-off|for the title|title race|win the league/i;

/** Finals, penalties, deciders, cup ties and late chances: the ones worth playing. */
function isBig(card: Card): boolean {
  if (card.act || card.opp || card.id === "po_semi") return true;
  if ((card.minute ?? 0) >= 80) return true;
  return BIG_RE.test(`${card.title} ${card.stage} ${card.body}`);
}

/**
 * Whether this choice can be played by hand. Never in the Daily Challenge: every scored run
 * there is decided by the same dice.
 */
export function playableChoice(g: Game, card: Card | null, idx: number): boolean {
  if (!card || g.daily || g.phase !== "cards" || g.outcome) return false;
  if (card.kind !== "moment" && card.kind !== "tournament") return false;
  const ch = card.choices[idx];
  if (!ch || ch.p === null || !ch.lose) return false;
  return isBig(card);
}

/** Zone and speed from the odds the text would have used, the pressure and how he is playing. */
export function specFrom(o: {
  p: number;
  keeper: boolean;
  penalty: boolean;
  pressure: number;
  edge: number;
  canPass: boolean;
  key: string;
}): ShotSpec {
  const squeeze = 1 - 0.12 * clamp(o.pressure, 0, 2);
  // Skill helps and never guarantees: the zone is capped well short of the whole goal.
  const width = clamp((0.12 + o.p * 0.26 + clamp(o.edge, -0.03, 0.04)) * squeeze, 0.1, 0.36);
  const half = width / 2;
  const side = unit(`${o.key}|side`) < 0.5 ? 0 : 1;
  const off = 0.08 + half + unit(`${o.key}|off`) * 0.1;
  return {
    keeper: o.keeper,
    penalty: o.penalty,
    at: side === 0 ? off : 1 - off,
    width,
    gold: width * 0.3,
    period: Math.round(clamp(1500 - 260 * o.pressure - (1 - o.p) * 320, 780, 1600)),
    canPass: o.canPass,
    passWidth: clamp(width * 1.4, 0.14, 0.45),
  };
}

export function shotSpec(g: Game, card: Card, idx: number): ShotSpec {
  const ch = card.choices[idx];
  const p = ch?.p ?? 0.5;
  const keeper = g.player.position === "GK";
  const words = `${card.title} ${card.body} ${ch?.label ?? ""}`;
  const penalty = /penalt|shoot-out|from the spot/i.test(words);
  const pressure =
    ((card.minute ?? 0) >= 80 ? 0.6 : 0) +
    (card.act ? card.act.n / card.act.of : 0) * 0.8 +
    (penalty ? 0.4 : 0);
  const edge = ((g.meters.confidence - 50) / 50) * 0.02 + ((g.form - 50) / 50) * 0.015;
  const canPass =
    !keeper && !penalty && !!ch?.win.fx.star && !/free kick|header|corner/i.test(words);
  return specFrom({
    p,
    keeper,
    penalty,
    pressure,
    edge,
    canPass,
    key: `${g.seed}|${g.year}|${g.cardIndex}|${card.id}|${idx}`,
  });
}

/** A shot or a save to try from the front screen: touches no career. */
export function practiceSpec(n: number, keeper: boolean): ShotSpec {
  const ps = keeper ? [0.3, 0.22, 0.4] : [0.6, 0.45, 0.3, 0.7];
  const p = ps[n % ps.length] ?? 0.5;
  return specFrom({
    p,
    keeper,
    // A run on goal first, then a penalty, then (for an outfield player) a two-on-one.
    penalty: n % 3 === 1,
    pressure: (n % 3) * 0.5,
    edge: 0,
    canPass: !keeper && n % 3 === 2,
    key: `practice|${keeper ? "k" : "o"}|${n}`,
  });
}

/** Where the marker is after so many milliseconds: across and back, at a steady pace. */
export function posAt(ms: number, period: number): number {
  const x = (Math.max(0, ms) / period) % 2;
  return x <= 1 ? x : 2 - x;
}

/** Reads one tap: where the marker was against where the zone is. */
export function judge(spec: ShotSpec, pos: number, pass = false): ShotResult {
  const d = Math.abs(pos - spec.at);
  const half = (pass ? spec.passWidth : spec.width) / 2;
  if (spec.keeper) return d <= spec.gold / 2 ? "held" : d <= half ? "save" : "beaten";
  if (d <= spec.gold / 2) return "perfect";
  if (d <= half) return "goal";
  // Past the zone towards the post it is going wide; towards the middle, the keeper is there.
  const postSide = spec.at < 0.5 ? pos < spec.at : pos > spec.at;
  return postSide && !pass ? "wide" : "saved";
}

export const came = (r: ShotResult): boolean =>
  r === "perfect" || r === "goal" || r === "held" || r === "save";

export function played(r: ShotResult, pass = false): Played {
  return {
    success: came(r),
    ...(pass ? { pass: true } : {}),
    ...(r === "perfect" || r === "held" ? { perfect: true } : {}),
  };
}
