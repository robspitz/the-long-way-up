import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BallonReveal, DreamLetterPanel, JournalView } from "@/components/game/Keepsakes";
import { Legacy, OffersScreen, ReportScreen } from "@/components/game/Screens";
import { ARC_FOLLOW } from "@/game/arcs";
import { ballonStandings, farewell, realWinner, STARS, starsIn } from "@/game/ceremony";
import { CLUBS } from "@/game/clubs";
import { getClub, getLeague, isRivalClub, money, seeded } from "@/game/core";
import { dailySpec, startDaily } from "@/game/daily";
import { dreamsFor, dreamVerdict, numbersTarget, sealedLetter } from "@/game/dream";
import {
  acceptOffer,
  ageNow,
  careerSummary,
  choose,
  currentCard,
  leaveJanuary,
  loadGame,
  next,
  shareText,
  stay,
} from "@/game/engine";
import { firstClubOf } from "@/game/history";
import {
  careerHonours,
  leagueCupFinalChance,
  leagueCupOf,
  seasonHonour,
  trophyKind,
} from "@/game/honours";
import { frontPage, journal } from "@/game/journal";
import { archetype, badges, breakthrough, clubSpells, peakOf, whatIf } from "@/game/legend";
import { offerLetter } from "@/game/letters";
import { NATIONS } from "@/game/data";
import { goalsSoFar } from "@/game/season";
import type { Game, Offer, SeasonRecord } from "@/game/types";
import oldSaves from "./fixtures/old-saves.json";
import { playCareer } from "./sim";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  window.localStorage.clear();
});

const copy = (g: Game): Game => JSON.parse(JSON.stringify(g)) as Game;

/** Plays a bot career until `want` says stop, and hands back the moment it stopped at. */
function until(want: (g: Game) => boolean, from = 1, to = 120, nation = "England"): Game {
  for (let seed = from; seed <= to; seed++) {
    let hit: Game | null = null;
    try {
      playCareer(seed, "smart", 99, undefined, "open", nation, (g) => {
        if (want(g)) {
          hit = copy(g);
          throw new Error("found");
        }
      });
    } catch (e) {
      if (!(e instanceof Error) || e.message !== "found") throw e;
    }
    if (hit) return hit;
  }
  throw new Error("nothing found");
}

/** Plays the rest of the season, always taking the first choice, with the dice given. */
function toReport(g0: Game, rng: () => number): Game {
  let g = g0;
  for (let n = 0; n < 400 && g.phase !== "report"; n++) {
    if (g.phase === "cards") g = g.outcome ? next(g, rng) : choose(g, 0, rng);
    else if (g.phase === "janNews") g = leaveJanuary(g);
    else if (g.phase === "window" && g.jan) g = stay(g, rng);
    else throw new Error(`stuck in ${g.phase}`);
  }
  return g;
}

const finished = playCareer(3, "smart", 36);
const long = playCareer(7, "smart");
const rec = (over: Partial<SeasonRecord>): SeasonRecord => ({
  season: "2030/31",
  age: 24,
  clubId: "stockport-county",
  leagueName: "Premier League",
  loan: false,
  apps: 34,
  goals: 8,
  assists: 5,
  cs: null,
  rating: 7.1,
  ovr: 80,
  finish: "Champions of the Premier League",
  trophies: [],
  ...over,
});

