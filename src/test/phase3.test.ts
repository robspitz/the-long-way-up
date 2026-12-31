import { describe, expect, it } from "vitest";
import { LEAGUES } from "@/game/clubs";
import { clubInfo, getLeague, myClub, seeded } from "@/game/core";
import {
  acceptOffer,
  afterReport,
  choose,
  chooseTraining,
  currentCard,
  deadlineDay,
  famousMoments,
  leaveEpilogue,
  leaveJanuary,
  loadGame,
  next,
  refuseSale,
  seeEpilogue,
  stay,
} from "@/game/engine";
import { ballonPlace, crisisChance, epilogueKind, type EpilogueIn } from "@/game/phase3";
import type { Game, Rng } from "@/game/types";
import { playCareer } from "./sim";

const copy = (g: Game) => JSON.parse(JSON.stringify(g)) as Game;

/** A career stopped in a summer window, mid-career, with a contract in hand. */
function atWindow(seed: number, want: (g: Game) => boolean): Game {
  let hit: Game | null = null;
  playCareer(seed, "smart", 99, (g) => {
    if (!hit && g.phase === "window" && want(g)) hit = copy(g);
  });
  if (!hit) throw new Error("no such summer");
  return hit;
}

describe("the epilogue", () => {
  const retired = (seed: number) => playCareer(seed, "smart", 33);

  it("gives a child at your first club when there was a family", () => {
    const g = retired(11);
    g.people.family.kids = ["Mia"];
    g.people.family.partner = "Sophie";
    const e = seeEpilogue(g, seeded(1));
    expect(e.phase).toBe("epilogue");
    expect(e.epilogue?.kind).toBe("kid");
    expect(e.epilogue?.clubId).toBe(g.history[0]?.clubId);
    const text = e.epilogue?.paras.join(" ") ?? "";
    expect(text).toContain("Mia");
    expect(text).toContain("Same tune, same surname");
    expect(text).toContain("Your position");
    expect(e.epilogue?.year).toBeGreaterThan(g.year);
    // Written once: looking again does not rewrite it.
    const again = seeEpilogue(leaveEpilogue(e), seeded(99));
    expect(again.epilogue).toEqual(e.epilogue);
    expect(leaveEpilogue(e).phase).toBe("legacy");
  });

  it("falls back on the legacy when there were no children", () => {
    const g = retired(11);
    g.people.family.kids = [];
    g.people.family.partner = null;
    g.people.family.married = null;
    const base: EpilogueIn = {
      title: "Journeyman",
      firstClub: g.history[0]?.clubId ?? g.clubId,
      firstSeasons: 2,
      mainClub: g.clubId,
      mainSeasons: 4,
      seasons: 12,
      apps: 300,
      goals: 20,
      peak: 72,
      majors: 0,
      trophies: 0,
      famous: 1,
      song: null,
      after: null,
    };
    g.maxFans = 60;
    g.legacyPts = 0;
    expect(epilogueKind(g, base)).toBe("academy");
    expect(epilogueKind(g, { ...base, seasons: 3 })).toBe("forgotten");
    expect(epilogueKind(g, { ...base, peak: 60, famous: 0 })).toBe("forgotten");
    expect(epilogueKind(g, { ...base, title: "One-Club Legend", mainSeasons: 14 })).toBe("stand");
    expect(epilogueKind(g, { ...base, majors: 2, mainSeasons: 3 })).toBe("street");
    const e = seeEpilogue(g, seeded(3));
    expect(e.epilogue?.kind).not.toBe("kid");
    expect(e.epilogue?.paras.length).toBeGreaterThanOrEqual(5);
  });
});

