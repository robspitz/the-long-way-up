import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BoardTable } from "@/components/game/Daily";
import { ClubPicker } from "@/components/game/ClubPicker";
import { Game as GameShell } from "@/components/game/Game";
import { startCareer } from "@/game/challenges";
import { CLUBS } from "@/game/clubs";
import { rngFrom } from "@/game/core";
import { dailySpec, startDaily } from "@/game/daily";
import { loadGame, newGame, SAVE_KEY } from "@/game/engine";
import type { Board } from "@/lib/daily.functions";
import type { Offer, PlayerSetup } from "@/game/types";

const setup: PlayerSetup = {
  name: "Test Player",
  nation: "England",
  position: "CM",
  foot: "Right",
  trait: "Engine",
  personality: "Professional",
  background: "Non-League Kid",
  mode: "open",
  pace: "quick",
};

const withoutIds = (offers: Offer[]) => offers.map(({ id: _id, ...offer }) => offer);

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe("Start at your club", () => {
  it("starts at sixteen with the selected club, for every club in the game", () => {
    for (const club of CLUBS) {
      const g = startCareer(setup, 19, null, club.id);
      expect(g.age, club.id).toBe(16);
      expect(g.offers, club.id).toHaveLength(1);
      expect(g.offers[0]?.clubId, club.id).toBe(club.id);
    }
  });

  it("leaves ordinary random offers and the Daily Challenge start unchanged", () => {
    const r = rngFrom(123);
    const original = newGame(setup, r.rng);
    const ordinary = startCareer(setup, 123, null);
    expect(withoutIds(ordinary.offers)).toEqual(withoutIds(original.offers));
    expect(ordinary.offers.length).toBeGreaterThan(1);

    const day = "2026-12-30";
    const daily = startDaily("Test Player", day, true);
    expect(daily.offers).toHaveLength(1);
    expect(daily.offers[0]?.clubId).toBe(dailySpec(day).startClub);
    expect(daily.daily).toEqual({ day, scored: true });
  });

  it("searches by club name and returns the club id", () => {
    const onPick = vi.fn();
    render(<ClubPicker onPick={onPick} />);
    fireEvent.click(screen.getByTestId("club-start-trigger"));
    fireEvent.change(screen.getByLabelText("Search clubs"), {
      target: { value: "Maccabi Tel Aviv" },
    });
    fireEvent.click(screen.getByRole("option", { name: /^Maccabi Tel Aviv,/ }));
    expect(onPick).toHaveBeenCalledWith("maccabi-tel-aviv");
  });

  it("warns before replacing a live career, and backing out keeps it", () => {
    const live = startCareer(setup, 4, null);
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(live));
    render(<GameShell />);

    fireEvent.click(screen.getByTestId("club-start-trigger"));
    fireEvent.change(screen.getByLabelText("Search clubs"), { target: { value: "Barcelona" } });
    fireEvent.click(screen.getByRole("option", { name: /^Barcelona,/ }));
    expect(screen.getByTestId("finish-warning")).toHaveTextContent(/still going/);
    fireEvent.click(screen.getByTestId("finish-keep"));
    expect(screen.queryByTestId("finish-warning")).not.toBeInTheDocument();
    expect(loadGame(window.localStorage.getItem(SAVE_KEY))?.player.name).toBe(live.player.name);

    fireEvent.click(screen.getByTestId("club-start-trigger"));
    fireEvent.change(screen.getByLabelText("Search clubs"), { target: { value: "Barcelona" } });
    fireEvent.click(screen.getByRole("option", { name: /^Barcelona,/ }));
    fireEvent.click(screen.getByTestId("finish-new"));
    expect(screen.getByTestId("club-start-note")).toHaveTextContent("Barcelona");
    expect(screen.getByTestId("keeping-note")).toHaveTextContent(live.player.name);
    // The old save is still there until the new career is actually signed.
    expect(loadGame(window.localStorage.getItem(SAVE_KEY))?.player.name).toBe(live.player.name);
  });
});

describe("Daily leaderboard presentation", () => {
  const board: Board = {
    day: "2026-12-31",
    top: [
      { name: "First", score: 400, clubId: "stockport-county" },
      { name: "Second", score: 300, clubId: "altrincham" },
      { name: "Third", score: 200, clubId: "rangers" },
      { name: "Fourth", score: 100, clubId: "barcelona" },
    ],
    total: 4,
    rank: null,
    percentile: null,
    yesterday: null,
    error: null,
  };

  it("labels the table Top 100 and gives medals to the top three only", () => {
    render(<BoardTable board={board} mine={null} />);
    expect(screen.getByTestId("daily-top-label")).toHaveTextContent("Top 100");
    expect(screen.getByRole("img", { name: "Gold medal" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Silver medal" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Bronze medal" })).toBeInTheDocument();
    expect(screen.getByTestId("daily-place-4")).toHaveTextContent("4");
    expect(screen.queryByTestId("daily-place-5")).not.toBeInTheDocument();
  });

  it("keeps the Top 100 label when nobody has finished yet", () => {
    render(<BoardTable board={{ ...board, top: [], total: 0 }} mine={null} />);
    expect(screen.getByTestId("daily-top-label")).toHaveTextContent("Top 100");
    expect(screen.getByText(/Nobody has finished/)).toBeInTheDocument();
  });
});
