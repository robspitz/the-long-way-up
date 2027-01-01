import { readFileSync, readdirSync } from "node:fs";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { JournalView, SealedEnvelope, TermsLetter, initialsOf, paperOf } from "@/components/game/Keepsakes";
import { OPEN_MS, UNFOLD_MS } from "@/components/game/motion";
import { OffersScreen, ReportScreen, TrainingScreen } from "@/components/game/Screens";
import { StickerCard } from "@/components/game/Scrapbook";
import { careerCode, readCareerCode } from "@/game/backup";
import { articles, money, seeded } from "@/game/core";
import { dailyParts, dailyScore } from "@/game/daily";
import { implausible, scoreFromParts, type DailyParts } from "@/game/dailyDay";
import { dreamSummerLine } from "@/game/dream";
import {
  ageNow,
  careerSummary,
  chooseTraining,
  contractLeft,
  CROWD_SWING,
  currentCard,
  focusOptions,
  seasonHalf,
} from "@/game/engine";
import { drivesHimself, holyMonth } from "@/game/home";
import { frontPage, journal } from "@/game/journal";
import { offerLetter } from "@/game/letters";
import { parentWords } from "@/game/people";
import { album } from "@/game/stickers";
import type { Game } from "@/game/types";
import { playCareer } from "./sim";

afterEach(() => cleanup());

