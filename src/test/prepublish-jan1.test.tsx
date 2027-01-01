import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Create } from "@/components/game/Create";
import { DreamLetterPanel } from "@/components/game/Keepsakes";
import { Legacy } from "@/components/game/Screens";
import { myClub } from "@/game/core";
import { dreamVerdict } from "@/game/dream";
import { seasonHonour, trophyKind } from "@/game/honours";
import type { Game, PlayerSetup } from "@/game/types";
import { playCareer } from "./sim";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

function toDreamStep(onDone: (p: PlayerSetup) => void) {
  render(<Create onDone={onDone} onBack={() => {}} />);
  fireEvent.change(screen.getByPlaceholderText("e.g. Rob Spitz"), { target: { value: "Sam Test" } });
  for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(screen.getByTestId("dream-pick")).toBeInTheDocument();
}

describe("the dream is optional", () => {
  it("lets a new career start with no dream picked", () => {
    const onDone = vi.fn();
    toDreamStep(onDone);
    expect(screen.getByTestId("dream-none")).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Skip the dream and sign the forms" }));
    expect(onDone).toHaveBeenCalledTimes(1);
    const p = onDone.mock.calls[0]?.[0] as PlayerSetup;
    expect("dream" in p).toBe(false);
  });

  it("lets him change his mind: a dream picked and then dropped is not sealed", () => {
    const onDone = vi.fn();
    toDreamStep(onDone);
    fireEvent.click(screen.getByTestId("dream-worldcup"));
    expect(screen.getByTestId("dream-letter")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Seal it and sign the forms" })).toBeEnabled();
    fireEvent.click(screen.getByTestId("dream-none"));
    expect(screen.queryByTestId("dream-letter")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Skip the dream and sign the forms" }));
    expect("dream" in (onDone.mock.calls[0]?.[0] as PlayerSetup)).toBe(false);
  });

  it("still seals the dream he does pick", () => {
    const onDone = vi.fn();
    toDreamStep(onDone);
    fireEvent.click(screen.getByTestId("dream-caps"));
    fireEvent.click(screen.getByRole("button", { name: "Seal it and sign the forms" }));
    expect((onDone.mock.calls[0]?.[0] as PlayerSetup).dream).toBe("caps");
  });

  it("retires a career with no dream without a letter and without falling over", () => {
    const g = playCareer(3, "smart", 36);
    expect(g.phase).toBe("legacy");
    expect(g.player.dream).toBeUndefined();
    expect(dreamVerdict(g)).toBeNull();
    const panel = render(<DreamLetterPanel g={g} />);
    expect(panel.container.innerHTML).toBe("");
    panel.unmount();
    render(<Legacy g={g} onNew={() => {}} onEpilogue={() => {}} onStory={() => {}} />);
    expect(screen.queryByTestId("dream-sealed")).not.toBeInTheDocument();
    expect(screen.queryByTestId("dream-verdict")).not.toBeInTheDocument();
  }, 120_000);
});

describe("trebles at elite clubs", () => {
  it("happen in a few elite seasons in a hundred, and a quadruple almost never", () => {
    let elite = 0;
    let trebles = 0;
    let quads = 0;
    for (let seed = 1; seed <= 240; seed++) {
      playCareer(seed, "smart", 99, (g: Game) => {
        if (g.phase !== "report" || !g.report) return;
        const ci = myClub(g);
        if (!(ci.tier === 1 && ci.league.up === null && ci.league.base >= 76)) return;
        elite += 1;
        const club = g.report.trophies.filter((t) => !["intl", "award"].includes(trophyKind(t)));
        const n = seasonHonour(club)?.n ?? 0;
        if (n === 3) trebles += 1;
        if (n >= 4) quads += 1;
      });
    }
    expect(elite).toBeGreaterThan(300);
    const rate = (trebles + quads) / elite;
    expect(rate).toBeGreaterThan(0.012);
    expect(rate).toBeLessThan(0.045);
    expect(quads / elite).toBeLessThan(0.005);
  }, 600_000);
});
