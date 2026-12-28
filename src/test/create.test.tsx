import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Create } from "@/components/game/Create";

describe("creation name", () => {
  it("starts empty with the example placeholder and requires a name", () => {
    render(<Create onDone={() => {}} onBack={() => {}} />);

    const name = screen.getByLabelText("Name", { exact: true });
    expect(name).toHaveValue("");
    expect(name).toHaveAttribute("placeholder", "e.g. Rob Spitz");

    const next = screen.getByRole("button", { name: "Next" });
    expect(next).toBeDisabled();

    fireEvent.change(name, { target: { value: "Alex Example" } });
    expect(next).toBeEnabled();
  });
});
