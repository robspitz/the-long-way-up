import { useCallback, useEffect, useRef, useState } from "react";
import {
  came,
  judge,
  played,
  posAt,
  practiceSpec,
  type Played,
  type ShotResult,
  type ShotSpec,
} from "@/game/playable";
import { cn } from "@/lib/utils";
import { Btn, Chip } from "./ui";

const LINES: Record<ShotResult, string> = {
  perfect: "Top corner. The keeper watched it go like a man watching his bus leave.",
  goal: "In. Not pretty, but nobody draws pictures on the scoresheet.",
  saved: "Saved. Too close to him. He barely moved, and made a meal of it anyway.",
  wide: "Wide. A steward in row F gets the only touch.",
  held: "Held. Clean as you like. You get up slowly, for effect.",
  save: "Saved. Fingertips, post, away.",
  beaten: "Beaten. You went early, or late, or somewhere else entirely.",
};
const PASS_LINES = {
  on: "Squared, and tucked away. Their goal, your assist, everybody's friend.",
  off: "Cut out. Should have shot, say the people who would have said the opposite.",
};
/** No moment lasts longer than this: the shot goes wherever the marker happens to be. */
const LIMIT_MS = 8000;

/**
 * One playable moment: an aiming marker sweeps across the goal, and one tap, click or press of
 * the space bar takes the shot (or, for a goalkeeper, makes the dive).
 */
