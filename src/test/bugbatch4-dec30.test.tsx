import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Game as GameShell } from "@/components/game/Game";
import { capFirst, clubInfo, getClub, seeded } from "@/game/core";
import { BIG_GK } from "@/game/bigmatch";
import {
  SAVE_KEY,
  choose,
  chooseTraining,
  currentCard,
  fairBids,
  famousMoments,
  legacyTitle,
  lifeMoments,
  loadGame,
  next,
  planCost,
  stay,
  trainingOutlook,
} from "@/game/engine";
import { TRAINING } from "@/game/data";
import { finalClubOf, firstClubOf, historyLines, seasonsAt } from "@/game/history";
import { setManager } from "@/game/people";
import { isSummerLeague, scoreIn, sheetsSoFar } from "@/game/season";
import type { Game, Offer, SeasonRecord } from "@/game/types";
import { playCareer } from "./sim";

const clone = (g: Game): Game => JSON.parse(JSON.stringify(g)) as Game;
const lastName = (n: string) => n.trim().split(" ").pop() ?? n;

/** What a set of simulated careers showed, gathered once for the tests below. */
const statBad: string[] = [];
const bidBad: string[] = [];
const mgrBad: string[] = [];
const calBad: string[] = [];
const semis: Game[] = [];
const mids: Game[] = [];
const summers: Game[] = [];
const ends: Game[] = [];
let seasons = 0;
let lateShare = 0;
let lateN = 0;
let sackings = 0;
let blockedSeen = 0;
let lossesWatched = 0;
let cupTies = 0;
const cupBad: string[] = [];

/** The months a season record covers, counted from January of year 0. */
function span(g: Game, r: SeasonRecord): [number, number] {
  const y = parseInt(r.season, 10);
  const summer = isSummerLeague(clubInfo(g.clubMeta, r.clubId).league);
  if (!summer) return [y * 12 + 7, (y + 1) * 12 + 4];
  return [y * 12 + (r.months ? 7 : 2), y * 12 + 11];
}

