/** Called only from browser events: let their feedback paint before expensive work. */
export function afterPaint(work: () => void): () => void {
  let timer: number | undefined;
  const frame = window.requestAnimationFrame(() => {
    // A timer from the frame runs after its paint, unlike a microtask or the frame itself.
    timer = window.setTimeout(work, 0);
  });
  return () => {
    window.cancelAnimationFrame(frame);
    if (timer !== undefined) window.clearTimeout(timer);
  };
}