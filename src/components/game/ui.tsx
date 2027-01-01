import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { BADGES } from "@/game/badges";
import { FLAG } from "@/game/data";
import { getClub } from "@/game/core";
import { initials } from "@/game/core";
import { cn } from "@/lib/utils";
import { FitWords } from "./fit";

function isLight(hex: string): boolean {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 150;
}

function CssCrest({ clubId, size }: { clubId: string; size: number }) {
  const club = getClub(clubId);
  const ini = initials(club.name);
  const style = {
    "--c1": club.c1,
    "--c2": club.c2,
    width: size,
    height: size * 1.16,
    fontSize: size * (ini.length >= 3 ? 0.32 : 0.4),
    color: isLight(club.c1) ? "#101614" : "#ffffff",
    textShadow: isLight(club.c1) ? "none" : "0 1px 2px rgba(0,0,0,.55)",
  } as CSSProperties;
  return (
    <span
      className="inline-flex shrink-0 drop-shadow-[0_3px_6px_rgba(0,0,0,0.5)]"
      aria-hidden="true"
    >
      <span className="crest" style={style}>
        {ini}
      </span>
    </span>
  );
}

/** The club's real badge, falling back to a crest drawn from its colours and initials. */
export function Crest({
  clubId,
  size = 44,
  eager = false,
}: {
  clubId: string;
  size?: number;
  /** For badges on screen at first load: fetch them straight away. */
  eager?: boolean;
}) {
  const src = BADGES[clubId];
  const [failed, setFailed] = useState<string | null>(null);
  if (!src || failed === src) return <CssCrest clubId={clubId} size={size} />;
  return (
    <span
      className="inline-grid shrink-0 place-items-center drop-shadow-[0_3px_6px_rgba(0,0,0,0.5)]"
      style={{ width: size, height: size * 1.16 }}
    >
      <img
        src={`${src}/small`}
        alt=""
        data-badge={clubId}
        width={size}
        height={size}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(src)}
        className="max-h-full max-w-full object-contain"
      />
    </span>
  );
}

export function Flag({ nation, size = 20 }: { nation: string; size?: number }) {
  const code = FLAG[nation];
  const [failed, setFailed] = useState(false);
  if (!code || failed) return null;
  return (
    <img
      src={`https://flagcdn.com/w40/${code}.png`}
      alt=""
      width={size}
      height={Math.round(size * 0.7)}
      loading="lazy"
      onError={() => setFailed(true)}
      className="inline-block shrink-0 rounded-[3px] object-cover"
      style={{ width: size, height: Math.round(size * 0.7) }}
    />
  );
}

/** The player's age, big enough to read from the back of the stand. */
export function AgeBadge({
  age,
  season,
  small = false,
}: {
  age: number;
  season?: string | undefined;
  small?: boolean;
}) {
  return (
    <div
      data-testid="age-badge"
      role="img"
      aria-label={`Age ${age}${season ? `, ${season} season` : ""}`}
      className={cn(
        "pop-in shrink-0 rounded-xl border border-primary/60 bg-background/90 text-center shadow-(--shadow-glow)",
        small ? "px-2.5 py-1" : "px-3.5 py-1.5",
      )}
    >
      <div className="label-caps text-primary">Age</div>
      <div
        className={cn(
          "font-display font-extrabold leading-none text-primary tabular-nums",
          small ? "text-3xl" : "text-5xl",
        )}
      >
        {age}
      </div>
      {season ? (
        <div className="mt-0.5 font-display text-[0.68rem] font-semibold tracking-wider text-foreground/85">
          {season}
        </div>
      ) : null}
    </div>
  );
}

