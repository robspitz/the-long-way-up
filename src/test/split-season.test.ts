import { describe, expect, it } from "vitest";
import { seeded } from "@/game/core";
import { acceptOffer, choose, januaryWindow, leaveJanuary, next, stay } from "@/game/engine";
import { historyLines } from "@/game/history";
import type { Game, SeasonRecord } from "@/game/types";
import { playCareer } from "./sim";

const clone = (g: Game): Game => JSON.parse(JSON.stringify(g)) as Game;
/** A settled outfield player at the start of a season, with years left on his deal. */
function settled(seed: number): Game {
  let hit: Game | null = null;
  for (let s = seed; s < seed + 40 && !hit; s++)
    playCareer(s, "smart", 99, undefined, "open", "England", (g) => {
      if (
        !hit &&
        g.phase === "cards" &&
        g.cardMode === "season" &&
        // A split-season regression needs actual appearances before the move,
        // not an artificial January window opened before the first match.
        g.fixtures.some((m) => m.done && m.app) &&
        !g.outcome &&
        g.age >= 21 &&
        !g.parentClubId &&
        g.contractYears >= 2 &&
        g.player.position !== "GK" &&
        g.flags["jan"] !== g.year
      )
        hit = clone(g);
    });
  return hit as unknown as Game;
}
function toReport(g0: Game, seed: number): Game {
  const rng = seeded(seed);
  let g = g0;
  for (let i = 0; i < 200 && g.phase !== "report"; i++) {
    if (g.phase === "cards") g = g.outcome ? next(g, rng) : choose(g, 0, rng);
    else if (g.phase === "janNews") g = leaveJanuary(g);
    else if (g.phase === "window" && g.jan) g = stay(g, rng);
    else break;
  }
  return g;
}
function moved(kind: "loan" | "bid"): { g0: Game; rec: SeasonRecord } {
  for (let seed = 1; seed < 400; seed += 37) {
    const g0 = settled(seed);
    const rng = seeded(seed + 5);
    const w = januaryWindow(g0, rng, kind);
    const o = w.offers[0];
    if (!o) continue;
    let g = acceptOffer(w, o.id, rng);
    for (let i = 0; i < 12 && g.cardMode === "deadline"; i++)
      g = g.outcome ? next(g, rng) : choose(g, 0, rng);
    if (g.clubId === g0.clubId) continue;
    const end = toReport(g, seed + 9);
    const rec = end.history[end.history.length - 1];
    if (end.phase === "report" && rec) return { g0, rec };
  }
  throw new Error("no mid-season move found");
}

describe("a season split between two clubs", () => {
  it("a January transfer shows both clubs, with months, and the numbers add up", () => {
    const { g0, rec } = moved("bid");
    const [a, b] = historyLines(rec);
    expect(historyLines(rec)).toHaveLength(2);
    expect(a?.clubId).toBe(g0.clubId);
    expect(b?.clubId).toBe(rec.clubId);
    expect(a?.clubId).not.toBe(b?.clubId);
    expect(a?.months).toBe("Aug–Jan");
    expect(b?.months).toBe("Jan–May");
    expect(a?.loan).toBe(false);
    expect(b?.loan).toBe(false);
    expect(a?.leagueName).toBeTruthy();
    expect((a?.apps ?? 0) + (b?.apps ?? 0)).toBe(rec.apps);
    expect((a?.goals ?? 0) + (b?.goals ?? 0)).toBe(rec.goals);
    expect((a?.assists ?? 0) + (b?.assists ?? 0)).toBe(rec.assists);
    for (const l of [a, b]) {
      expect(l?.apps ?? -1).toBeGreaterThanOrEqual(0);
      expect(l?.goals ?? -1).toBeGreaterThanOrEqual(0);
      expect(l?.assists ?? -1).toBeGreaterThanOrEqual(0);
    }
    expect(a?.apps ?? 0).toBeGreaterThan(0);
    // The season's rating and overall sit with the club he finished at.
    expect(b?.ovr).toBe(rec.ovr);
    expect(a?.ovr).toBeNull();
  }, 120_000);

  it("a January loan is marked as a loan on the second line only", () => {
    const { g0, rec } = moved("loan");
    const [a, b] = historyLines(rec);
    expect(a?.clubId).toBe(g0.clubId);
    expect(a?.loan).toBe(false);
    expect(b?.loan).toBe(true);
    expect(b?.months).toBe("Jan–May");
    expect((a?.apps ?? 0) + (b?.apps ?? 0)).toBe(rec.apps);
    expect((a?.goals ?? 0) + (b?.goals ?? 0)).toBe(rec.goals);
  }, 120_000);

  it("a whole season at one club stays one line, loan or not", () => {
    const rec: SeasonRecord = {
      season: "2030/31", age: 20, clubId: "stockport", leagueName: "League One", loan: true,
      apps: 30, goals: 4, assists: 2, cs: null, rating: 6.9, ovr: 64, finish: "9th", trophies: [],
    };
    const lines = historyLines(rec);
    expect(lines).toHaveLength(1);
    expect(lines[0]?.months).toBe("");
    expect(lines[0]?.loan).toBe(true);
  });

  it("a save from before the months were recorded still splits, and still adds up", () => {
    const rec: SeasonRecord = {
      season: "2029/30", age: 23, clubId: "rangers", leagueName: "Scottish Premiership",
      loan: false, apps: 31, goals: 9, assists: 5, cs: null, rating: 7.1, ovr: 70,
      finish: "2nd", trophies: [], janFrom: "stockport", janApps: 14,
    };
    const [a, b] = historyLines(rec);
    expect(a?.clubId).toBe("stockport");
    expect(a?.months).toBe("Aug–Jan");
    expect(a?.apps).toBe(14);
    expect(b?.apps).toBe(17);
    expect((a?.goals ?? 0) + (b?.goals ?? 0)).toBe(9);
    expect((a?.assists ?? 0) + (b?.assists ?? 0)).toBe(5);
  });
});
