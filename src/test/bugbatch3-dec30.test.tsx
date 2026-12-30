import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Game as GameShell } from "@/components/game/Game";
import { clubInfo, getClub, seeded } from "@/game/core";
import {
  SAVE_KEY,
  choose,
  chooseTraining,
  currentCard,
  deadlineDay,
  loadGame,
  mergeDeltas,
  next,
  openWindow,
  stay,
} from "@/game/engine";
import { MORE_MOMENTS } from "@/game/more/moments";
import { deadlineCard } from "@/game/phase3";
import { goalsSoFar, resolveMoment, resultIn } from "@/game/season";
import type { Card, Game } from "@/game/types";
import { playCareer } from "./sim";

const clone = (g: Game): Game => JSON.parse(JSON.stringify(g)) as Game;

/** What a set of simulated careers showed, gathered once for the tests below. */
const levelBad: string[] = [];
const goalBad: string[] = [];
const wageBad: string[] = [];
const orderBad: string[] = [];
const tagBad: string[] = [];
const relLines: string[][] = [];
const relNotes = new Map<number, string[]>();
const mids: Game[] = [];
const summers: Game[] = [];
const windows: Game[] = [];
const ends: Game[] = [];
let storyGoals = 0;
let relegations = 0;
let plansFirst = 0;
let deadlines = 0;