describe("administration and points deductions", () => {
  const start = (seed: number) => {
    const g = atWindow(seed, (s) => s.contractYears > 1 && s.age >= 20 && !s.parentClubId);
    return { ...g, offers: [], phase: "training" as const };
  };

  it("staying costs wages and points, and the fans love you for it", () => {
    const g0 = start(21);
    const rng = seeded(5);
    const g = chooseTraining(g0, "tech", rng, { crisis: "administration" });
    const card = currentCard(g);
    expect(card?.kind).toBe("crisis");
    expect(card?.id).toBe("administration");
    const stay = choose(g, 0, rng);
    expect(stay.deduction).toBe(12);
    expect(stay.wage).toBeLessThan(g.wage);
    expect(stay.meters.fans).toBeGreaterThan(g.meters.fans);
    expect(stay.legacyPts).toBeGreaterThan(g.legacyPts);
    expect(stay.clubId).toBe(g.clubId);
  });

  it("the deduction really moves the league table", () => {
    let worse = 0;
    let same = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const g0 = start(20 + seed);
      const finish = (crisis: boolean) => {
        const rng = seeded(77);
        let g = chooseTraining(g0, "tech", rng, crisis ? { crisis: "points_deduction" } : {});
        let guard = 0;
        while (g.phase !== "report" && guard++ < 80) {
          if (g.phase === "cards") g = g.outcome ? next(g, rng) : choose(g, 0, rng);
          // January comes round in the middle: he stays where he is.
          else if (g.phase === "window" && g.jan)
            g = g.offers.some((o) => o.forced) ? refuseSale(g, rng) : stay(g, rng);
          else if (g.phase === "janNews") g = leaveJanuary(g);
          else break;
        }
        return g;
      };
      const hit = finish(true);
      const clean = finish(false);
      expect(hit.report?.finishNotes.join(" ")).toMatch(/deduction|points behind/i);
      const a = hit.report?.table?.place ?? 0;
      const b = clean.report?.table?.place ?? 0;
      if (a > b) worse++;
      else if (a === b) same++;
    }
    expect(worse).toBeGreaterThanOrEqual(7);
    expect(worse + same).toBeGreaterThanOrEqual(9);
  }, 90_000);

  it("jumping ship moves you on, at a cost, and the old club remembers", () => {
    const g0 = start(21);
    const rng = seeded(9);
    const g = chooseTraining(g0, "tech", rng, { crisis: "administration" });
    const jump = choose(g, 2, rng);
    expect(jump.clubId).not.toBe(g.clubId);
    expect(jump.prevClubId).toBe(g.clubId);
    expect(jump.deduction).toBe(0);
    expect(jump.wage).toBeGreaterThan(0);
    expect(jump.legacyPts).toBeLessThan(g.legacyPts);
    expect(jump.meters.media).toBeLessThanOrEqual(g.meters.media);
    expect(jump.memories.some((m) => m.text.includes("administrators arrived"))).toBe(true);
    // The season is dealt again at the new club, and plays to a report there.
    expect(jump.cards.length).toBeGreaterThan(1);
    let s = jump;
    let guard = 0;
    // A January window may open on the way: he stays put.
    while (s.phase !== "report" && guard++ < 90)
      s =
        s.phase === "window"
          ? stay(s, rng)
          : s.phase === "janNews"
            ? leaveJanuary(s)
            : s.outcome
              ? next(s, rng)
              : choose(s, 0, rng);
    expect(s.phase).toBe("report");
    expect(s.report?.clubId).toBe(jump.clubId);
  });

  it("is rare, and likelier down the leagues", () => {
    const g = start(21);
    delete g.flags["crisis"];
    expect(crisisChance(g, 46, false)).toBeGreaterThan(crisisChance(g, 80, false));
    expect(crisisChance(g, 72, true)).toBe(0);
    let hit = 0;
    for (let i = 0; i < 120; i++) if (playCareer(i * 5 + 3).flags["crisis"]) hit++;
    expect(hit).toBeGreaterThan(0);
    expect(hit / 120).toBeLessThan(0.4);
  }, 90_000);
});

describe("transfer deadline day", () => {
  it("can end in a done deal, a collapse or a hijack", () => {
    const ends = new Set<string>();
    for (let seed = 1; seed <= 40 && ends.size < 3; seed++) {
      let g0: Game;
      try {
        g0 = atWindow(seed * 3, (s) =>
          s.offers.some(
            (o) =>
              o.kind === "transfer" &&
              clubInfo(s.clubMeta, o.clubId).rating >= myClub(s).rating + 3,
          ),
        );
      } catch {
        continue;
      }
      const offer = g0.offers.find(
        (o) =>
          o.kind === "transfer" && clubInfo(g0.clubMeta, o.clubId).rating >= myClub(g0).rating + 3,
      );
      if (!offer) continue;
      for (let v = 0; v < 6; v++) {
        const rng = seeded(seed * 100 + v);
        let g = deadlineDay(g0, offer.id, rng);
        expect(g.phase).toBe("cards");
        expect(g.cardMode).toBe("deadline");
        expect(currentCard(g)?.clock?.left).toBeGreaterThan(0);
        const hijackClub = g.deadline?.hijack?.clubId ?? null;
        let steps = 0;
        let end: string | null = null;
        while (g.phase === "cards" && g.cardMode === "deadline" && steps++ < 12) {
          if (g.outcome) {
            end = g.deadline?.result ?? end;
            g = next(g, rng);
          } else g = choose(g, (v + steps) % (currentCard(g)?.choices.length ?? 1), rng);
        }
        // The summer plan was made before the window, so the season follows deadline day directly.
        expect(g.phase).toBe(g0.notes["plan"] ? "cards" : "training");
        expect(g.deadline).toBeNull();
        if (end === "done") expect(g.clubId).toBe(offer.clubId);
        if (end === "collapse") {
          expect(g.clubId).toBe(g0.clubId);
          expect(g.meters.morale).toBeLessThan(g0.meters.morale);
        }
        if (end === "hijack") expect(g.clubId).toBe(hijackClub);
        if (end) ends.add(end);
      }
    }
    expect([...ends].sort()).toEqual(["collapse", "done", "hijack"]);
  });

  it("only breaks out for a big move, and once a career", () => {
    const g0 = atWindow(6, (s) => s.offers.some((o) => o.kind === "transfer"));
    const small = g0.offers.find(
      (o) =>
        o.kind === "transfer" && clubInfo(g0.clubMeta, o.clubId).rating < myClub(g0).rating + 3,
    );
    if (small) expect(acceptOffer(g0, small.id, seeded(1)).cardMode).not.toBe("deadline");
    for (let i = 0; i < 40; i++) {
      let starts = 0;
      let last = "season";
      playCareer(i + 1, "smart", 99, undefined, "open", undefined, (s) => {
        if (s.cardMode === "deadline" && last !== "deadline") starts++;
        last = s.cardMode;
      });
      // One in the summer and, at most, one in January.
      expect(starts).toBeLessThanOrEqual(2);
    }
  }, 90_000);
});

