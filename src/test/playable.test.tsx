import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Game as GameShell } from "@/components/game/Game";
import { H, W, frameAt, goalX, paint, palette, type SceneIn } from "@/components/game/PitchScene";
import { PlayableSettings, ShotGame } from "@/components/game/Playable";
import { CardScreen } from "@/components/game/Screens";
import { seeded } from "@/game/core";
import { choose, currentCard, loadGame, next, step } from "@/game/engine";
import {
  PLAYABLE_KEY,
  judge,
  playableChoice,
  posAt,
  practiceSpec,
  shotSpec,
  specFrom,
} from "@/game/playable";
import { goalsSoFar } from "@/game/season";
import type { Game } from "@/game/types";
import oldSaves from "./fixtures/old-saves.json";
import { playCareer } from "./sim";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  window.localStorage.clear();
  vi.restoreAllMocks();
});

const copy = (g: Game): Game => JSON.parse(JSON.stringify(g)) as Game;

/** The first big chance a bot career runs into: a league game, a goal on offer, the dice in play. */
function bigChance(keeper: boolean): { g: Game; i: number } {
  for (let seed = 1; seed < 400; seed++) {
    let hit: { g: Game; i: number } | null = null;
    try {
      playCareer(seed, "smart", 99, undefined, "open", "England", (g) => {
        if (hit || g.phase !== "cards" || g.outcome || g.cardMode !== "season") return;
        if ((g.player.position === "GK") !== keeper) throw new Error("wrong position");
        const card = currentCard(g);
        if (!card || card.act || card.fix === undefined) return;
        const i = card.choices.findIndex(
          (c, k) => playableChoice(g, card, k) && (c.win.fx.star ?? 0) > 0,
        );
        if (i < 0) return;
        hit = { g: copy(g), i };
        throw new Error("found");
      });
    } catch {
      // Stopped on purpose: either the chance was found or this seed was the wrong position.
    }
    if (hit) return hit;
  }
  throw new Error("no big chance found");
}

const striker = bigChance(false);
const keeper = bigChance(true);