for (let s = 1; s <= 16; s++) {
  let seen: { mine: number; app: boolean | undefined; gf: number; ga: number }[] = [];
  let year = -1;
  let sheets = 0;
  let mgr = "";
  let club = "";
  let played = "";
  const gone: string[] = [];
  const end = playCareer(
    s * 17 + 5,
    s % 4 === 0 ? "low" : "smart",
    99,
    undefined,
    "open",
    s % 5 === 0 ? "Brazil" : s % 7 === 0 ? "South Korea" : undefined,
    (g) => {
      // A manager who has gone never walks back in at the same club, under any name.
      if (g.clubId !== club) {
        club = g.clubId;
        gone.length = 0;
      } else if (g.manager && mgr && g.manager !== mgr) {
        sackings++;
        if (lastName(g.manager) === lastName(mgr))
          mgrBad.push(`${s}/${g.year}: ${mgr} was replaced by ${g.manager}`);
        if (gone.includes(g.manager)) mgrBad.push(`${s}/${g.year}: ${g.manager} came back`);
        gone.push(mgr);
      }
      mgr = g.manager;
      // A bid smaller than one the club called derisory is never one he can simply accept.
      if (g.phase === "window") {
        const bids = g.offers.filter((o) => o.kind === "transfer" && o.fee !== null);
        const no = Math.max(0, ...bids.filter((o) => o.stance === "blocked").map((o) => o.fee ?? 0));
        if (no > 0) blockedSeen++;
        for (const o of bids)
          if (o.stance === "open" && (o.fee ?? 0) <= no)
            bidBad.push(`${s}/${g.year}: ${o.fee} open after ${no} was refused`);
        if (!g.jan && summers.length < 8 && g.seasonNo > 1 && g.clubId) summers.push(clone(g));
      }
      // A cup tie's strip ends on the score its words gave it, at full time.
      const tie = currentCard(g);
      if (g.phase === "cards" && g.outcome && tie?.kind === "moment" && tie.opp && tie.fix === undefined && !tie.act) {
        cupTies++;
        if (!tie.ft) cupBad.push(`${s}/${g.year} ${tie.id}: the strip still shows a minute`);
        const sc = scoreIn(g.outcome.text);
        if (sc && tie.ft === "Full time" && Math.max(...sc) !== Math.max(...(tie.score ?? [0, 0])))
          cupBad.push(`${s}/${g.year} ${tie.id}: words say ${sc.join("-")}, strip ${tie.score?.join("-")}`);
      }
      if (g.phase === "cards" && g.cardMode === "season" && g.fixtures.length) {
        // A new season, or a new club half-way through one, is a new set of games.
        if (g.year !== year || g.clubId !== played) {
          year = g.year;
          played = g.clubId;
          seen = [];
          sheets = 0;
        }
        // A game, once played, is settled: his goals in it, whether he played, and the score.
        g.fixtures.forEach((m, i) => {
          if (!m.done) return;
          const was = seen[i];
          if (m.app === undefined) statBad.push(`${s}/${g.year}: game ${i + 1} played but not settled`);
          if (was && (was.mine !== m.mine || was.app !== m.app || was.gf !== m.gf || was.ga !== m.ga))
            statBad.push(`${s}/${g.year}: game ${i + 1} changed after it was played`);
          if (!was && m.ga > 0) lossesWatched++;
          seen[i] = { mine: m.mine, app: m.app, gf: m.gf, ga: m.ga };
        });
        // Clean sheets only ever go up, and only by games that ended with nothing conceded.
        const now = sheetsSoFar(g);
        if (g.flags["janMove"] !== g.year || now >= sheets) {
          if (now < sheets) statBad.push(`${s}/${g.year}: clean sheets fell from ${sheets} to ${now}`);
          sheets = now;
        }
        if (currentCard(g)?.id === "po_semi" && !g.outcome && semis.length < 6) semis.push(clone(g));
        if (mids.length < 6 && g.fixtures.filter((m) => m.done).length > 12 && !g.outcome)
          mids.push(clone(g));
      }
      if (g.phase === "report" && g.report && year === g.year) {
        const r = g.report;
        year = -1;
        seasons++;
        seen.forEach((was, i) => {
          const m = r.matches[i];
          if (was && m && (m.mine !== was.mine || m.app !== was.app || m.ga !== was.ga))
            statBad.push(`${s}/${r.season}: game ${i + 1} is different on the season page`);
        });
        const played = r.matches.filter((m) => m.app);
        const kept = played.filter((m) => m.ga === 0).length;
        const carried = g.flags["janMove"] === g.year ? (g.flags["janCs"] ?? 0) : 0;
        const want = Math.min(r.apps, kept + carried + (g.flags["offCs"] ?? 0));
        if (r.cs !== null && r.cs !== want)
          statBad.push(`${s}/${r.season}: ${r.cs} clean sheets on the report, ${want} in the games`);
        if (g.player.position !== "GK") {
          const sum = r.matches.reduce((a, m) => a + m.mine, 0) + (r.janGoals ?? 0) + (r.offGoals ?? 0);
          if (sum !== r.goals) statBad.push(`${s}/${r.season}: games add to ${sum}, report says ${r.goals}`);
          const league = r.matches.reduce((a, m) => a + m.mine, 0);
          if (league >= 8) {
            lateN++;
            lateShare += r.matches.slice(-4).reduce((a, m) => a + m.mine, 0) / league;
          }
        }
        // He never scores in a game he did not play in.
        if (r.matches.some((m) => m.mine > 0 && !m.app))
          statBad.push(`${s}/${r.season}: a goal in a game he did not play`);
      }
    },
  );
  // No two seasons of one career cover the same months.
  end.history.forEach((r, i) => {
    const nx = end.history[i + 1];
    if (nx && span(end, nx)[0] <= span(end, r)[1])
      calBad.push(`${s}: ${r.season} and ${nx.season} overlap`);
    if (
      r.janFrom &&
      isSummerLeague(clubInfo(end.clubMeta, r.janFrom).league) !==
        isSummerLeague(clubInfo(end.clubMeta, r.clubId).league)
    )
      calBad.push(`${s}: ${r.season} was split across two calendars`);
  });
  ends.push(end);
}

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe("1. challenges and seed codes warn before replacing a career", () => {
  it("asks first, keeps the career on backing out, and only then opens the questions", () => {
    const live = mids[0] as Game;
    expect(live).toBeDefined();
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(live));
    render(<GameShell />);
    fireEvent.click(screen.getByRole("button", { name: "Challenges and seed codes" }));
    fireEvent.click(screen.getByRole("button", { name: /Edgeley To Everything/ }));
    expect(screen.getByTestId("finish-warning")).toHaveTextContent(/still going/);
    expect(screen.getByTestId("finish-warning")).toHaveTextContent(/scrapbook/);
    fireEvent.click(screen.getByTestId("finish-keep"));
    expect(screen.queryByTestId("finish-warning")).not.toBeInTheDocument();
    // A seed code is asked about in the same way.
    fireEvent.change(screen.getByLabelText("Seed code"), { target: { value: "LWU-00ABCD" } });
    fireEvent.click(screen.getByRole("button", { name: "Play this code" }));
    expect(screen.getByTestId("finish-warning")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("finish-new"));
    expect(screen.getByTestId("keeping-note")).toBeInTheDocument();
    const kept = loadGame(window.localStorage.getItem(SAVE_KEY));
    expect(kept?.player.name).toBe(live.player.name);
    expect(kept?.history.length).toBe(live.history.length);
  });

  it("goes straight to the questions when there is no career to lose", () => {
    render(<GameShell />);
    fireEvent.click(screen.getByRole("button", { name: "Challenges and seed codes" }));
    fireEvent.click(screen.getByRole("button", { name: /Edgeley To Everything/ }));
    expect(screen.queryByTestId("finish-warning")).not.toBeInTheDocument();
  });
});

