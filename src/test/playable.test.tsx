import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Game as GameShell } from "@/components/game/Game";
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
