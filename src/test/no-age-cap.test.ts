import { describe, expect, it } from "vitest";
import { seeded } from "@/game/core";
import {
  acceptOffer,
  afterReport,
  afterTournament,
  choose,
  chooseTraining,
  leaveJanuary,
  next,
  openWindow,
  stay,
  trainingOptions,
} from "@/game/engine";
import type { Game, Offer } from "@/game/types";
import { playCareer } from "./sim";

/** A career parked on a summer screen, and an offer seen along the way. */
function summer(seed: number): { hub: Game; offer: Offer } {
  let hub: Game | null = null;
  let offer: Offer | null = null;
  playCareer(seed, "smart", 99, undefined, "open", "England", (g) => {
    if (!offer && g.phase === "window" && !g.jan)
      offer = g.offers.find((o) => !o.gone && o.kind !== "renewal") ?? null;
    if (!hub && g.phase === "hub" && g.seasonNo >= 4 && g.contractYears >= 1)
      hub = JSON.parse(JSON.stringify(g)) as Game;
  });
  if (!hub || !offer) throw new Error("no summer found");
  return { hub, offer: JSON.parse(JSON.stringify(offer)) as Offer };
}

/** Plays on, staying put, until the season counter has moved on by `seasons`. */
function playOn(g0: Game, seasons: number): Game {
  const rng = seeded(99);
  let g = g0;
  const until = g.seasonNo + seasons;
  for (let i = 0; i < 4000 && g.phase !== "legacy"; i++) {
    if (g.phase === "hub") {
      if (g.seasonNo >= until) break;
      // The point of the test: he always has a deal in his pocket.
      g = openWindow({ ...g, contractYears: Math.max(g.contractYears, 2) });
    } else if (g.phase === "window") g = stay(g, rng);
    else if (g.phase === "training")
      g = chooseTraining(g, trainingOptions(g)[0]?.id ?? "rest", rng);
    else if (g.phase === "cards") g = g.outcome ? next(g, rng) : choose(g, 0, rng);
    else if (g.phase === "janNews") g = leaveJanuary(g);
    else if (g.phase === "report") g = afterReport(g, rng);
    else if (g.phase === "tournamentResult") g = afterTournament(g, rng);
    else break;
  }
  return g;
}

describe("there is no retirement age", () => {
  it("a 42-year-old with a contract plays on, season after season, to 50", () => {
    const { hub } = summer(17);
    const g = playOn({ ...hub, age: 42, contractYears: 3 }, 8);
    expect(g.phase).not.toBe("legacy");
    expect(g.ending).toBeFalsy();
    expect(g.age).toBe(50);
    expect(g.history.filter((h) => h.age >= 42).length).toBe(8);
  }, 120_000);

  it("a 45-year-old out of contract with an offer on the table signs and carries on", () => {
    const { hub, offer } = summer(17);
    const g: Game = { ...hub, age: 45, contractYears: 0, phase: "window", offers: [offer] };
    const signed = acceptOffer(g, offer.id, seeded(3), true);
    expect(signed.phase).not.toBe("legacy");
    expect(signed.ending).toBeFalsy();
    expect(signed.clubId).toBe(offer.clubId);
    expect(signed.contractYears).toBeGreaterThan(0);
  }, 120_000);

  it("careers only ever end by the player's choice or by an expired deal with nobody ringing", () => {
    for (let seed = 1; seed <= 30; seed++) {
      let before: Game | null = null;
      const end = playCareer(seed * 19, "smart", 99, undefined, "open", undefined, (g) => {
        if (g.phase === "report") before = g;
      });
      expect(end.ending?.kind).toBe("forced");
      const last = before as unknown as Game;
      // The last deal had run out when the phone stopped.
      expect(last.contractYears).toBeLessThanOrEqual(1);
      expect(end.offers.filter((o) => !o.gone).length).toBe(0);
    }
  }, 240_000);
});
