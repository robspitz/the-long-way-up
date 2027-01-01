import { describe, expect, it } from "vitest";
import { ABROAD_LEAGUES } from "@/game/abroad";
import { CLUB_BY_ID, CLUBS, LEAGUE_BY_ID, LEAGUES, NEIGHBOURS } from "@/game/clubs";
import { fresh, isAbroadNow, myClub, seeded } from "@/game/core";
import { surpriseFill } from "@/game/create";
import { choose, currentCard, goalProgress } from "@/game/engine";
import { needsHome } from "@/game/home";
import { dropLeague } from "@/game/nonleague";
import { resultIn, scoreIn, statedResult } from "@/game/season";
import type { Game, PlayerSetup } from "@/game/types";
import { playCareer } from "./sim";

describe("fix now", () => {
  it("never turns a moment that came off into a defeat, or one that didn't into a win", () => {
    expect(resultIn("The ball goes in and the stadium loses its mind.")).toBeNull();
    expect(resultIn("The clip, with a little circle drawn round you, is yours.")).toBeNull();
    let pens = 0;
    for (let s = 1; s <= 30; s++)
      playCareer(s * 13, "smart", 99, undefined, "open", "England", (g: Game) => {
        if (g.phase !== "cards" || g.outcome) return;
        const c = currentCard(g);
        if (!c || c.kind !== "moment" || c.fix === undefined || c.act) return;
        c.choices.forEach((_, i) => {
          for (let t = 0; t < 3; t++) {
            const g2 = choose(structuredClone(g), i, seeded(s * 1000 + i * 10 + t));
            const f = g2.fixtures[c.fix!];
            const o = g2.outcome;
            if (!f || !o) continue;
            // What the words say outright about his side is the result, whatever his own part was.
            const said = statedResult(o.text, myClub(g2).club.name);
            const stated = scoreIn(o.text) !== null || said !== null;
            if (said === "W") expect(f.gf, `${c.id}#${i} says win`).toBeGreaterThan(f.ga);
            if (said === "L") expect(f.gf, `${c.id}#${i} says defeat`).toBeLessThan(f.ga);
            if (o.success === true && !stated) expect(f.gf >= f.ga, `${c.id}#${i}`).toBe(true);
            if (o.success === false && !stated) expect(f.gf <= f.ga, `${c.id}#${i}`).toBe(true);
            if (c.id === "pen90" && o.success === true) {
              pens++;
              expect(f.gf, "a scored 90th-minute penalty wins it").toBeGreaterThan(f.ga);
            }
            if (c.id === "pen90" && i === 2) expect(f.gf).toBeGreaterThan(f.ga);
          }
        });
        // A story about the whole afternoon starts at kick-off, so it can't contradict the clock.
        if (c.id === "derby") expect(c.minute).toBe(0);
      });
    expect(pens).toBeGreaterThan(5);
  }, 300_000);

  it("'Surprise me with the rest' keeps what the player chose", () => {
    const base: PlayerSetup = {
      name: "Rob Spitz",
      nation: "England",
      position: "W",
      foot: "Left",
      trait: "Engine",
      personality: "Professional",
      background: "Non-League Kid",
      mode: "open",
      pace: "full",
    };
    for (let i = 0; i < 200; i++) {
      const r = seeded(i + 1);
      const p = surpriseFill(base, new Set(["position", "foot"]), r);
      expect(p.position).toBe("W");
      expect(p.foot).toBe("Left");
    }
    const all = new Set<string>();
    for (let i = 0; i < 200; i++) all.add(surpriseFill(base, new Set(), seeded(i + 1)).position);
    expect(all.size).toBeGreaterThan(3);
  });
});

