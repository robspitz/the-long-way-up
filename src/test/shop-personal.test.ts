import { describe, expect, it } from "vitest";
import { seeded } from "@/game/core";
import { buyItem, currentCard } from "@/game/engine";
import { quote } from "@/game/shop";
import type { Game } from "@/game/types";
import { playCareer } from "./sim";

const copy = (g: Game): Game => JSON.parse(JSON.stringify(g)) as Game;

describe("the shops are open all year", () => {
  const midSeason = (): Game => {
    let hit: Game | null = null;
    playCareer(3, "smart", 99, undefined, "open", "England", (g) => {
      if (!hit && g.phase === "cards" && g.cardMode === "season" && g.seasonNo >= 3) hit = copy(g);
    });
    if (!hit) throw new Error("no season");
    const g = hit as Game;
    g.owned = {};
    g.flags = { ...g.flags };
    for (const k of ["house", "cars"]) delete g.flags[k];
    g.age = Math.max(g.age, 22);
    g.savings = 50000;
    return g;
  };

  it("sells during the season to a player with the money", () => {
    const g = midSeason();
    expect(quote(g, "car1")?.ok).toBe(true);
    const cost = quote(g, "car1")?.cost ?? 0;
    const after = buyItem(g, "car1", seeded(1));
    expect(after.savings).toBe(50000 - cost);
    expect(after.receipt?.id).toBe("car1");
    expect(after.phase).toBe("cards");
  });

  it("never says the shops open in the summer", () => {
    const g = midSeason();
    g.savings = 0;
    expect(quote(g, "car1")?.why).toMatch(/short$/);
  });

  it("keeps only holidays for the summer break, and says so", () => {
    const g = midSeason();
    expect(quote(g, "hol1")?.why).toBe("Holidays wait for the summer break");
  });
});

describe("one personal moment a season", () => {
  it("every season of every career has exactly one, labelled, with somebody named", () => {
    const bad: string[] = [];
    let seasons = 0;
    for (let seed = 1; seed <= 24; seed++) {
      const perSeason = new Map<number, Set<string>>();
      let last = -1;
      playCareer(seed, seed % 2 ? "smart" : "bench", 99, undefined, seed % 3 ? "open" : "northwest", undefined, (g) => {
        if (g.phase === "report" && g.seasonNo !== last) {
          last = g.seasonNo;
          seasons++;
          const n = perSeason.get(g.seasonNo)?.size ?? 0;
          if (n !== 1) bad.push(`seed ${seed} season ${g.seasonNo}: ${n} personal moments`);
          if (n === 1 && !g.report?.home?.chose) bad.push(`seed ${seed}: report forgot it`);
        }
        if (g.phase !== "cards" || g.cardMode !== "season") return;
        const c = currentCard(g);
        if (!c?.personal) return;
        const set = perSeason.get(g.seasonNo) ?? new Set<string>();
        set.add(c.id);
        perSeason.set(g.seasonNo, set);
        if (!c.personal.who.length || c.personal.who.some((w) => !w.name.trim()))
          bad.push(`seed ${seed}: nobody named in ${c.id}`);
        if (/\{[A-Za-z]+\}/.test(c.personal.who.map((w) => w.name).join("")))
          bad.push(`seed ${seed}: unfilled name in ${c.id}`);
      });
    }
    expect(seasons).toBeGreaterThan(200);
    expect(bad).toEqual([]);
  }, 240000);
});
