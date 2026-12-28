import { describe, expect, it } from "vitest";
import { BADGES } from "@/game/badges";
import { CLUBS, LEAGUE_BY_ID } from "@/game/clubs";
import { clubInfo, isAbroadNow, seeded, settledNow } from "@/game/core";
import { ISRAEL_EVENTS } from "@/game/events";
import { acceptOffer, newGame } from "@/game/engine";
import type { Game, PlayerSetup } from "@/game/types";
import { playCareerAs } from "./sim";

const setup = (nation: string): PlayerSetup => ({
  name: "Test Player",
  nation,
  position: "ST",
  foot: "Right",
  trait: "Engine",
  personality: "Professional",
  background: "Late Developer",
  mode: "open",
});

/** Every club that made an offer over some careers, counted per career. */
function offersSeen(nation: string, careers: number) {
  let israeli = 0;
  let maccabi = 0;
  let reason = "";
  for (let i = 0; i < careers; i++) {
    const seen = new Set<string>();
    playCareerAs(nation, i * 31 + 5, (g: Game) => {
      for (const o of g.offers) {
        seen.add(o.clubId);
        if (o.clubId === "maccabi-tel-aviv" && o.kind !== "renewal") reason ||= o.reason;
      }
    });
    if ([...seen].some((id) => CLUBS.find((c) => c.id === id)?.league === "isr")) israeli++;
    if (seen.has("maccabi-tel-aviv")) maccabi++;
  }
  return { israeli, maccabi, reason };
}

describe("Israeli Premier League", () => {
  const isr = CLUBS.filter((c) => c.league === "isr");

  it("is a full league of real clubs with real badges, Maccabi Tel Aviv included", () => {
    expect(isr.length).toBe(14);
    for (const name of [
      "Maccabi Tel Aviv",
      "Maccabi Haifa",
      "Hapoel Be'er Sheva",
      "Beitar Jerusalem",
      "Hapoel Tel Aviv",
      "Maccabi Netanya",
    ]) {
      const c = isr.find((x) => x.name === name);
      expect(c, name).toBeDefined();
      expect(BADGES[c?.id ?? ""], name).toMatch(/^https:\/\//);
    }
    expect(isr.filter((c) => BADGES[c.id]).length).toBe(14);
    expect(LEAGUE_BY_ID["isr"]?.money).toBe(false);
  });

  it("puts the top clubs between a mid-table Championship side and the bottom of the Premier League", () => {
    const top = clubInfo({}, "maccabi-tel-aviv").rating;
    const midChampionship = LEAGUE_BY_ID["ch"]?.base ?? 0;
    const bottomPL = (LEAGUE_BY_ID["pl"]?.base ?? 0) - (LEAGUE_BY_ID["pl"]?.spread ?? 0);
    expect(top).toBeGreaterThanOrEqual(midChampionship);
    expect(top).toBeLessThanOrEqual(bottomPL);
  });

  it("has Maccabi Tel Aviv make offers, and Israeli clubs chase Israelis hardest", () => {
    const eng = offersSeen("England", 40);
    const il = offersSeen("Israel", 40);
    expect(eng.maccabi + il.maccabi).toBeGreaterThan(0);
    expect(eng.israeli).toBeGreaterThan(4);
    expect(il.israeli).toBeGreaterThan(eng.israeli);
    expect(il.maccabi).toBeGreaterThan(0);
  }, 120000);

  it("keeps Israeli interest occasional and protects stronger-league regulars", () => {
    const balance = (nation: string) => {
      let windows = 0;
      let isrWindows = 0;
      let minGap = Infinity;
      let strongRegularOffers = 0;
      let strongMidtableOffers = 0;
      for (let i = 0; i < 20; i++) {
        let last = -100;
        playCareerAs(nation, i * 31 + 5, (g: Game) => {
          if (g.phase !== "window") return;
          windows++;
          const current = clubInfo(g.clubMeta, g.clubId);
          const strongRegular =
            current.league.base >= 74 && (g.role === "Starter" || g.role === "Star");
          const offers = g.offers.filter(
            (o) => o.kind !== "renewal" && CLUBS.find((c) => c.id === o.clubId)?.league === "isr",
          );
          if (!offers.length) return;
          isrWindows++;
          for (const o of offers) {
            minGap = Math.min(minGap, g.seasonNo - last);
            last = g.seasonNo;
            if (strongRegular) {
              strongRegularOffers++;
              if (!["maccabi-tel-aviv", "maccabi-haifa"].includes(o.clubId)) strongMidtableOffers++;
              expect(
                ["maccabi-tel-aviv", "maccabi-haifa"],
                `${nation} stronger-league regular received ${o.clubId}`,
              ).toContain(o.clubId);
            }
          }
        });
      }
      return { windows, isrWindows, minGap, strongRegularOffers, strongMidtableOffers };
    };
    const eng = balance("England");
    const il = balance("Israel");
    expect(eng.isrWindows / eng.windows).toBeLessThan(0.2);
    expect(il.isrWindows / il.windows).toBeLessThan(0.25);
    expect(eng.minGap).toBeGreaterThanOrEqual(2);
    expect(il.minGap).toBeGreaterThanOrEqual(2);
    expect(eng.strongMidtableOffers).toBe(0);
    expect(il.strongMidtableOffers).toBe(0);
    expect(il.isrWindows).toBeGreaterThan(eng.isrWindows);
  }, 120000);

  it("makes Israel abroad for an Englishman and home for an Israeli", () => {
    const start = (nation: string) => {
      const rng = seeded(3);
      const g = newGame(setup(nation), rng, { startClub: "maccabi-tel-aviv" });
      return acceptOffer(g, g.offers[0]?.id ?? "", rng);
    };
    const eng = start("England");
    expect(isAbroadNow(eng)).toBe(true);
    expect(settledNow(eng)).toBeLessThan(50);
    expect(eng.news.join(" ")).toContain("moved to Israel");
    const il = start("Israel");
    expect(isAbroadNow(il)).toBe(false);
    const ok = (g: Game) => ISRAEL_EVENTS.filter((d) => !d.when || d.when(g)).map((d) => d.id);
    expect(ok(eng)).toEqual(
      expect.arrayContaining(["isr_hebrew", "isr_friday", "isr_telaviv", "isr_heat"]),
    );
    expect(ok(eng)).not.toContain("isr_home");
    expect(ok(il)).toEqual(["isr_home"]);
  });

  it("sends Israeli clubs that finish high enough into the European qualifiers", () => {
    let qualified = 0;
    let played = 0;
    for (let i = 0; i < 60 && (!qualified || !played); i++) {
      let prev = 0;
      playCareerAs("Israel", i * 17 + 3, (g: Game) => {
        if (g.history.length === prev) return;
        prev = g.history.length;
        const notes = JSON.stringify(g.report ?? {});
        if (/qualifying rounds, which begin in July/.test(notes)) qualified++;
        if (
          /In the (Champions|Europa|Conference) League,|ended in the qualifying rounds|won the (Champions|Europa|Conference) League|League final/.test(
            notes,
          )
        )
          played++;
      });
    }
    expect(qualified).toBeGreaterThan(0);
    expect(played).toBeGreaterThan(0);
  }, 240000);
});
