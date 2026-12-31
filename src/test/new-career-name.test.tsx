import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Game as GameShell } from "@/components/game/Game";
import { startCareer } from "@/game/challenges";
import { SAVE_KEY } from "@/game/engine";
import type { PlayerSetup } from "@/game/types";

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

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe("new career names", () => {
  it("starts a fresh device with an empty name, the grey example placeholder and Next disabled", () => {
    render(<GameShell />);
    fireEvent.click(screen.getByRole("button", { name: "Start a career" }));

    const input = screen.getByLabelText("Name");
    expect(input).toHaveValue("");
    expect(input).toHaveAttribute("placeholder", "e.g. Rob Spitz");
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
    expect(screen.getByTestId("keeping-note")).toHaveTextContent("Your player's career");
    expect(screen.queryByTestId("name-prefill-note")).not.toBeInTheDocument();

    fireEvent.change(input, { target: { value: "New Player" } });
    expect(screen.getByRole("button", { name: "Next" })).toBeEnabled();
  });

  it("uses the last saved career name in the warning and offers an editable prefill", () => {
    const saved = startCareer({ ...setup, name: "Aisha Player" }, 42, null);
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(saved));
    render(<GameShell />);

    fireEvent.click(screen.getByRole("button", { name: "Start a new career" }));
    expect(screen.getByText(/Aisha Player's career will vanish/)).toBeInTheDocument();
    expect(screen.queryByText(/Rob Spitz's career will vanish/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId("restart-delete"));
    fireEvent.click(screen.getByTestId("restart-delete"));

    const input = screen.getByLabelText("Name");
    expect(input).toHaveValue("Aisha Player");
    expect(input).toHaveAttribute("placeholder", "e.g. Rob Spitz");
    expect(screen.getByTestId("name-prefill-note")).toHaveTextContent("You can edit it");
    expect(screen.getByRole("button", { name: "Next" })).toBeEnabled();
    expect(screen.getByTestId("keeping-note")).toHaveTextContent("Aisha Player's career");

    fireEvent.change(input, { target: { value: "A different name" } });
    expect(input).toHaveValue("A different name");
  });

  it("uses the saved name in the challenge warning too, never a universal Rob Spitz", () => {
    const saved = startCareer({ ...setup, name: "Different Person" }, 7, null);
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(saved));
    render(<GameShell />);

    fireEvent.click(screen.getByTestId("club-start-trigger"));
    fireEvent.change(screen.getByLabelText("Search clubs"), { target: { value: "Barcelona" } });
    fireEvent.click(screen.getByRole("option", { name: /^Barcelona,/ }));
    expect(screen.getByTestId("finish-warning")).toHaveTextContent("Different Person's career");
    expect(screen.getByTestId("finish-warning")).not.toHaveTextContent("Rob Spitz");
  });
});