/** Counts up (or down) to a number, unless the player prefers things to hold still. */
export function useCountUp(target: number, ms = 900): number {
  const [n, setN] = useState(target);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(target);
      return;
    }
    let raf = 0;
    let start = 0;
    let from = 0;
    setN((cur) => {
      from = cur;
      return cur;
    });
    const tick = (t: number) => {
      if (!start) start = t;
      const k = Math.min(1, (t - start) / ms);
      setN(Math.round(from + (target - from) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return n;
}

export function Meter({
  label,
  value,
  compact = false,
  from,
}: {
  label: string;
  value: number;
  compact?: boolean;
  /** Start the bar here and let it grow or shrink to the value. */
  from?: number;
}) {
  const v = Math.round(Math.max(0, Math.min(100, value)));
  const [shown, setShown] = useState(from ?? v);
  useEffect(() => {
    const id = window.setTimeout(() => setShown(v), from === undefined ? 0 : 350);
    return () => window.clearTimeout(id);
  }, [v, from]);
  return (
    <div className={cn(compact && "min-w-max flex-[1_1_0%]")} data-testid="meter">
      <div className={cn("mb-1 flex items-baseline justify-between", compact ? "gap-1" : "gap-2")}>
        <span
          {...(compact ? { "data-oneline": true } : {})}
          className={cn("label-caps whitespace-nowrap", compact && "text-[0.62rem] tracking-[0.1em]")}
        >
          {label}
        </span>
        <span
          className={cn(
            "font-display font-bold tabular-nums",
            compact ? "text-sm" : "text-base",
            v < 30 ? "text-destructive" : "text-foreground",
          )}
        >
          {v}
        </span>
      </div>
      <div
        className={cn("overflow-hidden rounded-full bg-muted", compact ? "h-1.5" : "h-2.5")}
        role="meter"
        aria-label={label}
        aria-valuenow={v}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="meter-fill"
          style={{
            width: `${shown}%`,
            ...(from !== undefined ? { animation: "none", transitionDuration: "1100ms" } : {}),
            ...(v < 30 ? { background: "var(--destructive)" } : {}),
          }}
        />
      </div>
    </div>
  );
}

export function Panel({
  children,
  className,
  pitch = false,
  i,
}: {
  children: ReactNode;
  className?: string;
  pitch?: boolean;
  i?: number;
}) {
  return (
    <section
      className={cn(pitch ? "panel-pitch" : "panel", "rise-in p-4", className)}
      style={i !== undefined ? ({ "--i": i } as CSSProperties) : undefined}
    >
      {children}
    </section>
  );
}

export function Btn({
  children,
  onClick,
  variant = "primary",
  className,
  disabled = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "danger" | "pitch";
  className?: string;
  disabled?: boolean;
}) {
  const styles = {
    primary:
      "bg-(image:--gradient-amber) text-primary-foreground shadow-(--shadow-glow) hover:brightness-110",
    pitch: "bg-pitch text-primary-foreground hover:brightness-110",
    ghost: "border border-input bg-secondary/60 text-foreground hover:bg-accent",
    danger:
      "border border-destructive/50 bg-destructive/10 text-destructive hover:bg-destructive/20",
  }[variant];
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-5 font-display text-lg font-bold uppercase tracking-wider transition duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        styles,
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Chip({
  children,
  tone = "muted",
}: {
  children: ReactNode;
  tone?: "muted" | "amber" | "pitch" | "bad";
}) {
  const t = {
    muted: "bg-muted text-muted-foreground",
    amber: "bg-amber-soft text-primary",
    pitch: "bg-pitch/15 text-pitch",
    bad: "bg-destructive/15 text-destructive",
  }[tone];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider",
        t,
      )}
    >
      {children}
    </span>
  );
}

export function Stat({ label, value, sub }: { label: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <div className="rounded-xl bg-muted/60 px-3 py-2.5">
      <div className="label-caps">{label}</div>
      <div className="font-display text-2xl font-bold leading-tight">{value}</div>
      {sub ? <div className="text-xs leading-snug text-muted-foreground">{sub}</div> : null}
    </div>
  );
}

/**
 * A headline size that lets the longest word of the text fit its column: the size asked for,
 * shrunk only as far as that word needs. Needs an `@container` parent.
 */
export function fitWord(text: string, rem: number, min = 1.5, perChar = 0.54): string {
  const longest = Math.max(1, ...text.split(/[\s-]+/).map((w) => w.length));
  return `clamp(${min}rem, calc(100cqi / ${(longest * perChar).toFixed(2)}), ${rem}rem)`;
}

export function Heading({
  kicker,
  title,
  children,
  crestId,
  age,
  season,
}: {
  kicker?: string;
  title: string;
  children?: ReactNode;
  crestId?: string;
  age?: number;
  season?: string;
}) {
  return (
    <header className="screen-in mb-4 pt-2">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          {kicker ? <div className="label-caps mb-1.5 text-primary">{kicker}</div> : null}
          <div
            className={
              crestId ? "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3" : undefined
            }
          >
            {crestId ? <Crest clubId={crestId} size={52} /> : null}
            <div className="@container min-w-0">
              <FitWords
                as="h1"
                text={title}
                className="font-extrabold text-balance"
                style={{ fontSize: fitWord(title, 2.6) }}
              />
            </div>
          </div>
        </div>
        {age !== undefined ? <AgeBadge age={age} season={season} /> : null}
      </div>
      {children ? (
        <p className="mt-2 text-[0.95rem] leading-relaxed text-foreground/85">{children}</p>
      ) : null}
    </header>
  );
}