describe("multi-cup seasons", () => {
  it("names a Double, a Treble and a Quadruple, and leaves caps and awards out of it", () => {
    expect(seasonHonour(["Premier League title"])).toBeNull();
    expect(seasonHonour(["Premier League title", "FA Cup"])?.name).toBe("Double");
    expect(seasonHonour(["FA Cup", "League Cup"])?.name).toBe("Cup Double");
    expect(seasonHonour(["Premier League title", "FA Cup", "League Cup"])?.name).toBe("Treble");
    expect(seasonHonour(["Premier League title", "FA Cup", "Champions League"])?.name).toBe(
      "Treble",
    );
    expect(
      seasonHonour(["Premier League title", "FA Cup", "League Cup", "Champions League"])?.name,
    ).toBe("Quadruple");
    // A World Cup and a Ballon d'Or are not club trophies.
    expect(seasonHonour(["Premier League title", "World Cup", "Ballon d'Or"])).toBeNull();
    expect(trophyKind("Champions League")).toBe("euro");
    expect(trophyKind("League Cup")).toBe("lcup");
    expect(trophyKind("World Cup")).toBe("intl");
  });

  it("has a league cup only where one is played, and mostly for the big clubs", () => {
    const pl = getLeague("pl");
    expect(leagueCupOf(pl)).toBe("League Cup");
    expect(leagueCupOf(getLeague("spl"))).toBe("Scottish League Cup");
    expect(leagueCupOf(getLeague("lal"))).toBeNull();
    expect(leagueCupOf(getLeague("bun"))).toBeNull();
    expect(leagueCupFinalChance(pl, 1)).toBeGreaterThan(leagueCupFinalChance(pl, 3));
    // About one year in five for a title contender: enough for a treble to be possible.
    expect(leagueCupFinalChance(pl, 1)).toBeLessThanOrEqual(0.22);
    expect(leagueCupFinalChance(getLeague("l2"), 1)).toBeLessThan(0.01);
  });

  it("gives a league cup final its own moment, and counts the cup and the goal once", () => {
    const at = until((g) => g.phase === "cards" && !g.outcome && currentCard(g)?.id === "lcup_final");
    const card = currentCard(at);
    expect(card?.stage).toMatch(/final$/);
    const cup = leagueCupOf(getLeague(getClub(at.clubId).league === "" ? "pl" : at.clubMeta[at.clubId]?.league ?? getClub(at.clubId).league));
    expect(cup).not.toBeNull();
    const before = goalsSoFar(at);
    const won = choose(at, 0, () => 0);
    expect(won.work.lcupWon).toBe(true);
    expect(goalsSoFar(won) - before).toBeLessThanOrEqual(1);
    // He plays every week and the main cup is won as well: more than one trophy in one season.
    won.work.cupWon = true;
    const r = toReport(won, seeded(5));
    const rep = r.report;
    if (!rep) throw new Error("no report");
    if (rep.apps >= 5) {
      expect(rep.trophies.filter((t) => t === cup)).toHaveLength(1);
      expect(rep.trophies.length).toBeGreaterThanOrEqual(2);
      expect(rep.honour).toBe(seasonHonour(rep.trophies)?.name);
      expect(rep.honour).toBeDefined();
      expect(rep.finishNotes.some((n) => n.includes(`That is the ${rep.honour}`))).toBe(true);
      const last = r.history[r.history.length - 1];
      expect(last?.honour).toBe(rep.honour);
      expect(last?.trophies).toEqual(rep.trophies);
      // Every trophy is in the cabinet exactly once.
      for (const t of rep.trophies)
        expect(r.trophies.filter((x) => x.name === t && x.year === r.year + 1)).toHaveLength(1);
      expect(badges(r).some((b) => /Double|Treble|Quadruple/.test(b.name))).toBe(true);
    }
    expect(rep.finishNotes.some((n) => n.includes(`won the ${cup}`))).toBe(true);
    // The goals in the report are the goals on the games, plus the cups: nothing twice.
    expect(rep.goals).toBe(goalsSoFar(r));
  }, 120_000);

  it("a lost league cup final brings no trophy", () => {
    const at = until((g) => g.phase === "cards" && !g.outcome && currentCard(g)?.id === "lcup_final");
    const lost = choose(at, 0, () => 0.999);
    expect(lost.work.lcupWon).toBeUndefined();
    const r = toReport(lost, seeded(9));
    expect(r.report?.trophies.some((t) => trophyKind(t) === "lcup")).toBe(false);
    expect(r.report?.finishNotes.some((n) => /lost the .* final/.test(n))).toBe(true);
  }, 120_000);

  it("keeps trebles rare across simulated careers, with every honour matching its trophies", () => {
    let seasons = 0;
    let multi = 0;
    let trebles = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const g = playCareer(seed);
      seasons += g.history.length;
      for (const h of g.history) {
        const club = h.trophies.filter((t) => !["intl", "award"].includes(trophyKind(t)));
        // No trophy twice in one season.
        expect(new Set(club).size).toBe(club.length);
        const hon = seasonHonour(club);
        if (club.length >= 2) multi += 1;
        if (hon && hon.n >= 3) trebles += 1;
      }
      expect(careerHonours(g.history).length).toBeLessThanOrEqual(g.history.length);
    }
    // More than one trophy in a season does happen; three is a once-in-many-careers thing.
    expect(multi).toBeGreaterThan(0);
    expect(trebles / seasons).toBeLessThan(0.01);
  }, 240_000);
});

