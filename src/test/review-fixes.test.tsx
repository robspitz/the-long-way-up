import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SealedEnvelope } from "@/components/game/Keepsakes";
import { OffersScreen, ReportScreen } from "@/components/game/Screens";
import { CLUBS, LEAGUES } from "@/game/clubs";
import { money, myClub, seeded } from "@/game/core";
import { cupFinal } from "@/game/cups";
import { CROWD_SWING } from "@/game/engine";
import { CONUNDRUMS } from "@/game/home";
import { cupFinalChance } from "@/game/honours";
import { ageLine } from "@/game/letters";
import { MORE_MOMENTS } from "@/game/more/moments";
import { goalsSoFar, resolveMoment, statedResult } from "@/game/season";
import { keepOf, settleYear, upkeepOf } from "@/game/shop";
import type { Card, Game, Offer } from "@/game/types";
import { playCareer } from "./sim";

afterEach(() => cleanup());

class Found extends Error {
  constructor(readonly g: Game) {
    super("found");
  }
}
/** The first moment of a bot career that fits, as a copy nobody else holds. */
function until(ok: (g: Game) => boolean, from = 1, to = 40): Game {
  for (let seed = from; seed <= to; seed++) {
    try {
      playCareer(seed, "smart", 99, undefined, "open", undefined, (g) => {
        if (ok(g)) throw new Found(structuredClone(g));
      });
    } catch (e) {
      if (e instanceof Found) return e.g;
      throw e;
    }
  }
  throw new Error("no such moment in these careers");
}

describe("offer letters", () => {
  it("say the age he actually is", () => {
    const g = until((s) => s.phase === "firstOffers");
    expect(ageLine({ ...g, age: 16 })).toContain("You are sixteen");
    expect(ageLine({ ...g, age: 17 })).toContain("You are seventeen");
    expect(ageLine({ ...g, age: 17 })).not.toContain("sixteen");
    expect(ageLine({ ...g, age: 15 })).toContain("You are fifteen");
    expect(ageLine({ ...g, age: 24 })).toContain("At 24");
  });
});

describe("the weak-foot moment", () => {
  it("never comes up for a two-footed player", () => {
    const def = MORE_MOMENTS.find((d) => d.id === "m_two_footed");
    const g = until((s) => s.phase === "cards");
    expect(def?.when).toBeTypeOf("function");
    expect(def?.when?.({ ...g, player: { ...g.player, foot: "Both" } })).toBe(false);
    expect(def?.when?.({ ...g, player: { ...g.player, foot: "Right" } })).toBe(true);
    expect(def?.when?.({ ...g, player: { ...g.player, foot: "Left" } })).toBe(true);
  });
});

describe("one result for the words, the score and the table", () => {
  it("reads the result the words state outright", () => {
    expect(statedResult("He takes ball, ankle and dignity. Bournemouth win; you watch.", "Bournemouth")).toBe("W");
    expect(statedResult("Two will have to do. A win, all the same.", "Leeds United")).toBe("W");
    expect(statedResult("A draw that should have been a win.", "Leeds United")).toBe("D");
    expect(statedResult("You win every header. It is a long afternoon.", "Leeds United")).toBeNull();
    expect(statedResult("Leeds United lose 5-0.", "Leeds United")).toBe("L");
  });

  it("a chance he missed in a game his side won is not shown as a defeat", () => {
    const g = until((s) => s.phase === "cards" && s.fixtures.length > 20 && !s.outcome);
    const club = myClub(g).club.name;
    const fix = g.fixtures.findIndex((m) => !m.done);
    const card = { fix, score: [3, 3] as [number, number], kind: "moment" } as unknown as Card;
    resolveMoment(g, card, false, `It comes off your shin and wide. ${club} win; you watch the end from the bench.`, {});
    const m = g.fixtures[fix];
    expect(m?.done).toBe(true);
    expect(m?.gf).toBeGreaterThan(m?.ga ?? 99);
    // And a win the words score 4-3 is 4-3 for him, whatever the strip said at half-time.
    const g2 = structuredClone(g);
    const fix2 = g2.fixtures.findIndex((x) => !x.done);
    resolveMoment(g2, { ...card, fix: fix2, score: [0, 3] } as Card, true, `Three goals in half an hour, and a fourth in stoppage time. ${club} win 4-3.`, {});
    expect([g2.fixtures[fix2]?.gf, g2.fixtures[fix2]?.ga]).toEqual([4, 3]);
  });
});

