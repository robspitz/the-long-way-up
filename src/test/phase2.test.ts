import { describe, expect, it } from "vitest";
import { CHALLENGES, parseCode, seedCode, startCareer } from "@/game/challenges";
import { getClub, seeded } from "@/game/core";
import {
  acceptOffer,
  chooseTraining,
  famousMoments,
  loadGame,
  negotiate,
  step,
} from "@/game/engine";
import { AFTER_OPTIONS, CURVEBALLS } from "@/game/life";
import type { Game, PlayerSetup } from "@/game/types";
import { playCareer } from "./sim";

const setup: PlayerSetup = {
  name: "Test Player",
  nation: "England",
  position: "ST",
  foot: "Right",
  trait: "Poacher",
  personality: "Quiet",
  background: "Non-League Kid",
  mode: "open",
};

describe("curveballs", () => {
  it("can happen, but a typical career sees none and almost none see two", () => {
    const runs = 240;
    let any = 0;
    let two = 0;
    const kinds = new Set<string>();
    for (let i = 0; i < runs; i++) {
      const g = playCareer(i * 7 + 1);
      if (g.curveballs.length >= 1) any++;
      if (g.curveballs.length >= 2) two++;
      for (const c of g.curveballs) kinds.add(c.id);
    }
    expect(any).toBeGreaterThan(0);
    expect(any / runs).toBeGreaterThan(0.1);
    expect(any / runs).toBeLessThan(0.5);
    expect(two / runs).toBeLessThan(0.06);
    expect(kinds.size).toBeGreaterThanOrEqual(4);
  }, 300000);

  it("never makes coming out a punishment", () => {
    const def = CURVEBALLS.find((c) => c.id === "coming_out");
    expect(def).toBeDefined();
    for (const ch of def?.choices ?? [])
      for (const out of [ch.win, ch.lose])
        if (out) {
          const fx = out[1];
          for (const k of ["morale", "confidence", "fans", "trust", "form", "legacy"] as const)
            expect(fx[k] ?? 0, `${ch.label} ${k}`).toBeGreaterThanOrEqual(0);
          expect(fx.missed ?? 0).toBe(0);
          expect(fx.savingsPct ?? 0).toBe(0);
        }
  });

  it("covers every curveball the owner listed", () => {
    expect(CURVEBALLS.map((c) => c.id).sort()).toEqual(
      [
        "coming_out",
        "divorce",
        "night_out_police",
        "parent_ill",
        "baby_sixpointer",
        "gambling",
        "mate_trouble",
        "friend_funeral",
        "dark_spell",
      ].sort(),
    );
  });
});

describe("people who persist", () => {
  it("keeps the same mentor and family all career, and the same rival until he retires and a named successor is introduced", () => {
    const names = new Set<string>();
    const rivals: string[] = [];
    let reports = 0;
    let compared = 0;
    let introduced = 0;
    const managers = new Set<string>();
    playCareer(31, "smart", 99, (s) => {
      names.add(`${s.people.mentor.name}|${s.people.family.parent}`);
      managers.add(s.people.manager.name);
      if (s.phase === "report" && s.report) {
        reports++;
        if (s.report.rival) compared++;
        const r = s.people.rival.name;
        if (rivals[rivals.length - 1] !== r) {
          // A change of rival is never silent: the report says who he is.
          if (rivals.length) {
            expect(s.report.notes.some((n) => n.includes(r))).toBe(true);
            introduced++;
          }
          rivals.push(r);
        }
        expect(s.report.matches.length).toBeGreaterThanOrEqual(22);
      }
    });
    expect(names.size).toBe(1);
    expect(rivals.length).toBeLessThanOrEqual(2);
    expect(introduced).toBe(rivals.length - 1);
    expect(reports).toBeGreaterThan(10);
    expect(compared).toBeGreaterThan(8);
    expect(managers.size).toBeGreaterThan(1);
  });

  it("sacks managers, and remembers big moments, across careers", () => {
    let sackings = 0;
    let remembered = 0;
    let partners = 0;
    for (let i = 0; i < 30; i++) {
      const g = playCareer(i * 5 + 3);
      sackings += g.flags["sackings"] ?? 0;
      if (famousMoments(g).length) remembered++;
      if (g.people.family.partner || g.people.family.divorced) partners++;
      expect(g.ending?.after?.id).toBeTruthy();
      expect(AFTER_OPTIONS.some((o) => o.id === g.ending?.after?.id)).toBe(true);
    }
    expect(sackings).toBeGreaterThan(30);
    expect(remembered).toBeGreaterThan(20);
    expect(partners).toBeGreaterThan(10);
  }, 60000);
});

describe("agent", () => {
  it("gets one go per offer and never strands a player with no offers", () => {
    for (let s = 1; s <= 60; s++) {
      const rng = seeded(s);
      let g = startCareer(setup, s, null);
      const before = g.offers.map((o) => o.wage);
      for (const o of g.offers) g = negotiate(g, o.id, "wage", rng);
      g.offers.forEach((o, i) => {
        expect(o.haggled).toBe(true);
        expect(o.wage).toBeGreaterThanOrEqual(before[i] ?? 0);
      });
      expect(g.offers.filter((o) => !o.gone).length).toBeGreaterThanOrEqual(1);
      const first = g.offers[0];
      if (first) {
        const again = negotiate(g, first.id, "wage", rng);
        expect(again.offers[0]?.wage).toBe(first.wage);
      }
    }
  });
});

describe("challenges and seeds", () => {
  it("round-trips seed codes", () => {
    for (const ch of CHALLENGES) {
      const code = seedCode({ seed: 123456789, challenge: ch.id });
      expect(parseCode(code)).toEqual({ challenge: ch.id, seed: 123456789 });
    }
    expect(parseCode(seedCode({ seed: 42, challenge: null }))).toEqual({
      challenge: null,
      seed: 42,
    });
    expect(parseCode("nonsense")).toBeNull();
    expect(parseCode("ZZZ-000001")).toBeNull();
  });

  it("starts the Stockport challenge at Stockport, in North West mode", () => {
    const g = startCareer(setup, 99, "hatters");
    expect(g.offers.map((o) => getClub(o.clubId).name)).toEqual(["Stockport County"]);
    expect(g.player.mode).toBe("northwest");
    expect(g.challenge).toBe("hatters");
  });

  it("plays the same seed the same way", () => {
    const play = (): Game => {
      let g = startCareer(setup, 2024, null);
      const o = g.offers[0];
      if (!o) throw new Error("no offer");
      g = step(g, (s, rng) => acceptOffer(s, o.id, rng));
      g = step(g, (s) => ({ ...s, phase: "training" }));
      g = step(g, (s, rng) => chooseTraining(s, "tech", rng));
      return g;
    };
    const a = play();
    const b = play();
    expect(JSON.stringify(a.cards)).toBe(JSON.stringify(b.cards));
    expect(a.people).toEqual(b.people);
    expect(a.rngState).toBe(b.rngState);
  });
});

describe("old saves", () => {
  it("loads a Phase 1 save and gives it people and the new counters", () => {
    const g = startCareer(setup, 5, null) as unknown as Record<string, unknown>;
    for (const k of ["people", "memories", "flags", "curveballs", "queue", "posts", "seed"])
      delete g[k];
    delete (g["meters"] as Record<string, unknown>)["confidence"];
    const loaded = loadGame(JSON.stringify(g));
    expect(loaded?.people.rival.name).toBeTruthy();
    expect(loaded?.meters.confidence).toBe(50);
    expect(loaded?.memories).toEqual([]);
  });
});
