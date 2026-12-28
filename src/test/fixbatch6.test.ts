import { describe, expect, it } from "vitest";
import { kitOf } from "@/components/game/scrapImage";
import { clubTheme } from "@/components/game/theme";
import { CLUBS, LEAGUES } from "@/game/clubs";
import { clubInfo, landOf } from "@/game/core";
import { surpriseFill } from "@/game/create";
import { crowdWords, currentCard } from "@/game/engine";
import { localManager } from "@/game/managers";
import { MOMENTS } from "@/game/moments";
import { addPost } from "@/game/people";
import { deadlineCard } from "@/game/phase3";
import { paste } from "@/game/press";
import { makeFixtures, midWindow, monthsOf, oppName, placeMoment, stakeAt } from "@/game/season";
import { seeded } from "@/game/core";
import type { BackPage, Game, PlayerSetup } from "@/game/types";
import { playCareer } from "./sim";

const clone = (g: Game): Game => JSON.parse(JSON.stringify(g)) as Game;
const start = (() => {
  let first: Game | null = null;
  playCareer(3, "smart", 99, undefined, "open", undefined, (g) => {
    if (!first && g.phase === "hub") first = clone(g);
  });
  return first as unknown as Game;
})();
const at = (clubId: string) => {
  const g = clone(start);
  g.clubId = clubId;
  g.prevClubId = null;
  return g;
};
const league = (id: string) => LEAGUES.find((l) => l.id === id)!;

describe("surprise me", () => {
  it("only fills in what the player has not chosen", () => {
    const p: PlayerSetup = {
      name: "A",
      nation: "England",
      position: "W",
      foot: "Left",
      trait: "Engine",
      personality: "Professional",
      background: "Non-League Kid",
      mode: "open",
    };
    for (let s = 1; s <= 50; s++) {
      const n = surpriseFill(p, new Set(["position", "foot", "background"]), seeded(s));
      expect(n.position).toBe("W");
      expect(n.foot).toBe("Left");
      expect(n.background).toBe("Non-League Kid");
    }
  });
});

describe("a league runs to the format on its card", () => {
  it("every division plays its real number of games against its real number of clubs", () => {
    const bad: string[] = [];
    for (const L of LEAGUES) {
      const club = CLUBS.find((c) => c.league === L.id);
      if (!club) continue;
      const g = at(club.id);
      makeFixtures(g, seeded(7));
      const used = new Set<number>();
      // Derby, old club and rival stories never add a meeting.
      placeMoment(g, "rival", 10, used);
      placeMoment(g, "them", 20, used);
      const meets = new Map<string, number>();
      for (const f of g.fixtures) meets.set(oppName(f), (meets.get(oppName(f)) ?? 0) + 1);
      if (g.fixtures.length !== L.games) bad.push(`${L.id}: ${g.fixtures.length} games`);
      if (meets.size > L.size - 1) bad.push(`${L.id}: ${meets.size} opponents`);
      const most = Math.max(...meets.values());
      const fair = Math.ceil(L.games / Math.max(1, Math.min(L.size - 1, meets.size)));
      if (most > fair) bad.push(`${L.id}: one side met ${most} times`);
    }
    expect(bad).toEqual([]);
    // La Liga: nobody three times.
    const g = at("real-madrid");
    makeFixtures(g, seeded(3));
    placeMoment(g, "rival", 30, new Set());
    expect(g.fixtures.filter((f) => f.opp === "barcelona").length).toBe(2);
  });

  it("summer leagues run from spring to December, with the window in August", () => {
    expect(monthsOf(league("nor"))[0]).toBe("March");
    expect(monthsOf(league("nor"))[9]).toBe("December");
    expect(monthsOf(league("lal"))[0]).toBe("August");
    expect(midWindow(at("rosenborg"))).toBe("August");
    expect(midWindow(at("real-madrid"))).toBe("January");
  });

  it("seventh of ten is playing for nothing", () => {
    const g = at(CLUBS.find((c) => c.league === "cro")!.id);
    makeFixtures(g, seeded(2));
    g.fixtures.forEach((f, i) => {
      if (i < 35) {
        f.done = true;
        f.pos = 7;
      }
    });
    expect(stakeAt(g, 35, 3)).toBeNull();
    g.fixtures[34]!.pos = 4;
    expect(stakeAt(g, 35, 3)?.kind).toBe("europe");
  });

  it("a club carries its real country", () => {
    expect(landOf(clubInfo({}, "auckland-fc"))).toBe("New Zealand");
    expect(landOf(clubInfo({}, "real-madrid"))).toBe("Spain");
  });
});