describe("the standing order", () => {
  const home = (): Game => {
    const g = until((s) => s.phase === "cards" && s.age <= 18 && !s.people.family.partner);
    g.owned = {};
    delete g.flags["house"];
    g.savings = 50_000;
    return g;
  };

  it("is asked once, and is charged once a year while he lives at home", () => {
    const g = home();
    const def = CONUNDRUMS.find((d) => d.id === "c_housekeeping");
    expect(def?.when?.(g)).toBe(true);
    // The year it is set up was paid for on the day.
    g.flags["paid_keep"] = g.year;
    expect(def?.when?.(g)).toBe(false);
    expect(keepOf(g)).toBe(0);
    const before = g.savings;
    settleYear(g, seeded(1));
    expect(g.savings).toBe(before);
    // Every year after that, once.
    g.year += 1;
    const keep = keepOf(g);
    expect(keep).toBeGreaterThan(0);
    expect(upkeepOf(g)).toBe(keep);
    const notes = settleYear(g, seeded(1));
    expect(g.savings).toBe(before - keep);
    expect(notes.filter((n) => n.includes("standing order"))).toHaveLength(1);
    expect(notes.join(" ")).toContain(money(keep));
  });

  it("stops for good when he moves out", () => {
    const g = home();
    g.flags["paid_keep"] = g.year - 1;
    expect(keepOf(g)).toBeGreaterThan(0);
    g.owned["home"] = 1;
    expect(keepOf(g)).toBe(0);
    const notes = settleYear(g, seeded(1));
    expect(notes.join(" ")).toContain("cancelled");
    g.owned = {};
    expect(keepOf(g)).toBe(0);
    expect(settleYear(g, seeded(1)).join(" ")).not.toContain("standing order");
  });
});

describe("a career played through", () => {
  it("wins the main cup only in a final he played, moves Fan Love in-season, and counts goals in a cold streak", () => {
    let cups = 0;
    let finals = 0;
    let lost = 0;
    let seasons = 0;
    let moved = 0;
    let cold = 0;
    for (let seed = 1; seed <= 60; seed++) {
      let fansAtStart = -1;
      playCareer(seed, "smart", 99, undefined, "open", undefined, (g) => {
        const c = g.cards[g.cardIndex];
        if (g.phase === "cards" && g.cardMode === "season" && c) {
          if (g.cardIndex === 0 && !g.outcome) fansAtStart = g.meters.fans;
          if (c.id === "cup_final" && g.outcome) {
            finals++;
            if (g.outcome.success === false) lost++;
            // The words, the strip and the cabinet agree.
            expect((c.score?.[0] ?? 0) > (c.score?.[1] ?? 0)).toBe(g.outcome.success !== false);
            expect(c.ft).toBe("Full time");
            expect(!!g.work.cupWon).toBe(g.outcome.success !== false);
          }
          const streak = g.outcome?.deltas.find((d) => d.label === "Cold streak");
          if (streak && g.player.position !== "GK") {
            cold++;
            expect(goalsSoFar(g), `seed ${seed}`).toBe(g.flags["coldAt"]);
          }
        }
        if (g.phase === "report" && g.report) {
          seasons++;
          const cup = myClub(g).league.cup;
          if (g.report.trophies.includes(cup)) {
            cups++;
            expect(g.work.cupWon, `${cup}, seed ${seed}`).toBe(true);
          }
          expect(Math.abs(g.flags["fanMoved"] ?? 0)).toBeLessThanOrEqual(CROWD_SWING);
          if ((g.flags["fanMoved"] ?? 0) !== 0) moved++;
          expect(fansAtStart).toBeGreaterThanOrEqual(0);
        }
      });
    }
    expect(finals).toBeGreaterThan(10);
    expect(lost).toBeGreaterThan(0);
    expect(cups).toBeGreaterThan(5);
    expect(cold).toBeGreaterThan(0);
    // Most seasons, the crowd's view of him has changed by May.
    expect(moved / seasons).toBeGreaterThan(0.55);
  }, 400_000);

  it("the cup final card wins the cup by playing it, for every position", () => {
    const def = cupFinal("FA Cup");
    expect(def.choices.every((c) => c.win[1].trophy === true && c.lose && !c.lose[1].trophy)).toBe(true);
    const L = LEAGUES.find((l) => l.up === null && l.base >= 76);
    if (!L) throw new Error("no top league");
    expect(cupFinalChance(L, 1, 1, 0)).toBeGreaterThan(cupFinalChance(L, 1, 5, 0));
    expect(cupFinalChance(L, 4, 12, 0)).toBeLessThan(0.05);
  });
});