describe("2. goals and clean sheets are read off the games, at once", () => {
  it("never changes a game after it is played, and the season page adds up to the games", () => {
    expect(seasons).toBeGreaterThan(100);
    expect(lossesWatched).toBeGreaterThan(100);
    expect(statBad).toEqual([]);
  });

  it("spreads a scorer's goals through the season instead of piling them into the last games", () => {
    expect(lateN).toBeGreaterThan(5);
    // Four games of a season of thirty-odd: a fair share is about an eighth.
    expect(lateShare / lateN).toBeLessThan(0.3);
  });

  it("gives a keeper no clean sheet for a game he lost 1-0", () => {
    const g = clone(mids[0] as Game);
    const before = sheetsSoFar(g);
    const m = g.fixtures.find((x) => !x.done);
    expect(m).toBeDefined();
    if (!m) return;
    Object.assign(m, { done: true, app: true, gf: 0, ga: 1 });
    expect(sheetsSoFar(g)).toBe(before);
    Object.assign(m, { ga: 0 });
    expect(sheetsSoFar(g)).toBe(before + 1);
  });

  it("settles the games of a season saved by an older build without moving a goal", () => {
    const old = clone(mids[1] as Game);
    const goals = old.fixtures.map((m) => m.mine);
    for (const m of old.fixtures) delete m.app;
    delete old.flags["offCs"];
    const g = loadGame(JSON.stringify(old)) as Game;
    expect(g.fixtures.filter((m) => m.done).every((m) => typeof m.app === "boolean")).toBe(true);
    expect(g.fixtures.map((m) => m.mine)).toEqual(goals);
  });
});

describe("3. a club never accepts less than it refused", () => {
  const bid = (id: string, fee: number, stance: Offer["stance"]): Offer => ({
    id,
    clubId: "afc-fylde",
    kind: "transfer",
    role: "Starter",
    wage: 2000,
    years: 2,
    reason: "",
    stance,
    clause: null,
    fee,
  });
  it("turns down a lower bid in the same window as a higher one called derisory", () => {
    const g = clone(summers[0] as Game);
    const out = fairBids(g, [bid("a", 865000, "blocked"), bid("b", 785000, "open"), bid("c", 990000, "open")]);
    expect(out.find((o) => o.id === "b")?.stance).toBe("blocked");
    expect(out.find((o) => o.id === "c")?.stance).toBe("open");
  });
  it("makes a bidder come back with more before the club gives way in mid-season", () => {
    const g = clone(summers[0] as Game);
    fairBids(g, [bid("a", 865000, "blocked")]);
    const [jan] = fairBids(g, [bid("b", 785000, "blocked")], true);
    expect(jan?.fee ?? 0).toBeGreaterThan(865000);
  });
  it("holds in every window of the simulated careers", () => {
    expect(blockedSeen).toBeGreaterThan(0);
    expect(bidBad).toEqual([]);
  });
});

