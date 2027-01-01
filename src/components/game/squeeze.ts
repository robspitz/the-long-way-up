import { useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * Tightens a row one step at a time until it fits. Level 0 is the full layout; while the row's
 * content is wider than the row, the level goes up (to `max`) and the caller hides or shrinks
 * something. It measures what the browser actually drew, so it holds on any phone width and any
 * system font size, which media queries cannot see.
 */
export function useSqueeze<T extends HTMLElement>(max: number, key: string) {
  const ref = useRef<T>(null);
  const [level, setLevel] = useState(0);
  const [tick, setTick] = useState(0);
  const width = useRef(0);

  // Whatever is in the row changed: start again from the full layout.
  useLayoutEffect(() => {
    setLevel(0);
  }, [key, tick]);

  useLayoutEffect(() => {
    const el = ref.current;
    if (el && level < max && el.scrollWidth > el.clientWidth + 1) setLevel(level + 1);
  }, [level, max, key, tick]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const again = () => setTick((t) => t + 1);
    width.current = el.clientWidth;
    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => {
        // Only a change of width: tightening may change the height, and must not start a loop.
        if (Math.abs(el.clientWidth - width.current) < 1) return;
        width.current = el.clientWidth;
        again();
      });
      ro.observe(el);
    }
    // Text is measured again once the real typeface has arrived.
    void document.fonts?.ready.then(again).catch(() => undefined);
    window.addEventListener("resize", again);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", again);
    };
  }, []);

  return [ref, level] as const;
}
