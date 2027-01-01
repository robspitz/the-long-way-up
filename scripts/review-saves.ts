// Saves for the layout audit: a cup final about to be played, and a report with cuttings.
// bun scripts/review-saves.ts
import { writeFileSync } from "node:fs";
import { playCareer } from "../src/test/sim";
import type { Game } from "../src/game/types";
const want: Record<string, (g: Game) => boolean> = {
  "cup-final": (g) => g.phase === "cards" && !g.outcome && g.cards[g.cardIndex]?.id === "cup_final",
  "report-cuttings": (g) => g.phase === "report" && (g.report?.pages?.length ?? 0) >= 2,
};
const got: Record<string, Game> = {};
for (let seed = 1; seed <= 200 && Object.keys(got).length < Object.keys(want).length; seed++)
  playCareer(seed, "smart", 99, undefined, "open", undefined, (g) => {
    for (const [k, ok] of Object.entries(want)) if (!got[k] && ok(g)) got[k] = structuredClone(g);
  });
for (const [k, g] of Object.entries(got)) {
  writeFileSync(new URL(`./layout-audit/saves/${k}.json`, import.meta.url), JSON.stringify(g));
  console.log(k, g.player.name, g.clubId, g.year, g.report?.pages?.length ?? "");
}
