import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CalendarDays, Flame, Share2, Trophy } from "lucide-react";
import { toast } from "sonner";
import { getClub } from "@/game/core";
import { dailyParts, dailyScore, dailySpec, liveStreak, nextStreak } from "@/game/daily";
import { dayLabel, ukDay } from "@/game/dailyDay";
import { POSITIONS } from "@/game/data";
import { loadGame } from "@/game/engine";
import type { Game } from "@/game/types";
import { getDailyBoard, submitDailyScore, type Board } from "@/lib/daily.functions";
import { cn } from "@/lib/utils";
import { renderDailyImage } from "./dailyImage";
import { downloadBlob } from "./legacyImage";
import { Btn, Crest, Flag, Heading, Panel } from "./ui";

export const DAILY_KEY = "the-long-way-up:daily";
const LOCAL_KEY = "the-long-way-up:daily-meta";

/** What this device remembers about the daily: who it is, the streak, and which days it has played. */
export interface DailyLocal {
  device: string;
  name: string;
  streak: { last: string; n: number } | null;
  runs: Record<string, { score?: number; submitted?: boolean }>;
}

const newDevice = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `d-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

/** Browser only: call from an effect or a handler, never while rendering. */
export function readDaily(): DailyLocal {
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY);
    if (raw) {
      const d = JSON.parse(raw) as Partial<DailyLocal>;
      if (d && typeof d.device === "string")
        return {
          device: d.device,
          name: d.name ?? "",
          streak: d.streak ?? null,
          runs: d.runs ?? {},
        };
    }
  } catch {
    /* blocked or corrupt: start again */
  }
  const fresh: DailyLocal = { device: newDevice(), name: "", streak: null, runs: {} };
  writeDaily(fresh);
  return fresh;
}
export function writeDaily(d: DailyLocal): void {
  try {
    // Only the last few days matter.
    const days = Object.keys(d.runs).sort().slice(-4);
    const runs = Object.fromEntries(days.map((k) => [k, d.runs[k] ?? {}]));
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify({ ...d, runs }));
  } catch {
    /* storage full or blocked */
  }
}

/** Marks today as played: the first run of the day is the scored one. */
export function beginDaily(name: string, day: string): { scored: boolean } {
  const d = readDaily();
  const scored = d.runs[day] === undefined;
  d.name = name;
  if (scored) d.runs[day] = {};
  d.streak = nextStreak(d.streak, day);
  writeDaily(d);
  return { scored };
}

const posName = (id: string) => POSITIONS.find((p) => p.id === id)?.name ?? id;
const fmt = (n: number) => n.toLocaleString("en-GB");

/** The front-screen card: today's date, the start everyone gets, and one button. */
export function DailyCard({
  careerName,
  onPlay,
  onResume,
  onBoard,
}: {
  careerName: string;
  onPlay: (name: string, day: string) => void;
  onResume: () => void;
  onBoard: (day: string) => void;
}) {
  const [day, setDay] = useState<string | null>(null);
  const [local, setLocal] = useState<DailyLocal | null>(null);
  const [saved, setSaved] = useState<Game | null>(null);
  const [name, setName] = useState("");
  useEffect(() => {
    const d = readDaily();
    setDay(ukDay());
    setLocal(d);
    setName(d.name || careerName);
    setSaved(loadGame(window.localStorage.getItem(DAILY_KEY)));
  }, [careerName]);
  const spec = useMemo(() => (day ? dailySpec(day) : null), [day]);
  if (!day || !spec || !local) return <div className="h-44" />;
  const run = local.runs[day];
  const mine = saved && saved.daily?.day === day ? saved : null;
  const over = mine !== null && ["legacy", "story", "epilogue", "after"].includes(mine.phase);
  const going = mine !== null && !over;
  const streak = liveStreak(local.streak, day);
  const club = getClub(spec.startClub);
  const clean = name.trim().slice(0, 28);
  return (
    <section
      aria-label="Today's Challenge"
      data-testid="daily-card"
      className="rounded-2xl border border-primary/50 bg-card p-4 shadow-(--shadow-card)"
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <div className="label-caps flex items-center gap-1.5 text-primary">
          <CalendarDays className="size-4" aria-hidden />
          Today's Challenge · {dayLabel(day)}
        </div>
        {streak > 0 && (
          <span
            data-testid="daily-streak"
            className="inline-flex items-center gap-1 rounded-full border border-primary/40 px-2 py-0.5 text-xs font-semibold text-primary"
          >
            <Flame className="size-3.5" aria-hidden />
            {streak} day{streak === 1 ? "" : "s"}
          </span>
        )}
      </div>
      <div className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
        <Crest clubId={spec.startClub} size={52} eager />
        <div className="min-w-0">
          <div className="font-display text-2xl font-bold uppercase leading-tight text-balance">
            {club.name}
          </div>
          <div className="mt-0.5 flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
            <Flag nation={spec.setup.nation} size={16} />
            <span className="min-w-0">
              {spec.setup.nation} · {posName(spec.setup.position)} · age 16
            </span>
          </div>
        </div>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        One career a day, the same start and the same dice for everybody. Only the decisions are
        yours.
      </p>
      {run?.score !== undefined && (
        <p className="mt-2 text-sm" data-testid="daily-done">
          You scored <span className="font-bold text-primary">{fmt(run.score)}</span> today.
        </p>
      )}
      {!going && !run && (
        <div className="mt-3">
          <label htmlFor="daily-name" className="label-caps mb-1 block">
            Name on the leaderboard
          </label>
          <input
            id="daily-name"
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 28))}
            placeholder="e.g. Rob Spitz"
            autoComplete="off"
            className="h-11 w-full rounded-xl border border-input bg-muted/60 px-3 text-base outline-hidden placeholder:text-muted-foreground/60 focus-visible:border-primary"
          />
        </div>
      )}
      <div className="mt-3 space-y-2">
        {going ? (
          <Btn onClick={onResume}>Carry on today's challenge</Btn>
        ) : run ? (
          <>
            {over && <Btn onClick={onResume}>See today's result</Btn>}
            <Btn variant="ghost" onClick={() => onPlay(local.name || clean || "A. N. Other", day)}>
              Play it again (won't count)
            </Btn>
          </>
        ) : (
          <Btn
            disabled={!clean}
            onClick={() => {
              if (clean) onPlay(clean, day);
            }}
          >
            Play today's challenge
          </Btn>
        )}
        <button
          type="button"
          onClick={() => onBoard(day)}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
        >
          <Trophy className="size-4" aria-hidden />
          Today's leaderboard
        </button>
      </div>
    </section>
  );
}

/** The running score in the header while a daily career is being played. */
export function DailyBadge({ g }: { g: Game }) {
  const score = useMemo(() => dailyScore(g), [g]);
  return (
    <span
      data-testid="daily-badge"
      aria-label={`Daily Challenge, score so far ${score}`}
      className="inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-primary/50 bg-primary/10 px-2 text-sm font-bold tabular-nums text-primary"
    >
      <CalendarDays className="size-4" aria-hidden />
      Daily · {fmt(score)}
    </span>
  );
}

const MEDALS = [
  { icon: "🥇", label: "Gold" },
  { icon: "🥈", label: "Silver" },
  { icon: "🥉", label: "Bronze" },
] as const;

type BoardMine = { name: string; score: number; clubId: string };

function Rows({ board, mine }: { board: Board; mine: BoardMine | null }) {
  // The first row that matches his name and score is his.
  const at = mine ? board.top.findIndex((r) => r.name === mine.name && r.score === mine.score) : -1;
  return (
    <ol className="divide-y divide-border" data-testid="daily-rows">
      {board.top.map((r, i) => {
        const medal = MEDALS[i];
        return (
          <li
            key={`${i}-${r.name}`}
            className={cn(
              "grid grid-cols-[minmax(2rem,auto)_auto_minmax(0,1fr)_auto] items-center gap-2 py-2 text-[0.95rem]",
              i === at && "rounded-lg bg-selected px-2 font-semibold text-primary",
            )}
          >
            <span
              className="text-center tabular-nums text-muted-foreground"
              data-testid={`daily-place-${i + 1}`}
            >
              {medal ? (
                <span role="img" aria-label={`${medal.label} medal`} title={`${medal.label} medal`}>
                  {medal.icon}
                </span>
              ) : (
                i + 1
              )}
            </span>
            <Crest clubId={r.clubId} size={22} />
            <span className="truncate">{r.name}</span>
            <span className="font-bold tabular-nums">{fmt(r.score)}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** The table itself, kept separate from the request so its labels and medals can be tested. */
export function BoardTable({ board, mine }: { board: Board; mine: BoardMine | null }) {
  return (
    <div>
      {mine && board.rank !== null && (
        <div
          data-testid="daily-rank"
          className="mb-3 grid grid-cols-[auto_auto_minmax(0,1fr)_auto] items-center gap-2 rounded-xl border border-primary/50 bg-selected px-3 py-2.5 font-semibold text-primary"
        >
          <span className="tabular-nums">#{board.rank}</span>
          <Crest clubId={mine.clubId} size={22} />
          <span className="truncate">{mine.name}</span>
          <span className="tabular-nums">{fmt(mine.score)}</span>
        </div>
      )}
      <div className="label-caps mb-1" data-testid="daily-top-label">
        Top 100 <span className="text-muted-foreground">· {fmt(board.total)} today</span>
      </div>
      {board.top.length === 0 ? (
        <p className="py-4 text-center text-sm text-muted-foreground">
          Nobody has finished today's challenge yet. Somebody has to be first.
        </p>
      ) : (
        <Rows board={board} mine={mine} />
      )}
      {board.yesterday && (
        <div className="mt-4 border-t border-border pt-3" data-testid="daily-yesterday">
          <div className="label-caps mb-1.5">Yesterday's winner</div>
          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 text-[0.95rem]">
            <Crest clubId={board.yesterday.clubId} size={22} />
            <span className="truncate font-semibold">{board.yesterday.name}</span>
            <span className="font-bold tabular-nums text-primary">
              {fmt(board.yesterday.score)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

/** Today's top hundred, his own place pinned above it, and yesterday's winner. */
export function Leaderboard({ day, mine }: { day: string; mine: BoardMine | null }) {
  const fetchBoard = useServerFn(getDailyBoard);
  const q = useQuery({
    queryKey: ["daily-board", day, mine?.score ?? null],
    queryFn: () => fetchBoard({ data: mine ? { day, score: mine.score } : { day } }),
    staleTime: 30_000,
  });
  const b = q.data;
  if (q.isPending)
    return <p className="py-6 text-center text-sm text-muted-foreground">Fetching the table…</p>;
  if (q.isError || !b || b.error)
    return (
      <div className="py-4 text-center text-sm text-muted-foreground">
        <p>{b?.error ?? "The leaderboard isn't answering just now."}</p>
        <button
          type="button"
          onClick={() => void q.refetch()}
          className="mt-2 font-semibold text-primary underline-offset-4 hover:underline"
        >
          Try again
        </button>
      </div>
    );
  return <BoardTable board={b} mine={mine} />;
}

export function BoardScreen({ day, onBack }: { day: string; onBack: () => void }) {
  const [mine, setMine] = useState<{ name: string; score: number; clubId: string } | null>(null);
  useEffect(() => {
    const d = readDaily();
    const s = d.runs[day]?.score;
    if (s !== undefined && d.runs[day]?.submitted)
      setMine({ name: d.name, score: s, clubId: dailySpec(day).startClub });
  }, [day]);
  return (
    <div>
      <Heading kicker={`Daily Challenge · ${dayLabel(day)}`} title="Leaderboard">
        Everybody started with the same sixteen-year-old. Not everybody made the same choices.
      </Heading>
      <Panel>
        <Leaderboard day={day} mine={mine} />
      </Panel>
      <div className="mt-4">
        <Btn variant="ghost" onClick={onBack}>
          Back
        </Btn>
      </div>
    </div>
  );
}

const sent = new Set<string>();

/** Shown above the legacy screen of a daily career: the score, where it stands, and the table. */
export function DailyResult({ g }: { g: Game }) {
  const day = g.daily?.day ?? "";
  const scored = g.daily?.scored ?? false;
  const score = useMemo(() => dailyScore(g), [g]);
  const clubId = useMemo(() => (day ? dailySpec(day).startClub : ""), [day]);
  const send = useServerFn(submitDailyScore);
  const [state, setState] = useState<"idle" | "sending" | "saved" | "already" | "failed">("idle");
  const [streak, setStreak] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!day) return;
    const d = readDaily();
    setStreak(liveStreak(d.streak, ukDay()));
    const run = d.runs[day] ?? {};
    if (!scored) return;
    if (run.submitted) {
      setState("saved");
      return;
    }
    // One submission per finished career, however many times the screen is mounted.
    const key = `${day}:${d.device}`;
    if (sent.has(key)) return;
    sent.add(key);
    setState("sending");
    send({
      data: {
        day,
        name: g.player.name.trim().slice(0, 28) || "A. N. Other",
        score,
        clubId,
        deviceId: d.device,
        parts: dailyParts(g),
      },
    })
      .then((r) => {
        const now = readDaily();
        now.runs[day] = { score, submitted: r.saved || r.already };
        now.name = g.player.name;
        writeDaily(now);
        if (!r.saved && !r.already) sent.delete(key);
        setState(r.saved ? "saved" : r.already ? "already" : "failed");
      })
      .catch(() => {
        sent.delete(key);
        setState("failed");
      });
    // One submission per finished career.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day, scored, score]);

  const fetchBoard = useServerFn(getDailyBoard);
  const share = async () => {
    setBusy(true);
    try {
      const b = await fetchBoard({ data: { day, score } }).catch(() => null);
      const blob = await renderDailyImage({
        name: g.player.name,
        score,
        day,
        clubId,
        rank: scored && b && !b.error ? b.rank : null,
        total: b?.total ?? 0,
      });
      const file = new File([blob], `long-way-up-daily-${day}.png`, { type: "image/png" });
      const text = `I scored ${fmt(score)} in today's Long Way Up Daily. https://longwayup.robspitz.com`;
      if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], text, title: "The Long Way Up Daily" });
          return;
        } catch (err) {
          if ((err as DOMException).name === "AbortError") return;
        }
      }
      downloadBlob(blob, file.name);
      toast.success("Image saved. Sharing isn't available here, so it's in your downloads.");
    } catch {
      toast.error("The picture wouldn't draw. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  };

  if (!day) return null;
  const counted = state === "saved" || state === "already";
  return (
    <Panel className="mb-4 border-primary/50" pitch>
      <div className="label-caps flex items-center gap-1.5 text-primary">
        <CalendarDays className="size-4" aria-hidden />
        Daily Challenge · {dayLabel(day)}
      </div>
      <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
        <div>
          <div className="text-sm text-muted-foreground">Your score</div>
          <div
            className="font-display text-6xl font-extrabold leading-none tabular-nums text-primary"
            data-testid="daily-score"
          >
            {fmt(score)}
          </div>
        </div>
        {streak > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full border border-primary/40 px-2.5 py-1 text-sm font-semibold text-primary">
            <Flame className="size-4" aria-hidden />
            {streak} day streak
          </span>
        )}
      </div>
      <p className="mt-2 text-sm text-muted-foreground" data-testid="daily-status">
        {!scored
          ? "A replay: this one isn't on the leaderboard. Your first run of the day is the one that counts."
          : state === "sending"
            ? "Sending your score to the leaderboard…"
            : state === "failed"
              ? "The score couldn't be sent. It is kept on this device; reload to try again."
              : state === "already"
                ? "This device already has a score on today's leaderboard, so that one stands."
                : "Your score is on today's leaderboard."}
      </p>
      <Percentile day={day} score={score} show={counted || !scored} />
      <div className="mt-3">
        <Btn onClick={() => void share()} disabled={busy}>
          <Share2 className="size-5" aria-hidden />
          {busy ? "Drawing…" : "Share today's score"}
        </Btn>
      </div>
      <div className="mt-4 border-t border-border pt-3">
        {(counted || !scored) && (
          <Leaderboard day={day} mine={counted ? { name: g.player.name, score, clubId } : null} />
        )}
      </div>
    </Panel>
  );
}

function Percentile({ day, score, show }: { day: string; score: number; show: boolean }) {
  const fetchBoard = useServerFn(getDailyBoard);
  const q = useQuery({
    queryKey: ["daily-board", day, score],
    queryFn: () => fetchBoard({ data: { day, score } }),
    enabled: show,
    staleTime: 30_000,
  });
  const b = q.data;
  if (!show || !b || b.error || b.percentile === null || b.total === 0) return null;
  return (
    <p className="mt-1 text-[0.95rem]" data-testid="daily-percentile">
      Level with or ahead of <span className="font-bold text-primary">{b.percentile}%</span> of
      today's {fmt(b.total)} player{b.total === 1 ? "" : "s"}.
    </p>
  );
}