describe("the dream letter", () => {
  it("offers dreams that fit the position and seals a letter for the one picked", () => {
    expect(dreamsFor("ST").map((d) => d.id)).toEqual([
      "worldcup",
      "ballon",
      "european",
      "oneclub",
      "home",
      "numbers",
      "caps",
    ]);
    expect(numbersTarget("ST").of).toBe("goals");
    expect(numbersTarget("GK").of).toBe("sheets");
    expect(numbersTarget("CB").of).toBe("games");
    const p = { ...finished.player, name: "Rob Spitz", dream: "worldcup" as const };
    const letter = sealedLetter(p);
    expect(letter[0]).toBe("Dear Rob,");
    expect(letter.join(" ")).toContain("World Cup");
    expect(sealedLetter({ ...p, dream: undefined as never })).toEqual([]);
  });

  it("opens at the end with a verdict that fits the career, and is kind when it was missed", () => {
    const g = copy(finished);
    g.player.dream = "worldcup";
    g.trophies = g.trophies.filter((t) => t.name !== "World Cup");
    g.caps = 0;
    const missed = dreamVerdict(g);
    expect(missed?.grade).toBe("other");
    expect(missed?.paras.join(" ")).toContain(`${careerSummary(g).apps} games`);
    expect(missed?.paras.join(" ")).not.toMatch(/fail|waste|disappoint/i);
    g.caps = 31;
    expect(dreamVerdict(g)?.grade).toBe("nearly");
    g.trophies.push({ year: 2034, name: "World Cup" });
    expect(dreamVerdict(g)?.grade).toBe("kept");
    g.player.dream = "ballon";
    expect(dreamVerdict(g)?.grade).toBe(
      g.trophies.some((t) => t.name === "Ballon d'Or") ? "kept" : (g.flags["ballonBest"] ?? 99) <= 10 ? "nearly" : "other",
    );
    g.player.dream = "oneclub";
    g.history = g.history.map((h) => ({ ...h, clubId: "stockport-county", loan: false }));
    g.history.forEach((h) => {
      delete h.janFrom;
    });
    expect(dreamVerdict(g)?.grade).toBe(g.history.length >= 8 ? "kept" : "other");
    g.player.dream = "home";
    expect(dreamVerdict(g)?.grade).toBe(g.history.length >= 6 ? "kept" : "other");
  });

  it("is skipped without fuss for a career that never wrote one", () => {
    const g = copy(finished);
    delete g.player.dream;
    expect(dreamVerdict(g)).toBeNull();
    const { container } = render(<DreamLetterPanel g={g} />);
    expect(container.innerHTML).toBe("");
  });

  it("stays sealed on the legacy page until it is tapped", () => {
    const g = copy(finished);
    g.player.dream = "numbers";
    render(<DreamLetterPanel g={g} />);
    expect(screen.queryByTestId("dream-verdict")).toBeNull();
    fireEvent.click(screen.getByTestId("dream-sealed"));
    expect(screen.getByTestId("dream-verdict").textContent).toContain("did we do it?");
  });
});