describe("the Ballon d'Or", () => {
  const best = {
    leagueBase: 80,
    moneyLeague: false,
    ovr: 91,
    rating: 8.4,
    share: 0.9,
    apps: 44,
    goals: 34,
    majors: 2,
    cups: 1,
  };

  it("is never handed out for a good Championship season", () => {
    for (let i = 0; i < 50; i++) {
      expect(ballonPlace({ ...best, leagueBase: 70 }, seeded(i))).toBeNull();
      expect(ballonPlace({ ...best, moneyLeague: true }, seeded(i))).toBeNull();
      expect(ballonPlace({ ...best, ovr: 83 }, seeded(i))).toBeNull();
      expect(ballonPlace({ ...best, share: 0.3 }, seeded(i))).toBeNull();
    }
    expect(ballonPlace(best, seeded(1))).toBe(1);
  });

  it("only reaches elite players in simulated careers, and most never get near it", () => {
    const runs = 200;
    let careers = 0;
    for (let i = 0; i < runs; i++) {
      let seen = false;
      const years = new Set<number>();
      playCareer(i * 13 + 5, "smart", 99, undefined, "open", undefined, (s) => {
        if (!s.ballon || years.has(s.ballon.year)) return;
        years.add(s.ballon.year);
        seen = true;
        const last = s.history[s.history.length - 1];
        expect(last?.ovr).toBeGreaterThanOrEqual(84);
        expect(last?.rating).toBeGreaterThanOrEqual(7.3);
        const league = clubInfo(s.clubMeta, last?.clubId ?? "").league;
        // Judged on the division he played the season in; his club may since have gone down.
        const played = LEAGUES.find((l) => l.name === last?.leagueName);
        expect(played?.base ?? getLeague(league.id).base).toBeGreaterThanOrEqual(76);
      });
      if (seen) careers++;
    }
    expect(careers / runs).toBeLessThan(0.2);
  }, 300_000);

  it("puts the winner on the legacy card, and makes second place furious", () => {
    const g0 = playCareer(4, "smart", 33);
    const report: Game = { ...copy(g0), phase: "report" };
    const win: Game = {
      ...report,
      ballon: { year: report.year + 1, place: 1, winner: "", winnerClub: "", shown: false },
    };
    const rng = seeded(2);
    let g = afterReport(win, rng);
    expect(g.cardMode).toBe("ceremony");
    expect(g.cards.length).toBe(1);
    const before = g.legacyPts;
    g = choose(g, 0, rng);
    expect(g.outcome?.big).toBe(true);
    expect(g.legacyPts).toBeGreaterThan(before);
    expect(g.trophies.some((t) => t.name === "Ballon d'Or")).toBe(true);
    expect(famousMoments(g)[0]).toContain("Ballon d'Or");
    g = next(g, rng);
    expect(g.cardMode).not.toBe("ceremony");

    const second: Game = {
      ...report,
      trophies: [],
      flags: {},
      ballon: { year: report.year + 1, place: 2, winner: "A Rival", winnerClub: "X", shown: false },
    };
    let r = afterReport(second, rng);
    expect(r.cards.map((c) => c.title)).toEqual(["The Envelope", "Robbed"]);
    r = next(choose(r, 0, rng), rng);
    r = choose(r, 1, rng);
    expect(r.flags["robbed"]).toBe(r.year);
    expect(r.trophies.some((t) => t.name === "Ballon d'Or")).toBe(false);
  });
});

describe("old saves", () => {
  it("load with the Phase 3 fields filled in", () => {
    const g = copy(playCareer(2, "smart", 31)) as unknown as Record<string, unknown>;
    for (const k of ["deduction", "deadline", "ballon", "epilogue"]) delete g[k];
    const back = loadGame(JSON.stringify(g));
    expect(back?.deduction).toBe(0);
    expect(back?.deadline).toBeNull();
    expect(back?.ballon).toBeNull();
    expect(back?.epilogue).toBeNull();
  });
});