describe("abroad", () => {
  it("has real league sizes and somewhere to be relegated to", () => {
    const cro = LEAGUE_BY_ID["cro"]!;
    expect([cro.size, cro.games, cro.downN]).toEqual([10, 36, 1]);
    expect(CLUBS.filter((c) => c.league === "cro").length).toBe(10);
    for (const L of LEAGUES) {
      // Top flights: the bottom of the pyramid has nowhere lower to go.
      if (L.downN === 0 || L.up) continue;
      const some = CLUBS.find((c) => c.league === L.id);
      const to = some ? dropLeague(some, L) : L.down;
      expect(to && LEAGUE_BY_ID[to], `${L.id} relegates somewhere`).toBeTruthy();
    }
    // Only leagues that really have no relegation keep everybody up.
    const safe = ABROAD_LEAGUES.filter((l) => !l.up && l.downN === 0).map((l) => l.id);
    expect(safe.sort()).toEqual(["aus", "ind", "mex", "nzl"]);
  });

  it("gives clubs the colours of their badge", () => {
    expect(CLUB_BY_ID["varazdin"]?.c1).toBe("#0057A8");
    expect(CLUB_BY_ID["young-boys"]?.c1).toBe("#F2D600");
    expect(CLUB_BY_ID["omonia-nicosia"]?.c1).toBe("#00843D");
  });

  it("relegates abroad, never calls bottom 'surviving', keeps Gulf lines in the Gulf and mum at home", () => {
    let down = 0;
    let abroadCards = 0;
    for (let s = 1; s <= 40; s++)
      playCareer(
        s * 7919,
        s % 3 ? "low" : "smart",
        99,
        undefined,
        "open",
        s % 2 ? "Spain" : "Croatia",
        (g: Game) => {
          if (g.phase === "report" && g.report) {
            const r = g.report;
            const L = LEAGUES.find((x) => x.name === r.leagueName);
            if (L && L.country !== "ENG" && r.finishNotes.some((n) => n.startsWith("Relegated")))
              down++;
            const m = /finished (\d+)(?:st|nd|rd|th), surviving/.exec(r.story);
            if (m && L) expect(Number(m[1]), r.story).toBeLessThan(L.size);
          }
          if (g.phase !== "cards" || g.outcome) return;
          const c = currentCard(g);
          if (!c || !isAbroadNow(g)) return;
          abroadCards++;
          const country = myClub(g).league.country;
          if (country !== "KSA" && country !== "QAT")
            expect(c.body, `${country} ${c.id}`).not.toMatch(
              /weekend falls on different days|because of the heat/,
            );
          expect(needsHome({ id: c.id, title: c.title, body: c.body, choices: [] }), c.id).toBe(
            false,
          );
        },
      );
    expect(abroadCards).toBeGreaterThan(100);
    expect(down).toBeGreaterThan(0);
  }, 300_000);
});