describe("the career journal", () => {
  it("has a page for every season, newest first, with totals that match the career", () => {
    const j = journal(long);
    const s = careerSummary(long);
    expect(j.entries).toHaveLength(long.history.length);
    expect(j.entries[0]?.season).toBe(long.history[long.history.length - 1]?.season);
    expect(j.totals.apps).toBe(s.apps);
    expect(j.totals.goals).toBe(s.goals);
    expect(j.totals.assists).toBe(s.assists);
    expect(j.totals.trophies).toBe(s.trophies.length);
    expect(j.totals.earnedPartial).toBe(false);
    expect(j.totals.earned).toBe(long.history.reduce((a, h) => a + (h.wage ?? 0) * 52, 0));
    expect(j.totals.earned).toBeGreaterThan(0);
    expect(j.totals.peakValue).toBeGreaterThan(0);
    for (const e of j.entries) {
      expect(e.headline.length).toBeGreaterThan(3);
      expect(e.story.length).toBeGreaterThan(10);
      expect(e.stats).toMatch(/game/);
      expect(e.quote).toMatch(/^".+" - .+/);
      expect(e.wage).not.toBeNull();
    }
    // The same career reads the same every time it is opened.
    expect(journal(long)).toEqual(j);
    expect(j.entries.some((e) => e.choice !== null)).toBe(true);
  });

  it("works for saves from before it existed, from the history they already hold", () => {
    for (const row of oldSaves as unknown as { save: unknown }[]) {
      const g = loadGame(JSON.stringify(row.save));
      if (!g) throw new Error("old save did not load");
      const j = journal(g);
      expect(j.entries).toHaveLength(g.history.length);
      expect(j.totals.apps).toBe(g.history.reduce((a, h) => a + h.apps, 0));
      if (g.history.length) {
        expect(j.totals.earnedPartial).toBe(true);
        expect(j.entries[0]?.wage).toBeNull();
        expect(j.entries[0]?.headline.length).toBeGreaterThan(3);
      }
      render(<JournalView g={g} />);
      expect(screen.getAllByTestId("journal-totals")).not.toHaveLength(0);
      cleanup();
    }
  });

  it("shows on screen with an entry a season", () => {
    render(<JournalView g={long} />);
    expect(screen.getAllByTestId("journal-entry")).toHaveLength(long.history.length);
    const first = screen.getAllByTestId("journal-entry")[0];
    if (!first) throw new Error("no entry");
    expect(first.textContent).toContain(long.history[long.history.length - 1]?.season ?? "x");
    expect(first.textContent).toContain("Wage");
  });
});

function offer(id: string, clubId: string, kind: Offer["kind"], wage: number): Offer {
  return {
    id,
    clubId,
    kind,
    role: "Starter",
    wage,
    years: 3,
    reason: "They think you would suit the way they play.",
    stance: kind === "transfer" ? "open" : "free",
    clause: null,
    fee: kind === "transfer" ? 1_000_000 : null,
  };
}

function windowAt(): Game {
  const g = until((s) => s.phase === "window" && !s.jan && s.seasonNo >= 3 && s.contractYears >= 2, 1, 40);
  const other = CLUBS.find((c) => c.name === "Olympiacos");
  if (!other) throw new Error("fixture club missing");
  g.offers = [offer("renewal", g.clubId, "renewal", g.wage + 1000), offer("other", other.id, "transfer", g.wage * 2)];
  return g;
}

