import { afterEach, describe, expect, it, vi } from "vitest";
import { afterPaint } from "@/lib/after-paint";

afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

describe("career opening yields to a feedback paint", () => {
  it("does no work in the click or animation-frame callback", () => {
    vi.useFakeTimers();
    let frame: FrameRequestCallback | undefined;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => { frame = cb; return 1; });
    const work = vi.fn();
    afterPaint(work);
    expect(work).not.toHaveBeenCalled();
    frame?.(0);
    expect(work).not.toHaveBeenCalled();
    vi.runAllTimers();
    expect(work).toHaveBeenCalledTimes(1);
  });
  it("cancels a frame when the button unmounts", () => {
    vi.useFakeTimers();
    const work = vi.fn();
    const cancel = afterPaint(work);
    cancel();
    vi.runAllTimers();
    expect(work).not.toHaveBeenCalled();
  });
  it("cancels work even if the frame has already run", () => {
    vi.useFakeTimers();
    let frame: FrameRequestCallback | undefined;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => { frame = cb; return 1; });
    const work = vi.fn();
    const cancel = afterPaint(work);
    frame?.(0);
    cancel();
    vi.runAllTimers();
    expect(work).not.toHaveBeenCalled();
  });
});