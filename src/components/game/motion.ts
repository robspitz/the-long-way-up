import { useEffect, useRef, useState } from "react";

/** True only where the device has said animation is fine; anything unsure gets no waiting. */
export function motionOK(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: no-preference)").matches === true
  );
}

/**
 * A short opening animation in front of an action. A second tap skips it, reduced motion never
 * sees it, and the action happens exactly once either way.
 */
export function useOpening(onOpen: () => void, ms = 560) {
  const [opening, setOpening] = useState(false);
  const timer = useRef<number | null>(null);
  const done = useRef(false);
  const act = useRef(onOpen);
  act.current = onOpen;
  const finish = () => {
    if (done.current) return;
    done.current = true;
    if (timer.current !== null) window.clearTimeout(timer.current);
    act.current();
  };
  const start = () => {
    if (opening || !motionOK()) return finish();
    setOpening(true);
    timer.current = window.setTimeout(finish, ms);
  };
  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );
  return { opening, start };
}
