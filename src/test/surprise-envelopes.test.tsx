import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Create } from "@/components/game/Create";
import { SealedEnvelope } from "@/components/game/Keepsakes";
import { startCareer } from "@/game/challenges";
import { seeded } from "@/game/core";
import { surpriseFill } from "@/game/create";
import type { PlayerSetup } from "@/game/types";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const blank: PlayerSetup = {
  name: "",
  nation: "England",
  position: "CM",
  foot: "Right",
  trait: "Engine",
  personality: "Professional",
  background: "Non-League Kid",
  mode: "open",
  pace: "full",
};

describe("Surprise me", () => {
  it("changes name, nationality, position, foot, background and dream on every tap", () => {
    for (let s = 1; s <= 40; s++) {
      const r = seeded(s);
      let p = blank;
      for (let tap = 0; tap < 3; tap++) {
        const n = surpriseFill(p, new Set(), r);
        expect(n.name.trim().split(" ").length).toBeGreaterThanOrEqual(2);
        for (const k of ["name", "nation", "position", "foot", "background", "dream"] as const)
          expect(n[k], `${k} on tap ${tap + 1}, seed ${s}`).not.toBe(p[k]);
        p = n;
      }
    }
  });

  it("never invents Rob Spitz, and leaves a name the player typed alone", () => {
    for (let s = 1; s <= 200; s++) {
      expect(surpriseFill(blank, new Set(), seeded(s)).name).not.toBe("Rob Spitz");
      expect(surpriseFill({ ...blank, name: "Sam Test" }, new Set(["name"]), seeded(s)).name).toBe("Sam Test");
    }
  });

  it("three taps show three different players and deal three different sets of first clubs", () => {
    const dice = seeded(77);
    vi.spyOn(Math, "random").mockImplementation(() => dice());
    const onDone = vi.fn();
    render(<Create onDone={onDone} onBack={() => {}} />);
    const shown: string[] = [];
    const clubs: string[] = [];
    for (let tap = 1; tap <= 3; tap++) {
      fireEvent.click(screen.getByTestId("surprise"));
      const card = screen.getByTestId("surprise-card");
      expect(card).toHaveAttribute("data-roll", String(tap));
      shown.push(card.textContent ?? "");
      // The name field itself shows the new name, not just the summary.
      expect(screen.getByLabelText("Name", { exact: true })).not.toHaveValue("");
      fireEvent.click(screen.getByRole("button", { name: "Sign the forms" }));
      const [p, seed] = onDone.mock.calls[tap - 1] as [PlayerSetup, number];
      expect(typeof seed).toBe("number");
      clubs.push(
        startCareer(p, seed, null)
          .offers.map((o) => o.clubId)
          .sort()
          .join(","),
      );
    }
    expect(new Set(shown).size).toBe(3);
    expect(new Set(onDone.mock.calls.map((c) => c[1])).size).toBe(3);
    expect(new Set(clubs).size).toBe(3);
  });

  it("keeps the dice of a seeded career, and says so", () => {
    const onDone = vi.fn();
    render(<Create onDone={onDone} onBack={() => {}} seedCode="ABC123" />);
    fireEvent.click(screen.getByTestId("surprise"));
    expect(screen.getByTestId("surprise-dice-note")).toHaveTextContent("keeps its dice");
    fireEvent.click(screen.getByRole("button", { name: "Sign the forms" }));
    expect(onDone.mock.calls[0]?.[1]).toBeNull();
  });

  it("without a tap, creation is as it was: four steps and no dice of its own", () => {
    const onDone = vi.fn();
    render(<Create onDone={onDone} onBack={() => {}} />);
    expect(screen.queryByTestId("surprise-card")).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Name", { exact: true }), { target: { value: "Sam Test" } });
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Skip the dream and sign the forms" }));
    expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ name: "Sam Test" }), null);
  });
});

describe("creation is no longer than it was", () => {
  it("signs from the third screen without a dream: four taps, as before the dream existed", () => {
    const onDone = vi.fn();
    render(<Create onDone={onDone} onBack={() => {}} />);
    fireEvent.change(screen.getByLabelText("Name", { exact: true }), { target: { value: "Sam Test" } });
    expect(screen.queryByTestId("skip-dream")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByTestId("skip-dream"));
    expect(onDone).toHaveBeenCalledTimes(1);
    expect("dream" in (onDone.mock.calls[0]?.[0] as PlayerSetup)).toBe(false);
  });
});

describe("opening an envelope", () => {
  const motion = (ok: boolean) => {
    window.matchMedia = ((q: string) => ({
      matches: ok && q.includes("no-preference"),
      media: q,
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
  };
  const real = window.matchMedia;
  afterEach(() => {
    window.matchMedia = real;
  });

  it("plays a short opening, then shows the letter once", () => {
    motion(true);
    vi.useFakeTimers();
    const onOpen = vi.fn();
    render(<SealedEnvelope clubId="stockport-county" from="Stockport County" line="League One" onOpen={onOpen} />);
    const env = screen.getByTestId("envelope");
    fireEvent.click(env);
    expect(env).toHaveAttribute("data-opening", "yes");
    expect(screen.getByTestId("seal-broken")).toBeInTheDocument();
    expect(onOpen).not.toHaveBeenCalled();
    act(() => void vi.advanceTimersByTime(700));
    expect(onOpen).toHaveBeenCalledTimes(1);
    act(() => void vi.advanceTimersByTime(2000));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("never holds anyone up for longer than 0.6 seconds", () => {
    motion(true);
    vi.useFakeTimers();
    const onOpen = vi.fn();
    render(<SealedEnvelope clubId="stockport-county" from="Stockport County" line="League One" onOpen={onOpen} />);
    fireEvent.click(screen.getByTestId("envelope"));
    act(() => void vi.advanceTimersByTime(600));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("a second tap skips the animation", () => {
    motion(true);
    vi.useFakeTimers();
    const onOpen = vi.fn();
    render(<SealedEnvelope clubId="stockport-county" from="Stockport County" line="League One" onOpen={onOpen} />);
    fireEvent.click(screen.getByTestId("envelope"));
    fireEvent.click(screen.getByTestId("envelope"));
    expect(onOpen).toHaveBeenCalledTimes(1);
    act(() => void vi.advanceTimersByTime(2000));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("opens at once for anyone who has asked for reduced motion", () => {
    motion(false);
    const onOpen = vi.fn();
    render(<SealedEnvelope clubId="stockport-county" from="Stockport County" line="League One" onOpen={onOpen} />);
    fireEvent.click(screen.getByTestId("envelope"));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
});
