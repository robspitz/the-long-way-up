import { createElement, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

/**
 * A headline whose longest word always fits its column. It is drawn at the size asked for, and
 * only if a word is still wider than the column (small phone, large system font) is the type
 * taken down until it fits, so a word is never cut in half or pushed under its neighbour.
 */
export function FitWords({
  as = "div",
  text,
  className,
  style,
  minPx = 13,
  testId,
}: {
  as?: "h1" | "h2" | "h3" | "div" | "span";
  text: string;
  className?: string;
  style?: CSSProperties;
  minPx?: number;
  testId?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [tick, setTick] = useState(0);
  const base = style?.fontSize === undefined ? "" : String(style.fontSize);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.fontSize = base;
    const wrap = el.style.overflowWrap;
    el.style.overflowWrap = "normal";
    for (let i = 0; i < 5 && el.scrollWidth > el.clientWidth + 1; i++) {
      const now = parseFloat(getComputedStyle(el).fontSize);
      const next = Math.max(minPx, now * (el.clientWidth / el.scrollWidth) * 0.98);
      if (next >= now) break;
      el.style.fontSize = `${next}px`;
    }
    el.style.overflowWrap = wrap;
  }, [text, base, minPx, tick]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const again = () => setTick((t) => t + 1);
    let width = el.clientWidth;
    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => {
        if (Math.abs(el.clientWidth - width) < 1) return;
        width = el.clientWidth;
        again();
      });
      ro.observe(el);
    }
    void document.fonts?.ready.then(again).catch(() => undefined);
    window.addEventListener("resize", again);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", again);
    };
  }, []);

  return createElement(
    as,
    { ref, className, style, "data-testid": testId, "data-fit": "" },
    text,
  );
}