for (let s = 1; s <= 14; s++) {
  let prev = -1;
  let year = -1;
  let hadOut = true;
  let shown: number[] = [];
  let ddSeen = false;
  let planYear = -1;
  const rel: string[] = [];
  const end = playCareer(
    s * 13 + 2,
    s % 3 === 0 ? "low" : "smart",
    99,
    undefined,
    "open",
    undefined,
    (g) => {
      // The order of a summer: the plan, then the phone, then the season.
      if (g.phase === "training" && g.flags["preWin"]) {
        planYear = g.year;
        plansFirst++;
        if (summers.length < 6) summers.push(clone(g));
      }
      if (g.phase === "window" && !g.jan && g.seasonNo > 0) {
        if (planYear !== g.year) orderBad.push(`${s}/${g.year}: the offers came before the summer plan`);
        if (windows.length < 30) windows.push(clone(g));
      }
      if (g.phase === "cards" && g.cardMode === "deadline") {
        if (!ddSeen) deadlines++;
        ddSeen = true;
      } else {
        if (ddSeen && !g.jan && g.phase === "training")
          orderBad.push(`${s}/${g.year}: the summer plan was asked for after deadline day`);
        ddSeen = false;
      }
      if (g.phase === "report" && g.report && year === g.year) {
        const r = g.report;
        year = -1;
        // Goals already shown on a game stay on that game, and the total is the same count.
        shown.forEach((n, i) => {
          if ((r.matches[i]?.mine ?? 0) !== n)
            goalBad.push(`${s}/${r.season}: game ${i + 1} showed ${n}, the report says ${r.matches[i]?.mine}`);
        });
        if (g.player.position !== "GK") {
          const sum =
            r.matches.reduce((a, m) => a + m.mine, 0) + (r.janGoals ?? 0) + (r.offGoals ?? 0);
          if (sum !== r.goals) goalBad.push(`${s}/${r.season}: games add to ${sum}, report ${r.goals}`);
        }
        const down = r.finishNotes.find((n) => n.startsWith("Relegated to"));
        if (down) {
          relegations++;
          if (!g.parentClubId && r.wageTo > (r.wageWas ?? r.wageFrom))
            wageBad.push(`${s}/${r.season}: relegated, wage ${r.wageWas ?? r.wageFrom} -> ${r.wageTo}`);
          const wl = (r.wageNote ?? "").split(/ Role: /)[0] ?? "";
          if (!g.parentClubId && /relegation|division/i.test(wl))
            relNotes.set(g.seed, [...(relNotes.get(g.seed) ?? []), wl]);
          const club = getClub(r.clubId).name;
          const told = r.story
            .split(/(?<=[.!?])\s+/)
            .filter((x) => /went down|relegated|dropped a division/i.test(x))
            .map((x) => x.split(club).join("X"));
          rel.push(`${down.replace(/^Relegated to [^.]*\.\s*/, "")} | ${told.join(" ")}`);
        }
        return;
      }
      if (g.phase !== "cards" || g.cardMode !== "season") {
        prev = -1;
        return;
      }
      const c = currentCard(g);
      const now = goalsSoFar(g);
      if (year === g.year && prev >= 0 && g.player.position !== "GK") {
        if (now < prev) goalBad.push(`${s}/${g.year}: the count fell from ${prev} to ${now}`);
        if (g.outcome && !hadOut) {
          const d = g.outcome.deltas.find((x) => x.label === "Goals");
          if (d) {
            storyGoals++;
            if (now - prev < Number(d.amount))
              goalBad.push(`${s}/${g.year} ${c?.id}: scored ${d.amount}, count ${prev} -> ${now}`);
          }
        }
      }
      // A result he has already been shown never gains a goal afterwards.
      if (year === g.year)
        shown.forEach((n, i) => {
          if ((g.fixtures[i]?.mine ?? 0) !== n && !g.jan && g.flags["janMove"] !== g.year)
            goalBad.push(`${s}/${g.year}: game ${i + 1} showed ${n}, now ${g.fixtures[i]?.mine}`);
        });
      if (g.outcome && !hadOut && c) {
        if (mids.length < 40 && g.fixtures.some((m) => !m.done)) mids.push(clone(g));
        const labels = g.outcome.deltas.map((d) => d.label);
        for (const l of new Set(labels))
          if (l === "Confidence" && labels.filter((x) => x === l).length > 1)
            tagBad.push(`${s}/${g.year} ${c.id}: two ${l} tags`);
        const m = c.fix !== undefined && c.kind === "moment" && !c.act ? g.fixtures[c.fix] : undefined;
        if (m && /finish(es|ed)? level|ends level|\ba draw\b/i.test(g.outcome.text) && m.gf !== m.ga)
          levelBad.push(`${c.id}: "${g.outcome.text.slice(0, 60)}" recorded ${m.gf}-${m.ga}`);
      }
      prev = now;
      year = g.year;
      hadOut = !!g.outcome;
      shown = g.fixtures.filter((m) => m.done).map((m) => m.mine);
    },
  );
  ends.push(end);
  if (rel.length > 1) relLines.push(rel);
}

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe("1. a result, its score and its words are one thing", () => {
  it("reads 'It finishes level' as a draw", () => {
    const def = MORE_MOMENTS.find((d) => d.id === "m_keeper_up");
    const text = def?.choices[0]?.win[0] ?? "";
    expect(text).toMatch(/finishes level/);
    expect(resultIn(text)).toBe("D");
  });
  it("records Everybody Up as 1-1 when the keeper equalises", () => {
    const g = clone(mids[0] as Game);
    const fix = g.fixtures.findIndex((m) => !m.done);
    const def = MORE_MOMENTS.find((d) => d.id === "m_keeper_up");
    const win = def?.choices[0]?.win;
    const card = { ...(currentCard(g) as Card), id: "m_keeper_up", fix, score: [0, 1] } as Card;
    resolveMoment(g, card, true, win?.[0] ?? "", win?.[1] ?? {});
    expect([g.fixtures[fix]?.gf, g.fixtures[fix]?.ga]).toEqual([1, 1]);
  });
  it("never records a win or a defeat under a story that says it ended level", () => {
    expect(levelBad).toEqual([]);
  });
});

