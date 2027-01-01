// Saves for the layout audit: a cup final about to be played, and a report with cuttings.
// bun scripts/review-saves.ts
import { writeFileSync } from "node:fs";
import { playCareer } from "../src/test/sim";
import type { Game } from "../src/game/types";
import { NONLEAGUE_IDS } from "../src/game/nonleague";
import { getClub } from "../src/game/core";
const want: Record<string, (g: Game) => boolean> = {
  "cup-final": (g) => g.phase === "cards" && !g.outcome && g.cards[g.cardIndex]?.id === "cup_final",
  "report-cuttings": (g) => g.phase === "report" && (g.report?.pages?.length ?? 0) >= 2,
  // The final batch: new terms as a letter, a named hat-trick, a brown envelope, specific training.
  "report-terms": (g) => g.phase === "report" && g.report?.terms?.kind === "improved",
  "report-hat": (g) => g.phase === "report" && (g.report?.hats ?? 0) > 0,
  "window-nonleague": (g) =>
    g.phase === "window" && !g.jan && g.offers.filter((o) => !o.gone && o.kind !== "renewal" && NONLEAGUE_IDS.includes(getClub(o.clubId).league)).length >= 1 && g.offers.length >= 2,
  "window-counter": (g) => g.phase === "window" && !g.jan && g.offers.some((o) => o.kind === "renewal" && /come most of the way/.test(o.note ?? "")),
  "training-focus": (g) => g.phase === "training" && g.seasonNo >= 3 && g.notes["focus"] !== undefined,
  "journal-full": (g) => g.phase === "hub" && g.history.length >= 6 && g.history.some((h) => h.hat) && g.history.some((h) => /Signed for/.test(h.choice ?? "")),
};
const got: Record<string, Game> = {};
for (let seed = 1; seed <= 400 && Object.keys(got).length < Object.keys(want).length; seed++)
  playCareer(seed, "smart", 99, undefined, "open", undefined, (g) => {
    for (const [k, ok] of Object.entries(want)) if (!got[k] && ok(g)) got[k] = structuredClone(g);
  });
for (const [k, g] of Object.entries(got)) {
  writeFileSync(new URL(`./layout-audit/saves/${k}.json`, import.meta.url), JSON.stringify(g));
  console.log(k, g.player.name, g.clubId, g.year, g.report?.pages?.length ?? "");
}