describe("sealed envelope offers", () => {
  it("arrive sealed, open into a letter with the trade-off, and keep the negotiation", () => {
    const g = windowAt();
    const onHaggle = vi.fn();
    const onAccept = vi.fn();
    render(
      <OffersScreen
        g={g}
        onAccept={onAccept}
        onStay={vi.fn()}
        onRefuse={vi.fn()}
        onHaggle={onHaggle}
        onRole={vi.fn()}
        onRetire={vi.fn()}
      />,
    );
    // Sealed: the club is on the front, the terms are not.
    expect(screen.queryByTestId("offer-details")).toBeNull();
    // The only letter on show before a tap is his own club's renewal, which is never sealed.
    expect(screen.getAllByTestId("offer-letter")).toHaveLength(1);
    expect(
      within(screen.getByTestId("renewal-section")).getByTestId("offer-letter"),
    ).toBeTruthy();
    const env = screen.getByTestId("offer-head");
    expect(env.textContent).toContain("Olympiacos");
    expect(env.textContent).toContain("Sealed offer");
    expect(env.textContent).not.toContain("/wk");
    fireEvent.click(env);
    const letter = within(screen.getByTestId("offer-details")).getByTestId("offer-letter");
    expect(letter.textContent).toContain(`Dear ${g.player.name.split(" ")[0]}`);
    expect(letter.textContent).toContain(`At ${g.age}`);
    expect(letter.textContent).toContain("They think you would suit the way they play.");
    const trade = within(letter).getByTestId("trade-off");
    expect(trade.textContent).toContain("Minutes");
    expect(trade.textContent).toContain("Money");
    expect(trade.textContent).toContain("Prestige");
    // Double the wage is more money, said so.
    expect(trade.textContent).toContain("A rise of 100%");
    // Wage and role talks still live inside the opened offer.
    fireEvent.click(within(screen.getByTestId("offer-details")).getByText(/in for more money/));
    expect(onHaggle).toHaveBeenCalledWith(expect.objectContaining({ id: "other" }), "wage");
    expect(within(screen.getByTestId("offer-details")).getByTestId("role-talks")).toBeTruthy();
    fireEvent.click(screen.getByText(/^Sign for Olympiacos/));
    expect(onAccept).toHaveBeenCalledWith(expect.objectContaining({ id: "other" }), false);
    // The renewal is never sealed: its terms are open inside the Stay card, and never a second card.
    expect(screen.queryByTestId("renewal-envelope")).toBeNull();
    const renew = screen.getByTestId("renewal-section");
    const terms = within(renew).getByTestId("new-contract").textContent ?? "";
    expect(terms).toContain("Wage / wk");
    expect(terms).toContain("Contract");
    expect(terms).toContain("Role");
    expect(within(renew).getByTestId("offer-letter").textContent).toContain("The Chairman");
    expect(within(renew).getByText("Sign new contract")).toBeTruthy();
    expect(screen.getAllByTestId("offer-head")).toHaveLength(1);
  });

  it("writes the letter from the offer itself: role, wage, fee and length", () => {
    const g = windowAt();
    const o = g.offers[1];
    if (!o) throw new Error("no offer");
    const l = offerLetter(g, { ...o, role: "Bench", wage: Math.round(g.wage / 2) });
    expect(l.trade.find((t) => t.what === "Money")?.lean).toBe("less");
    expect(l.trade.find((t) => t.what === "Minutes")?.line).toContain("bench");
    // The figures are printed once, on the terms sheet: the letter does not say them again.
    expect(l.paras.join(" ")).not.toContain("3 years");
    expect(l.paras.join(" ")).not.toContain(money(Math.round(g.wage / 2)));
    expect(l.trade.find((t) => t.what === "Money")?.line).toMatch(/A cut of \d+%/);
  });

  it("sends a late-career homecoming offer from a former club, with the armband, never from a rival", () => {
    const g = until((s) => s.phase === "window" && !s.jan && s.offers.some((o) => o.home), 1, 200);
    const o = g.offers.find((x) => x.home);
    if (!o) throw new Error("no homecoming offer");
    expect(g.age).toBeGreaterThanOrEqual(31);
    expect(o.clubId).not.toBe(g.clubId);
    expect(g.history.some((h) => h.clubId === o.clubId || h.janFrom === o.clubId)).toBe(true);
    expect(isRivalClub(g.clubId, o.clubId)).toBe(false);
    expect(o.rival).toBeUndefined();
    expect(offerLetter(g, o).paras.join(" ")).toContain("armband");
    const back = acceptOffer(g, o.id, seeded(2));
    if (back.clubId === o.clubId) {
      expect(back.notes["captain"]).toBe(o.clubId);
      expect(back.flags["homecoming"]).toBe(back.year);
      expect(badges(back).some((b) => b.id === "homecoming")).toBe(true);
    }
    expect(firstClubOf(g.history)).not.toBeNull();
  }, 240_000);
});

