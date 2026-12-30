import { describe, expect, it } from "vitest";
import { overall, seeded } from "@/game/core";
import { chooseTraining, trainingOptions, trainingOutlook } from "@/game/engine";
import type { Game } from "@/game/types";
import { playCareer } from "./sim";

/** A career parked on the summer plan screen. */
function atTraining(seed: number, season = 2): Game {
  let hit: Game | null = null;
  playCareer(seed, "smart", 99, undefined, "open", "England", (g) => {
    if (!hit && g.phase === "training" && g.seasonNo >= season)
      hit = JSON.parse(JSON.stringify(g)) as Game;
  });
  if (!hit) throw new Error("no training screen");
  // These tests are about the training itself, not about the offers that now follow the plan.
  delete (hit as Game).flags["preWin"];
  return hit;
}
const planOf = (g: Game, cat: string) => {
  const t = trainingOptions(g).find((o) => o.cat === cat);
  if (!t) throw new Error(`no ${cat} plan`);
  return t.id;
};

describe("summer training cannot be farmed", () => {
  it("pays the full gain once, then 60%, 30% and 15% for the same kind of work", () => {
    const g = atTraining(5);
    g.flags["trainCat"] = 0;
    g.flags["trainRun"] = 0;
    const id = planOf(g, "phys");
    expect(trainingOutlook(g, id).mult).toBe(1);
    const mults: number[] = [];
    let s = g;
    for (let i = 0; i < 4; i++) {
      mults.push(trainingOutlook(s, id).mult);
      s = { ...chooseTraining(s, id, seeded(i + 1)), phase: "training" } as Game;
    }
    expect(mults).toEqual([1, 0.6, 0.3, 0.15]);
  });

  it("a third summer on the same work costs fitness and morale and raises the injury flag", () => {
    const g = atTraining(5);
    g.flags["trainCat"] = 3;
    g.flags["trainRun"] = 2;
    g.meters.fitness = 70;
    g.meters.morale = 60;
    const id = planOf(g, "ment");
    const look = trainingOutlook(g, id);
    expect(look.strain).toBe(true);
    expect(look.note).toMatch(/breaking down/);
    const after = chooseTraining(g, id, seeded(3));
    expect(after.flags["strain"]).toBe(3);
    // The same plan with no history behind it leaves both meters higher.
    const cleanStart = { ...g, flags: { ...g.flags, trainCat: 0, trainRun: 0 } };
    const fresh = chooseTraining(cleanStart, id, seeded(3));
    expect(fresh.flags["strain"]).toBe(0);
    expect(fresh.meters.fitness - after.meters.fitness).toBe(5);
    expect(fresh.meters.morale - after.meters.morale).toBe(4);
  });

  it("three different summers in a row are marked as rounded, and say so", () => {
    const g = atTraining(5);
    g.flags["tr1"] = 1;
    g.flags["tr2"] = 2;
    g.flags["trainCat"] = 1;
    g.flags["trainRun"] = 1;
    const id = planOf(g, "ment");
    const look = trainingOutlook(g, id);
    expect(look.rounded).toBe(true);
    const conf = g.meters.confidence;
    const after = chooseTraining(g, id, seeded(2));
    expect(after.flags["rounded"]).toBe(g.year);
    // The season's first games move Confidence too: compare with the same summer, unrounded.
    const plain = JSON.parse(JSON.stringify(g)) as Game;
    plain.flags["tr1"] = 3;
    plain.flags["tr2"] = 3;
    const base = chooseTraining(plain, id, seeded(2));
    expect(base.flags["rounded"]).toBe(0);
    expect(conf).toBeGreaterThan(0);
    expect(after.meters.confidence).toBeGreaterThanOrEqual(Math.min(100, base.meters.confidence + 2.9));
    expect(trainingOutlook(g, planOf(g, "tech")).rounded).toBe(false);
  });

  it("an old save with no training history counts as a first summer", () => {
    const g = atTraining(5);
    for (const k of ["trainCat", "trainRun", "tr1", "tr2", "rounded", "strain"]) delete g.flags[k];
    const look = trainingOutlook(g, planOf(g, "phys"));
    expect(look).toMatchObject({ run: 1, mult: 1, strain: false, rounded: false, note: null });
    expect(() => chooseTraining(g, planOf(g, "phys"), seeded(1))).not.toThrow();
  });

  it("stacking one skill every summer ends below mixing them", () => {
    const peak = (mode: "stack" | "mix", seed: number) => {
      let best = 0;
      // The sim's own bot picks the plan; this hook rewrites the history it sees.
      playCareer(seed, "smart", 99, undefined, "open", "England", (g) => {
        if (g.phase === "training" && mode === "stack") {
          g.flags["trainCat"] = [1, 2, 3][g.seasonNo % 3] ?? 1;
          g.flags["trainRun"] = Math.max(3, g.flags["trainRun"] ?? 0);
          g.flags["tr1"] = g.flags["trainCat"] ?? 0;
          g.flags["tr2"] = g.flags["trainCat"] ?? 0;
        }
        best = Math.max(best, overall(g));
      });
      return best;
    };
    let stack = 0;
    let mix = 0;
    for (let seed = 1; seed <= 12; seed++) {
      stack += peak("stack", seed * 13);
      mix += peak("mix", seed * 13);
    }
    expect(mix / 12).toBeGreaterThan(stack / 12 + 0.5);
  }, 240_000);
});
