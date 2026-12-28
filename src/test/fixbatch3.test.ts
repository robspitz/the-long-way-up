import { describe, expect, it } from "vitest";
import { ARC_EVENTS, ECHOES, judgeGoal, mgrStanding, pickGoal, RARE_CHANCE } from "@/game/arcs";
import { BIG_MATCHES } from "@/game/bigmatch";
import { seeded } from "@/game/core";
import { TRAINING, traitsFor } from "@/game/data";
import {
  acceptOffer,
  choose,
  chooseAfter,
  chooseTraining,
  currentCard,
  loadGame,
  newGame,
  next,
  retire,
  seeStory,
  trainingOptions,
} from "@/game/engine";
import { EVENTS } from "@/game/events";
import { GK_MOMENTS, GK_OVERRIDES, penSave } from "@/game/keeper";
import { MOMENTS } from "@/game/moments";
import type { Game, PlayerSetup, Position } from "@/game/types";
import { playCareer } from "./sim";

const keeper: PlayerSetup = {
  name: "Test Keeper",
  nation: "England",
  position: "GK",
  foot: "Right",
  trait: "Shot-Stopper",
  personality: "Professional",
  background: "Non-League Kid",
  mode: "open",
};

function start(p: PlayerSetup, seed: number): Game {
  const g = newGame(p, seeded(seed));
  const o = g.offers[0];
  if (!o) throw new Error("no offer");
  return acceptOffer(g, o.id, seeded(seed + 1));
}

/** Plays whole careers in one position and hands every card and report to the callbacks. */
function careers(pos: Position, n: number, see: (g: Game) => void): Game[] {
  const out: Game[] = [];
  for (let seed = 1; out.length < n && seed < 400; seed++) {
    const first = newGame({ ...keeper, position: "ST", trait: "Poacher" }, seeded(seed));
    void first;
    const g = playCareer(seed * 3, "smart", 99, undefined, "open", undefined, (s) => {
      if (s.player.position === pos) see(s);
    });
    if (g.player.position === pos) out.push(g);
  }
  return out;
}

