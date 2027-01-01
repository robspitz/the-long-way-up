import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  FastForward,
  Flag as FlagIcon,
  Heart,
  Users,
} from "lucide-react";
import { CHALLENGES, parseCode } from "@/game/challenges";
import { capFirst, clubInfo, compact, getClub, money } from "@/game/core";
import { ageNow, goalProgress } from "@/game/engine";
import { AFTER_OPTIONS } from "@/game/life";
import { mgrStanding } from "@/game/arcs";
import { bondLabel, kidAge, kidStage } from "@/game/home";
import { partnerWord } from "@/game/partner";
import { ownedList } from "@/game/shop";
import { AGENT_BLURB, cleanHandle, handleOf, MGR_STYLES } from "@/game/people";
import { goalsSoFar, monthsOf, oppName, seasonSoFar } from "@/game/season";
import type { Game, Match, Report } from "@/game/types";
import { cn } from "@/lib/utils";
import {
  Btn,
  Chip,
  Crest,
  Dots,
  Heading,
  ordinal,
  Panel,
  StickyBar,
  TableStrip,
  useCountUp,
} from "./ui";

import { FarewellPanel } from "./Keepsakes";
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

const shortName = (m: Match) =>
  oppName(m)
    .replace(/^(AFC|FC|SC|VfB|VfL|RB|1\. FC) /, "")
    .replace(/ (FC|AFC|CF)$/, "")
    .replace(/ United$/, " Utd")
    .replace(/ Athletic$/, " Ath")
    .replace(/ Wanderers$/, "")
    .replace(/ Rovers$/, " Rov")
    .replace(/^Borussia /, "");

/** One league game: opponent, score, and a dot for each goal you scored. */
function MatchChip({ m, i = 0 }: { m: Match; i?: number }) {
  const res = m.gf > m.ga ? "W" : m.gf === m.ga ? "D" : "L";
  return (
    <span
      data-testid="match"
      style={{ animationDelay: `${i * 55}ms` }}
      title={`${m.home ? "Home" : "Away"} v ${oppName(m)}, league`}
      className={cn(
        "tick-in inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium tabular-nums",
        res === "W"
          ? "bg-pitch/20 text-pitch"
          : res === "D"
            ? "bg-muted text-foreground/85"
            : "bg-destructive/20 text-destructive",
        m.star && "ring-1 ring-primary",
      )}
    >
      <span className="opacity-70">{m.home ? "H" : "A"}</span>
      <span className="max-w-20 truncate">{shortName(m)}</span>
      <span className="font-bold">
        {m.gf}-{m.ga}
      </span>
      {m.mine > 0 && (
        <span className="text-primary" aria-label={`You scored ${m.mine}`}>
          {"●".repeat(Math.min(4, m.mine))}
        </span>
      )}
    </span>
  );
}

function Move({ from, to }: { from: number; to: number }) {
  if (!from || from === to) return null;
  return to < from ? (
    <span className="inline-flex items-center text-pitch">
      <ArrowUp className="size-3.5" />
      {from - to}
    </span>
  ) : (
    <span className="inline-flex items-center text-destructive">
      <ArrowDown className="size-3.5" />
      {to - from}
    </span>
  );
}