describe("the newspaper recap", () => {
  it("prints the season's own numbers: club, finish, age, league, stats and trophies", () => {
    const g = until((s) => s.phase === "report" && (s.report?.trophies.length ?? 0) > 0, 1, 60);
    const r = g.report;
    if (!r) throw new Error("no report");
    const p = frontPage(g, r);
    expect(p.story).toBe(r.story);
    expect(p.deck).toContain(r.finish);
    expect(p.stats).toContain(`${r.apps} game`);
    expect(p.trophies).toEqual(r.trophies);
    expect(p.quotes).toHaveLength(3);
    expect(frontPage(g, r)).toEqual(p);
    render(<ReportScreen g={g} onNext={vi.fn()} />);
    const page = screen.getByTestId("front-page");
    const surname = (g.player.name.split(" ").pop() ?? "").toUpperCase();
    expect(within(page).getByTestId("masthead").textContent?.length).toBeGreaterThan(3);
    expect(within(page).getByTestId("front-head").textContent).toContain(surname);
    expect(page.textContent).toContain(`Age ${ageNow(g)}`);
    expect(page.textContent).toContain(r.leagueName);
    expect(within(page).getByTestId("front-stats").textContent).toContain(r.rating.toFixed(2));
    for (const t of r.trophies) expect(within(page).getByTestId("front-trophies").textContent).toContain(t);
    expect(within(page).getByTestId("verdict").textContent).toBe(r.verdict);
    // One tap moves on: the Continue button is there from the start.
    expect(screen.getAllByRole("button").some((b) => /continue|next|summer/i.test(b.textContent ?? ""))).toBe(true);
  }, 120_000);
});

