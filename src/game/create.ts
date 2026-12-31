import { BACKGROUNDS, PERSONALITIES, POSITIONS, traitsFor } from "./data";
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
] as const;
export type SurpriseKey = (typeof SURPRISE_KEYS)[number];

/** Fills in only what the player has not chosen himself; a chosen position is never changed. */
export function surpriseFill(
  p: PlayerSetup,
  chosen: ReadonlySet<string>,
  rand: () => number = Math.random,
): PlayerSetup {
  const any = <T>(xs: readonly T[]): T => xs[Math.floor(rand() * xs.length)] as T;
  const n = { ...p };
  if (!chosen.has("position")) n.position = any(POSITIONS).id;
  const traits = traitsFor(n.position);
  // A chosen trait stays if it still fits the position; otherwise one that does.
  if (!chosen.has("trait") || !traits.some((t) => t.id === n.trait)) n.trait = any(traits).id;
  if (!chosen.has("personality")) n.personality = any(PERSONALITIES).id;
  if (!chosen.has("background")) n.background = any(BACKGROUNDS).id;
  if (!chosen.has("foot")) n.foot = any(["Left", "Right", "Right", "Both"] as const);
  // Asked last, so the answers above come out exactly as they did before this question existed.
  if (!chosen.has("origin")) n.origin = any(ORIGINS).id;
  return n;
}