/** Where the season has got to, shown above each event and match moment. */
export function SeasonStrip({ g }: { g: Game }) {
  if (!g.fixtures.length || g.cardMode !== "season") return null;
  const sf = seasonSoFar(g);
  const gp = goalProgress(g);
  const done = g.fixtures.filter((m) => m.done);
  const prev = g.cards[g.cardIndex - 1]?.at ?? 0;
  const before = g.fixtures[Math.max(0, prev - 1)];
  const fresh = done.slice(-Math.min(6, Math.max(1, done.length - prev)));
  return (
    <div
      data-testid="season-strip"
      className="screen-in mb-3 rounded-xl border border-border bg-card/80 p-3"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <span className="label-caps min-w-0 text-primary">
          <Dots
            text={
              done.length
                ? `${sf.month} · ${sf.played} of ${sf.total} played`
                : g.deduction > 0
                  ? `Before a ball is kicked · minus ${g.deduction} points`
                  : "Before a ball is kicked"
            }
          />
        </span>
        {done.length > 0 && (
          <span
            data-oneline
            data-testid="position"
            className="ml-auto flex shrink-0 items-baseline gap-1.5 whitespace-nowrap font-display text-lg font-bold"
          >
            {ordinal(sf.pos)}
            <span className="label-caps">of {sf.size}</span>
            <span className="self-center text-sm">
              <Move from={prev > 0 && before?.done ? before.pos : 0} to={sf.pos} />
            </span>
          </span>
        )}
      </div>
      {g.goal && (
        <div className="mt-1 text-xs text-foreground/85" data-testid="season-goal">
          <span className="label-caps mr-1">Season goal</span>
          {g.goal.text}
          {gp && (
            <span
              data-testid="goal-progress"
              className={cn(
                "ml-1.5 inline-block rounded-md px-1.5 py-0.5 font-display text-sm font-bold tabular-nums",
                gp.done ? "bg-pitch/20 text-pitch" : "bg-background/60 text-foreground",
              )}
            >
              {gp.label}
            </span>
          )}
        </div>
      )}
      {done.length > 0 && (
        <>
          <div className="mt-1 text-xs text-muted-foreground">
            Won {sf.w} · Drawn {sf.d} · Lost {sf.l}
            {g.player.position !== "GK" && (
              <span data-testid="goals-so-far"> · Your goals {goalsSoFar(g)}</span>
            )}
            {g.deduction > 0 && (
              <span className="text-destructive" data-testid="deduction">
                {" "}
                · {g.deduction} points deducted
              </span>
            )}
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {fresh.map((m, i) => (
              <MatchChip key={`${m.opp}${m.home ? "h" : "a"}${i}`} m={m} i={i} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/** The league season, game by game: scores, opponents, your goals and the table moving. */
export function SeasonTicker({ g, r, onDone }: { g: Game; r: Report; onDone: () => void }) {
  const total = r.matches.length;
  const quick = g.pace === "quick";
  const [shown, setShown] = useState(Math.min(r.seenTo, total));
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(total);
      return;
    }
    const id = window.setInterval(
      () => {
        setShown((n) => {
          if (n + 1 >= total) window.clearInterval(id);
          return Math.min(total, n + 1);
        });
      },
      quick ? 110 : 150,
    );
    return () => window.clearInterval(id);
  }, [total, quick]);
  const done = shown >= total;
  // Both paces wait for a tap: the results are there to be read, not flashed past.
  const rows = r.matches.slice(0, shown);
  const last = rows[rows.length - 1];
  const sum = rows.reduce(
    (a, m) => ({
      w: a.w + (m.gf > m.ga ? 1 : 0),
      d: a.d + (m.gf === m.ga ? 1 : 0),
      l: a.l + (m.gf < m.ga ? 1 : 0),
      goals: a.goals + m.mine,
    }),
    // Goals for the club he left in mid-season, and in the cups, are already his: the count starts from them.
    { w: 0, d: 0, l: 0, goals: (r.janGoals ?? 0) + (r.offGoals ?? 0) },
  );
  // The months are the ones that league plays in: March to December in a summer league.
  const months = monthsOf(clubInfo(g.clubMeta, r.clubId).league).map((name, mi) => ({ name, ms: rows.filter((m) => m.m === mi) })).filter(
    (x) => x.ms.length,
  );
  const size = r.table?.size ?? 0;
  return (
    <div>
      <Heading
        kicker={`The season · ${r.season}`}
        title={getClub(r.clubId).name}
        crestId={r.clubId}
        age={ageNow(g)}
        season={r.season}
      />
      <Panel pitch className="crowd overflow-hidden">
        <div className="relative cells-4 text-center" data-testid="ticker-tally">
          {(
            [
              ["Won", sum.w, "text-pitch"],
              ["Drawn", sum.d, "text-foreground"],
              ["Lost", sum.l, "text-destructive"],
              ["Position", last ? ordinal(last.pos) : "-", "text-primary"],
            ] as const
          ).map(([k, v, c]) => (
            <div key={k}>
              <div className={cn("font-display text-4xl font-extrabold tabular-nums", c)}>{v}</div>
              <div className="label-caps">{k}</div>
            </div>
          ))}
        </div>
        <div className="relative mt-3 h-1.5 overflow-hidden rounded-full bg-background/60">
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-200"
            style={{ width: `${(shown / Math.max(1, total)) * 100}%` }}
          />
        </div>
        <div className="relative mt-1.5 flex justify-between text-xs text-foreground/75">
          <span>
            {getClub(r.clubId).name}: {shown} of {total} league games
          </span>
          {g.player.position !== "GK" && <span data-testid="ticker-goals">Your goals: {sum.goals}</span>}
        </div>
      </Panel>
      <ol className="mt-3 space-y-1.5" data-testid="ticker">
        {months.map((mo, k) => {
          const end = mo.ms[mo.ms.length - 1]?.pos ?? 0;
          const prev = months[k - 1]?.ms;
          const from = prev?.[prev.length - 1]?.pos ?? 0;
          return (
            <li key={mo.name} className="rounded-xl border border-border bg-card/85 px-3 py-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-display text-lg font-bold uppercase text-primary">
                  {mo.name}
                </span>
                <span className="flex items-center gap-1.5 text-sm tabular-nums">
                  <Move from={from} to={end} />
                  <span className="font-display text-base font-bold">{ordinal(end)}</span>
                  {size > 0 && <span className="text-muted-foreground">of {size}</span>}
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {mo.ms.map((m, i) => (
                  <MatchChip key={i} m={m} />
                ))}
              </div>
              {mo.ms
                .filter((m) => m.note)
                .map((m, i) => (
                  <div key={i} className="mt-1 text-xs text-muted-foreground">
                    {m.note}
                  </div>
                ))}
            </li>
          );
        })}
      </ol>
      {done && (
        <p className="mt-3 text-sm text-foreground/85" data-testid="ticker-apps">
          Those are the club's {total} league games. You played in {r.apps} game
          {r.apps === 1 ? "" : "s"} this season, cups included.
        </p>
      )}
      {done && r.table && (
        <Panel className="mt-3">
          <div className="label-caps mb-7">Final table · {r.finish}</div>
          <TableStrip {...r.table} />
        </Panel>
      )}
      <StickyBar>
        {done ? (
          <Btn onClick={onDone}>
            Season report <ArrowRight className="size-5" />
          </Btn>
        ) : (
          <Btn variant="ghost" className="bg-secondary" onClick={() => setShown(total)}>
            <FastForward className="size-5" /> Skip to full time
          </Btn>
        )}
      </StickyBar>
    </div>
  );
}

export function PeoplePanel({ g, i = 3 }: { g: Game; i?: number }) {
  const pp = g.people;
  const f = pp.family;
  const style = MGR_STYLES.find((m) => m.id === pp.manager.style);
  const stand = mgrStanding(g.meters.trust);
  const row =
    "flex flex-wrap gap-x-3 gap-y-1 border-t border-border py-2.5 [&>*:first-child]:w-[5.2rem] [&>*:first-child]:shrink-0 [&>*:last-child]:min-w-36 [&>*:last-child]:flex-[1_1_0%]";
  return (
    <Panel i={i}>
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
          <div className="mt-1.5" data-testid="mgr-standing">
            <div className="flex items-center justify-between gap-2">
              <Chip tone={stand.tone}>{stand.label}</Chip>
              <span className="font-display text-sm font-bold tabular-nums">
                {Math.round(g.meters.trust)}
              </span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="meter-fill" style={{ width: `${Math.round(g.meters.trust)}%` }} />
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{stand.line}</p>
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
              {pp.rival.since ? ` Your rival since ${pp.rival.since}.` : ""}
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
            ? `${f.married ? "Married to" : "With"} your ${partnerWord(g)} ${f.partner}${f.married ? ` since ${f.married}` : ""}${f.job ? `, ${f.job}` : ""}.`
            : f.divorced
              ? "Divorced."
              : "Single, as far as your mum knows."}{" "}
          {f.partner && (
            <span data-testid="home-life">
              At home: <Chip tone={bondLabel(f.bond).tone}>{bondLabel(f.bond).label}</Chip>{" "}
            </span>
          )}
          {f.kids.length > 0 && (
            <span data-testid="kids">
              Kids: {f.kids.map((k, n) => `${k} (${kidStage(kidAge(g, n))})`).join(", ")}.
            </span>
          )}
        </div>
      </div>
    </Panel>
  );
}

/** A post, laid out the way posts are: handle, name, what was said, and who liked it. */
export function Post({ g, text: raw }: { g: Game; text: string }) {
  const text = cleanHandle(g, raw);
  const m = /^(@\S+): ([\s\S]*?)(?: \(([\d.,]+[km]?) likes\))?$/.exec(text);
  const handle = m?.[1] ?? handleOf(g);
  const body = capFirst((m?.[2] ?? text).replace(/^'([\s\S]*)'$/, "$1"));
  const likes = m?.[3];
  return (
    <div className="rounded-xl bg-muted/60 px-3 py-2 text-sm" data-testid="post">
      <div className="flex flex-wrap items-baseline gap-x-1.5">
        <span className="font-semibold text-primary" data-testid="post-handle">
          {handle}
        </span>
        <span className="text-muted-foreground">{g.player.name}</span>
      </div>
      <p className="mt-0.5 leading-snug">{body}</p>
      {likes && (
        <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
          <Heart className="size-3" /> {likes}
        </div>
      )}
    </div>
  );
}

export function LifePanel({ g }: { g: Game }) {
  const followers = useCountUp(g.followers);
  const things = [
    ...ownedList(g),
    g.flags["entourage"] ? "Entourage" : null,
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
      {g.chant && (
        <p className="mt-2 text-sm" data-testid="chant">
          <span className="label-caps mr-1">They sing</span>
          <span className="italic">{g.chant.text}</span>
          <span className="text-muted-foreground"> · {getClub(g.chant.clubId).name}</span>
        </p>
      )}
      {g.posts.length === 0 && (
        <div className="mt-1 text-sm text-muted-foreground">{handleOf(g)}</div>
      )}
      <div className="mt-2 space-y-1.5" data-testid="feed">
        {g.posts.slice(0, 3).map((p, i) => (
          <Post key={`${i}${p}`} g={g} text={p} />
        ))}
      </div>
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
        age={ageNow(g)}
        season={`${g.year}`}
      >
        {e.text}
      </Heading>
      <div className="mb-4">
        <FarewellPanel g={g} />
      </div>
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