describe("4. a sacked manager is replaced by somebody else", () => {
  it("never appoints the man who has just gone, at a club with a real manager or without", () => {
    for (const clubId of ["manchester-united", "afc-fylde"]) {
      const g = clone(summers[0] as Game);
      g.clubId = clubId;
      delete g.notes["gaffers"];
      const rng = seeded(11);
      setManager(g, rng, g.year);
      const names = [g.manager];
      for (let i = 0; i < 6; i++) {
        const old = g.manager;
        setManager(g, rng, g.year, true);
        expect(g.manager).not.toBe(old);
        expect(lastName(g.manager)).not.toBe(lastName(old));
        expect(names).not.toContain(g.manager);
        expect(g.people.manager.name).toBe(g.manager);
        names.push(g.manager);
      }
    }
  });
  it("holds across the simulated careers", () => {
    expect(sackings).toBeGreaterThan(10);
    expect(mgrBad).toEqual([]);
  });
});

describe("5. the play-offs: score strip, final and season page", () => {
  const win = () => 0;
  const lose = () => 0.9999;
  it("shows the semi-final's real score and full time once it is settled", () => {
    expect(semis.length).toBeGreaterThan(0);
    for (const s0 of semis) {
      const g = choose(s0, 0, win);
      const card = currentCard(g);
      expect(card?.ft).toBe("Full time");
      // Whichever way the semi-final is told this time, the strip is the score the words give.
      const told = (t: string) => /(\d)-(\d)/.exec(t)?.slice(1, 3).map(Number) ?? [];
      const ch0 = currentCard(s0)?.choices[0];
      const w = told(ch0?.win.text ?? "");
      expect(card?.score).toEqual([Math.max(...w), Math.min(...w)]);
      expect(g.notes["poSemi"]).toMatch(/^beat .+ \d-\d on aggregate$/);
      expect(ch0?.win.text).toContain(g.notes["poSemi"]?.match(/\d-\d on aggregate/)?.[0]);
      const l = choose(s0, 0, lose);
      const x = told(ch0?.lose?.text ?? "");
      expect(currentCard(l)?.score).toEqual([Math.min(...x), Math.max(...x)]);
      expect(l.notes["poSemi"]).toMatch(/^lost \d-\d on aggregate to /);
      expect(ch0?.lose?.text).toContain(l.notes["poSemi"]?.match(/\d-\d on aggregate/)?.[0]);
    }
  });

  it("plays the final to a finish and writes semi-final, final and promotion on the season page", () => {
    for (const s0 of semis) {
      let g = next(choose(s0, 0, win), win);
      const first = currentCard(g);
      expect(first?.act?.id).toBe("bm_playoff");
      // Only the final for a place in the top division is 'the richest game in football'.
      const up = clubInfo(g.clubMeta, g.clubId).league.up;
      if (up !== "pl") expect(first?.body).not.toMatch(/They call it the richest game/);
      expect(first?.body).not.toMatch(/\{poRich\}/);
      let guard = 0;
      while (g.phase === "cards" && currentCard(g)?.act?.id === "bm_playoff" && guard++ < 6) {
        g = choose(g, 0, win);
        const c = currentCard(g);
        if (c?.act && c.act.n === c.act.of) {
          expect(c.ft).toBe("Full time");
          expect((c.score?.[0] ?? 0) > (c.score?.[1] ?? 0)).toBe(true);
        }
        g = next(g, win);
      }
      while (g.phase !== "report" && guard++ < 40) g = g.outcome ? next(g, win) : choose(g, 0, win);
      const r = g.report;
      expect(r).not.toBeNull();
      expect(r?.finish).toMatch(/promoted through the play-offs/);
      const note = r?.finishNotes.join(" ") ?? "";
      expect(note).toMatch(/Semi-final: beat /);
      expect(note).toMatch(/Final: beat /);
      expect(g.history[g.history.length - 1]?.finish).toMatch(/promoted through the play-offs/);
    }
  });

  it("ends a cup tie's score strip on the score the words gave it", () => {
    expect(cupTies).toBeGreaterThan(5);
    expect(cupBad).toEqual([]);
  });

  it("says how a lost final was lost", () => {
    const s0 = semis[0] as Game;
    let g = next(choose(s0, 0, win), win);
    let guard = 0;
    while (g.phase === "cards" && currentCard(g)?.act?.id === "bm_playoff" && guard++ < 6) {
      g = choose(g, 0, lose);
      const c = currentCard(g);
      if (c?.act && c.act.n === c.act.of) expect(c.ft).toBe("Full time");
      g = next(g, lose);
    }
    while (g.phase !== "report" && guard++ < 40) g = g.outcome ? next(g, lose) : choose(g, 0, lose);
    expect(g.report?.finishNotes.join(" ")).toMatch(/Final: lost \d-\d to /);
    expect(g.report?.finish).not.toMatch(/promoted/);
  });

  it("gives a goalkeeper a keeper's choices in the final", () => {
    for (const id of ["bm_playoff_1", "bm_playoff_2", "bm_playoff_3"]) {
      const told = BIG_GK[id];
      expect(told?.choices?.length).toBeGreaterThan(1);
      for (const ch of told?.choices ?? []) {
        const words = `${ch.label} ${ch.win[0]} ${ch.lose?.[0] ?? ""}`;
        expect(words).not.toMatch(/tackle|Demand the ball|fifty-fifty|your legs find out/i);
      }
    }
    const s0 = clone(semis[0] as Game);
    s0.player.position = "GK";
    const g = next(choose(s0, 0, win), win);
    const labels = (currentCard(g)?.choices ?? []).map((c) => c.label).join(" ");
    // Keeper versions cover gloves, walls and kicks as well as the original cross/hands story.
    const c = currentCard(g);
    if (c?.v) expect(c.v).toMatch(/^gk_/);
    else expect(labels).toMatch(/cross|hands/);
    expect(`${c?.body} ${labels}`).toMatch(/cross|hands|gloves|goal kick|wall/);
    expect(labels).not.toMatch(/tackle/);
  });
});

