import { it } from "vitest";
import { CLUBS, RIVALS } from "@/game/clubs";
it("nw", () => {
  console.log(CLUBS.filter((c) => c.nw).map((c) => `${c.name}[${c.league}]${RIVALS[c.id] ? "→" + RIVALS[c.id] : ""}`).join("; "));
});
