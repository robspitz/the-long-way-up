// A save for the layout audit: a long card in a new version that opens with a "last time" line.
// bun scripts/repeat-saves.ts
import { writeFileSync } from "node:fs";
import { playCareer } from "../src/test/sim";
import type { Game } from "../src/game/types";
let best: Game | null = null, len = 0;
for (let seed = 1; seed <= 40; seed++)
  playCareer(seed, "smart", 99, undefined, "open", undefined, (g) => {
    const c = g.phase === "cards" && !g.outcome ? g.cards[g.cardIndex] : undefined;
    if (c?.v && /^Your \w+ .*The last was at /.test(c.body) && c.choices.length >= 3 && c.body.length > len) {
      len = c.body.length;
      best = structuredClone(g);
    }
  });
if (!best) throw new Error("no such card");
const g = best as Game;
writeFileSync(new URL("./layout-audit/saves/again-card.json", import.meta.url), JSON.stringify(g));
console.log(g.cards[g.cardIndex]?.id, g.cards[g.cardIndex]?.v, len, g.cards[g.cardIndex]?.body.slice(0, 120));
