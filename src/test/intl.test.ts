import { describe, expect, it } from "vitest";
import { seeded } from "@/game/core";
import { careerSummary, newGame } from "@/game/engine";
import { awardCaps, callUpWatch, capsLine, CAP_MARKS } from "@/game/intl";
import type { Game, Position } from "@/game/types";
import { playCareer } from "./sim";

const make = (position: Position, seed: number): Game =>
  newGame(
    {
      name: "Rob Spitz",
      nation: "England",
      position,
      foot: "Right",
      trait: position === "GK" ? "Shot-Stopper" : "Engine",
      personality: "Professional",
      background: "Non-League Kid",
      mode: "open",
    },
    seeded(seed),
    { startClub: "stockport-county" },
  );

describe("international caps", () => {
  it("adds every season's and tournament's caps up to the career total", () => {
    let capped = 0;
    let marks = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const seen: number[] = [];
      const g = playCareer(seed, "smart", 99, undefined, "open", undefined, (s) => {
        for (const m of [s.report?.intlMark?.n, s.tournament?.mark?.n])
          if (m && !seen.includes(m)) seen.push(m);
      });
      const sum = g.history.reduce((a, h) => a + (h.caps ?? 0), 0);
      const goals = g.history.reduce((a, h) => a + (h.intlGoals ?? 0), 0);
      expect(sum).toBe(g.caps);
      expect(goals).toBe(g.intlGoals);
      expect(careerSummary(g).intlGoals).toBe(g.intlGoals);
      if (g.caps > 0) {
        capped++;
        expect(seen).toContain(1);
        // the biggest milestone he passed was presented
        const top = Math.max(...CAP_MARKS.filter((x) => x <= g.caps));
        expect(seen).toContain(top);
        marks += seen.length;
      }
    }
    expect(capped).toBeGreaterThan(0);
    expect(marks).toBeGreaterThanOrEqual(capped);
  }, 60000);

  it("presents the first, 10th, 50th and 100th cap, once each", () => {
    const g = make("ST", 3);
    const got: number[] = [];
    for (let i = 0; i < 26; i++) {
      const a = awardCaps(g, 4);
      if (a.mark) got.push(a.mark.n);
    }
    expect(g.caps).toBe(104);
    expect(got).toEqual([1, 10, 25, 50, 75, 100]);
    expect(g.intlGoals).toBeGreaterThan(10);
    expect(g.memories.filter((m) => /cap for/.test(m.text)).length).toBe(4);
  });

  it("gives keepers caps without goals", () => {
    const g = make("GK", 3);
    awardCaps(g, 60);
    expect(g.intlGoals).toBe(0);
    expect(capsLine(g.caps, g.intlGoals)).toBe("60 caps");
    expect(capsLine(1, 1)).toBe("1 cap, 1 goal");
  });

  it("tells an uncapped player how far off a call-up is, and stops once capped", () => {
    const g = make("CM", 5);
    const w = callUpWatch(g);
    expect(w).not.toBeNull();
    expect(w?.ovr).toBeLessThan(w?.need ?? 0);
    expect(w?.pct).toBeGreaterThan(0);
    expect(w?.pct).toBeLessThan(1);
    expect(w?.line).toMatch(/England|pick/);
    awardCaps(g, 1);
    expect(callUpWatch(g)).toBeNull();
  });
});