describe("2. goals are counted when they are scored", () => {
  it("moves the count at once, never takes one back, and never moves a goal to a later game", () => {
    expect(storyGoals).toBeGreaterThan(20);
    expect(goalBad).toEqual([]);
  });
  it("counts the two he already has in the hat-trick story, whichever way it goes", () => {
    const def = MORE_MOMENTS.find((d) => d.id === "m_hat_trick_ball");
    expect(def?.body).toMatch(/You have two/);
    const stars = def?.choices.flatMap((c) => [c.win[1].star ?? 0, ...(c.lose ? [c.lose[1].star ?? 0] : [])]);
    expect(stars).toEqual([3, 2, 2]);
  });
});

describe("3. a finished career is not wiped without warning", () => {
  it("warns first, and backing out keeps the career and its scrapbook", () => {
    const done = ends.find((g) => g.phase === "legacy" && g.history.length > 3) as Game;
    const saved = JSON.stringify(done);
    window.localStorage.setItem(SAVE_KEY, saved);
    render(<GameShell />);
    fireEvent.click(screen.getByRole("button", { name: "Continue career" }));
    fireEvent.click(screen.getByRole("button", { name: "New career" }));
    // Nothing has gone yet: he is asked first.
    expect(screen.getByTestId("finish-warning")).toHaveTextContent(/scrapbook/);
    fireEvent.click(screen.getByTestId("finish-keep"));
    expect(screen.queryByTestId("finish-warning")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "New career" })).toBeInTheDocument();
    // Saying yes only opens the questions; the old career is still there to go back to.
    fireEvent.click(screen.getByRole("button", { name: "New career" }));
    fireEvent.click(screen.getByTestId("finish-new"));
    expect(screen.getByTestId("keeping-note")).toHaveTextContent(done.player.name);
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByRole("button", { name: "Continue career" })).toBeInTheDocument();
    const kept = loadGame(window.localStorage.getItem(SAVE_KEY));
    expect(kept?.phase).toBe("legacy");
    expect(kept?.history.length).toBe(done.history.length);
    expect(kept?.pages.length).toBe(done.pages.length);
  });
});

describe("4. relegation never comes with a rise", () => {
  it("cuts or holds the wage of every relegated player in the simulated careers", () => {
    expect(relegations).toBeGreaterThan(2);
    expect(wageBad).toEqual([]);
  });
});

describe("5. deadline-day clubs say where they are", () => {
  const base = {
    step: 2,
    lost: 0,
    club: "Sunderland",
    cur: "Stockport County",
    agent: "Seb Flint",
    fee: "",
    wage: "£4k",
    hijack: "Golden Arrows",
    hijackWage: "£6k",
    fitness: 70,
    prone: 0,
    showy: null,
    english: true,
    handle: "@rob",
  };
  it("names the league and country of the club that rings", () => {
    const c = deadlineCard({ ...base, hijackWhere: "the Betway Premiership in South Africa" });
    expect(c.id).toBe("dd_hijack");
    expect(c.body).toContain("Golden Arrows, who play in the Betway Premiership in South Africa");
  });
  it("does so for real hijacks in real windows", () => {
    let seen = 0;
    for (const g0 of windows) {
      const offer = g0.offers.find((o) => o.kind === "transfer" && !o.gone);
      if (!offer) continue;
      for (let v = 0; v < 4 && seen < 6; v++) {
        const rng = seeded(v * 31 + g0.year);
        let g = deadlineDay(g0, offer.id, rng);
        const hj = g.deadline?.hijack?.clubId;
        if (!hj) continue;
        const first = currentCard(g);
        const to = clubInfo(g.clubMeta, offer.clubId).league;
        expect(first?.body).toContain(to.name);
        let n = 0;
        while (g.cardMode === "deadline" && currentCard(g)?.id !== "dd_hijack" && n++ < 8)
          g = g.outcome ? next(g, rng) : choose(g, 0, rng);
        const c = currentCard(g);
        if (c?.id !== "dd_hijack") continue;
        const L = clubInfo(g.clubMeta, hj).league;
        expect(c.body).toContain(L.name);
        expect(c.body).toContain(L.countryName);
        seen++;
      }
    }
    expect(seen).toBeGreaterThan(0);
  });
});