describe("playable moments (prototype)", () => {
  it("is off by default, stays where it is put, and remembers a switch-on on the device", () => {
    render(<GameShell />);
    const toggle = screen.getByTestId("playable-toggle");
    expect(toggle).toHaveAttribute("aria-checked", "false");
    expect(toggle).toHaveTextContent("Playable moments (prototype)");
    expect(screen.getByTestId("playable-settings")).toHaveTextContent(
      "Never used in the Daily Challenge",
    );
    expect(window.localStorage.getItem(PLAYABLE_KEY)).toBeNull();
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "true");
    expect(window.localStorage.getItem(PLAYABLE_KEY)).toBe("1");
    cleanup();
    render(<GameShell />);
    expect(screen.getByTestId("playable-toggle")).toHaveAttribute("aria-checked", "true");
  });

  it("keeps the main game above the Daily Challenge and the switch below both", () => {
    render(<GameShell />);
    const main = screen.getByTestId("main-entry");
    const settings = screen.getByTestId("playable-settings");
    expect(main.compareDocumentPosition(settings) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const badges = screen.getByTestId("front-badges").innerHTML;
    expect(badges).not.toMatch(/celtic|liverpool/i);
  });

  it("when off, a big chance is decided by the text on the first tap, as before", () => {
    const onChoose = vi.fn();
    const onPlay = vi.fn();
    render(<CardScreen g={striker.g} onChoose={onChoose} onNext={() => {}} onPlay={onPlay} />);
    expect(screen.queryByText("Playable")).not.toBeInTheDocument();
    const btn = screen.getAllByTestId("choice")[striker.i];
    if (!btn) throw new Error("choice missing");
    fireEvent.click(btn);
    expect(onChoose).toHaveBeenCalledWith(striker.i);
    expect(screen.queryByTestId("shot-game")).not.toBeInTheDocument();
  });

  it("when on, offers Play it or Let the text decide, and skipping is the ordinary text choice", () => {
    const onChoose = vi.fn();
    const onPlay = vi.fn();
    render(
      <CardScreen g={striker.g} onChoose={onChoose} onNext={() => {}} playable onPlay={onPlay} />,
    );
    const btn = screen.getAllByTestId("choice")[striker.i];
    if (!btn) throw new Error("choice missing");
    fireEvent.click(btn);
    expect(onChoose).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Play it" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Let the text decide" }));
    expect(onChoose).toHaveBeenCalledWith(striker.i);
    expect(onPlay).not.toHaveBeenCalled();
  });

  it("skipping uses the same dice as before: same result, same later rolls as a played one", () => {
    const text = step(striker.g, (s, r) => choose(s, striker.i, r));
    const again = step(striker.g, (s, r) => choose(s, striker.i, r, undefined));
    expect(again).toEqual(text);
    const byHand = step(striker.g, (s, r) => choose(s, striker.i, r, { success: true }));
    expect(byHand.rngState).toBe(text.rngState);
  });

  it("a goal by hand goes on the score, the counter and the game exactly once", () => {
    const { g, i } = striker;
    const card = currentCard(g);
    const star = card?.choices[i]?.win.fx.star ?? 0;
    const before = goalsSoFar(g);
    const after = choose(g, i, seeded(5), { success: true });
    expect(after.outcome?.success).toBe(true);
    expect(goalsSoFar(after) - before).toBe(star);
    const fix = after.fixtures[card?.fix ?? -1];
    expect(fix?.done).toBe(true);
    expect(fix?.mine).toBe(star);
    expect(fix?.gf ?? 0).toBeGreaterThanOrEqual(star);
    expect(after.outcome?.deltas.filter((d) => d.label === "Goals")).toHaveLength(1);
    // And it is still there, once, after moving on.
    const on = next(after, seeded(6));
    // Continue can play other league games: the moment's own fixture must keep its scorer.
    expect(on.fixtures[card?.fix ?? -1]?.mine).toBe(star);
    expect(on.fixtures[card?.fix ?? -1]?.gf).toBe(fix?.gf);
  });

  it("a miss or a save by hand is the story's failure: no goal, whatever the dice said", () => {
    const { g, i } = striker;
    const before = goalsSoFar(g);
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const after = choose(g, i, seeded(seed), { success: false });
      expect(after.outcome?.success).toBe(false);
      expect(goalsSoFar(after)).toBe(before);
      expect(after.outcome?.text).toBe(currentCard(g)?.choices[i]?.lose?.text);
    }
  });

  it("squaring it turns the goal into an assist: nothing counted twice", () => {
    const { g, i } = striker;
    const before = goalsSoFar(g);
    const after = choose(g, i, seeded(5), { success: true, pass: true });
    expect(goalsSoFar(after)).toBe(before);
    expect(after.work.assists).toBe(g.work.assists + 1);
    expect(after.outcome?.deltas.some((d) => d.label === "Goals")).toBe(false);
    expect(after.outcome?.text).toMatch(/squared it/);
  });

  it("reads a tap: gold is perfect, green is in, the middle is saved, the post side is wide", () => {
    const spec = { ...specFrom({ p: 0.5, keeper: false, penalty: true, pressure: 0, edge: 0, canPass: false, key: "t" }), at: 0.25 };
    expect(judge(spec, 0.25)).toBe("perfect");
    expect(judge(spec, 0.25 + spec.width / 2 - 0.005)).toBe("goal");
    expect(judge(spec, 0.5)).toBe("saved");
    expect(judge(spec, 0.02)).toBe("wide");
    expect(posAt(0, 1000)).toBe(0);
    expect(posAt(500, 1000)).toBeCloseTo(0.5);
    expect(posAt(1500, 1000)).toBeCloseTo(0.5);
  });

  it("gets harder under pressure and never hands over the whole goal", () => {
    const base = { keeper: false, penalty: false, canPass: false, key: "k" };
    const calm = specFrom({ ...base, p: 0.5, pressure: 0, edge: 0 });
    const late = specFrom({ ...base, p: 0.5, pressure: 1.5, edge: 0 });
    const hot = specFrom({ ...base, p: 0.5, pressure: 0, edge: 0.04 });
    expect(late.width).toBeLessThan(calm.width);
    expect(late.period).toBeLessThan(calm.period);
    expect(hot.width).toBeGreaterThan(calm.width);
    const best = specFrom({ ...base, p: 0.99, pressure: 0, edge: 1 });
    expect(best.width).toBeLessThanOrEqual(0.36);
    expect(best.at - best.width / 2).toBeGreaterThan(0);
    expect(best.at + best.width / 2).toBeLessThan(1);
  });

  it("a goalkeeper gets the dive: saves, not goals, and never a square ball", () => {
    const { g, i } = keeper;
    const card = currentCard(g);
    if (!card) throw new Error("card missing");
    const spec = shotSpec(g, card, i);
    expect(spec.keeper).toBe(true);
    expect(spec.canPass).toBe(false);
    expect(judge(spec, spec.at)).toBe("held");
    expect(judge(spec, spec.at + spec.width / 2 - 0.002)).toBe("save");
    expect(judge(spec, spec.at < 0.5 ? 0.95 : 0.05)).toBe("beaten");
    const saved = choose(g, i, seeded(3), { success: true, pass: true });
    expect(saved.outcome?.success).toBe(true);
    expect(goalsSoFar(saved)).toBe(goalsSoFar(g));
    expect(saved.outcome?.deltas.some((d) => d.label === "Goals" || d.label === "Assists")).toBe(
      false,
    );
    expect(saved.outcome?.text).not.toMatch(/squared it/);
    const beaten = choose(g, i, seeded(3), { success: false });
    expect(beaten.outcome?.success).toBe(false);
    render(<CardScreen g={g} onChoose={() => {}} onNext={() => {}} playable onPlay={() => {}} />);
    const btn = screen.getAllByTestId("choice")[i];
    if (!btn) throw new Error("choice missing");
    fireEvent.click(btn);
    fireEvent.click(screen.getByRole("button", { name: "Play it" }));
    expect(screen.getByRole("button", { name: "Tap to dive" })).toBeEnabled();
  });

  it("is never available in the Daily Challenge, even if a played result is sent in", () => {
    const daily: Game = { ...copy(striker.g), daily: { day: "2026-12-31", scored: true } };
    const card = currentCard(daily);
    expect(card?.choices.some((_, k) => playableChoice(daily, card, k))).toBe(false);
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const text = choose(daily, striker.i, seeded(seed));
      const forced = choose(daily, striker.i, seeded(seed), { success: true, perfect: true });
      const failed = choose(daily, striker.i, seeded(seed), { success: false });
      expect(forced).toEqual(text);
      expect(failed).toEqual(text);
    }
    render(<CardScreen g={daily} onChoose={() => {}} onNext={() => {}} playable onPlay={() => {}} />);
    expect(screen.queryByText("Playable")).not.toBeInTheDocument();
  });

  it("a practice shot plays out from the front screen without touching any save", () => {
    window.localStorage.setItem("the-long-way-up:v1", JSON.stringify(striker.g));
    const stored = () =>
      Object.fromEntries(
        Array.from({ length: window.localStorage.length }, (_, k) => {
          const key = window.localStorage.key(k) ?? "";
          return [key, window.localStorage.getItem(key)];
        }),
      );
    const before = stored();
    const spec = practiceSpec(0, false);
    let now = 1000;
    vi.spyOn(performance, "now").mockImplementation(() => now);
    render(<PlayableSettings on={false} onToggle={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Try a shot" }));
    expect(screen.getByTestId("shot-game")).toHaveAttribute("data-stage", "aim");
    // Stop the marker dead centre of the gold.
    now = 1000 + spec.at * spec.period;
    fireEvent.keyDown(window, { key: " ", code: "Space" });
    expect(screen.getByTestId("shot-result")).toHaveAttribute("data-result", "perfect");
    fireEvent.click(screen.getByRole("button", { name: "Another go" }));
    // The second go is a penalty; the third is a two-on-one, with a square ball on.
    expect(screen.getByTestId("shot-game")).toHaveAttribute("data-stage", "aim");
    now += 10;
    fireEvent.click(screen.getByTestId("shot-goal"));
    fireEvent.click(screen.getByRole("button", { name: "Another go" }));
    expect(screen.getByTestId("shot-game")).toHaveAttribute("data-stage", "pick");
    fireEvent.click(screen.getByRole("button", { name: /Shoot/ }));
    now += 10;
    const goal = screen.getByTestId("shot-goal");
    fireEvent.click(goal);
    expect(screen.getByTestId("shot-result")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Done practising" }));
    expect(screen.queryByTestId("shot-game")).not.toBeInTheDocument();
    expect(stored()).toEqual(before);
  });

  it("a second result for the same chance cannot change the score or add another goal", () => {
    const { g, i } = striker;
    const after = choose(g, i, seeded(5), { success: true });
    expect(choose(after, i, seeded(6), { success: true })).toEqual(after);
    expect(choose(after, i, seeded(7), { success: false })).toEqual(after);
  });

  it("cups and linked big-match acts are eligible, but an ordinary event is never playable", () => {
    const { g, i } = striker;
    const card = currentCard(g);
    if (!card) throw new Error("card missing");
    expect(playableChoice(g, { ...card, title: "Quarter-final", opp: "Partizan" }, i)).toBe(true);
    expect(playableChoice(g, { ...card, act: { n: 3, of: 3, id: "bm_derby" } }, i)).toBe(true);
    expect(playableChoice(g, { ...card, kind: "event" }, i)).toBe(false);
    const { opp: _opp, act: _act, ...plain } = card;
    expect(playableChoice(g, { ...plain, title: "Training", body: "A cone.", stage: "August", minute: 20 }, i)).toBe(false);
  });

  it("an untouched shot resolves within eight seconds and ignores a late tap", () => {
    vi.useFakeTimers();
    const onDone = vi.fn();
    render(<ShotGame spec={practiceSpec(0, false)} title="Practice" onDone={onDone} />);
    act(() => vi.advanceTimersByTime(8000));
    // A tap that lands after the time limit is ignored.
    fireEvent.keyDown(window, { key: " ", code: "Space" });
    expect(screen.getByTestId("shot-result")).toBeInTheDocument();
    expect(screen.getByTestId("shot-game")).toHaveAttribute("data-stage", "done");
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  describe("the pixel scene", () => {
    const base = (over: Partial<SceneIn>): SceneIn => ({
      spec: practiceSpec(0, false),
      pass: false,
      aiming: true,
      t: 1200,
      pos: 0.4,
      shot: null,
      tick: 1200,
      still: false,
      ...over,
    });
    const who = (f: ReturnType<typeof frameAt>, side: string) => {
      const m = f.men.find((x) => x.side === side);
      if (!m) throw new Error(`no ${side} in the scene`);
      return m;
    };
    const inGoal = (b: { x: number; y: number }) => b.x > 42 && b.x < 118 && b.y < 34;

    it("mid run-up: he is running at goal with the ball at his feet, a defender closing, the keeper on his line", () => {
      const early = frameAt(base({ t: 300, tick: 300 }));
      const mid = frameAt(base({}));
      expect(mid.phase).toBe("run");
      const me = who(mid, "me");
      expect(me.pose).toBe("run");
      expect(me.you).toBe(true);
      expect(me.y).toBeLessThan(who(early, "me").y);
      expect(Math.hypot(mid.ball.x - me.x, mid.ball.y - me.y)).toBeLessThan(8);
      expect(who(mid, "opp").x - me.x).toBeLessThan(who(early, "opp").x - who(early, "me").x);
      expect(who(mid, "oppgk").y).toBeGreaterThanOrEqual(34);
      expect(mid.marker).toBe(0.4);
      expect(mid.zone).not.toBeNull();
      expect(mid.headline).toBeNull();
    });

    it("shows the result that was judged: goal in the net with a celebration, save in his gloves, wide past the post", () => {
      const spec = practiceSpec(0, false);
      const after = (pos: number) => {
        const result = judge(spec, pos);
        return { result, f: frameAt(base({ spec, t: 3000, tick: 3000, shot: { pos, result, t: 1200 } })) };
      };
      const goal = after(spec.at);
      expect(goal.result).toBe("perfect");
      expect(goal.f.headline).toBe("GOAL!");
      expect(goal.f.party).toBeGreaterThan(0);
      expect(goal.f.ripple).not.toBeNull();
      expect(inGoal(goal.f.ball)).toBe(true);
      expect(who(goal.f, "me").pose).toBe("up");
      expect(who(goal.f, "oppgk").pose).toBe("dive");

      const saved = after(0.5);
      expect(saved.result).toBe("saved");
      expect(saved.f.headline).toBe("SAVED!");
      expect(saved.f.party).toBe(-1);
      expect(Math.abs(saved.f.ball.x - who(saved.f, "oppgk").x)).toBeLessThan(16);

      const wide = after(spec.at < 0.5 ? 0 : 1);
      expect(wide.result).toBe("wide");
      expect(wide.f.headline).toBe("WIDE!");
      expect(inGoal(wide.f.ball)).toBe(false);
      // Mid-flight there is no verdict on screen yet.
      const flying = frameAt(base({ spec, t: 1400, tick: 1400, shot: { pos: spec.at, result: "perfect", t: 1200 } }));
      expect(flying.phase).toBe("flight");
      expect(flying.headline).toBeNull();
    });

    it("a penalty is a spot-kick: ball on the spot until the run-up reaches it", () => {
      const spec = practiceSpec(1, false);
      expect(spec.penalty).toBe(true);
      const wait = frameAt(base({ spec }));
      expect(wait.ball).toEqual({ x: 80, y: 62 });
      expect(who(wait, "me").y).toBeGreaterThan(70);
      expect(wait.men.some((m) => m.side === "opp")).toBe(false);
      const runUp = frameAt(base({ spec, t: 1400, tick: 1400, shot: { pos: spec.at, result: "goal", t: 1200 } }));
      expect(runUp.ball).toEqual({ x: 80, y: 62 });
      expect(who(runUp, "me").y).toBeLessThan(who(wait, "me").y);
    });

    it("a square ball goes to the team-mate: tucked away for an assist, or cut out by the defender", () => {
      const spec = practiceSpec(2, false);
      expect(spec.canPass).toBe(true);
      const on = frameAt(base({ spec, pass: true, t: 4000, tick: 4000, shot: { pos: spec.at, result: "goal", t: 1200 } }));
      expect(on.headline).toBe("ASSIST!");
      expect(inGoal(on.ball)).toBe(true);
      expect(who(on, "mate").pose).toBe("up");
      const off = frameAt(base({ spec, pass: true, t: 4000, tick: 4000, shot: { pos: 0.5, result: "saved", t: 1200 } }));
      expect(off.headline).toBe("CUT OUT");
      expect(Math.abs(off.ball.x - who(off, "opp").x)).toBeLessThan(12);
    });

    it("a goalkeeper is the one in goal: he follows the marker, and holds, parries or is beaten", () => {
      const spec = practiceSpec(0, true);
      const live = frameAt(base({ spec, pos: 0.25 }));
      const me = who(live, "megk");
      expect(me.you).toBe(true);
      expect(me.x).toBeCloseTo(goalX(0.25));
      expect(live.men.some((m) => m.side === "oppgk")).toBe(false);
      const end = (pos: number) => {
        const result = judge(spec, pos);
        return frameAt(base({ spec, t: 3200, tick: 3200, shot: { pos, result, t: 1200 } }));
      };
      expect(end(spec.at).headline).toBe("HELD!");
      expect(end(spec.at).party).toBeGreaterThan(0);
      const beaten = end(spec.at < 0.5 ? 0.95 : 0.05);
      expect(beaten.headline).toBe("BEATEN");
      expect(inGoal(beaten.ball)).toBe(true);
      expect(beaten.party).toBe(-1);
    });

    it("reduced motion gets a still scene and the result at once, with no confetti", () => {
      const spec = practiceSpec(0, false);
      const f = frameAt(base({ spec, still: true, t: 1201, shot: { pos: spec.at, result: "perfect", t: 1200 } }));
      expect(f.headline).toBe("GOAL!");
      expect(f.party).toBe(-1);
      expect(frameAt(base({ still: true, t: 0 })).men.find((m) => m.side === "me")?.y).toBe(
        frameAt(base({ still: true, t: 5000 })).men.find((m) => m.side === "me")?.y,
      );
    });

    it("paints every variant inside the canvas, in the club's colours, and never in grass green", () => {
      const rects: { x: number; y: number; c: string }[] = [];
      const ctx = {
        fillStyle: "" as unknown,
        fillRect(x: number, y: number) {
          rects.push({ x, y, c: String(this.fillStyle) });
        },
      };
      const kit = { c1: "#0a4fa3", c2: "#ffffff" };
      for (const keeper of [false, true])
        for (let n = 0; n < 3; n++) {
          const spec = practiceSpec(n, keeper);
          for (const pos of [spec.at, 0.5, 0.02]) {
            const result = judge(spec, pos);
            paint(ctx, frameAt(base({ spec, t: 2600, tick: 2600, shot: { pos, result, t: 1200 } })), kit);
          }
          paint(ctx, frameAt(base({ spec })), kit);
        }
      expect(rects.length).toBeGreaterThan(2000);
      expect(rects.some((r) => r.c === "#0a4fa3")).toBe(true);
      expect(rects.every((r) => Number.isInteger(r.x) && Number.isInteger(r.y))).toBe(true);
      expect(rects.every((r) => r.x >= -24 && r.x <= W + 24 && r.y >= -12 && r.y <= H + 4)).toBe(true);
      // A club in green does not vanish into the pitch.
      expect(palette({ c1: "#0b7a3b", c2: "#ffffff" }).me.shirt).toBe("#ffffff");
    });

    it("the playable moment shows the scene in the club's kit, not a bar", () => {
      render(<ShotGame spec={practiceSpec(0, false)} title="Practice" onDone={() => {}} />);
      const scene = screen.getByTestId("shot-scene");
      expect(scene.tagName).toBe("CANVAS");
      expect(scene).toHaveAttribute("width", String(W));
      expect(screen.getByTestId("shot-goal")).toContainElement(scene);
    });
  });

  it("old saves load and carry on, with nothing new to backfill", () => {
    for (const row of oldSaves as unknown as { build: string; save: unknown }[]) {
      const g = loadGame(JSON.stringify(row.save));
      expect(g).not.toBeNull();
      if (!g) continue;
      const card = currentCard(g);
      expect(() => card?.choices.map((_, k) => playableChoice(g, card, k))).not.toThrow();
      const on = g.outcome ? step(g, (s, r) => next(s, r)) : g;
      expect(on.v).toBe(1);
      expect(JSON.stringify(on)).not.toMatch(/playable/);
    }
  });
});
