import { useEffect, useRef, useState } from "react";
import { play } from "./sound";

/** True only where the device has said animation is fine; anything unsure gets no waiting. */
export function motionOK(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: no-preference)").matches === true
  );
}

/** How long an envelope takes to open: quick for an ordinary offer, slower for the big ones. */
export const OPEN_MS = { quick: 320, big: 900 } as const;
/** The letter's unfold, which follows the opening: ordinary about 0.6s in all, big about 1.3s. */
export const UNFOLD_MS = { quick: 280, big: 400 } as const;

/**
 * An opening animation in front of an action. A second tap skips it, reduced motion never sees
 * it, and the action happens exactly once either way. The paper is heard only with sound on.
 */
export function useOpening(onOpen: () => void, ms: number = OPEN_MS.quick) {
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
    if (opening || !motionOK()) {
      if (!opening) play("letter");
      return finish();
    }
    play("letter");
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