describe("6. the summer plan comes before the window and deadline day", () => {
  it("asks for the plan first in every simulated summer with offers", () => {
    expect(plansFirst).toBeGreaterThan(10);
    expect(deadlines).toBeGreaterThan(0);
    expect(orderBad).toEqual([]);
  });
  it("goes from the plan to the offers, and from the offers straight into the season", () => {
    const g0 = summers[0] as Game;
    const rng = seeded(5);
    const g1 = chooseTraining(g0, "tech", rng);
    expect(g1.phase).toBe("window");
    expect(g1.notes["plan"]).toBe("tech");
    // Nothing has been trained yet: the plan waits for the club he will train with.
    expect(g1.training).toBe(g0.training);
    const g2 = g1.contractYears > 0 ? stay(g1, rng) : g1;
    if (g1.contractYears > 0) {
      expect(g2.phase).toBe("cards");
      expect(g2.cardMode).toBe("season");
      expect(g2.training).toBe("tech");
      expect(g2.notes["plan"]).toBeUndefined();
    }
  });
  it("still lets a career saved on the offers screen by an older build carry on", () => {
    const old = clone(windows.find((g) => g.contractYears > 0) as Game);
    delete old.notes["plan"];
    const g1 = stay(old, seeded(3));
    expect(g1.phase).toBe("training");
    const g2 = chooseTraining(g1, "phys", seeded(4));
    expect(g2.phase).toBe("cards");
  });
  it("skips nothing when nobody rings: straight to the plan, then the season", () => {
    const g0 = clone(summers[0] as Game);
    g0.phase = "hub";
    g0.offers = [];
    g0.contractYears = 2;
    const g1 = openWindow(g0);
    expect(g1.phase).toBe("training");
    expect(g1.flags["preWin"]).toBeUndefined();
  });
});

describe("7. relegation is not described the same way twice", () => {
  it("uses a different line each time in one career", () => {
    expect(relLines.length).toBeGreaterThan(0);
    for (const lines of relLines) {
      const six = lines.slice(0, 6);
      const notes = six.map((x) => x.split(" | ")[0]);
      const told = six.map((x) => x.split(" | ")[1]).filter((x) => x);
      expect(new Set(notes).size).toBe(notes.length);
      expect(new Set(told).size).toBe(told.length);
    }
  });
});

describe("8. one tag for each thing a result changes", () => {
  it("adds two Confidence changes into one tag", () => {
    const out = mergeDeltas([
      { label: "Confidence", amount: "+4", good: true },
      { label: "Form", amount: "+3", good: true },
      { label: "Confidence", amount: "+5", good: true },
    ]);
    expect(out).toEqual([
      { label: "Confidence", amount: "+9", good: true },
      { label: "Form", amount: "+3", good: true },
    ]);
    expect(
      mergeDeltas([
        { label: "Confidence", amount: "+4", good: true },
        { label: "Confidence", amount: "-6", good: false },
      ]),
    ).toEqual([{ label: "Confidence", amount: "-2", good: false }]);
  });
  it("never shows two Confidence tags on one result", () => {
    expect(mids.length).toBeGreaterThan(10);
    expect(tagBad).toEqual([]);
  });
});

describe("the same rules elsewhere", () => {
  it("varies the wage line that comes with relegation too", () => {
    for (const g of ends) {
      const notes = g.history.length ? relNotes.get(g.seed) ?? [] : [];
      // A relegation while out on loan uses up a line without being listed here, so the first
      // four listed may include one repeat; the same line never comes twice running.
      expect(new Set(notes.slice(0, 4)).size).toBeGreaterThanOrEqual(Math.min(3, notes.length));
      notes.forEach((n, i) => expect(i > 0 && notes[i - 1] === n).toBe(false));
    }
  });
});