describe("abroad is abroad", () => {
  it("invented managers are named for the country", () => {
    const british = /Shufflebottom|Pickles|Tibbs|Ollerenshaw|Thackeray|Scargill|Cropper|Bostock/;
    for (const land of ["ESP", "NOR", "CRO", "ITA", "FRA", "GER", "BRA", "JPN", "KSA"])
      for (let s = 1; s <= 40; s++) expect(localManager(land, seeded(s)), land).not.toMatch(british);
    expect(localManager("ENG", seeded(1))).toMatch(/^[A-Z]/);
  });

  it("nobody drives between countries on deadline day", () => {
    const base = {
      step: 0,
      lost: 0,
      club: "Real Madrid",
      cur: "Roma",
      agent: "Seb Smith",
      fee: "",
      wage: "£1",
      hijack: null,
      hijackWage: "",
      fitness: 70,
      prone: 0,
      showy: null,
      english: false,
      handle: "@a",
    };
    const far = deadlineCard({ ...base, cross: true });
    const text = JSON.stringify(far);
    expect(text).not.toMatch(/helicopter|motorway|Drive\./i);
    expect(JSON.stringify(deadlineCard(base))).toMatch(/helicopter/);
  });

  it("the quiet January story is never the same two years running", () => {
    let repeats = 0;
    for (let s = 1; s <= 12; s++) {
      let lastId = "";
      let lastYear = -1;
      playCareer(s * 5 + 2, "smart", 99, undefined, "open", undefined, (g) => {
        if (g.phase !== "cards") return;
        const c = currentCard(g);
        if (!c?.id.startsWith("jan_") || g.year === lastYear) return;
        if (c.id === lastId && g.year === lastYear + 1) repeats++;
        lastId = c.id;
        lastYear = g.year;
      });
    }
    expect(repeats).toBe(0);
  }, 240_000);
});

describe("colours", () => {
  it("Real Madrid's page is white, not gold", () => {
    const rm = CLUBS.find((c) => c.id === "real-madrid")!;
    const vars = clubTheme(rm.c1, rm.c2);
    const [, l, c] = /oklch\(([\d.]+) ([\d.]+)/.exec(vars["--club"] ?? "") ?? [];
    expect(Number(l)).toBeGreaterThan(0.9);
    expect(Number(c)).toBeLessThan(0.03);
  });

  it("an England sticker is a white shirt, never keeper green", () => {
    const st = { kind: "intl", clubId: "", season: "England" } as Parameters<typeof kitOf>[0];
    expect(kitOf(st)[0]).toBe("#FFFFFF");
    expect(CLUBS.find((c) => c.name.startsWith("Slaven"))?.c1).toBe("#1B4F9C");
  });
});

describe("big matches and odds", () => {
  it("crowds fit the ground", () => {
    expect(crowdWords(57)).toBe("five thousand");
    expect(crowdWords(85)).toBe("seventy thousand");
  });

  it("a penalty goes in about three times in four", () => {
    const pen = MOMENTS.find((d) => d.id === "pen90")!;
    const g = at("real-madrid");
    const corner = pen.choices[0]!.check!.p!(g);
    const middle = pen.choices[1]!.check!.p!(g);
    expect(corner).toBeGreaterThan(0.68);
    expect(corner).toBeLessThan(0.88);
    // The cheeky one is the riskier one.
    expect(middle).toBeLessThan(corner - 0.05);
  });
});

describe("papers and posts", () => {
  it("nobody is relegated twice in one May, and nothing is posted twice", () => {
    const g = clone(start);
    g.pages = [];
    const page = (id: string): BackPage =>
      ({ id, seasonNo: 4, kind: "relegation", weight: 1, head: id }) as BackPage;
    paste(g, page("a"));
    paste(g, page("b"));
    expect(g.pages.length).toBe(1);
    g.posts = [];
    addPost(g, "@a: 'Buzzing.' (3k likes)");
    addPost(g, "@a: 'Buzzing.' (9k likes)");
    expect(g.posts.length).toBe(1);
  });
});
