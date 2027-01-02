import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Game } from "@/components/game/Game";
import {
  SAVE_KEY,
  acceptOffer,
  afterReport,
  afterTournament,
  choose,
  chooseTraining,
  currentCard,
  leaveJanuary,
  loadGame,
  next,
  openWindow,
  safeStep,
  stay,
  step,
} from "@/game/engine";
import { shouldReload } from "@/lib/fresh-build";
import type { Game as Career } from "@/game/types";
import oldSaves from "./fixtures/old-saves.json";
import { playCareer } from "./sim";
import { myClub } from "@/game/core";

/** Careers saved by earlier published builds, each on a result screen showing a newspaper back page. */
const OLD = oldSaves as unknown as { build: string; playoff: boolean; save: unknown }[];

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  window.localStorage.clear();
});

/** Opens the saved career in the real game shell and presses Continue on the result screen. */
function pressContinue(save: unknown): void {
  window.localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  render(<Game />);
  vi.useFakeTimers();
  fireEvent.click(screen.getByRole("button", { name: "Continue career" }));
  expect(screen.getByRole("button", { name: "Opening career…" })).toBeDisabled();
  act(() => vi.advanceTimersByTime(50));
  vi.useRealTimers();
  expect(screen.getByTestId("fresh-page")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Continue" }));
  expect(screen.queryByTestId("fresh-page")).not.toBeInTheDocument();
  expect(screen.queryByTestId("tripped")).not.toBeInTheDocument();
  expect(screen.queryByText("This page didn't load")).not.toBeInTheDocument();
}

/** Plays on from wherever the save is, the way a player would, for a number of moves. */
function playOn(g0: Career, moves: number): Career {
  let g = g0;
  for (let i = 0; i < moves && g.phase !== "legacy" && g.phase !== "after"; i++) {
    if (g.phase === "cards") {
      const c = currentCard(g);
      if (!c) throw new Error("no card to play");
      g = g.outcome
        ? step(g, (s, r) => next(s, r))
        : step(g, (s, r) => choose(s, i % c.choices.length, r));
    } else if (g.phase === "report") g = step(g, (s, r) => afterReport(s, r));
    else if (g.phase === "hub") g = step(g, openWindow);
    else if (g.phase === "janNews") g = step(g, leaveJanuary);
    else if (g.phase === "window" || g.phase === "firstOffers") {
      const o = g.offers.find((x) => !x.gone);
      g =
        o && (g.contractYears <= 0 || g.phase === "firstOffers" || o.forced)
          ? step(g, (s, r) => acceptOffer(s, o.id, r, true))
          : step(g, (s, r) => stay(s, r));
    } else if (g.phase === "training") g = step(g, (s, r) => chooseTraining(s, "tech", r));
    else if (g.phase === "tournamentResult") g = step(g, (s, r) => afterTournament(s, r));
    else break;
  }
  return g;
}

describe("Continue after the newspaper back page", () => {
  it("ignores a second opening tap and cancels when Home is pressed before the paint", () => {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(OLD[0]?.save));
    render(<Game />);
    vi.useFakeTimers();
    const button = screen.getByRole("button", { name: "Continue career" });
    fireEvent.click(button);
    fireEvent.click(button);
    expect(screen.getByRole("button", { name: "Opening career…" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "The Long Way Up" }));
    act(() => vi.advanceTimersByTime(50));
    expect(screen.queryByTestId("fresh-page")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Continue career" })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Continue career" }));
    act(() => vi.advanceTimersByTime(50));
    expect(screen.getByTestId("fresh-page")).toBeInTheDocument();
  });

  it("moves on from every back page in fresh careers, play-offs included", () => {
    const seen = new Set<string>();
    let pressed = 0;
    let playoffs = 0;
    for (const seed of [3, 8, 14, 21, 30, 41, 52, 63, 77, 90]) {
      playCareer(seed, "smart", 99, undefined, "open", "England", (g) => {
        if (g.phase !== "cards" || !g.outcome?.page) return;
        const last = g.cardMode === "season" && g.cardIndex === g.cards.length - 1;
        const key = `${currentCard(g)?.id}|${last}|${seed}`;
        // A back page with a play-off behind it is always pressed, however often the card came up.
        // Guarantee this transition rather than hoping the sampled seeds finish
        // in a play-off place AND print their last cutting on the last card.
        let save = g;
        const league = myClub(g).league;
        if (last && playoffs === 0 && league.up && league.po > 0 && g.fixtures.length) {
          save = structuredClone(g);
          for (const fixture of save.fixtures) fixture.done = true;
          const final = save.fixtures[save.fixtures.length - 1];
          if (final) final.pos = league.autoUp + 1;
          save.flags["cupEnd"] = save.year;
          delete save.flags["po"];
        }
        const after = last ? step(save, (s, r) => next(s, r)) : null;
        const po = !!after && after.flags["po"] === after.year && after.phase === "cards";
        if (seen.has(key) && !po) return;
        seen.add(key);
        if (po) playoffs++;
        pressContinue(save);
        cleanup();
        pressed++;
      });
    }
    expect(pressed).toBeGreaterThanOrEqual(8);
    expect(playoffs).toBeGreaterThan(0);
  }, 240_000);

  it.each(OLD)("carries on a career saved by build $build", ({ save, playoff }) => {
    const g = loadGame(JSON.stringify(save));
    expect(g).not.toBeNull();
    if (!g) return;
    expect(g.outcome?.page).toBeTruthy();
    const after = step(g, (s, r) => next(s, r));
    if (playoff) expect(currentCard(after)?.stage).toMatch(/play-off/);
    pressContinue(save);
    // And then two more seasons of it without a stumble.
    const later = playOn(g, 160);
    expect(later.seasonNo).toBeGreaterThan(g.seasonNo);
  }, 60_000);

  it("includes an old save whose next screen is a play-off", () => {
    expect(OLD.some((o) => o.playoff)).toBe(true);
  });
});

describe("A rule that falls over", () => {
  it("hands the career back untouched instead of taking the page down", () => {
    const g = loadGame(JSON.stringify(OLD[0]?.save));
    expect(g).not.toBeNull();
    if (!g) return;
    const r = safeStep(g, () => {
      throw new ReferenceError("Can't find variable: PLAYOFF_SEMI");
    });
    expect(r.g).toBe(g);
    expect(r.error).toBeInstanceOf(ReferenceError);
    expect(safeStep(g, (s, rng) => next(s, rng)).error).toBeNull();
  });
});

describe("An open tab on an old build", () => {
  it("reloads once for each newer build, and not when it is current", () => {
    expect(shouldReload("202612282024", "202612290950", null)).toBe(true);
    expect(shouldReload("202612282024", "202612290950", "202612282243")).toBe(true);
    expect(shouldReload("202612282024", "202612290950", "202612290950")).toBe(false);
    expect(shouldReload("202612290950", "202612290950", null)).toBe(false);
    expect(shouldReload("202612282024", undefined, null)).toBe(false);
  });
});
