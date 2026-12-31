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
import { H, W, frameAt, paint, type Kit } from "./PitchScene";
import { Btn, Chip } from "./ui";

/** The kit worn in practice, and wherever a club's colours are not to hand. */
const PRACTICE_KIT: Kit = { c1: "#f5b942", c2: "#14161c" };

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
 * One playable moment, played out as a pixel-art match scene: he runs in on goal while an aiming
 * marker sweeps across it, and one tap, click or press of the space bar takes the shot (or, for a
 * goalkeeper, makes the dive). The result is read once, at the tap; the scene only shows it.
 */
export function ShotGame({
  spec,
  title,
  onDone,
  onSkip,
  doneLabel = "Continue",
  kit = PRACTICE_KIT,
}: {
  spec: ShotSpec;
  /** His club's two colours, for the shirts and the crowd. */
  kit?: Kit;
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
  const [shot, setShot] = useState<{ pos: number; result: ShotResult; t: number } | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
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
    const t = performance.now() - t0.current;
    const pos = posAt(t, spec.period * slow.current);
    setShot({ pos, result: judge(spec, pos, pass), t });
    setStage("done");
  }, [spec, pass]);

  useEffect(() => {
    if (stage !== "aim") return;
    // Anyone who has asked for less motion gets a slower marker and no flourishes.
    slow.current = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? 1.6 : 1;
    t0.current = performance.now();
    fired.current = false;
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
      window.clearTimeout(limit);
      window.removeEventListener("keydown", onKey);
    };
  }, [stage, spec, shoot]);

  // The scene: redrawn every frame from the clock, so the picture can never disagree with the tap.
  useEffect(() => {
    const el = canvas.current;
    // The test browser has no canvas; the rules above do not need one.
    if (!el || /jsdom/i.test(window.navigator.userAgent)) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const aiming = stage === "aim";
    let raf = 0;
    const draw = () => {
      const now = performance.now();
      const t = aiming || shot ? now - t0.current : 0;
      paint(
        ctx,
        frameAt({
          spec,
          pass,
          aiming,
          t,
          pos: aiming ? posAt(t, spec.period * slow.current) : null,
          shot,
          tick: now,
          still,
        }),
        kit,
      );
      // Once the celebration has run its course the last frame simply stays up.
      if (!shot || still || t - shot.t < 5000) raf = window.requestAnimationFrame(draw);
    };
    draw();
    return () => window.cancelAnimationFrame(raf);
  }, [stage, spec, pass, shot, kit]);

  const ok = shot ? came(shot.result) : false;
  const verb = spec.keeper ? "dive" : pass ? "pass" : "shoot";
  const line = shot
    ? pass
      ? ok
        ? PASS_LINES.on
        : PASS_LINES.off
      : LINES[shot.result]
    : "";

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
        className="relative mt-3 block w-full touch-none select-none overflow-hidden rounded-xl bg-pitch-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <canvas
          ref={canvas}
          width={W}
          height={H}
          aria-hidden="true"
          data-testid="shot-scene"
          className="block h-auto w-full [image-rendering:pixelated]"
        />
        {stage !== "done" && (
          <span className="absolute inset-x-0 bottom-0 bg-background/70 py-1.5 text-center font-display text-sm font-bold uppercase tracking-wider text-foreground">
            {stage === "aim"
              ? `Tap, click or press space to ${verb}`
              : "Green is on target · gold is perfect"}
          </span>
        )}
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
              ? "You're the keeper under the arrow. Dive when you're in the green: that's where it's going."
              : pass
                ? "Release it when the marker is in the green and he's through."
                : "Shoot when the marker is in the green. Towards the middle and the keeper has it."}
          </p>
        )}
        {stage === "done" && shot && (
          <div className="space-y-3">
            <p
              // Held back a beat so the words do not beat the ball to the net.
              style={{ animation: "pop-in 0.3s ease-out 1s both" }}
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