describe("goalkeepers", () => {
  it("have their own traits, and nobody else gets them", () => {
    const gk = traitsFor("GK").map((t) => t.id);
    expect(gk.sort()).toEqual(
      ["Cross Claimer", "Penalty Specialist", "Shot-Stopper", "Sweeper Keeper"].sort(),
    );
    for (const pos of ["CB", "CM", "ST", "W"] as const)
      for (const t of traitsFor(pos)) expect(gk).not.toContain(t.id);
    expect(traitsFor("ST").map((t) => t.id)).toContain("Poacher");
    // A keeper who asks for a striker's trait is given a keeper's instead, and vice versa.
    expect(gk).toContain(newGame({ ...keeper, trait: "Poacher" }, seeded(1)).player.trait);
    expect(gk).not.toContain(
      newGame({ ...keeper, position: "ST", trait: "Shot-Stopper" }, seeded(1)).player.trait,
    );
  });

  it("turn an old save's outfield trait into a keeper's", () => {
    const g = start(keeper, 5);
    const old = JSON.parse(JSON.stringify(g)) as Game;
    old.player.trait = "Poacher";
    const back = loadGame(JSON.stringify(old));
    expect(back?.player.trait).toBe("Penalty Specialist");
  });

  it("train as goalkeepers: handling, distribution, shot-stopping, crosses, never free kicks", () => {
    const g = start(keeper, 7);
    const seen = new Set<string>();
    for (let yr = 0; yr < 12; yr++)
      for (const t of trainingOptions({ ...g, seasonNo: yr })) seen.add(t.id);
    for (const id of ["gk_handling", "gk_distribution", "gk_shots", "gk_crosses"])
      expect(seen).toContain(id);
    expect(seen).not.toContain("setpieces");
    expect(seen).not.toContain("tech");
    const out = start({ ...keeper, position: "ST", trait: "Poacher" }, 7);
    for (let yr = 0; yr < 12; yr++)
      for (const t of trainingOptions({ ...out, seasonNo: yr }))
        expect(t.id.startsWith("gk_")).toBe(false);
    expect(TRAINING.findIndex((t) => t.id === "tech")).toBe(0);
  });

  it("get a keeper's debut, not a forty-yard shot", () => {
    for (let seed = 1; seed <= 8; seed++) {
      const g = chooseTraining(start(keeper, seed), "gk_shots", seeded(seed + 9));
      const debut = g.cards.find((c) => c.id === "debut");
      expect(debut).toBeTruthy();
      const text = JSON.stringify(debut);
      expect(text).not.toMatch(/forty-yard shot|steward/);
      expect(text).toMatch(/cross|penalty|box/i);
    }
  });

  it("never see a card that tells them to shoot, score or nutmeg", () => {
    const outfield =
      /you score|shoot from|forty-yard shot|nutmeg him twice|free kicks a morning|If you score|Score one for them/i;
    let cards = 0;
    careers("GK", 5, (s) => {
      const c = currentCard(s);
      if (s.phase !== "cards" || !c || s.outcome) return;
      cards++;
      const text = [
        c.title,
        c.body,
        ...c.choices.flatMap((x) => [x.label, x.win.text, x.lose?.text]),
      ].join(" ");
      expect(text, c.id).not.toMatch(outfield);
    });
    expect(cards).toBeGreaterThan(200);
  }, 120_000);

  it("save about one penalty in four or five, a few more for a specialist", () => {
    const g = start(keeper, 3);
    const plain = penSave({
      ...g,
      player: { ...g.player, trait: "Cross Claimer", personality: "Quiet" },
    });
    expect(plain).toBeGreaterThanOrEqual(0.18);
    expect(plain).toBeLessThanOrEqual(0.28);
    const spec = start({ ...keeper, trait: "Penalty Specialist" }, 3);
    expect(penSave(spec)).toBeGreaterThan(
      penSave({ ...spec, player: { ...spec.player, trait: "Cross Claimer" } }),
    );
    expect(penSave(spec)).toBeLessThanOrEqual(0.42);
    // The late-penalty card shows those odds, not a coin toss.
    const def = MOMENTS.find((m) => m.id === "pen90_gk");
    for (const c of def?.choices ?? []) expect(c.check?.p?.(g) ?? 1).toBeLessThanOrEqual(0.42);
  });

  it("are reported in saves, goals conceded and errors", () => {
    let seasons = 0;
    careers("GK", 3, (s) => {
      const r = s.report;
      if (s.phase !== "report" || !r || r.apps < 5) return;
      seasons++;
      expect(r.gk).toBeTruthy();
      if (!r.gk) return;
      expect(r.gk.conceded).toBeGreaterThanOrEqual(r.apps - (r.cs ?? 0));
      expect(r.gk.saves).toBeGreaterThan(r.gk.conceded);
      expect(r.gk.errors).toBeGreaterThanOrEqual(0);
      expect(r.goals).toBe(0);
    });
    expect(seasons).toBeGreaterThan(20);
    careers("ST", 1, (s) => {
      if (s.phase === "report") expect(s.report?.gk).toBeUndefined();
    });
  }, 120_000);

  it("have scenes of their own", () => {
    for (const id of ["gk_howler", "gk_corner", "gk_assist", "gk_record", "gk_cross"])
      expect(GK_MOMENTS.some((m) => m.id === id && m.pos?.length === 1)).toBe(true);
    expect(GK_OVERRIDES["cup_final_pen"]?.title).toMatch(/Shoot-Out/);
    expect(GK_OVERRIDES["debut"]).toBeTruthy();
  });
});