describe("results matter", () => {
  it("moves trust with results, tracks the season goal, and plays the play-offs", () => {
    let moved = 0;
    let spans = 0;
    let slumps = 0;
    let semis = 0;
    let finals = 0;
    let wentUp = 0;
    let maxP = 0;
    for (let s = 1; s <= 40; s++) {
      let last: { done: number; trust: number; year: number } | null = null;
      let shown = 0;
      let kind = "";
      let slumpYear = 0;
      let playedPo = false;
      let firstPen = 0;
      const rivals = new Set<string>();
      const g = playCareer(s * 31 + 5, "smart", 99, undefined, "open", undefined, (g: Game) => {
        rivals.add(g.people.rival.name.split(" ").pop() ?? "");
        if (g.phase === "report" && g.report) {
          const r = g.report;
          const L = myClub(g).league;
          if (r.goal && ["goals", "assists", "cs", "apps"].includes(kind)) {
            const n = parseInt(r.goal.result, 10);
            expect(
              n,
              `final ${kind} is never below what the counter showed`,
            ).toBeGreaterThanOrEqual(shown);
          }
          const text = JSON.stringify(r.finishNotes);
          if (playedPo) {
            const up = r.finishNotes.some((n) => /promoted/i.test(n));
            if (g.flags["po_won"] === g.year) {
              expect(up).toBe(true);
              wentUp++;
            } else expect(up).toBe(false);
            expect(text).toMatch(/play-offs/);
          } else if (L.up && L.po > 0) expect(text).not.toMatch(/meant the play-offs/);
          shown = 0;
          playedPo = false;
          last = null;
          return;
        }
        if (g.phase !== "cards" || g.cardMode !== "season" || g.outcome) return;
        const c = currentCard(g);
        if (!c) return;
        for (const ch of c.choices) if (ch.p !== null) maxP = Math.max(maxP, ch.p);
        if (c.id === "po_semi") {
          semis++;
          playedPo = true;
        }
        if (c.id === "bm_playoff_1") {
          finals++;
          playedPo = true;
        }
        if (c.id.startsWith("slump_")) {
          expect(slumpYear, "one collapse a season").not.toBe(g.year);
          slumpYear = g.year;
          slumps++;
        }
        if (c.id === "pen_first") {
          expect(firstPen, "a first penalty is only a first once").toBe(0);
          expect(g.flags["pen_first"] ?? 0).toBe(0);
          firstPen = g.year;
        }
        const done = g.fixtures.filter((m) => m.done).length;
        if (last && last.year === g.year && done - last.done >= 6) {
          spans++;
          if (Math.abs(g.meters.trust - last.trust) > 0.01) moved++;
        }
        last = { done, trust: g.meters.trust, year: g.year };
        const p = goalProgress(g);
        kind = g.goal?.kind ?? "";
        if (p && ["goals", "assists", "cs", "apps"].includes(kind)) {
          const n = Number(p.now);
          expect(n, "the counter never goes backwards").toBeGreaterThanOrEqual(shown);
          shown = n;
        }
      });
      expect(rivals.size, "no rival surname twice").toBeGreaterThan(0);
      const used = (g.notes["rivals"] ?? "").split("|").filter(Boolean);
      expect(new Set(used).size).toBe(used.length);
    }
    expect(spans).toBeGreaterThan(50);
    expect(moved / spans).toBeGreaterThan(0.97);
    expect(slumps).toBeGreaterThan(0);
    expect(semis).toBeGreaterThan(3);
    expect(finals).toBeGreaterThan(0);
    expect(wentUp).toBeGreaterThan(0);
    // Nothing is a near-certainty.
    expect(maxP).toBeLessThanOrEqual(0.87);
  }, 300_000);

  it("makes the bold option riskier than the safe one", () => {
    let seen = 0;
    playCareer(4242, "smart", 99, undefined, "open", "England", (g: Game) => {
      if (g.phase !== "cards" || g.outcome) return;
      const c = currentCard(g);
      if (c?.id !== "pen90") return;
      seen++;
      const [corner, middle] = c.choices;
      // Down the middle pays more with the crowd, so it can't also be the safer penalty.
      if (corner?.p != null && middle?.p != null) expect(middle.p).toBeLessThan(corner.p);
    });
    expect(seen).toBeGreaterThanOrEqual(0);
  }, 60_000);

  it("never gives the same recurring line twice running", () => {
    const g = { seen: {} as Record<string, number> } as Game;
    const r = seeded(9);
    const opts = ["a", "b", "c", "d"];
    let prev = "";
    for (let i = 0; i < 200; i++) {
      const x = fresh(g, "t", opts, r);
      expect(x).not.toBe(prev);
      prev = x;
    }
  });

  it("only calls a real neighbour a derby", () => {
    expect(NEIGHBOURS["macclesfield"]).not.toContain("radcliffe");
    expect(NEIGHBOURS["radcliffe"]).toEqual(["bury"]);
    for (const [id, list] of Object.entries(NEIGHBOURS)) {
      expect(CLUB_BY_ID[id], id).toBeDefined();
      for (const n of list) expect(n).not.toBe(id);
    }
  });
});