export function ShotGame({
  spec,
  title,
  onDone,
  onSkip,
  doneLabel = "Continue",
}: {
  spec: ShotSpec;
  title: string;
  onDone: (r: Played) => void;
  /** Given in a career: the moment can be handed back to the text, at the usual odds. */
  onSkip?: () => void;
  doneLabel?: string;
}) {
  const [stage, setStage] = useState<"ask" | "pick" | "aim" | "done">(
    onSkip ? "ask" : spec.canPass ? "pick" : "aim",
  );
  const [pass, setPass] = useState(false);
  const [shot, setShot] = useState<{ pos: number; result: ShotResult } | null>(null);
  const marker = useRef<HTMLDivElement>(null);
  const t0 = useRef(0);
  const fired = useRef(false);
  const slow = useRef(1);

  const box = useRef<HTMLElement>(null);
  // On a phone the goal opens below the story: bring it, and its buttons, onto the screen.
  useEffect(() => {
    box.current?.scrollIntoView?.({ block: "center" });
  }, []);

  const shoot = useCallback(() => {
    if (fired.current) return;
    fired.current = true;
    const pos = posAt(performance.now() - t0.current, spec.period * slow.current);
    setShot({ pos, result: judge(spec, pos, pass) });
    setStage("done");
  }, [spec, pass]);

  useEffect(() => {
    if (stage !== "aim") return;
    // Anyone who has asked for less motion gets a slower marker and no flourishes.
    slow.current = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? 1.6 : 1;
    t0.current = performance.now();
    fired.current = false;
    let raf = 0;
    const tick = () => {
      const el = marker.current;
      if (el)
        el.style.left = `${posAt(performance.now() - t0.current, spec.period * slow.current) * 100}%`;
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    const limit = window.setTimeout(shoot, LIMIT_MS);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== " " && e.code !== "Space" && e.key !== "Enter") return;
      // Leave keyboard activation on Back/Skip alone; only the pitch (or the page) takes a shot.
      const target = e.target;
      if (target instanceof HTMLElement && target.closest("button") && target.closest("button")?.getAttribute("data-testid") !== "shot-goal") return;
      e.preventDefault();
      shoot();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(limit);
      window.removeEventListener("keydown", onKey);
    };
  }, [stage, spec, shoot]);

  const width = pass ? spec.passWidth : spec.width;
  const ok = shot ? came(shot.result) : false;
  const verb = spec.keeper ? "dive" : pass ? "pass" : "shoot";
  const line = shot
    ? pass
      ? ok
        ? PASS_LINES.on
        : PASS_LINES.off
      : LINES[shot.result]
    : "";
  // Where the keeper ends up: across to the ball when he saves it, the wrong way when he doesn't.
  const keeperAt = !shot ? 0.5 : shot.result === "saved" ? shot.pos : spec.at < 0.5 ? 0.68 : 0.32;

  return (
    <section
      ref={box}
      className="panel-pitch p-4"
      data-testid="shot-game"
      data-stage={stage}
      aria-label="Playable moment"
    >
      <div className="flex items-center justify-between gap-2">
        <Chip tone="amber">Playable moment · prototype</Chip>
        {spec.penalty && <Chip tone="muted">{spec.keeper ? "Penalty save" : "Penalty"}</Chip>}
      </div>
      <p className="mt-2 text-[1.02rem] font-semibold leading-snug">{title}</p>

      <button
        type="button"
        data-testid="shot-goal"
        data-pos={shot ? shot.pos.toFixed(3) : ""}
        disabled={stage !== "aim"}
        onPointerDown={(e) => {
          e.preventDefault();
          shoot();
        }}
        onClick={shoot}
        aria-label={`Tap to ${verb}`}
        className="relative mt-3 block h-48 w-full touch-none select-none overflow-hidden rounded-xl bg-pitch-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {/* The goal: posts, bar and a net. */}
        <span
          className="absolute inset-x-4 bottom-8 top-4 rounded-t-sm border-4 border-b-0 border-foreground/90"
          style={{
            backgroundImage:
              "repeating-linear-gradient(45deg, color-mix(in oklab, var(--foreground) 14%, transparent) 0 1px, transparent 1px 9px), repeating-linear-gradient(-45deg, color-mix(in oklab, var(--foreground) 14%, transparent) 0 1px, transparent 1px 9px)",
          }}
        >
          {stage !== "ask" && stage !== "pick" && (
            <>
              <span
                data-testid="shot-zone"
                className="absolute inset-y-0 border-x-2 border-pitch bg-pitch/40"
                style={{ left: `${(spec.at - width / 2) * 100}%`, width: `${width * 100}%` }}
              />
              <span
                className="absolute inset-y-0 bg-primary/75"
                style={{
                  left: `${(spec.at - spec.gold / 2) * 100}%`,
                  width: `${spec.gold * 100}%`,
                }}
              />
            </>
          )}
          {!spec.keeper && (
            <span
              className="absolute bottom-0 h-16 w-7 -translate-x-1/2 rounded-t-full transition-[left] duration-300"
              style={{ left: `${keeperAt * 100}%`, background: "color-mix(in oklab, var(--foreground) 72%, transparent)" }}
            />
          )}
          {stage === "aim" && (
            <span
              ref={marker}
              data-testid="shot-marker"
              className={cn(
                "absolute inset-y-0 -translate-x-1/2 bg-foreground shadow-[0_0_10px_var(--foreground)]",
                spec.keeper ? "w-3 rounded-full" : "w-1.5",
              )}
              style={{ left: "0%" }}
            />
          )}
          {shot && (
            <span
              className={cn(
                "absolute size-5 -translate-x-1/2 rounded-full border-2 border-background bg-foreground",
                shot.result === "wide" ? "top-[-14px] opacity-70" : "top-[38%]",
              )}
              style={{ left: `${shot.pos * 100}%` }}
            />
          )}
        </span>
        <span className="absolute inset-x-0 bottom-1.5 text-center font-display text-sm font-bold uppercase tracking-wider text-foreground/90">
          {stage === "aim"
            ? `Tap, click or press space to ${verb}`
            : stage === "done"
              ? ok
                ? spec.keeper
                  ? "Saved"
                  : pass
                    ? "Assist"
                    : "Goal"
                : spec.keeper
                  ? "Goal against"
                  : "No goal"
              : "Green is on target · gold is perfect"}
        </span>
      </button>

      <div className="mt-3 min-h-40" aria-live="polite">
        {stage === "ask" && (
          <div className="space-y-2">
            <Btn
              onClick={() => setStage(spec.canPass ? "pick" : "aim")}
              className="min-h-14"
            >
              Play it
            </Btn>
            <Btn variant="ghost" onClick={onSkip ?? (() => {})}>
              Let the text decide
            </Btn>
            <p className="text-center text-xs text-muted-foreground">
              Skipping costs nothing: the usual odds apply.
            </p>
          </div>
        )}
        {stage === "pick" && (
          <div className="space-y-2">
            <Btn
              onClick={() => {
                setPass(false);
                setStage("aim");
              }}
              className="min-h-14"
            >
              Shoot · the glory
            </Btn>
            <Btn
              variant="pitch"
              onClick={() => {
                setPass(true);
                setStage("aim");
              }}
              className="min-h-14"
            >
              Square it · easier, an assist
            </Btn>
          </div>
        )}
        {stage === "aim" && (
          <p className="text-center text-sm text-muted-foreground">
            {spec.keeper
              ? "Stop your gloves in the green: that's where it's going."
              : "Stop the marker in the green. Miss towards the middle and the keeper has it."}
          </p>
        )}
        {stage === "done" && shot && (
          <div className="space-y-3">
            <p
              data-testid="shot-result"
              data-result={shot.result}
              className={cn(
                "text-[1.02rem] leading-relaxed",
                ok ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {line}
            </p>
            <Btn onClick={() => onDone(played(shot.result, pass))}>{doneLabel}</Btn>
          </div>
        )}
      </div>
    </section>
  );
}

/** The switch on the front screen, and a practice go that touches no career. */
export function PlayableSettings({ on, onToggle }: { on: boolean; onToggle: (v: boolean) => void }) {
  const [practice, setPractice] = useState<{ n: number; keeper: boolean } | null>(null);
  return (
    <section className="panel p-4" data-testid="playable-settings">
      <button
        type="button"
        role="switch"
        aria-checked={on}
        data-testid="playable-toggle"
        onClick={() => onToggle(!on)}
        className="grid min-h-12 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="min-w-0">
          <span className="block font-display text-base font-bold uppercase tracking-wider">
            Playable moments (prototype)
          </span>
          <span className="block text-sm text-muted-foreground">
            {on ? "On" : "Off"} · {on ? "you can take" : "the text decides"} penalties, finals and
            big chances{on ? " yourself, or skip them" : ", as now"}.
          </span>
        </span>
        <span
          aria-hidden="true"
          className={cn(
            "relative h-7 w-12 shrink-0 rounded-full border border-input transition-colors",
            on ? "bg-pitch" : "bg-secondary",
          )}
        >
          <span
            className={cn(
              "absolute top-0.5 size-5.5 rounded-full bg-foreground transition-[left]",
              on ? "left-[1.45rem]" : "left-0.5",
            )}
          />
        </span>
      </button>
      <p className="mt-2 text-xs text-muted-foreground">
        Never used in the Daily Challenge, so every scored run is decided the same way.
      </p>
      {practice ? (
        <div className="mt-3" data-testid="practice">
          <ShotGame
            key={`${practice.keeper}-${practice.n}`}
            spec={practiceSpec(practice.n, practice.keeper)}
            title={
              practice.keeper
                ? "Practice save. Nothing rides on it."
                : "Practice shot. Nothing rides on it."
            }
            doneLabel="Another go"
            onDone={() => setPractice({ ...practice, n: practice.n + 1 })}
          />
          <Btn variant="ghost" className="mt-2" onClick={() => setPractice(null)}>
            Done practising
          </Btn>
        </div>
      ) : (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Btn
            variant="ghost"
            className="px-2 text-sm"
            onClick={() => setPractice({ n: 0, keeper: false })}
          >
            Try a shot
          </Btn>
          <Btn
            variant="ghost"
            className="px-2 text-sm"
            onClick={() => setPractice({ n: 0, keeper: true })}
          >
            Try a save
          </Btn>
        </div>
      )}
    </section>
  );
}