function offer(id: string, clubId: string, kind: Offer["kind"], wage: number): Offer {
  return { id, clubId, kind, role: "Starter", wage, years: 3, fee: kind === "transfer" ? 1_000_000 : null } as Offer;
}

describe("offers at a glance", () => {
  it("every sealed envelope shows wage, role and length on the front; his own club's is open", () => {
    const g = until((s) => s.phase === "window" && !s.jan && s.seasonNo >= 3 && s.contractYears >= 2);
    const others = CLUBS.filter((c) => c.id !== g.clubId).slice(0, 2);
    g.offers = [
      offer("renewal", g.clubId, "renewal", g.wage + 1000),
      offer("a", others[0]?.id ?? "", "transfer", 12_500),
      { ...offer("b", others[1]?.id ?? "", "loan", 3_200), role: "Rotation", years: 1 },
    ];
    render(
      <OffersScreen g={g} onAccept={vi.fn()} onStay={vi.fn()} onRefuse={vi.fn()} onHaggle={vi.fn()} onRole={vi.fn()} onRetire={vi.fn()} />,
    );
    const envelopes = screen.getAllByTestId("offer-head");
    expect(envelopes).toHaveLength(2);
    const fronts = envelopes.map((e) => within(e).getByTestId("envelope-terms").textContent ?? "");
    expect(fronts[0]).toContain(money(12_500));
    expect(fronts[0]).toContain("Starter");
    expect(fronts[0]).toContain("3 yrs");
    expect(fronts[1]).toContain(money(3_200));
    expect(fronts[1]).toContain("Rotation");
    expect(fronts[1]).toContain("1 yr");
    // The letters stay inside until opened.
    expect(screen.queryByTestId("offer-details")).toBeNull();
    const renewal = screen.getByTestId("renewal-section");
    expect(within(renewal).queryByTestId("offer-head")).toBeNull();
    expect(within(renewal).getByTestId("new-contract").textContent).toContain(money(g.wage + 1000));
  }, 120_000);

  it("an envelope without terms shows none", () => {
    const id = CLUBS[0]?.id ?? "";
    render(<SealedEnvelope clubId={id} from="A Club" line="A League" onOpen={vi.fn()} />);
    expect(screen.queryByTestId("envelope-terms")).toBeNull();
  });
});

describe("one newspaper a season", () => {
  it("the report prints one paper; every other page is a cutting for the scrapbook", () => {
    const g = until((s) => s.phase === "report" && (s.report?.pages?.length ?? 0) >= 1, 1, 80);
    render(<ReportScreen g={g} onNext={vi.fn()} />);
    expect(screen.getAllByTestId("front-page")).toHaveLength(1);
    expect(screen.queryByTestId("back-page")).toBeNull();
    const cuttings = screen.getAllByTestId("fresh-page");
    expect(cuttings).toHaveLength(g.report?.pages?.length ?? 0);
    for (const c of cuttings) expect(within(c).getByTestId("cutting-head").textContent?.length).toBeGreaterThan(2);
    // Nothing is lost: each cutting is in the scrapbook.
    for (const id of g.report?.pages ?? []) expect(g.pages.some((p) => p.id === id)).toBe(true);
  }, 240_000);
});
