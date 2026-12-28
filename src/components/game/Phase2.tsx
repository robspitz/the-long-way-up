import { useEffect, useState, type CSSProperties } from "react";
import { ArrowRight, FastForward, Flag as FlagIcon, Heart, Users } from "lucide-react";
import { CHALLENGES, parseCode } from "@/game/challenges";
import { compact, getClub, money } from "@/game/core";
import { AFTER_OPTIONS } from "@/game/life";
import { AGENT_BLURB, handleOf, MGR_STYLES } from "@/game/people";
import type { Game, Report } from "@/game/types";
import { cn } from "@/lib/utils";
import { Btn, Chip, Crest, Heading, Panel, useCountUp } from "./ui";

const COLORS = ["var(--primary)", "var(--pitch)", "var(--foreground)", "oklch(0.7 0.18 30)"];

/** A shower of paper for trophies. Stays in its box for anyone who prefers no motion. */
export function Confetti() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden motion-reduce:hidden"
      aria-hidden="true"
      data-testid="confetti"
    >
      {Array.from({ length: 44 }, (_, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={
            {
              left: `${(i * 37) % 100}%`,
              background: COLORS[i % COLORS.length],
              animationDelay: `${(i % 11) * 90}ms`,
              animationDuration: `${2200 + ((i * 53) % 1400)}ms`,
              "--drift": `${((i * 29) % 120) - 60}px`,
              "--spin": `${360 + ((i * 71) % 720)}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/** The season going by, month by month, before the report lands. */
export function SeasonTicker({ g, r, onDone }: { g: Game; r: Report; onDone: () => void }) {
  const total = r.ticker.length;
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(total);
      return;
    }
    const id = window.setInterval(() => {
      setShown((n) => {
        if (n + 1 >= total) window.clearInterval(id);
        return Math.min(total, n + 1);
      });
    }, 430);
    return () => window.clearInterval(id);
  }, [total]);
  const done = shown >= total;
  const rows = r.ticker.slice(0, shown);
  const sum = rows.reduce((a, m) => ({ w: a.w + m.w, d: a.d + m.d, l: a.l + m.l }), {
    w: 0,
    d: 0,
    l: 0,
  });
  return (
    <div>
      <Heading
        kicker={`The season · ${r.season}`}
        title={getClub(r.clubId).name}
        crestId={r.clubId}
        age={g.age}
        season={r.season}
      />
      <Panel pitch className="crowd overflow-hidden">
        <div className="relative grid grid-cols-3 gap-2 text-center" data-testid="ticker-tally">
          {(
            [
              ["Won", sum.w, "text-pitch"],
              ["Drawn", sum.d, "text-foreground"],
              ["Lost", sum.l, "text-destructive"],
            ] as const
          ).map(([k, v, c]) => (
            <div key={k}>
              <div className={cn("font-display text-5xl font-extrabold tabular-nums", c)}>{v}</div>
              <div className="label-caps">{k}</div>
            </div>
          ))}
        </div>
        <div className="relative mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-300"
            style={{ width: `${(shown / Math.max(1, total)) * 100}%` }}
          />
        </div>
      </Panel>
      <ol className="mt-3 space-y-1.5" data-testid="ticker">
        {rows.map((m) => (
          <li
            key={m.month}
            className="tick-in grid grid-cols-[3rem_minmax(0,1fr)] items-center gap-3 rounded-xl border border-border bg-card/80 px-3 py-2"
          >
            <span className="font-display text-xl font-bold uppercase text-primary">{m.month}</span>
            <span className="min-w-0">
              <span className="flex flex-wrap gap-1">
                {Array.from({ length: m.w }, (_, i) => (
                  <span key={`w${i}`} className="size-3.5 rounded-sm bg-pitch" title="Win" />
                ))}
                {Array.from({ length: m.d }, (_, i) => (
                  <span key={`d${i}`} className="size-3.5 rounded-sm bg-muted-foreground/60" />
                ))}
                {Array.from({ length: m.l }, (_, i) => (
                  <span key={`l${i}`} className="size-3.5 rounded-sm bg-destructive" />
                ))}
                <span className="sr-only">
                  {m.w} won, {m.d} drawn, {m.l} lost
                </span>
              </span>
              {m.note && (
                <span className="mt-0.5 block truncate text-sm text-muted-foreground">
                  {m.note}
                </span>
              )}
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-4">
        {done ? (
          <Btn onClick={onDone}>
            Season report <ArrowRight className="size-5" />
          </Btn>
        ) : (
          <Btn variant="ghost" onClick={() => setShown(total)}>
            <FastForward className="size-5" /> Skip to full time
          </Btn>
        )}
      </div>
    </div>
  );
}

export function PeoplePanel({ g }: { g: Game }) {
  const pp = g.people;
  const f = pp.family;
  const style = MGR_STYLES.find((m) => m.id === pp.manager.style);
  const row = "grid grid-cols-[5.2rem_minmax(0,1fr)] gap-3 border-t border-border py-2.5";
  return (
    <Panel i={3}>
      <div className="label-caps mb-1 flex items-center gap-1.5">
        <Users className="size-3.5" /> Your people
      </div>
      <div className={cn(row, "border-t-0")}>
        <span className="label-caps pt-0.5">Manager</span>
        <div className="min-w-0">
          <div className="font-semibold">
            {pp.manager.name} <Chip tone="amber">{pp.manager.style}</Chip>
          </div>
          <div className="text-sm text-muted-foreground">
            {style?.blurb} In charge since {pp.manager.since}.
          </div>
        </div>
      </div>
      <div className={row}>
        <span className="label-caps pt-0.5">Rival</span>
        <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-2.5">
          {pp.rival.clubId ? <Crest clubId={pp.rival.clubId} size={30} /> : <span />}
          <div className="min-w-0">
            <div className="font-semibold" data-testid="rival-name">
              {pp.rival.name}{" "}
              <span className="font-display text-lg font-bold text-primary">
                {Math.round(pp.rival.ovr)}
              </span>
            </div>
            <div className="text-sm text-muted-foreground">
              {pp.rival.retired
                ? "Retired. Now on the television."
                : pp.rival.clubId
                  ? `${g.player.position}, ${getClub(pp.rival.clubId).name}.`
                  : `Also a ${g.player.position}. Also sixteen.`}{" "}
              {pp.rival.seasons > 0 &&
                `You've finished ahead in ${pp.rival.ahead} of ${pp.rival.seasons} seasons.`}
            </div>
          </div>
        </div>
      </div>
      <div className={row}>
        <span className="label-caps pt-0.5">Mentor</span>
        <div className="min-w-0">
          <div className="font-semibold">{pp.mentor.name}</div>
          <div className="text-sm text-muted-foreground first-letter:uppercase">
            {pp.mentor.role}.
          </div>
        </div>
      </div>
      <div className={row}>
        <span className="label-caps pt-0.5">Agent</span>
        <div className="min-w-0">
          <div className="font-semibold">
            {pp.agent.name} <Chip>{pp.agent.style}</Chip>
          </div>
          <div className="text-sm text-muted-foreground">{AGENT_BLURB[pp.agent.style]}</div>
        </div>
      </div>
      <div className={row}>
        <span className="label-caps pt-0.5">Family</span>
        <div className="min-w-0 text-sm text-muted-foreground">
          <span className="first-letter:uppercase">
            {f.parent.replace(/^y/, "Y")}, Row F, seat 12.
          </span>{" "}
          {f.partner
            ? `${f.married ? "Married to" : "With"} ${f.partner}${f.married ? ` since ${f.married}` : ""}.`
            : f.divorced
              ? "Divorced."
              : "Single, as far as your mum knows."}{" "}
          {f.kids.length > 0 && `Kids: ${f.kids.join(", ")}.`}
        </div>
      </div>
    </Panel>
  );
}

export function LifePanel({ g }: { g: Game }) {
  const followers = useCountUp(g.followers);
  const things = [
    g.flags["house"] ? "House" : null,
    g.flags["cars"] ? "Daft car" : null,
    g.flags["foundation"] ? "Foundation" : null,
    g.flags["home_paid"] ? "Mum's mortgage: paid" : null,
    g.invested > 0 ? `${money(g.invested)} invested` : null,
    g.sponsor ? `${g.sponsor.name} · ${money(g.sponsor.yearly)}/yr` : null,
  ].filter((x): x is string => x !== null);
  return (
    <Panel i={4}>
      <div className="flex items-center justify-between gap-3">
        <span className="label-caps flex items-center gap-1.5">
          <Heart className="size-3.5" /> Off the pitch
        </span>
        <span className="font-display text-xl font-bold tabular-nums" data-testid="followers">
          {compact(followers)} <span className="label-caps">followers</span>
        </span>
      </div>
      <div className="mt-1 text-sm text-muted-foreground">{handleOf(g)}</div>
      {g.posts[0] && <p className="mt-2 rounded-xl bg-muted/60 px-3 py-2 text-sm">{g.posts[0]}</p>}
      {things.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {things.map((t) => (
            <Chip key={t} tone="pitch">
              {t}
            </Chip>
          ))}
        </div>
      )}
    </Panel>
  );
}

export function AfterScreen({ g, onPick }: { g: Game; onPick: (id: string) => void }) {
  const e = g.ending;
  if (!e) return null;
  return (
    <div>
      <Heading
        kicker={e.kind === "forced" ? "Full time" : "Retired"}
        title="What now?"
        age={g.age}
        season={`${g.year}`}
      >
        {e.text}
      </Heading>
      <p className="label-caps mb-2">The rest of your life</p>
      <div className="space-y-2">
        {AFTER_OPTIONS.map((o, i) => (
          <button
            key={o.id}
            type="button"
            onClick={() => onPick(o.id)}
            style={{ animationDelay: `${i * 70}ms` }}
            className="panel rise-in w-full p-4 text-left transition duration-200 hover:border-primary/60 active:scale-[0.99]"
          >
            <div className="font-display text-xl font-bold uppercase tracking-wide">{o.title}</div>
            <p className="mt-0.5 text-sm text-muted-foreground">{o.blurb}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

export function ChallengesScreen({
  onPick,
  onBack,
}: {
  onPick: (challenge: string | null, seed: number | null) => void;
  onBack: () => void;
}) {
  const [code, setCode] = useState("");
  const parsed = parseCode(code);
  return (
    <div>
      <Heading kicker="Challenge careers" title="Same start. Same dice.">
        Pick a challenge, or type in a seed code somebody sent you. Two people with the same code
        and the same player get the same career to make a mess of.
      </Heading>
      <div className="space-y-2">
        {CHALLENGES.map((c, i) => (
          <button
            key={c.id}
            type="button"
            onClick={() => onPick(c.id, null)}
            style={{ animationDelay: `${i * 60}ms` }}
            className="panel rise-in w-full p-4 text-left transition duration-200 hover:border-primary/60 active:scale-[0.99]"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="font-display text-xl font-bold uppercase tracking-wide">
                {c.name}
              </span>
              <FlagIcon className="size-4 shrink-0 text-primary" />
            </div>
            <p className="mt-0.5 text-sm text-muted-foreground">{c.blurb}</p>
            <p className="mt-1.5 text-sm">{c.goal}</p>
          </button>
        ))}
        <Panel>
          <label htmlFor="seed" className="label-caps mb-1.5 block">
            Seed code
          </label>
          <input
            id="seed"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 12))}
            placeholder="e.g. HAT-0K3F9Z"
            autoComplete="off"
            className="h-12 w-full rounded-xl border border-input bg-muted/60 px-4 font-display text-xl tracking-widest outline-hidden placeholder:text-muted-foreground/60 focus-visible:border-primary"
          />
          {code.length > 0 && !parsed && (
            <p className="mt-1.5 text-sm text-destructive">
              That isn't a code we recognise. They look like HAT-0K3F9Z.
            </p>
          )}
          <Btn
            className="mt-3"
            disabled={!parsed}
            onClick={() => parsed && onPick(parsed.challenge, parsed.seed)}
          >
            Play this code
          </Btn>
        </Panel>
        <Btn variant="ghost" onClick={onBack}>
          Back
        </Btn>
      </div>
    </div>
  );
}