describe("6. the phone's Back button stays in the game", () => {
  it("goes back to the front screen with the career still saved", async () => {
    const live = mids[0] as Game;
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(live));
    render(<GameShell />);
    const before = window.history.length;
    fireEvent.click(screen.getByRole("button", { name: "Continue career" }));
    await screen.findByRole("button", { name: "Scrapbook" });
    expect(screen.queryByRole("button", { name: "Continue career" })).not.toBeInTheDocument();
    // An entry is held so that Back has somewhere to go that is still this page.
    expect(window.history.length).toBe(before + 1);
    expect((window.history.state as { lwu?: number } | null)?.lwu).toBeTruthy();
    fireEvent(window, new PopStateEvent("popstate"));
    expect(await screen.findByRole("button", { name: "Continue career" })).toBeInTheDocument();
    const kept = loadGame(window.localStorage.getItem(SAVE_KEY));
    expect(kept?.seasonNo).toBe(live.seasonNo);
    expect(kept?.cardIndex).toBe(live.cardIndex);
  });

  it("closes the scrapbook first and stays in the career", async () => {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(mids[0]));
    render(<GameShell />);
    fireEvent.click(screen.getByRole("button", { name: "Continue career" }));
    await screen.findByRole("button", { name: "Scrapbook" });
    fireEvent.click(screen.getByRole("button", { name: "Scrapbook" }));
    expect(screen.getByRole("button", { name: "Scrapbook" })).toHaveAttribute("aria-pressed", "true");
    fireEvent(window, new PopStateEvent("popstate"));
    expect(await screen.findByRole("button", { name: "Scrapbook" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(screen.queryByRole("button", { name: "Continue career" })).not.toBeInTheDocument();
  });
});

describe("7. no two seasons in the same months", () => {
  it("holds across the simulated careers, split seasons included", () => {
    expect(calBad).toEqual([]);
  });

  it("joins a spring-to-winter league at its mid-season window after a season that ran to May", () => {
    const base = summers.find(
      (g) => g.flags["preWin"] === undefined && !isSummerLeague(clubInfo(g.clubMeta, g.clubId).league),
    );
    expect(base).toBeDefined();
    if (!base) return;
    let g = clone(base);
    g.notes["plan"] = g.notes["plan"] ?? "rest";
    // Signed for a Chinese club over the summer.
    g.clubId = "shanghai-port";
    g.parentClubId = null;
    g.offers = [];
    g = stay(g, seeded(5));
    let guard = 0;
    while (g.phase === "training" && guard++ < 3) g = chooseTraining(g, "rest", seeded(6));
    expect(g.flags["late"]).toBe(g.year);
    const from = g.flags["janK"] ?? 0;
    expect(from).toBeGreaterThan(5);
    // The games his new club played before he arrived are not his.
    expect(g.fixtures.slice(0, from).every((m) => m.done && m.app === false && m.mine === 0)).toBe(true);
    const rng = seeded(9);
    while (g.phase !== "report" && guard++ < 200)
      g = g.phase === "janNews" || g.phase === "window" ? stay(g, rng) : g.outcome ? next(g, rng) : choose(g, 0, rng);
    const rec = g.history[g.history.length - 1] as SeasonRecord;
    expect(rec.months).toBe("Aug–Dec");
    expect(historyLines(rec)[0]?.months).toBe("Aug–Dec");
    const prev = g.history[g.history.length - 2] as SeasonRecord;
    expect(span(g, rec)[0]).toBeGreaterThan(span(g, prev)[1]);
  });
});

describe("smaller slips", () => {
  it("names the club where the career began, and the one it ended at", () => {
    const rec = (over: Partial<SeasonRecord>): SeasonRecord =>
      ({ ...(ends[0]?.history[0] as SeasonRecord), ...over }) as SeasonRecord;
    const h = [
      rec({ clubId: "afc-fylde", janFrom: "stockport-county", loan: false, janLoan: false }),
      rec({ clubId: "afc-fylde", loan: false }),
      rec({ clubId: "altrincham", loan: false }),
    ].map((r, i) => {
      if (i > 0) delete r.janFrom;
      return r;
    });
    expect(firstClubOf(h)).toBe("stockport-county");
    expect(seasonsAt(h, "stockport-county")).toBe(1);
    expect(seasonsAt(h, "afc-fylde")).toBe(2);
    expect(finalClubOf(h)).toBe("altrincham");
    // A first season out on loan began at the club that owned him.
    const loaned = [rec({ clubId: "altrincham", loan: true }), rec({ clubId: "stockport-county", loan: false })];
    for (const r of loaned) delete r.janFrom;
    expect(firstClubOf(loaned)).toBe("stockport-county");
  });

  it("does not hand 'Never Left' to a career of two seasons", () => {
    const full = playCareer(15, "smart", 99, undefined, "northwest");
    expect(full.history.length).toBeGreaterThan(8);
    // Retired at eighteen, after two quiet seasons.
    const short = clone(full);
    short.history = short.history.slice(0, 2).map((r) => ({ ...r, trophies: [] }));
    short.trophies = [];
    short.peakOvr = 60;
    short.maxFans = 40;
    short.meters.fans = 40;
    short.memories = [];
    expect(legacyTitle(short).title).not.toBe("Never Left");
    expect(legacyTitle(short).title).toBe("Brief Encounter");
  });

  it("says 'second summer running' only when last summer was spent on the same work", () => {
    const g = clone(summers[0] as Game);
    const phys = TRAINING.findIndex((t) => t.id === "sprint");
    const rest = TRAINING.findIndex((t) => t.cat === null);
    g.flags["trainCat"] = 2;
    g.flags["trainRun"] = 1;
    g.flags["trained"] = phys + 1;
    expect(trainingOutlook(g, "sprint").note).toMatch(/^Second summer running/);
    g.flags["trained"] = rest + 1;
    const note = trainingOutlook(g, "sprint").note ?? "";
    expect(note).not.toMatch(/running/);
    expect(note).toMatch(/summer before last/);
  });

  it("puts the sprint coach's price on the option", () => {
    const g = clone(summers[0] as Game);
    expect(planCost(g, "sprint")).toBeGreaterThan(0);
    expect(planCost(g, "rest")).toBe(0);
  });

  it("starts scrapbook and social lines with a capital", () => {
    expect(capFirst("the play-off final, and going up through it")).toBe(
      "The play-off final, and going up through it",
    );
    expect(capFirst("'a photo of a medal'")).toBe("'A photo of a medal'");
    let n = 0;
    for (const g of ends)
      for (const line of [...famousMoments(g), ...lifeMoments(g)]) {
        n++;
        expect(line.charAt(0)).not.toMatch(/[a-z]/);
      }
    expect(n).toBeGreaterThan(10);
  });

  it("keeps the front screen as it was", () => {
    render(<GameShell />);
    const badges = screen.getByTestId("front-badges").innerHTML;
    expect(badges).not.toMatch(/celtic|liverpool/i);
    expect(getClub("stockport-county").name).toBe("Stockport County");
  });
});