class Found extends Error {
  constructor(readonly g: Game) {
    super("found");
  }
}
function until(ok: (g: Game) => boolean, from = 1, to = 60): Game {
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

/** One pass over bot careers, shared by the tests that read what a career is shown. */
interface Seen {
  seasons: number;
  moved: number;
  bigGoal: number[];
  morale: number[];
  singles: string[];
  drives: string[];
  wrongParent: string[];
  seasonal: string[];
  hidden: string[];
  opinion: string[];
  unfilled: string[];
  badArticle: string[];
  outOfSwing: number;
  loyalty: string[];
  parts: DailyParts[];
  scores: [number, number][];
}
let cache: Seen | null = null;
const DRIVE = /\b[Yy]ou (drive|drove|are driving)\b|\bthen drive\b|drive (home|back|over|up)\b|driving home|your car\b/;
const BARS = ["Morale", "Fitness", "Manager Trust", "Fan Love", "Media", "Confidence", "Form"];
function seen(): Seen {
  if (cache) return cache;
  const s: Seen = {
    seasons: 0, moved: 0, bigGoal: [], morale: [], singles: [], drives: [], wrongParent: [], seasonal: [],
    hidden: [], opinion: [], unfilled: [], badArticle: [], outOfSwing: 0, loyalty: [], parts: [], scores: [],
  };
  for (let seed = 1; seed <= 36; seed++) {
    let prev: Game | null = null;
    const end = playCareer(seed, "smart", 99, undefined, seed % 6 === 0 ? "northwest" : "open", undefined, (g) => {
      const mum = g.people.family.parent !== "your dad";
      const texts: string[] = [];
      const c = g.phase === "cards" ? currentCard(g) : null;
      if (c && !g.outcome) {
        if (c.choices.length < 2) s.singles.push(c.id);
        texts.push(`${c.title} ${c.body} ${c.choices.map((x) => x.label).join(" ")}`);
        if (/Christmas|Boxing Day|Twenty-Fifth/.test(`${c.title} ${c.body}`) && c.stage.startsWith("Home ·") && !c.stage.includes("December"))
          s.seasonal.push(`${c.stage}: ${c.title}`);
      }
      if (c && g.outcome) {
        texts.push(g.outcome.text);
        // The bars on the result are the bars' own movement, nothing more and nothing less.
        if (prev && !prev.outcome && prev.cardIndex === g.cardIndex && prev.seasonNo === g.seasonNo && prev.phase === "cards") {
          const was: Record<string, number> = {
            Morale: prev.meters.morale, Fitness: prev.meters.fitness, "Manager Trust": prev.meters.trust,
            "Fan Love": prev.meters.fans, Media: prev.meters.media, Confidence: prev.meters.confidence, Form: prev.form,
          };
          const now: Record<string, number> = {
            Morale: g.meters.morale, Fitness: g.meters.fitness, "Manager Trust": g.meters.trust,
            "Fan Love": g.meters.fans, Media: g.meters.media, Confidence: g.meters.confidence, Form: g.form,
          };
          for (const k of BARS) {
            const d = Math.round(now[k] ?? 0) - Math.round(was[k] ?? 0);
            const shown = g.outcome.deltas.filter((x) => x.label === k);
            const said = shown.reduce((a, x) => a + Number(x.amount), 0);
            if (shown.length > 1 || said !== d) s.hidden.push(`${c.id} ${k}: moved ${d}, shown ${said}`);
          }
        }
      }
      if (g.phase === "report" && g.report && prev?.phase !== "report") {
        s.seasons++;
        const mv = g.flags["fanMoved"] ?? 0;
        if (mv !== 0) s.moved++;
        if (Math.abs(mv) > CROWD_SWING) s.outOfSwing++;
        if (g.player.position !== "GK" && g.report.goals >= 20 && g.report.apps >= 25) s.bigGoal.push(mv);
        s.morale.push(g.meters.morale);
        texts.push(g.report.story);
        if (/started asking his opinion/.test(g.report.story) && g.meters.trust < 50) s.opinion.push(`trust ${g.meters.trust}`);
      }
      if ((g.phase === "window" || g.phase === "firstOffers") && prev?.phase !== g.phase) {
        texts.push(g.news.join(" "));
        for (const o of g.offers) texts.push(JSON.stringify(offerLetter(g, o).paras));
        const ren = g.offers.find((o) => o.kind === "renewal");
        const best = g.offers.filter((o) => o.kind === "transfer" || o.kind === "free").sort((a, b) => b.wage - a.wage)[0];
        // Staying is never a small fraction of what the best outside offer pays, unless the club cannot afford it.
        if (ren && best && !g.parentClubId && ren.wage < best.wage * 0.5 && ren.wage <= g.wage) s.loyalty.push(`${ren.wage} v ${best.wage}`);
      }
      for (const t of texts) {
        if (/\{\w+\}/.test(t)) s.unfilled.push(t.match(/.{0,40}\{\w+\}/)?.[0] ?? t);
        if (mum && /\b[Yy]our (dad|father)\b/.test(t)) s.wrongParent.push(t.match(/.{0,60}\b[Yy]our (dad|father)\b/)?.[0] ?? t);
        if (!mum && /\b[Yy]our (mum|mother)\b/.test(t) && !/song|verse|something about your mother/.test(t))
          s.wrongParent.push(t.match(/.{0,60}\b[Yy]our (mum|mother)\b/)?.[0] ?? t);
        if (g.age < 17 && DRIVE.test(t)) s.drives.push(t.match(new RegExp(`.{0,60}(${DRIVE.source})`))?.[0] ?? t);
        const art = t.match(/\ba [AEIO][a-z]\w+|\ban [BCDFGJKLMNPQRSTVWZ][a-z]\w+/g);
        if (art) s.badArticle.push(...art.filter((a) => !/^a (One|Euro)/.test(a)));
      }
      prev = g;
    });
    s.parts.push(dailyParts(end));
    s.scores.push([dailyScore(end), scoreFromParts(dailyParts(end))]);
  }
  cache = s;
  return s;
}

describe("Fan Love and the meters", () => {
  it("counts ordinary games: Fan Love moves in most seasons, and stays inside the season's limit", () => {
    const s = seen();
    expect(s.seasons).toBeGreaterThan(300);
    expect(s.moved / s.seasons).toBeGreaterThan(0.5);
    expect(s.outOfSwing).toBe(0);
  }, 600_000);
  it("a twenty-goal season is felt by the supporters", () => {
    const s = seen();
    expect(s.bigGoal.length).toBeGreaterThan(5);
    const mean = s.bigGoal.reduce((a, b) => a + b, 0) / s.bigGoal.length;
    expect(mean).toBeGreaterThanOrEqual(5);
    expect(Math.min(...s.bigGoal)).toBeGreaterThanOrEqual(-2);
  });
  it("Morale is no longer parked in the high eighties", () => {
    const s = seen();
    const mean = s.morale.reduce((a, b) => a + b, 0) / s.morale.length;
    expect(mean).toBeLessThan(79);
    expect(mean).toBeGreaterThan(55);
    expect(s.morale.filter((m) => m >= 85).length / s.morale.length).toBeLessThan(0.3);
  });
  it("shows every change a choice made, and nothing that did not happen", () => {
    expect(seen().hidden.slice(0, 5)).toEqual([]);
  });
});

describe("story consistency", () => {
  it("never mentions a parent the player has not got", () => {
    expect(seen().wrongParent.slice(0, 5)).toEqual([]);
  });
  it("keeps hard-coded mums and dads out of the stories altogether", () => {
    const dirs = ["src/game", "src/game/more"];
    const bad: string[] = [];
    for (const d of dirs)
      for (const f of readdirSync(d).filter((x) => x.endsWith(".ts"))) {
        const lines = readFileSync(`${d}/${f}`, "utf8").split("\n");
        lines.forEach((line, i) => {
          if (/\b[Yy]our (dad|father)\b/.test(line) && !/in this very room/.test(line) && f !== "people.ts") bad.push(`${f}:${i + 1}`);
        });
      }
    expect(bad).toEqual([]);
  });
  it("gives the right words for a mum and for a dad", () => {
    const g = until((x) => x.phase === "cards");
    const mum = parentWords({ ...g, people: { ...g.people, family: { ...g.people.family, parent: "your mum" } } });
    const dad = parentWords({ ...g, people: { ...g.people, family: { ...g.people.family, parent: "your dad" } } });
    expect([mum.Parent, mum.parHe, mum.parSelf]).toEqual(["Your mum", "she", "herself"]);
    expect([dad.Parent, dad.parHe, dad.parSelf]).toEqual(["Your dad", "he", "himself"]);
  });
  it("never has a sixteen-year-old driving himself anywhere", () => {
    expect(seen().drives.slice(0, 5)).toEqual([]);
    expect(
      drivesHimself({ body: "You drive home with the radio on.", choices: [] }),
    ).toBe(true);
    expect(drivesHimself({ body: "The bus is late again.", choices: [] })).toBe(false);
  });
  it("only has the manager asking his opinion when the manager trusts him", () => {
    expect(seen().opinion).toEqual([]);
  });
  it("leaves no placeholder in anything a career is shown", () => {
    expect(seen().unfilled.slice(0, 5)).toEqual([]);
    const src = readFileSync("src/game/home.ts", "utf8");
    expect(src).not.toMatch(/eighteen, or twenty-one/);
  });
  it("puts a Christmas story under December", () => {
    expect(seen().seasonal).toEqual([]);
    const g = until((x) => x.phase === "cards");
    expect(holyMonth(g, "Christmas is at her parents this year.", "Boxing Day")).toBe("December");
  });
  it("never offers a choice of one", () => {
    expect([...new Set(seen().singles)]).toEqual([]);
  });
  it("chooses a or an by the word that follows", () => {
    expect(articles("a Accrington Stanley shirt")).toBe("an Accrington Stanley shirt");
    expect(articles("An Wrexham fan, a Everton one")).toBe("A Wrexham fan, an Everton one");
    expect(articles("a hour, an unusual one, a university, a one-off, a European night")).toBe(
      "an hour, an unusual one, a university, a one-off, a European night",
    );
    expect(articles("Serie A opponents and an FA Cup tie")).toBe("Serie A opponents and an FA Cup tie");
    expect(articles("a AC Milan scout, a 18-year-old")).toBe("an AC Milan scout, an 18-year-old");
    expect(seen().badArticle.slice(0, 5)).toEqual([]);
  });
});

describe("age and contract through the season", () => {
  it("has a birthday at the turn of the year and a shorter contract in January", () => {
    const early = until((x) => x.phase === "cards" && x.cardMode === "season" && seasonHalf(x) === 0 && x.contractYears === 2);
    expect(ageNow(early)).toBe(early.age);
    expect(contractLeft(early)).toBe("2 yrs left");
    const late = until((x) => x.phase === "cards" && x.cardMode === "season" && seasonHalf(x) === 1 && x.contractYears === 2);
    expect(ageNow(late)).toBe(late.age + 1);
    expect(contractLeft(late)).toBe("18 months left");
    const rep = until((x) => x.phase === "report" && x.contractYears === 1);
    expect(ageNow(rep)).toBe(rep.age + 1);
    expect(contractLeft(rep)).toBe("Ends this summer");
  });
  it("is the same age in the report as in the summer that follows", () => {
    let atReport = 0;
    const g = until((x) => {
      if (x.phase === "report") atReport = ageNow(x);
      return x.phase === "hub" && atReport > 0;
    });
    expect(g.age).toBe(atReport);
    expect(ageNow(g)).toBe(g.age);
  });
});

describe("hat-tricks and the journal", () => {
  it("names a hat-trick in the report, the newspaper and the journal", () => {
    const g = until((x) => x.phase === "report" && (x.report?.hats ?? 0) > 0 && !x.work.cupWon, 1, 120);
    const r = g.report;
    if (!r) throw new Error("no report");
    expect(r.hat).toMatch(/(a hat-trick|\d goals) in the \d+-\d+ (win|draw|defeat) (at home to|away at) /);
    expect(r.story).toContain(r.hat);
    expect(r.story).toMatch(/The best day of it came in \w+: /);
    expect(frontPage(g, r).stats).toMatch(/\d hat-trick/);
    const last = g.history[g.history.length - 1];
    expect(last?.hats).toBe(r.hats);
    expect(journal(g).entries[0]?.hat).toBe(r.hat);
    expect(g.memories.some((m) => m.text === r.hat)).toBe(true);
    render(<ReportScreen g={g} onNext={vi.fn()} />);
    expect(screen.getAllByText(/hat-trick/).length).toBeGreaterThan(0);
  });
  it("keeps whole sentences, the wage he was paid, and a moment that mattered", () => {
    const g = until((x) => x.phase === "hub" && x.history.length >= 6);
    const j = journal(g);
    for (const e of j.entries) expect(e.story.trim()).toMatch(/[.!?]["')]?$/);
    const first = j.entries[j.entries.length - 1];
    expect(first?.choice ?? "").toMatch(/Debut|debut|Signed|final|Final|hat-trick/i);
    expect(j.totals.savings).toBe(Math.round(g.savings));
    render(<JournalView g={g} />);
    expect(screen.getByText("In the bank")).toBeTruthy();
    expect(screen.getByTestId("journal-money-note").textContent).toMatch(/Earned is every wage packet/);
    expect(screen.getAllByTestId("journal-wage")[0]?.textContent).toMatch(/Wage that season/);
  });
  it("records the wage the season was played on, and shows a rise as its own letter", () => {
    const g = until((x) => x.phase === "report" && x.report?.terms?.kind === "improved", 1, 120);
    const r = g.report;
    if (!r?.terms) throw new Error("no terms");
    const last = g.history[g.history.length - 1];
    expect(last?.wage).toBe(r.terms.from);
    expect(r.terms.to).toBe(g.wage);
    expect(r.terms.to).toBeGreaterThan(r.terms.from);
    expect(r.wageNote ?? "").not.toMatch(/improved your terms/);
    render(<TermsLetter g={g} r={r} />);
    const letter = screen.getByTestId("terms-letter");
    expect(within(letter).getByText(`${money(r.terms.from)} / wk`)).toBeTruthy();
    expect(within(letter).getByText(`${money(r.terms.to)} / wk`)).toBeTruthy();
  });
  it("keeps the dream alive with a line each summer", () => {
    const g0 = until((x) => x.phase === "hub" && x.history.length >= 3);
    for (const dream of ["worldcup", "ballon", "european", "oneclub", "home", "numbers", "caps"] as const) {
      const g = { ...g0, flags: { ...g0.flags }, player: { ...g0.player, dream } };
      expect(dreamSummerLine(g)).toMatch(/It says/);
    }
    const none = { ...g0, player: { ...g0.player } };
    delete none.player.dream;
    expect(dreamSummerLine(none)).toBeNull();
  });
});

describe("offers", () => {
  it("shows wage, role and length once on an opened letter, and still on the envelope", () => {
    const g = until((x) => x.phase === "window" && !x.jan && x.offers.filter((o) => !o.gone && o.kind === "transfer").length >= 1);
    const o = g.offers.find((x) => !x.gone && x.kind === "transfer");
    if (!o) throw new Error("no offer");
    const paras = offerLetter(g, o).paras.join(" ");
    expect(paras).not.toContain(money(o.wage));
    expect(paras).not.toMatch(/The terms:/);
    render(
      <OffersScreen g={g} onAccept={vi.fn()} onStay={vi.fn()} onRefuse={vi.fn()} onHaggle={vi.fn()} onRole={vi.fn()} onRetire={vi.fn()} />,
    );
    const heads = screen.getAllByTestId("offer-head");
    expect(within(heads[0] as HTMLElement).getByTestId("envelope-terms")).toBeTruthy();
  });
  it("has the club come most of the way to a bigger outside wage", () => {
    const g = until((x) => x.phase === "window" && x.offers.some((o) => o.kind === "renewal" && /come most of the way/.test(o.note ?? "")), 1, 120);
    const ren = g.offers.find((o) => o.kind === "renewal");
    const best = g.offers.filter((o) => o.kind !== "renewal" && o.kind !== "loan").sort((a, b) => b.wage - a.wage)[0];
    expect(ren && best && ren.wage <= best.wage).toBe(true);
    // Better than he is on, and as near the outside offer as the club's own wage bill allows.
    expect(ren?.wage ?? 0).toBeGreaterThan(g.wage);
    expect(ren?.note).toContain(g.offers.length ? "come most of the way" : "");
  });
});

describe("envelopes", () => {
  it("opens quickly for an ordinary offer and slowly for a big one", () => {
    expect(OPEN_MS.quick + UNFOLD_MS.quick).toBe(600);
    expect(OPEN_MS.big + UNFOLD_MS.big).toBe(1300);
  });
  it("seals a letter with the club's own initials, on the club's own paper", () => {
    expect(initialsOf("Stockport County")).toBe("SC");
    expect(initialsOf("Real Madrid")).toBe("RM");
    expect(initialsOf("Altrincham")).toBe("ALT");
    expect(paperOf("altrincham")).toBe("kraft");
    expect(paperOf("real-madrid")).toBe("heavy");
    expect(paperOf("stockport-county")).toBe("plain");
    render(<SealedEnvelope clubId="stockport-county" from="Stockport County" line="League One" onOpen={vi.fn()} big />);
    const env = screen.getByTestId("envelope");
    expect(env.getAttribute("data-big")).toBe("yes");
    expect(within(env).getByTestId("seal").getAttribute("data-seal")).toBe("SC");
    expect(within(env).queryByText("LWU")).toBeNull();
  });
});

describe("the sticker album", () => {
  it("turns a sticker over to a back that is drawn the right way round", () => {
    const g = until((x) => x.phase === "hub" && x.history.length >= 2);
    const st = album(g).stickers.find((x) => x.got);
    if (!st) throw new Error("no sticker");
    render(<StickerCard st={st} name={g.player.name} nation={g.player.nation} />);
    expect(screen.queryByTestId("sticker-back")).toBeNull();
    screen.getByRole("button").click();
    return Promise.resolve().then(() => {
      const back = screen.getByTestId("sticker-back");
      expect(back.className).not.toMatch(/rotate-y/);
      expect(back.textContent).toContain(`No. ${st.no}`);
    });
  });
});

describe("save backup", () => {
  it("copies a career to a code and brings exactly the same career back", async () => {
    const g = until((x) => x.phase === "hub" && x.history.length >= 4);
    const code = await careerCode(g);
    expect(code.startsWith("LWU")).toBe(true);
    const back = await readCareerCode(code);
    expect(back.error).toBeNull();
    expect(JSON.stringify(back.g)).toBe(JSON.stringify(JSON.parse(JSON.stringify(g))));
    // Pasted with line breaks and spaces, as a notes app would give it back.
    const broken = code.replace(/(.{60})/g, "$1\n ");
    expect((await readCareerCode(broken)).g?.player.name).toBe(g.player.name);
  });
  it("refuses a code that lost its end, and anything that is not a code", async () => {
    const g = until((x) => x.phase === "hub" && x.history.length >= 2);
    const code = await careerCode(g);
    expect((await readCareerCode(code.slice(0, -40))).g).toBeNull();
    expect((await readCareerCode("hello")).error).toMatch(/isn't a career code/);
    expect((await readCareerCode("")).g).toBeNull();
  });
  it("still loads an old save pasted as it was stored", async () => {
    const raw = readFileSync("scripts/layout-audit/saves/season-young.json", "utf8");
    const back = await readCareerCode(raw);
    expect(back.g?.v).toBe(1);
  });
});

describe("Daily Challenge score checks", () => {
  it("scores exactly as before, from parts the server can add up", () => {
    const s = seen();
    for (const [a, b] of s.scores) expect(b).toBe(a);
    const g = until((x) => x.phase === "hub" && x.history.length >= 8);
    const sum = careerSummary(g);
    const gk = g.player.position === "GK";
    let pts = sum.apps * 2 + (gk ? sum.cs * 5 : sum.goals * 5) + sum.assists * 3 + sum.caps * 10 + sum.intlGoals * 8;
    pts += Math.round(Math.max(0, sum.peak - 50) ** 2 * 3);
    for (const t of sum.trophies)
      pts += t.name === "Ballon d'Or" || t.name === "World Cup" ? 2500 : /title$|Champions League|Libertadores|World Cup|Euros|Copa America/.test(t.name) ? 600 : 250;
    expect(dailyScore(g)).toBe(Math.max(0, Math.min(40000, Math.round(pts))));
  });
  it("accepts every career a bot actually played", () => {
    for (const p of seen().parts) expect(implausible(p)).toBeNull();
  });
  it("refuses a score with no believable career behind it", () => {
    const ok: DailyParts = { gk: false, seasons: 18, age: 34, apps: 620, goals: 210, cs: 0, assists: 90, caps: 40, intlGoals: 12, peak: 84, top: 0, major: 3, other: 4 };
    expect(implausible(ok)).toBeNull();
    expect(implausible({ ...ok, seasons: 2, age: 18 })).not.toBeNull();
    expect(implausible({ ...ok, goals: 2000 })).not.toBeNull();
    expect(implausible({ ...ok, apps: 0, goals: 0, assists: 0 })).not.toBeNull();
    expect(implausible({ ...ok, top: 14, peak: 60 })).not.toBeNull();
    expect(implausible({ ...ok, caps: 900 })).not.toBeNull();
    expect(implausible({ ...ok, age: 15 })).not.toBeNull();
    expect(implausible({ ...ok, apps: 620.5 })).not.toBeNull();
    // A made-up total does not match the sum of its parts.
    expect(scoreFromParts(ok)).not.toBe(39999);
  });
});

describe("specific training", () => {
  it("puts most of a summer into the one thing he chose, and less each summer he repeats it", () => {
    const g0 = until((x) => x.phase === "training" && x.age <= 20 && !x.flags["preWin"] && focusOptions(x, x.player.position === "GK" ? "gk_crosses" : "ment").length >= 2);
    const id = g0.player.position === "GK" ? "gk_crosses" : "ment";
    const opts = focusOptions(g0, id);
    const name = opts[0]?.name ?? "";
    expect(opts.every((o) => o.run === 1 && o.gain.length > 0)).toBe(true);
    const g1 = chooseTraining(g0, id, seeded(5), { focus: name });
    expect(g1.notes["focus"]).toBe(name);
    expect(g1.flags["focusRun"]).toBe(1);
    const again = focusOptions({ ...g1, phase: "training" }, id).find((o) => o.name === name);
    expect(again?.run).toBe(2);
    expect(again?.note).toMatch(/Second summer running/);
    // Something that is not that plan's to train is ignored rather than trusted.
    const g2 = chooseTraining(g0, id, seeded(5), { focus: "Juggling" });
    expect(g2.notes["focus"]).toBeUndefined();
  });
  it("makes him two-footed after two summers on the other foot", () => {
    const base = until((x) => x.phase === "training" && !x.flags["preWin"] && x.player.position !== "GK");
    const g0 = { ...base, player: { ...base.player, foot: "Right" as const }, flags: { ...base.flags } };
    delete g0.flags["weakFoot"];
    const g1 = chooseTraining(g0, "weakfoot", seeded(3));
    expect(g1.player.foot).toBe("Right");
    const g2 = chooseTraining({ ...g1, phase: "training" }, "weakfoot", seeded(4));
    expect(g2.player.foot).toBe("Both");
  });
  it("offers the specific work on the training screen", () => {
    const g = until((x) => x.phase === "training" && !x.flags["preWin"]);
    const onPick = vi.fn();
    render(<TrainingScreen g={g} onPick={onPick} />);
    const chips = screen.getAllByTestId("plan-focus");
    expect(chips.length).toBeGreaterThan(1);
    chips[0]?.click();
    expect(onPick).toHaveBeenCalledTimes(1);
    expect(onPick.mock.calls[0]?.[1]).toBeTypeOf("string");
    screen.getAllByTestId("plan")[0]?.click();
    expect(onPick.mock.calls[1]?.[1]).toBeUndefined();
  });
});
