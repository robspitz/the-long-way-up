import { BACKGROUNDS, PERSONALITIES, POSITIONS, SURNAMES, traitsFor } from "./data";
import { dreamsFor } from "./dream";
import { NATION_ROWS } from "./nations";
import { FIRST_NAMES } from "./people";
import { ORIGINS } from "./prologue";
import type { PlayerSetup } from "./types";

/** The questions "Surprise me with the rest" is allowed to answer. */
export const SURPRISE_KEYS = [
  "position",
  "trait",
  "personality",
  "background",
  "foot",
  "origin",
  "name",
  "nation",
  "dream",
] as const;
export type SurpriseKey = (typeof SURPRISE_KEYS)[number];

/** A fresh set of dice for a new career. */
export const randomSeed = (): number => Math.floor(Math.random() * 0xffffffff) >>> 0;

/** Half of all surprises still come from these islands; the rest from anywhere on the list. */
const HOME_NATIONS = ["England", "Scotland", "Wales", "Northern Ireland", "Ireland"];

/**
 * Fills in only what the player has not chosen himself; a chosen position is never changed.
 * Every answer it does give differs from the one showing, so each tap visibly changes something.
 */
export function surpriseFill(
  p: PlayerSetup,
  chosen: ReadonlySet<string>,
  rand: () => number = Math.random,
): PlayerSetup {
  // One draw each, whatever comes out: a repeat of what is showing moves on to the next answer.
  const any = <T>(xs: readonly T[], now?: T): T => {
    const at = Math.floor(rand() * xs.length);
    for (let k = 0; k < xs.length; k++) {
      const x = xs[(at + k) % xs.length] as T;
      if (x !== now) return x;
    }
    return xs[at] as T;
  };
  const n = { ...p };
  if (!chosen.has("position")) n.position = any(POSITIONS.map((x) => x.id), p.position);
  const traits = traitsFor(n.position).map((t) => t.id);
  // A chosen trait stays if it still fits the position; otherwise one that does.
  if (!chosen.has("trait") || !traits.includes(n.trait)) n.trait = any(traits, p.trait);
  if (!chosen.has("personality")) n.personality = any(PERSONALITIES.map((x) => x.id), p.personality);
  if (!chosen.has("background")) n.background = any(BACKGROUNDS.map((x) => x.id), p.background);
  if (!chosen.has("foot")) n.foot = any(["Left", "Right", "Right", "Both"] as const, p.foot);
  // Asked after the rest, so the answers above use the same draws as before these existed.
  if (!chosen.has("origin")) n.origin = any(ORIGINS.map((x) => x.id), p.origin);
  // A name he typed is his; an empty field, or a name the dice gave him, is fair game.
  if (!chosen.has("name"))
    n.name = any(
      [`${any(FIRST_NAMES)} ${any(SURNAMES)}`, `${any(FIRST_NAMES)} ${any(SURNAMES)}`],
      p.name,
    );
  if (!chosen.has("nation"))
    n.nation = any(rand() < 0.5 ? HOME_NATIONS : NATION_ROWS.map((r) => r[0]), p.nation);
  if (!chosen.has("dream")) n.dream = any(dreamsFor(n.position).map((d) => d.id), p.dream);
  return n;
}