/** Keeps the main button within reach of a thumb, however long the screen above it is. */
export function StickyBar({
  children,
  className,
  inFlow = false,
}: {
  children: ReactNode;
  className?: string;
  /** Sits under the content instead of floating over it: for a screen whose words must all be read. */
  inFlow?: boolean;
}) {
  return (
    <div
      data-testid="sticky-bar"
      data-flow={inFlow || undefined}
      className={cn(
        inFlow
          ? "-mx-4 px-4 pt-1 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
          : "sticky bottom-0 z-30 -mx-4 mt-4 bg-linear-to-t from-background from-70% to-transparent px-4 pt-5 pb-[max(0.75rem,env(safe-area-inset-bottom))]",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Text with " · " in it that only ever breaks at the dots, never in the middle of a phrase. */
export function Dots({ text }: { text: string }) {
  const parts = text.split(" · ");
  return (
    <>
      {parts.map((p, i) => (
        <span key={i} className="inline-block max-w-full">
          {p}
          {i < parts.length - 1 ? " ·\u00a0" : ""}
        </span>
      ))}
    </>
  );
}

const ORD = ["th", "st", "nd", "rd"];
export const ordinal = (n: number) => {
  const v = n % 100;
  return `${n}${ORD[(v - 20) % 10] ?? ORD[v] ?? "th"}`;
};

/** The league table as a strip: promotion at one end, the drop at the other, you marked. */
export function TableStrip({
  place,
  size,
  up,
  playoff,
  down,
  rpo = 0,
}: {
  place: number;
  size: number;
  up: number;
  playoff: number;
  down: number;
  rpo?: number | undefined;
}) {
  return (
    <div data-testid="table-strip" role="img" aria-label={`Finished ${ordinal(place)} of ${size}`}>
      <div className="flex items-end gap-[2px]">
        {Array.from({ length: size }, (_, i) => {
          const pos = i + 1;
          const zone =
            pos <= up
              ? "bg-pitch"
              : pos <= up + playoff
                ? "bg-pitch/40"
                : pos > size - down
                  ? "bg-destructive/70"
                  : pos > size - down - rpo
                    ? "bg-destructive/35"
                    : "bg-muted-foreground/25";
          const zoneName =
            pos <= up
              ? "up"
              : pos <= up + playoff
                ? "playoff"
                : pos > size - down
                  ? "down"
                  : pos > size - down - rpo
                    ? "rpo"
                    : "mid";
          return (
            <span key={pos} className="relative flex-1" data-zone={zoneName} data-pos={pos}>
              {pos === place && (
                <span className="pop-in absolute -top-6 left-1/2 -translate-x-1/2 rounded-md bg-primary px-1.5 font-display text-sm font-extrabold text-primary-foreground tabular-nums">
                  {pos}
                </span>
              )}
              <span
                className={cn(
                  "block rounded-[2px]",
                  zone,
                  pos === place ? "h-5 ring-2 ring-primary" : "h-3",
                )}
              />
            </span>
          );
        })}
      </div>
      <div className="mt-1.5 flex flex-wrap justify-between gap-x-3 text-[0.68rem] text-muted-foreground">
        <span>1st</span>
        <span className="flex flex-wrap gap-x-3">
          {up > 0 && (
            <span>
              <i className="mr-1 inline-block size-2 rounded-[2px] bg-pitch" />
              Promotion
            </span>
          )}
          {playoff > 0 && (
            <span>
              <i className="mr-1 inline-block size-2 rounded-[2px] bg-pitch/40" />
              Play-offs
            </span>
          )}
          {rpo > 0 && (
            <span>
              <i className="mr-1 inline-block size-2 rounded-[2px] bg-destructive/35" />
              Relegation play-off
            </span>
          )}
          {down > 0 && (
            <span>
              <i className="mr-1 inline-block size-2 rounded-[2px] bg-destructive/70" />
              Relegation
            </span>
          )}
        </span>
        <span>{ordinal(size)}</span>
      </div>
    </div>
  );
}
