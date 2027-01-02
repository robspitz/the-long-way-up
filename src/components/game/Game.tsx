import { answerCounter, negotiateRole } from "@/game/roletalk";
import { Link } from "@tanstack/react-router";
import {
  startTransition,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { BookOpen, RotateCcw, Volume2, VolumeX } from "lucide-react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { reloadIfBehind, watchForNewBuild } from "@/lib/fresh-build";
import { afterPaint } from "@/lib/after-paint";
import { reportLovableError } from "@/lib/lovable-error-reporting";
import { challengeById, seedCode, startCareer } from "@/game/challenges";
import { randomSeed } from "@/game/create";
import {
  acceptOffer,
  leaveJanuary,
  refuseSale,
  buyItem,
  afterReport,
  afterTournament,
  choose,
  chooseAfter,
  chooseTraining,
  currentCard,
  leaveEpilogue,
  leaveStory,
  loadGame,
  safeStep,
  negotiate,
  next,
  openWindow,
  retire,
  SAVE_KEY,
  seeEpilogue,
  seeStory,
  setPace,
  stay,
  swapSticker,
} from "@/game/engine";
import type { Game as GameState, Rng } from "@/game/types";
import { startDaily } from "@/game/daily";
import { Create } from "./Create";
import { ClubPicker } from "./ClubPicker";
import { BoardScreen, DAILY_KEY, DailyBadge, DailyCard, DailyResult, beginDaily } from "./Daily";
import { AfterScreen, ChallengesScreen, SeasonTicker } from "./Phase2";
import { EpilogueScreen, StoryScreen } from "./Phase3";
import { BookContext, ScrapbookScreen, type BookTab } from "./Scrapbook";
import { crowd, play, setSound } from "./sound";
import { BackupPanel, SaveWarning } from "./Backup";
import {
  CardScreen,
  Hub,
  Legacy,
  JanuaryNews,
  OffersScreen,
  ReportScreen,
  TournamentResult,
  TrainingScreen,
} from "./Screens";
import { getClub } from "@/game/core";
import { HALL_KEY, addToHall, hallEntry, hallRank, readHall, type HallEntry } from "@/game/hall";
import { HallScreen } from "./HallOfFame";
import { MoneyBar, MoneyScreen, ShopContext } from "./Money";
import { capsLine } from "@/game/intl";
import { clubTheme } from "./theme";
import { useSqueeze } from "./squeeze";
import { cn } from "@/lib/utils";
import { Flag, Btn, Crest } from "./ui";
import { Logo } from "./Logo";
import { PLAYABLE_KEY } from "@/game/playable";
import { PlayableSettings } from "./Playable";

type CareerStart = { challenge: string | null; seed: number | null; startClub: string | null };
const blankStart = (): CareerStart => ({ challenge: null, seed: null, startClub: null });

/** Keep the acknowledgement local: don't re-render the whole title before its first paint. */
function ContinueCareer({ onContinue, visit }: { onContinue: () => void; visit: number }) {
  const [opening, setOpening] = useState(false);
  const cancel = useRef<(() => void) | null>(null);
  useEffect(() => () => cancel.current?.(), []);
  useEffect(() => {
    cancel.current?.();
    cancel.current = null;
    setOpening(false);
  }, [visit]);
  return (
    <div aria-busy={opening}>
      <Btn
        disabled={opening}
        onClick={() => {
          if (cancel.current) return;
          setOpening(true);
          cancel.current = afterPaint(onContinue);
        }}
      >
        {opening ? "Opening career…" : "Continue career"}
      </Btn>
    </div>
  );
}

/**
 * Abandoning a career: staying is the bright button, leaving is the quiet one, and leaving
 * has to be asked for twice.
 */
function RestartDialog({
  name,
  onConfirm,
  children,
}: {
  name: string;
  onConfirm: () => void;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [sure, setSure] = useState(false);
  const career = name.trim() ? `${name.trim()}'s career` : "Your player's career";
  return (
    <AlertDialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setSure(false);
      }}
    >
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Abandon this career?</AlertDialogTitle>
          <AlertDialogDescription>
            {career} will vanish without so much as a testimonial. The whole career is deleted from
            this device and can't be brought back.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2 sm:flex-col-reverse sm:space-x-0">
          <button
            type="button"
            data-testid="restart-delete"
            onClick={() => {
              if (!sure) return setSure(true);
              setOpen(false);
              setSure(false);
              onConfirm();
            }}
            className={
              sure
                ? "min-h-10 rounded-lg border border-destructive/60 bg-destructive/10 px-3 text-sm font-medium text-destructive"
                : "min-h-10 rounded-lg px-3 text-sm text-muted-foreground underline-offset-4 hover:underline"
            }
          >
            {sure
              ? "Tap again to delete this career for good"
              : "Delete this career and start again"}
          </button>
          <AlertDialogCancel
            data-testid="restart-keep"
            className="mt-0 min-h-12 border-0 bg-(image:--gradient-amber) font-display text-lg font-bold uppercase tracking-wider text-primary-foreground shadow-(--shadow-glow) hover:brightness-110 hover:text-primary-foreground"
          >
            Keep playing
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function Title({
  visit,
  hasSave,
  saveName,
  onNew,
  onClubStart,
  onContinue,
  onChallenges,
  onDaily,
  onDailyResume,
  onBoard,
  onHall,
  hallCount,
  playable,
  onPlayable,
  career,
  onRestore,
}: {
  visit: number;
  /** The career saved on this device, for the backup code. */
  career: GameState | null;
  onRestore: (g: GameState) => void;
  playable: boolean;
  onPlayable: (v: boolean) => void;
  onHall: () => void;
  hallCount: number;
  hasSave: boolean;
  saveName: string;
  onNew: () => void;
  onClubStart: (clubId: string) => void;
  onContinue: () => void;
  onChallenges: () => void;
  onDaily: (name: string, day: string) => void;
  onDailyResume: () => void;
  onBoard: (day: string) => void;
}) {
  return (
    <div className="flex min-h-[78dvh] flex-col justify-center">
      <div className="screen-in @container">
        <Logo className="mb-5 size-32 sm:size-40" />
        <div className="label-caps text-primary">A footballer's career, the slow way</div>
        <h1 className="mt-3 text-[clamp(2.5rem,calc(100cqi/4.25),5.2rem)] font-extrabold leading-[0.82]">
          The Long
          <br />
          Way <span className="text-primary">Up</span>
        </h1>
        <p className="mt-5 max-w-sm text-lg leading-relaxed text-muted-foreground">
          Start at sixteen with a kit bag and an agent who doesn't return calls. Finish whenever the
          phone stops ringing. There is no retirement age. There is only Tuesday night, away.
        </p>
      </div>
      <div
        className="mt-6 flex flex-wrap justify-center gap-3"
        aria-hidden="true"
        data-testid="front-badges"
      >
        {[
          "stockport-county",
          "manchester-united",
          "altrincham",
          "rangers",
          "real-madrid",
          "barcelona",
          "maccabi-tel-aviv",
        ].map((id) => (
          <Crest key={id} clubId={id} size={40} eager />
        ))}
      </div>
      <div
        className="rise-in mt-7 space-y-2.5"
        style={{ animationDelay: "150ms" }}
        data-testid="main-entry"
      >
        {hasSave && <ContinueCareer onContinue={onContinue} visit={visit} />}
        {hasSave ? (
          <RestartDialog name={saveName} onConfirm={onNew}>
            <button
              type="button"
              className="inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-input bg-secondary/60 px-5 font-display text-lg font-bold uppercase tracking-wider text-foreground transition duration-200 hover:bg-accent"
            >
              Start a new career
            </button>
          </RestartDialog>
        ) : (
          <Btn onClick={onNew}>Start a career</Btn>
        )}
        <ClubPicker onPick={onClubStart} />
      </div>
      {/* The main game comes first; today's challenge sits just below it. */}
      <div className="rise-in mt-5" style={{ animationDelay: "250ms" }}>
        <DailyCard
          careerName={hasSave ? saveName : ""}
          onPlay={onDaily}
          onResume={onDailyResume}
          onBoard={onBoard}
        />
      </div>
      <div className="mt-3 space-y-2.5">
        <Btn variant="ghost" onClick={onChallenges}>
          Challenges and seed codes
        </Btn>
        <Btn variant="ghost" onClick={onHall}>
          <span data-testid="hall-open">Hall of Fame{hallCount > 0 ? ` (${hallCount})` : ""}</span>
        </Btn>
        <PlayableSettings on={playable} onToggle={onPlayable} />
        <BackupPanel g={career} onRestore={onRestore} />
        <p className="pt-1 text-center text-sm text-muted-foreground">
          Free. No sign-up. Saves on this device; a career code is your own backup.
        </p>
      </div>
    </div>
  );
}

export function Game() {
  const [titleVisit, setTitleVisit] = useState(0);
  const [ready, setReady] = useState(false);
  const [g, setG] = useState<GameState | null>(null);
  // The name belongs to the career saved on this device, never to a default player.
  const [lastCareerName, setLastCareerName] = useState("");
  const [view, setView] = useState<"title" | "create" | "challenges" | "play" | "board" | "hall">(
    "title",
  );
  // Every career finished on this device, kept beside the save and never replaced by it.
  const [hall, setHall] = useState<HallEntry[]>([]);
  const [hallFrom, setHallFrom] = useState<"title" | "play">("title");
  // The Daily Challenge is saved beside the career, never over it.
  const [slot, setSlot] = useState<"career" | "daily">("career");
  const [boardDay, setBoardDay] = useState("");
  const [pending, setPending] = useState<CareerStart>(blankStart);
  // The season number whose ticker has already been watched.
  const [ticked, setTicked] = useState(-1);
  const [sound, setSoundOn] = useState(false);
  // Playable moments (Beta): off unless this device has switched them on.
  const [playable, setPlayable] = useState(false);
  const [book, setBook] = useState<BookTab | null>(null);
  const [shop, setShop] = useState(false);
  const [tripped, setTripped] = useState(false);
  const [askNew, setAskNew] = useState(false);
  // The top bar tightens itself (label, then title) only when what is in it does not fit.
  const [headRef, squeeze] = useSqueeze<HTMLElement>(
    4,
    `${view}|${g?.caps ?? 0}|${g?.intlGoals ?? 0}|${g?.phase ?? ""}|${g?.daily ? 1 : 0}|${g ? g.history.length + g.pages.length : 0}|${ready}`,
  );
  // A challenge or seed code picked while a career is on this device: asked about first.
  const [askPick, setAskPick] = useState<CareerStart | null>(null);
  const openShop = useCallback(() => {
    setBook(null);
    setShop(true);
  }, []);

  useEffect(() => {
    const saved = loadGame(window.localStorage.getItem(SAVE_KEY));
    setG(saved);
    setLastCareerName(saved?.player.name.trim() ?? "");
    if (saved?.phase === "report") setTicked(saved.seasonNo);
    setHall(readHall(window.localStorage.getItem(HALL_KEY)));
    setPlayable(window.localStorage.getItem(PLAYABLE_KEY) === "1");
    setReady(true);
  }, []);

  useEffect(() => {
    if (slot === "career" && g && !g.daily) setLastCareerName(g.player.name.trim());
  }, [g, slot]);

  // A finished career goes on the wall the moment it ends, and stays when a new one starts.
  const done = useMemo(
    () => (ready && g && g.ending && !g.daily && slot === "career" ? hallEntry(g) : null),
    [g, ready, slot],
  );
  const doneId = done?.id ?? null;
  useEffect(() => {
    if (!done) return;
    setHall((old) => {
      const kept = old.find((x) => x.id === done.id);
      if (kept && kept.score === done.score && kept.title === done.title) return old;
      const list = addToHall(old, done);
      try {
        window.localStorage.setItem(HALL_KEY, JSON.stringify(list));
      } catch {
        /* storage full or blocked: the career is still on screen */
      }
      return list;
    });
  }, [done]);

  // Saving waits a beat so that writing the career never holds up the tap that changed it;
  // leaving the page, or switching between the career and the daily, writes it at once.
  const pendingSave = useRef<(() => void) | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  // Ask the browser, once, to keep this site's storage rather than clear it when it tidies up.
  useEffect(() => {
    void navigator.storage?.persist?.().catch(() => false);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const write = () => {
      pendingSave.current = null;
      try {
        const key = slot === "daily" ? DAILY_KEY : SAVE_KEY;
        if (g) {
          const raw = JSON.stringify(g);
          window.localStorage.setItem(key, raw);
          // Some browsers take the write and keep nothing: it is read back to be sure.
          if (window.localStorage.getItem(key)?.length !== raw.length) throw new Error("save not kept");
        } else window.localStorage.removeItem(key);
        setSaveFailed(false);
      } catch {
        // Storage full or blocked: the game still plays, and the player is told at once.
        if (g) setSaveFailed(true);
      }
    };
    pendingSave.current = write;
    const t = window.setTimeout(write, 200);
    return () => window.clearTimeout(t);
  }, [g, ready, slot]);
  useEffect(() => {
    const flush = () => pendingSave.current?.();
    const onHide = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      flush();
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, []);

  // A page left open from an older build refreshes itself once the server has moved on.
  useEffect(() => watchForNewBuild(), []);

  // The page wears the colours of whoever currently pays his wages.
  const themeClub = view === "play" && g && g.clubId && g.phase !== "firstOffers" ? g.clubId : "";
  useEffect(() => {
    if (!themeClub) return;
    const club = getClub(themeClub);
    const vars = clubTheme(club.c1, club.c2);
    const root = document.documentElement;
    for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
    root.dataset["club"] = themeClub;
    return () => {
      for (const k of Object.keys(vars)) root.style.removeProperty(k);
      delete root.dataset["club"];
    };
  }, [themeClub]);

  const ticking =
    view === "play" &&
    g !== null &&
    g.phase === "report" &&
    g.report !== null &&
    g.report.matches.length > 0 &&
    ticked !== g.seasonNo;
  const screenKey =
    view === "play" && g
      ? book
        ? "book"
        : shop
          ? "shop"
          : `${g.phase}-${g.seasonNo}-${g.cardIndex}-${g.cardMode}-${ticking ? "t" : ""}`
      : view;
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [screenKey]);

  // Sound: only ever after the player has switched it on.
  const card = view === "play" && g?.phase === "cards" ? currentCard(g) : null;
  const matchCard = card !== null && (card.kind === "moment" || card.kind === "tournament");
  const outcome = g?.outcome?.success ?? null;
  const trophyNow =
    view === "play" &&
    g !== null &&
    !ticking &&
    ((g.phase === "report" && (g.report?.trophies.length ?? 0) > 0) ||
      (g.phase === "tournamentResult" && g.tournament?.stage === "Winners"));
  useEffect(() => {
    crowd(sound && matchCard);
    if (sound && matchCard) play("whistle");
    return () => crowd(false);
  }, [sound, matchCard, screenKey]);
  useEffect(() => {
    if (!sound || !matchCard || outcome === null) return;
    play(outcome ? "cheer" : "groan");
  }, [sound, matchCard, outcome]);
  useEffect(() => {
    if (sound && trophyNow) play("trophy");
  }, [sound, trophyNow, screenKey]);
  const toggleSound = () => {
    setSound(!sound);
    setSoundOn(!sound);
  };

  // A rule that falls over must never take the page, or the career, with it.
  // The rules run as a transition: the button answers the tap at once and the next screen
  // follows. A second tap that lands before the first has been worked out is ignored.
  const busy = useRef(false);
  const act = useCallback((fn: (s: GameState, rng: Rng) => GameState) => {
    if (busy.current) return;
    busy.current = true;
    startTransition(() => {
      setG((s) => {
        queueMicrotask(() => {
          busy.current = false;
        });
        if (!s) return s;
        const r = safeStep(s, fn);
        if (r.error !== null) {
          const error = r.error;
          queueMicrotask(() => {
            console.error(error);
            reportLovableError(error, { boundary: "game_step" });
            setTripped(true);
            void reloadIfBehind("crash");
          });
        }
        return r.g;
      });
    });
  }, []);
  /** Back to the front screen; a daily run is put away and the career picked up again. */
  const goTitle = () => {
    setTitleVisit((v) => v + 1);
    pendingSave.current?.();
    setShop(false);
    setBook(null);
    if (slot === "daily") {
      setSlot("career");
      setG(loadGame(window.localStorage.getItem(SAVE_KEY)));
      setTicked(-1);
    }
    setView("title");
  };
  const openDaily = (dg: GameState) => {
    pendingSave.current?.();
    setShop(false);
    setBook(null);
    setSlot("daily");
    setG(dg);
    setTicked(dg.phase === "report" ? dg.seasonNo : -1);
    setView("play");
  };
  const restart = () => {
    pendingSave.current?.();
    if (slot === "daily") return goTitle();
    setShop(false);
    setBook(null);
    // The old career stays on the device until the new one actually kicks off: backing out of
    // the questions leaves it, its scrapbook and its stickers exactly where they were.
    setAskNew(false);
    setPending(blankStart());
    setView("create");
  };
  /** A finished career is only replaced after he has been told, and has said yes. */
  const newAfterFinish = () => (slot === "daily" ? restart() : setAskNew(true));
  const closeAsk = () => {
    setAskNew(false);
    setAskPick(null);
  };
  /** Yes to the warning: on to the questions, with the challenge or seed code if one was picked. */
  const confirmNew = () => {
    const pick = askPick;
    restart();
    setAskPick(null);
    if (pick) setPending(pick);
  };

  // The phone's Back button moves around the game instead of leaving it: out of the shop or
  // the scrapbook first, then back to the front screen, with the career saved on the way.
  const goBack = useRef<() => boolean>(() => false);
  goBack.current = () => {
    if (askNew || askPick) {
      closeAsk();
      return true;
    }
    if (view === "title") return false;
    if (view === "hall" && hallFrom === "play") {
      setView("play");
      return true;
    }
    if (view === "play" && book) {
      setBook(null);
      return true;
    }
    if (view === "play" && shop) {
      setShop(false);
      return true;
    }
    if (view === "play" && g?.phase === "epilogue") {
      act(leaveEpilogue);
      return true;
    }
    if (view === "play" && g?.phase === "story") {
      act(leaveStory);
      return true;
    }
    goTitle();
    return false;
  };
  const guarded = useRef(false);
  useEffect(() => {
    if (!ready) return;
    const hold = () => {
      const state: unknown = window.history.state;
      window.history.pushState(
        { ...(state && typeof state === "object" ? state : {}), lwu: Date.now() },
        "",
      );
      guarded.current = true;
    };
    if (view !== "title" && !guarded.current) hold();
    else if (view === "title" && guarded.current) {
      // Back at the front screen by the game's own buttons: the spare entry is handed back.
      guarded.current = false;
      window.history.back();
    }
    const onPop = () => {
      if (!guarded.current) return;
      guarded.current = false;
      pendingSave.current?.();
      // Still inside the game: stay on this page, ready for the next press.
      if (goBack.current()) hold();
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [ready, view]);

  const openHall = () => {
    setHallFrom("play");
    setView("hall");
  };
  let body = null;
  if (!ready) body = <div className="min-h-[70dvh]" />;
  else if (view === "title")
    body = (
      <Title
        visit={titleVisit}
        hasSave={g !== null && !g.daily}
        saveName={lastCareerName}
        onContinue={() => setView("play")}
        onNew={() => (g && !g.daily ? restart() : setView("create"))}
        onClubStart={(clubId) => {
          const pick: CareerStart = { challenge: null, seed: null, startClub: clubId };
          // Choosing a club uses the same warning as every other way of replacing a career.
          if (g && !g.daily) return setAskPick(pick);
          setPending(pick);
          setView("create");
        }}
        onChallenges={() => setView("challenges")}
        onDaily={(name, day) => openDaily(startDaily(name, day, beginDaily(name, day).scored))}
        onDailyResume={() => {
          const dg = loadGame(window.localStorage.getItem(DAILY_KEY));
          if (dg) openDaily(dg);
        }}
        onBoard={(day) => {
          setBoardDay(day);
          setView("board");
        }}
        career={g && !g.daily ? g : null}
        onRestore={(saved) => {
          pendingSave.current?.();
          setSlot("career");
          setG(saved);
          setLastCareerName(saved.player.name.trim());
          setTicked(saved.phase === "report" ? saved.seasonNo : -1);
          setShop(false);
          setBook(null);
          setView("play");
        }}
        playable={playable}
        onPlayable={(v) => {
          setPlayable(v);
          try {
            if (v) window.localStorage.setItem(PLAYABLE_KEY, "1");
            else window.localStorage.removeItem(PLAYABLE_KEY);
          } catch {
            // A full or blocked store only means the choice lasts for this visit.
          }
        }}
        hallCount={hall.length}
        onHall={() => {
          setHallFrom("title");
          setView("hall");
        }}
      />
    );
  else if (view === "board") body = <BoardScreen day={boardDay} onBack={() => setView("title")} />;
  else if (view === "hall")
    body = (
      <HallScreen
        hall={hall}
        current={hallFrom === "play" ? doneId : null}
        onBack={() => setView(hallFrom)}
      />
    );
  else if (view === "challenges")
    body = (
      <ChallengesScreen
        onBack={() => setView("title")}
        onPick={(challenge, seed) => {
          const pick: CareerStart = { challenge, seed: seed ?? randomSeed(), startClub: null };
          // A career on this device is never replaced without being asked about first.
          if (g && !g.daily) return setAskPick(pick);
          setPending(pick);
          setView("create");
        }}
      />
    );
  else if (view === "create" || !g)
    body = (
      <Create
        challenge={challengeById(pending.challenge)}
        seedCode={
          pending.seed !== null
            ? seedCode({ seed: pending.seed, challenge: pending.challenge })
            : null
        }
        keeping={lastCareerName}
        startClub={pending.startClub}
        onBack={() => {
          setPending(blankStart());
          setView("title");
        }}
        onDone={(p, dice) => {
          // A seed code or challenge keeps its own dice; otherwise the ones "Surprise me" rolled.
          setG(startCareer(p, pending.seed ?? dice ?? randomSeed(), pending.challenge, pending.startClub));
          setTicked(-1);
          setView("play");
        }}
      />
    );
  else if (g.phase === "firstOffers" || g.phase === "window")
    body = (
      <OffersScreen
        g={g}
        onAccept={(o, req) => act((s, rng) => acceptOffer(s, o.id, rng, req))}
        onStay={() => act((s, rng) => stay(s, rng))}
        onRefuse={() => act((s, rng) => refuseSale(s, rng))}
        onHaggle={(o, what) => act((s, rng) => negotiate(s, o.id, what, rng))}
        onRole={(o, a) =>
          act((s, rng) =>
            "ask" in a ? negotiateRole(s, o.id, a.ask, rng) : answerCounter(s, o.id, a.take),
          )
        }
        onRetire={() => act(retire)}
      />
    );
  else if (g.phase === "janNews") body = <JanuaryNews g={g} onNext={() => act(leaveJanuary)} />;
  else if (g.phase === "hub")
    body = (
      <Hub
        g={g}
        onGo={() => act(openWindow)}
        onRetire={() => act(retire)}
        onPace={(p) => act((s) => setPace(s, p))}
      />
    );
  else if (g.phase === "training")
    body = (
      <TrainingScreen
        g={g}
        onPick={(id, focus) =>
          act((s, rng) => chooseTraining(s, id, rng, focus ? { focus } : {}))
        }
      />
    );
  else if (g.phase === "cards")
    body = (
      <CardScreen
        g={g}
        onChoose={(i) => act((s, rng) => choose(s, i, rng))}
        playable={playable && !g.daily}
        onPlay={(i, r) => act((s, rng) => choose(s, i, rng, r))}
        onNext={() => act((s, rng) => next(s, rng))}
      />
    );
  else if (ticking && g.report)
    body = <SeasonTicker g={g} r={g.report} onDone={() => setTicked(g.seasonNo)} />;
  else if (g.phase === "report")
    body = <ReportScreen g={g} onNext={() => act((s, rng) => afterReport(s, rng))} />;
  else if (g.phase === "tournamentResult")
    body = <TournamentResult g={g} onNext={() => act((s, rng) => afterTournament(s, rng))} />;
  else if (g.phase === "after")
    body = <AfterScreen g={g} onPick={(id) => act((s) => chooseAfter(s, id))} />;
  else if (g.phase === "epilogue" && g.epilogue)
    body = (
      <EpilogueScreen
        g={g}
        ep={g.epilogue}
        onBack={() => act(leaveEpilogue)}
        onNew={newAfterFinish}
        {...(g.daily ? {} : { onHall: openHall })}
      />
    );
  else if (g.phase === "story" && g.story)
    body = (
      <StoryScreen g={g} story={g.story} onBack={() => act(leaveStory)} onNew={newAfterFinish} />
    );
  else
    body = (
      <>
        {g.daily && <DailyResult g={g} />}
        <Legacy
          g={g}
          onNew={newAfterFinish}
          onEpilogue={() => act(seeEpilogue)}
          onStory={() => act(seeStory)}
          {...(done && !g.daily
            ? {
                hall: {
                  score: done.score,
                  rank: hallRank(hall, done.id),
                  of: hall.length,
                  onOpen: openHall,
                },
              }
            : {})}
        />
      </>
    );

  const moneyOn =
    view === "play" &&
    g !== null &&
    g.clubId !== "" &&
    !["firstOffers", "legacy", "epilogue", "story", "after"].includes(g.phase);
  if (moneyOn && g && shop && !book)
    body = (
      <MoneyScreen
        g={g}
        onBack={() => setShop(false)}
        onBuy={(id) => act((s, rng) => buyItem(s, id, rng))}
      />
    );
  if (view === "play" && g && book)
    body = (
      <ScrapbookScreen
        g={g}
        tab={book}
        onTab={setBook}
        onBack={() => setBook(null)}
        onSwap={() => act(swapSticker)}
      />
    );

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4">
      {themeClub && (
        <div
          aria-hidden="true"
          data-testid="club-stripe"
          className="-mx-4 h-1.5"
          style={{
            background: `linear-gradient(90deg, ${getClub(themeClub).c1} 0 62%, ${getClub(themeClub).c2} 62% 100%)`,
          }}
        />
      )}
      <header
        ref={headRef}
        data-squeeze={squeeze}
        className={cn(
          "flex min-h-14 items-center justify-between gap-y-1 py-1.5",
          squeeze >= 4 && "flex-wrap",
        )}
      >
        <button
          type="button"
          onClick={goTitle}
          className="flex shrink-0 items-center gap-2 font-display text-sm font-extrabold uppercase tracking-[0.08em]"
        >
          <Logo className="size-9" decorative />
          <span
            data-oneline
            className={cn(
              "whitespace-nowrap",
              squeeze === 2 && "text-xs tracking-wide",
              ((view === "play" && g?.daily) || squeeze >= 3) && "sr-only",
            )}
          >
            The Long Way <span className="text-primary">Up</span>
          </span>
        </button>
        <div className={cn("ml-auto flex shrink-0 items-center justify-end gap-1", squeeze >= 4 && "shrink flex-wrap")}>
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={sound}
            aria-label={sound ? "Sound on" : "Sound off"}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground"
          >
            {sound ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
          </button>
          {view === "play" && g?.daily && <DailyBadge g={g} />}
          {view === "play" && g && g.caps > 0 && (
            <span
              data-testid="caps-badge"
              aria-label={`${g.player.nation}: ${capsLine(g.caps, g.intlGoals ?? 0)}`}
              title={`${g.player.nation}: ${capsLine(g.caps, g.intlGoals ?? 0)}`}
              className="inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-primary/40 px-2 text-sm font-semibold tabular-nums text-primary"
            >
              <Flag nation={g.player.nation} size={16} />
              {g.caps}
              {(g.intlGoals ?? 0) > 0 && (
                <span className="text-foreground/80">· {g.intlGoals}g</span>
              )}
            </span>
          )}
          {view === "play" && g && g.phase !== "firstOffers" && (
            <button
              type="button"
              onClick={() => {
                setShop(false);
                setBook(book ? null : "stickers");
              }}
              aria-pressed={book !== null}
              aria-label="Scrapbook"
              className="inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2 text-sm text-muted-foreground hover:text-foreground aria-pressed:text-primary"
            >
              <BookOpen className="size-5" />
              <span className="tabular-nums">{g.history.length + g.pages.length}</span>
            </button>
          )}
          {view === "play" &&
            g &&
            !g.daily &&
            g.phase !== "legacy" &&
            g.phase !== "epilogue" &&
            g.phase !== "story" && (
              <RestartDialog name={g.player.name} onConfirm={restart}>
                <button
                  type="button"
                  aria-label="New career"
                  className="inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2 text-sm text-muted-foreground hover:text-foreground"
                >
                  <RotateCcw className="size-4 shrink-0" />
                  <span
                    className={
                      squeeze >= 1 ? "sr-only" : g.caps > 0 ? "sr-only sm:not-sr-only" : undefined
                    }
                  >
                    New career
                  </span>
                </button>
              </RestartDialog>
            )}
        </div>
      </header>
      {moneyOn && g && !book && <MoneyBar g={g} open={shop} onToggle={() => setShop(!shop)} />}
      {saveFailed && <SaveWarning g={g} />}
      {tripped && (
        <div
          role="alert"
          data-testid="tripped"
          className="mb-3 rounded-lg border border-primary/50 bg-card p-3 text-sm"
        >
          <p className="font-semibold">The game has tripped over its own laces.</p>
          <p className="mt-1 text-muted-foreground">
            Your career is saved exactly where it was. Reload and carry on.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-2 inline-flex min-h-10 items-center rounded-lg bg-primary px-4 font-semibold text-primary-foreground"
          >
            Reload the game
          </button>
        </div>
      )}
      <main
        key={screenKey}
        data-screen={`${screenKey}${g?.outcome && view === "play" ? "-o" : ""}`}
        className="flex-1 pb-8"
      >
        <ShopContext.Provider value={openShop}>
          <BookContext.Provider value={setBook}>{body}</BookContext.Provider>
        </ShopContext.Provider>
      </main>
      {view === "title" && (
        <p className="pb-2 text-center text-sm">
          <Link
            to="/football-career-game"
            data-testid="about-link"
            className="text-muted-foreground underline underline-offset-4 hover:text-primary"
          >
            What is this football career game?
          </Link>
        </p>
      )}
      <AlertDialog
        open={askNew || askPick !== null}
        onOpenChange={(o) => {
          if (!o) closeAsk();
        }}
      >
        <AlertDialogContent
          className="w-[calc(100%_-_2rem)] rounded-xl"
          data-testid="finish-warning"
        >
          <AlertDialogHeader>
            <AlertDialogTitle>Start a new career?</AlertDialogTitle>
            <AlertDialogDescription>
              {g && !g.ending
                ? `${lastCareerName.trim() ? `${lastCareerName.trim()}'s career` : "Your player's career"} is still going, and ${askPick?.startClub ? "starting at your club starts a new one in its place" : askPick ? "a challenge or seed code starts a new one in its place" : "a new one takes its place"}: the career, the scrapbook and every sticker.`
                : lastCareerName.trim()
                  ? `${lastCareerName.trim()}'s finished career goes with it: the legacy page, the scrapbook and every sticker.`
                  : "Your player's finished career goes with it: the legacy page, the scrapbook and every sticker."}{" "}
              It is replaced on this device the moment the new career kicks off, and can't be
              brought back. Until then, backing out keeps all of it.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:flex-col-reverse sm:space-x-0">
            <button
              type="button"
              data-testid="finish-new"
              onClick={confirmNew}
              className="min-h-10 rounded-lg px-3 text-sm text-muted-foreground underline-offset-4 hover:underline"
            >
              Start a new career
            </button>
            <AlertDialogCancel
              data-testid="finish-keep"
              className="mt-0 min-h-12 border-0 bg-(image:--gradient-amber) font-display text-lg font-bold uppercase tracking-wider text-primary-foreground shadow-(--shadow-glow) hover:brightness-110 hover:text-primary-foreground"
            >
              Keep this career
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <footer className="pb-6 pt-2 text-center text-xs text-muted-foreground">
        <a
          href="https://robspitz.com"
          target="_blank"
          rel="noreferrer"
          className="underline-offset-4 hover:text-primary hover:underline"
        >
          Built by Rob Spitz Labs
        </a>
        <span className="sr-only" data-testid="build">
          Build {__BUILD_ID__}
        </span>
      </footer>
    </div>
  );
}