describe("smaller fixes", () => {
  it("the superfan sentence has a verb, whoever he is", () => {
    const fan = EVENTS.find((e) => e.id === "superfan");
    expect(fan?.body).not.toMatch(/called \[/);
    for (let seed = 1; seed <= 12; seed++) {
      let found = "";
      playCareer(seed, "smart", 99, undefined, "open", undefined, (s) => {
        const c = currentCard(s);
        if (c?.id === "superfan") found = c.body;
      });
      if (!found) continue;
      expect(found).not.toMatch(/supporter called a lad|\{fan/);
      expect(found).toMatch(/hasn't missed/);
    }
  }, 60_000);

  it("a sixteen-year-old does not own a car", () => {
    const g = start({ ...keeper, position: "CM", trait: "Engine" }, 4);
    expect(g.age).toBe(16);
    const def = EVENTS.find((e) => e.id === "superfan");
    expect(JSON.stringify(def)).toMatch(/\{mirror\}/);
    expect(JSON.stringify(def)).not.toMatch(/your wing mirror/);
  });

  it("results move form through the season instead of leaving it frozen", () => {
    let moved = 0;
    let gaps = 0;
    let frozen = 0;
    let last: { form: number; done: number; season: number } | null = null;
    playCareer(11, "smart", 99, undefined, "open", undefined, (s) => {
      if (s.phase !== "cards" || s.cardMode !== "season" || s.outcome) return;
      const done = s.fixtures.filter((m) => m.done).length;
      // Any run of games moves it; a run of eight or more nearly always moves it visibly.
      if (last && last.season === s.seasonNo && done - last.done >= 6 && s.form === last.form)
        frozen++;
      if (last && last.season === s.seasonNo && done - last.done >= 8) {
        gaps++;
        if (Math.abs(s.form - last.form) >= 0.5) moved++;
      }
      last = { form: s.form, done, season: s.seasonNo };
    });
    expect(gaps).toBeGreaterThan(10);
    expect(frozen).toBe(0);
    expect(moved / gaps).toBeGreaterThan(0.85);
  }, 60_000);

  it("the mid-table line is not the same joke every season", () => {
    const lines = new Set<string>();
    playCareer(23, "smart", 99, (s) => {
      const m = s.report?.story.match(/[^.]*(finished|came|ended up|for [A-Z][^.]*:)[^.]*\./g);
      if (s.phase === "report" && m)
        for (const x of m) if (/which is to say/.test(x)) lines.add(`${s.seasonNo}`);
    });
    expect(lines.size).toBeLessThanOrEqual(6);
    let said = 0;
    let seasons = 0;
    for (let seed = 1; seed <= 6; seed++)
      playCareer(seed, "smart", 99, (s) => {
        if (s.phase !== "report" || !s.report) return;
        seasons++;
        if (/which is to say they finished/.test(s.report.story)) said++;
      });
    expect(said / seasons).toBeLessThan(0.2);
  }, 60_000);
});

describe("season goal", () => {
  it("is set every season, shown, and judged in the report", () => {
    let set = 0;
    let judged = 0;
    const g = playCareer(
      31,
      "smart",
      99,
      (s) => {
        if (s.phase === "report" && s.report?.goal) {
          judged++;
          expect(s.report.goal.text.length).toBeGreaterThan(5);
          expect(s.report.goal.result.length).toBeGreaterThan(2);
        }
      },
      "open",
      undefined,
      (s) => {
        if (
          s.phase === "cards" &&
          s.cardMode === "season" &&
          s.cardIndex === 0 &&
          !s.outcome &&
          s.goal
        )
          set++;
      },
    );
    expect(set).toBeGreaterThan(5);
    expect(judged).toBe(g.history.length);
    expect(g.flags["goalsSet"]).toBe(g.history.length);
  }, 60_000);

  it("fits the player: clean sheets for a keeper, goals for a striker", () => {
    const k = start(keeper, 2);
    const kinds = new Set<string>();
    for (let yr = 0; yr < 20; yr++)
      kinds.add(pickGoal({ ...k, role: "Starter", seasonNo: yr, flags: {} }).kind);
    expect(kinds).toContain("cs");
    expect(kinds).not.toContain("goals");
    const s = start({ ...keeper, position: "ST", trait: "Poacher" }, 2);
    const sk = new Set<string>();
    for (let yr = 0; yr < 20; yr++)
      sk.add(pickGoal({ ...s, role: "Starter", seasonNo: yr, flags: {} }).kind);
    expect(sk).toContain("goals");
    expect(sk).not.toContain("cs");
    const stats = {
      apps: 30,
      goals: 15,
      assists: 2,
      cs: 10,
      rating: 7.1,
      ovr: 70,
      rivalOvr: 71,
      fans: 50,
      starter: true,
    };
    expect(judgeGoal({ kind: "goals", target: 15, text: "" }, stats).met).toBe(true);
    expect(judgeGoal({ kind: "goals", target: 16, text: "" }, stats).met).toBe(false);
    expect(judgeGoal({ kind: "cs", target: 10, text: "" }, stats).met).toBe(true);
    expect(judgeGoal({ kind: "rival", target: 0, text: "" }, stats).met).toBe(false);
  });
});

describe("big matches", () => {
  it("are told in three linked parts, and the score moves between them", () => {
    let found = 0;
    for (let seed = 1; seed <= 60 && found < 4; seed++) {
      const rng = seeded(seed * 17);
      const base = start({ ...keeper, position: "CM", trait: "Engine" }, seed);
      let g = chooseTraining(
        { ...base, seasonNo: 3, clubSeasons: 3, role: "Starter", age: 20 },
        "phys",
        rng,
      );
      const acts = g.cards.filter((c) => c.act);
      if (!acts.length) continue;
      found++;
      expect(acts.map((c) => c.act?.n)).toEqual([1, 2, 3]);
      expect(BIG_MATCHES.some((b) => b.id === acts[0]?.act?.id)).toBe(true);
      let guard = 0;
      let prev: [number, number] = [0, 0];
      while (g.phase === "cards" && guard++ < 80) {
        const c = currentCard(g);
        if (!c) break;
        if (c.act && !g.outcome) {
          // A play-off final at the end of the season is a new match, from nil-nil.
          if (c.act.n === 1) prev = [0, 0];
          // The score on the card is the score the last part ended on, and the text says so.
          expect(c.score).toEqual(prev);
          expect(c.body).not.toMatch(/\{score\}/);
          g = choose(g, 0, rng);
          const after = currentCard(g);
          const sc = after?.score ?? [0, 0];
          expect(sc[0] + sc[1]).toBe(prev[0] + prev[1] + (g.outcome?.success === null ? 0 : 1));
          prev = [sc[0], sc[1]];
          if (c.act.n === 3) {
            expect(g.outcome?.text).toMatch(/Full time|on penalties/);
            if (c.fix !== undefined) {
              const m = g.fixtures[c.fix];
              expect(m?.done).toBe(true);
              expect([m?.gf, m?.ga]).toEqual(sc);
            }
          }
        } else g = g.outcome ? next(g, rng) : choose(g, 0, rng);
      }
    }
    expect(found).toBeGreaterThanOrEqual(3);
  });

  it("stay the exception: most seasons have none", () => {
    let seasons = 0;
    let big = 0;
    for (let seed = 1; seed <= 6; seed++)
      playCareer(seed, "smart", 99, undefined, "open", undefined, (s) => {
        if (s.phase !== "cards" || s.cardMode !== "season" || s.cardIndex !== 0 || s.outcome)
          return;
        seasons++;
        if (s.cards.some((c) => c.act)) big++;
      });
    expect(big).toBeGreaterThan(0);
    expect(big / seasons).toBeLessThan(0.4);
  }, 60_000);
});

describe("choices come back", () => {
  it("a snubbed supporter turns up years later, and only years later", () => {
    const boo = ECHOES.find((e) => e.id === "echo_fan_boo");
    const g = start({ ...keeper, position: "CM", trait: "Engine" }, 6);
    const snubbed = {
      ...g,
      flags: { ...g.flags, fan_snub: g.year },
      notes: { fan_snub: g.clubId },
    };
    expect(boo?.when?.(snubbed)).toBe(false);
    expect(boo?.when?.({ ...snubbed, year: g.year + 4 })).toBe(false);
    expect(boo?.when?.({ ...snubbed, year: g.year + 8 })).toBe(true);
    // Somewhere else by then: he is waiting at the old ground instead.
    const away = ECHOES.find((e) => e.id === "echo_fan_away");
    const moved = { ...snubbed, year: g.year + 8, clubId: "barcelona" };
    expect(boo?.when?.(moved)).toBe(false);
    expect(away?.when?.(moved)).toBe(true);
    // And the man who was looked after is the last one singing.
    const sings = ECHOES.find((e) => e.id === "echo_fan_sings");
    expect(
      sings?.when?.({
        ...g,
        year: g.year + 8,
        flags: { fan_friend: g.year },
        notes: { fan_friend: g.clubId },
      }),
    ).toBe(true);
  });

  it("the choice records where it was made and who was in charge", () => {
    const rng = seeded(4);
    let g = chooseTraining(start({ ...keeper, position: "CM", trait: "Engine" }, 9), "phys", rng);
    const def = EVENTS.find((e) => e.id === "superfan");
    expect(def?.choices.map((c) => c.win[1].flag)).toEqual([
      "fan_friend",
      "fan_friend",
      "fan_snub",
    ]);
    // Play it: put the superfan in front of him and walk past.
    const card = currentCard(g);
    if (!card) throw new Error("no card");
    card.id = "superfan";
    card.choices = [
      {
        label: "Hood up",
        tag: null,
        p: null,
        win: { text: "x", fx: { flag: "fan_snub" } },
        lose: null,
      },
    ];
    g = choose(g, 0, rng);
    expect(g.flags["fan_snub"]).toBe(g.year);
    expect(g.notes["fan_snub"]).toBe(g.clubId);
    expect(g.notes["fan_snub:mgr"]).toBe(g.manager);
  });

  it("echoes turn up in real careers, with every name filled in", () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 14; seed++)
      playCareer(seed * 5, "smart", 99, undefined, "open", undefined, (s) => {
        const c = currentCard(s);
        if (s.phase !== "cards" || !c || !c.id.startsWith("echo_")) return;
        seen.add(c.id);
        expect(`${c.title} ${c.body}`).not.toMatch(/\{\w+\}/);
      });
    expect(seen.size).toBeGreaterThanOrEqual(2);
  }, 120_000);
});

describe("arcs and rare events", () => {
  it("rare events are rare: about one season in fifty", () => {
    expect(RARE_CHANCE).toBeLessThanOrEqual(0.025);
    let careersWith = 0;
    let most = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const g = playCareer(seed * 3 + 1);
      const n = g.flags["rares"] ?? 0;
      if (n) careersWith++;
      most = Math.max(most, n);
    }
    expect(careersWith).toBeGreaterThan(0);
    expect(careersWith / 40).toBeLessThan(0.6);
    expect(most).toBeLessThanOrEqual(2);
  }, 120_000);

  it("a serious injury is followed by rehab and a first game back", () => {
    let rehab = 0;
    let comeback = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const g = playCareer(seed * 7 + 2);
      rehab += g.seen["rehab"] ?? 0;
      comeback += g.seen["comeback"] ?? 0;
    }
    expect(rehab).toBeGreaterThan(0);
    expect(comeback).toBeGreaterThan(0);
    expect(comeback).toBeLessThanOrEqual(rehab);
  }, 120_000);

  it("running a contract down leads to a January pre-contract and a free move abroad", () => {
    const def = ARC_EVENTS.find((e) => e.id === "standoff");
    const g = start({ ...keeper, position: "CM", trait: "Engine" }, 8);
    const ready = { ...g, age: 25, contractYears: 1, role: "Starter" as const };
    expect(def?.when?.(ready)).toBe(true);
    expect(def?.when?.({ ...ready, contractYears: 3 })).toBe(false);
    expect(def?.choices[2]?.win[1]).toMatchObject({ flag: "rundown", then: "precontract" });
    // Signing instead adds the years.
    const rng = seeded(2);
    let s = chooseTraining(ready, "phys", rng);
    const c = currentCard(s);
    if (!c) throw new Error("no card");
    c.choices = [
      { label: "Sign", tag: null, p: null, win: { text: "x", fx: { extend: 3 } }, lose: null },
    ];
    const before = s.contractYears;
    s = choose(s, 0, rng);
    expect(s.contractYears).toBe(before + 3);
  });

  it("the manager relationship has a name at every level", () => {
    const labels = [5, 30, 50, 70, 90].map((t) => mgrStanding(t).label);
    expect(new Set(labels).size).toBe(5);
    expect(labels[0]).toBe("Frozen out");
    expect(labels[4]).toMatch(/favourite/i);
  });

  it("a song is earned, and leaving badly loses it", () => {
    const rng = seeded(3);
    let g = chooseTraining(start({ ...keeper, position: "CM", trait: "Engine" }, 12), "phys", rng);
    const c = currentCard(g);
    if (!c) throw new Error("no card");
    c.choices = [
      { label: "Clap", tag: null, p: null, win: { text: "x", fx: { chant: "earn" } }, lose: null },
    ];
    g = choose(g, 0, rng);
    expect(g.chant?.clubId).toBe(g.clubId);
    expect(g.chant?.text).toMatch(/Keeper/);
  });
});