describe("the legacy card", () => {
  it("reads the archetype, breakthrough and peak off the record", () => {
    const g = copy(long);
    const a = archetype(g);
    expect(a.label.length).toBeGreaterThan(3);
    const bt = breakthrough(g);
    const firstBig = g.history.find((h) => h.apps >= 20);
    expect(bt?.age).toBe(firstBig?.age);
    const pk = peakOf(g);
    expect(pk?.ovr).toBe(Math.max(Math.round(g.peakOvr), ...g.history.map((h) => h.ovr)));
    expect(pk?.value).toBeGreaterThan(0);
    const spells = clubSpells(g);
    expect(spells.reduce((x, s) => x + s.apps, 0)).toBe(careerSummary(g).apps);
    expect(spells.reduce((x, s) => x + s.goals, 0)).toBe(careerSummary(g).goals);
    // One club, start to finish, is a One-Club Legend whatever else happened.
    g.history = Array.from({ length: 12 }, (_, i) => rec({ season: `${2027 + i}/${28 + i}`, age: 17 + i, ovr: 70, trophies: [] }));
    g.trophies = [];
    g.peakOvr = 74;
    expect(archetype(g).label).toBe("One-Club Legend");
    // Not a regular until 25, then a good player: a Late Bloomer.
    g.history = g.history.map((h, i) => ({ ...h, apps: i < 8 ? 6 : 34, clubId: i < 6 ? "altrincham" : "stockport-county" }));
    expect(archetype(g).label).toBe("Late Bloomer");
  });

  it("awards badges only for what the career did", () => {
    const g = copy(long);
    g.history = [
      rec({ trophies: ["Premier League title", "FA Cup", "Champions League"] }),
      rec({ season: "2031/32", age: 25, trophies: ["Premier League title", "FA Cup"] }),
    ];
    g.trophies = [
      { year: 2031, name: "Premier League title" },
      { year: 2031, name: "FA Cup" },
      { year: 2031, name: "Champions League" },
      { year: 2032, name: "Ballon d'Or" },
    ];
    g.flags = { homecoming: 2040 };
    g.caps = 0;
    g.curveballs = [];
    const names = badges(g).map((b) => b.name);
    expect(names).toContain("Ballon d'Or");
    expect(names).toContain("Treble Winner");
    expect(names).toContain("Double Winner");
    expect(names).toContain("European Champion");
    expect(names).toContain("Homecoming");
    expect(names).not.toContain("Quadruple Winner");
    expect(names).not.toContain("Globetrotter");
    expect(names).not.toContain("International");
    g.history = [rec({ trophies: [] })];
    g.trophies = [];
    g.flags = {};
    expect(badges(g)).toEqual([]);
  });

  it("remembers the biggest offer turned down, and asks what if", () => {
    const g = windowAt();
    const big = CLUBS.find((c) => c.name === "Real Madrid");
    if (!big) throw new Error("fixture club missing");
    g.offers = [offer("big", big.id, "transfer", 90_000)];
    g.passed = [];
    const stayed = stay(g, seeded(1));
    expect(stayed.passed?.[0]?.clubId).toBe(big.id);
    expect(stayed.passed?.[0]?.stayed).toBe(g.clubId);
    const wi = whatIf(stayed);
    expect(wi?.title).toBe("What if you'd joined Real Madrid?");
    expect(wi?.text).toContain(`stayed at ${getClub(g.clubId).name}`);
    // Nothing turned down, nothing to wonder about.
    expect(whatIf({ ...stayed, passed: [] })).toBeNull();
  });

  it("shows all of it on the legacy page, with four card styles and the right address", () => {
    const g = copy(long);
    const big = CLUBS.find((c) => c.name === "Real Madrid");
    g.passed = [{ year: 2031, age: 21, clubId: big?.id ?? "", stayed: g.history[3]?.clubId ?? g.clubId, wage: 90_000, role: "Rotation", gap: 9 }];
    g.player.dream = "european";
    render(<Legacy g={g} onNew={vi.fn()} onEpilogue={vi.fn()} onStory={vi.fn()} />);
    const legend = screen.getByTestId("legend");
    expect(within(legend).getByTestId("archetype").textContent).toBe(archetype(g).label);
    expect(legend.textContent).toContain("Breakthrough");
    expect(within(legend).getByTestId("legend-clubs").querySelectorAll("li")).toHaveLength(clubSpells(g).length);
    expect(within(legend).getByTestId("what-if").textContent).toContain("Real Madrid");
    const all = badges(g);
    if (all.length > 6) expect(within(legend).getByTestId("badges-more").textContent).toBe(`+${all.length - 6}`);
    const styles = within(screen.getByTestId("card-styles")).getAllByRole("button");
    expect(styles.map((b) => b.textContent)).toEqual(["Classic", "Cover", "Press", "Retro"]);
    expect(screen.getByTestId("dream-sealed")).toBeTruthy();
    expect(shareText(g)).toContain("https://longwayup.robspitz.com");
  });
});