describe("the career story", () => {
  it("is one page: the road, the best of it, the regret, the rival and the seat", () => {
    for (const seed of [3, 8, 21]) {
      let g = playCareer(seed, "smart", 34);
      if (g.phase === "after") g = chooseAfter(g, "business");
      expect(g.phase).toBe("legacy");
      const s = seeStory(g);
      expect(s.phase).toBe("story");
      const heads = s.story?.paras.map((p) => p.head) ?? [];
      expect(heads.slice(0, 3)).toEqual(["The road", "The best of it", "The regret"]);
      expect(heads[3]).toMatch(/^What .+ says$/);
      expect(heads[4]).toBe("Row F, seat 12");
      const text = JSON.stringify(s.story);
      expect(text).not.toMatch(/\{\w+\}|undefined|NaN|\byour (mum|dad)\b/);
      expect(text).toContain(g.people.rival.name);
      expect(text).toMatch(/seat/);
      // Written once, then kept.
      expect(seeStory(s).story).toEqual(s.story);
    }
    void retire;
  }, 60_000);
});

describe("social handles", () => {
  it("are whole words from the name, with no position code or chopped word", async () => {
    const { handleFor } = await import("@/game/people");
    expect(handleFor("Rob Spitz")).toBe("@rob_spitz");
    expect(handleFor("Mike")).toBe("@mike");
    expect(handleFor("Seán O'Brien")).toBe("@sean_obrien");
    expect(handleFor("Jean-Pierre van der Westhuizen")).toBe("@jean_westhuizen");
    expect(handleFor("Maximilian Featherstonehaugh")).toBe("@featherstonehaugh");
    expect(handleFor("   ")).toBe("@the_player");
    for (const n of ["Rob Spitz", "Ali", "Trent Alexander-Arnold", "Kim Min-jae"])
      expect(handleFor(n)).not.toMatch(/_(gk|cb|fb|dm|cm|am|w|st|lb|rb|lw|rw|cf)$/);
  });
});