describe("ceremonies and late-career stories", () => {
  const paris = (place: number): Game => {
    const g = copy(long);
    g.ballon = { year: 2031, place, winner: place === 1 ? "" : "Lamine Yamal", winnerClub: "Barcelona", shown: true };
    return g;
  };

  it("reads out a top ten of real names with him in his place", () => {
    const s = ballonStandings(paris(3));
    if (!s) throw new Error("no standings");
    expect(s.rows).toHaveLength(10);
    expect(s.rows[2]?.you).toBe(true);
    expect(s.rows[0]?.name).toBe("Lamine Yamal");
    expect(new Set(s.rows.map((r) => r.name)).size).toBe(10);
    const real = new Set(STARS.map(([n]) => n));
    expect(s.rows.filter((r) => !r.you).every((r) => real.has(r.name))).toBe(true);
    expect(s.quotes).toHaveLength(2);
    expect(ballonStandings(paris(3))).toEqual(s);
    // The winner's row is his own when he wins.
    expect(ballonStandings(paris(1))?.rows[0]?.you).toBe(true);
    // Outside the ten, he is not read out.
    expect(ballonStandings(paris(14))?.rows.some((r) => r.you)).toBe(false);
    // Nobody is still on the list at fifty.
    expect(starsIn(2050).length).toBeLessThan(STARS.length);
    expect(realWinner(2031, "Barcelona", 0.5)?.club).not.toBe("Barcelona");
  });

  it("counts down from ten to one, and can be skipped", () => {
    vi.useFakeTimers();
    const onDone = vi.fn();
    render(<BallonReveal g={paris(2)} onDone={onDone} />);
    expect(screen.getByTestId("ballon-count").textContent).toBe("10");
    expect(screen.queryAllByTestId("ballon-row")).toHaveLength(0);
    act(() => {
      vi.advanceTimersByTime(800);
    });
    expect(screen.getAllByTestId("ballon-row")).toHaveLength(1);
    expect(screen.getByTestId("ballon-count").textContent).toBe("9");
    expect(onDone).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText("Skip to the result"));
    expect(screen.getAllByTestId("ballon-row")).toHaveLength(10);
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("ballon-final").textContent).toContain("You finish 2nd");
    expect(screen.getByTestId("ballon-quotes").querySelectorAll("p")).toHaveLength(2);
  });

  it("keeps the shirt-number story and the farewell for careers that earned them", () => {
    expect(ARC_FOLLOW.some((d) => d.id === "heir_number")).toBe(true);
    // The bot's short careers get no send-off; a long one that chose to stop does.
    const short = playCareer(11, "smart", 30);
    if (short.history.length < 10) expect(farewell(short)).toBeNull();
    const old = playCareer(7, "smart", 38);
    const f = farewell(old);
    if (old.ending?.kind === "retired" && careerSummary(old).apps >= 250) {
      expect(f?.title).toBe("The Farewell");
      expect(f?.paras.join(" ")).toContain(getClub(old.history[old.history.length - 1]?.clubId ?? "").name);
    } else expect(f).toBeNull();
    // Not every career is asked for its number.
    let asked = 0;
    for (let seed = 20; seed < 40; seed++) if (playCareer(seed).flags["heir"] !== undefined) asked += 1;
    expect(asked).toBeLessThan(20);
  }, 240_000);
});

describe("standing rules", () => {
  it("loads every old save with the new fields filled in, and plays on", () => {
    for (const row of oldSaves as unknown as { save: unknown }[]) {
      const g = loadGame(JSON.stringify(row.save));
      if (!g) throw new Error("old save did not load");
      expect(g.passed).toEqual([]);
      expect(g.player.dream).toBeUndefined();
      expect(dreamVerdict(g)).toBeNull();
      expect(whatIf(g)).toBeNull();
      expect(() => archetype(g)).not.toThrow();
      expect(() => badges(g)).not.toThrow();
      if (g.phase === "cards" && currentCard(g)) {
        const rng = seeded(3);
        const on = g.outcome ? next(g, rng) : choose(g, 0, rng);
        expect(on.player.name).toBe(g.player.name);
      }
    }
  });

  it("leaves the Daily Challenge start exactly as it was: same day, same career, no letter", () => {
    const a = startDaily("Rob Spitz", "2027-01-01", true);
    const b = startDaily("Rob Spitz", "2027-01-01", true);
    // Offer ids carry a running number; everything else about the start is identical.
    const bare = (g: Game) => ({ ...g, offers: g.offers.map((o) => ({ ...o, id: "" })) });
    expect(bare(a)).toEqual(bare(b));
    expect(a.offers.map((o) => o.clubId)).toEqual(b.offers.map((o) => o.clubId));
    expect(a.daily).toEqual({ day: "2027-01-01", scored: true });
    expect(a.player.dream).toBeUndefined();
    expect(a.player.name).toBe("Rob Spitz");
    expect(dailySpec("2027-01-01")).toEqual(dailySpec("2027-01-01"));
  });

  it("still has 196 nations and no Palestine", () => {
    expect(NATIONS).toHaveLength(196);
    expect(NATIONS.some((n) => /palestin/i.test(n.name))).toBe(false);
  });
});
