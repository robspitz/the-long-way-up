import { useCallback, useEffect, useState } from "react";
import { RotateCcw, Volume2, VolumeX } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { challengeById, seedCode, startCareer } from "@/game/challenges";
import {
  acceptOffer,
  afterReport,
  afterTournament,
  choose,
  chooseAfter,
  chooseTraining,
  currentCard,
  leaveEpilogue,
  loadGame,
  negotiate,
  next,
  openWindow,
  retire,
  SAVE_KEY,
  seeEpilogue,
  setPace,
  stay,
  step,
} from "@/game/engine";
import type { Game as GameState, Rng } from "@/game/types";
import { Create } from "./Create";
import { AfterScreen, ChallengesScreen, SeasonTicker } from "./Phase2";
import { EpilogueScreen } from "./Phase3";
import { crowd, play, setSound } from "./sound";
import {
  CardScreen,
  Hub,
  Legacy,
  OffersScreen,
  ReportScreen,
  TournamentResult,
  TrainingScreen,
} from "./Screens";
import { getClub } from "@/game/core";
import { clubTheme } from "./theme";
import { Btn, Crest } from "./ui";
import { Logo } from "./Logo";

const randomSeed = () => Math.floor(Math.random() * 0xffffffff) >>> 0;

function Title({
  hasSave,
  onNew,
  onContinue,
  onChallenges,
}: {
  hasSave: boolean;
  onNew: () => void;
  onContinue: () => void;
  onChallenges: () => void;
}) {
  return (
    <div className="flex min-h-[78dvh] flex-col justify-center">
      <div className="screen-in">
        <Logo className="mb-5 size-32 sm:size-40" />
        <div className="label-caps text-primary">A footballer's career, the slow way</div>
        <h1 className="mt-3 text-[5.2rem] font-extrabold leading-[0.82]">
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
        className="rise-in mt-6 flex flex-wrap justify-center gap-3"
        style={{ animationDelay: "150ms" }}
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
          <Crest key={id} clubId={id} size={38} />
        ))}
      </div>
      <div className="rise-in mt-8 space-y-2.5" style={{ animationDelay: "250ms" }}>
        {hasSave && <Btn onClick={onContinue}>Continue career</Btn>}
        <Btn variant={hasSave ? "ghost" : "primary"} onClick={onNew}>
          {hasSave ? "Start a new career" : "Start a career"}
        </Btn>
        <Btn variant="ghost" onClick={onChallenges}>
          Challenges and seed codes
        </Btn>
        <p className="pt-1 text-center text-sm text-muted-foreground">
          Free. No sign-up. Saves on this device.
        </p>
      </div>
    </div>
  );
}

export function Game() {
  const [ready, setReady] = useState(false);
  const [g, setG] = useState<GameState | null>(null);
  const [view, setView] = useState<"title" | "create" | "challenges" | "play">("title");
  const [pending, setPending] = useState<{ challenge: string | null; seed: number | null }>({
    challenge: null,
    seed: null,
  });
  // The season number whose ticker has already been watched.
  const [ticked, setTicked] = useState(-1);
  const [sound, setSoundOn] = useState(false);

  useEffect(() => {
    const saved = loadGame(window.localStorage.getItem(SAVE_KEY));
    setG(saved);
    if (saved?.phase === "report") setTicked(saved.seasonNo);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      if (g) window.localStorage.setItem(SAVE_KEY, JSON.stringify(g));
      else window.localStorage.removeItem(SAVE_KEY);
    } catch {
      /* storage full or blocked: the game still plays */
    }
  }, [g, ready]);

  // A page left open from an older build refreshes itself once the server has moved on.
  useEffect(() => {
    let off = false;
    const check = async () => {
      try {
        const res = await fetch("/api/version", { cache: "no-store" });
        if (!res.ok) return;
        const { build } = (await res.json()) as { build?: string };
        if (off || !build || build === __BUILD_ID__) return;
        if (window.sessionStorage.getItem("lwu-reloaded-for") === build) return;
        window.sessionStorage.setItem("lwu-reloaded-for", build);
        window.location.reload();
      } catch {
        /* offline: carry on with what we have */
      }
    };
    void check();
    const onShow = () => {
      if (document.visibilityState === "visible") void check();
    };
    document.addEventListener("visibilitychange", onShow);
    return () => {
      off = true;
      document.removeEventListener("visibilitychange", onShow);
    };
  }, []);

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
      ? `${g.phase}-${g.seasonNo}-${g.cardIndex}-${g.cardMode}-${ticking ? "t" : ""}`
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

  const act = useCallback(
    (fn: (s: GameState, rng: Rng) => GameState) => setG((s) => (s ? step(s, fn) : s)),
    [],
  );
  const restart = () => {
    setG(null);
    setPending({ challenge: null, seed: null });
    setView("create");
  };

  let body = null;
  if (!ready) body = <div className="min-h-[70dvh]" />;
  else if (view === "title")
    body = (
      <Title
        hasSave={g !== null}
        onContinue={() => setView("play")}
        onNew={() => (g ? restart() : setView("create"))}
        onChallenges={() => setView("challenges")}
      />
    );
  else if (view === "challenges")
    body = (
      <ChallengesScreen
        onBack={() => setView("title")}
        onPick={(challenge, seed) => {
          setPending({ challenge, seed: seed ?? randomSeed() });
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
        onBack={() => setView("title")}
        onDone={(p) => {
          setG(startCareer(p, pending.seed ?? randomSeed(), pending.challenge));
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
        onStay={() => act(stay)}
        onHaggle={(o, what) => act((s, rng) => negotiate(s, o.id, what, rng))}
      />
    );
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
    body = <TrainingScreen g={g} onPick={(id) => act((s, rng) => chooseTraining(s, id, rng))} />;
  else if (g.phase === "cards")
    body = (
      <CardScreen
        g={g}
        onChoose={(i) => act((s, rng) => choose(s, i, rng))}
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
      <EpilogueScreen g={g} ep={g.epilogue} onBack={() => act(leaveEpilogue)} onNew={restart} />
    );
  else body = <Legacy g={g} onNew={restart} onEpilogue={() => act(seeEpilogue)} />;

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
      <header className="flex h-14 items-center justify-between">
        <button
          type="button"
          onClick={() => setView("title")}
          className="flex min-w-0 items-center gap-2 font-display text-sm font-extrabold uppercase tracking-[0.08em]"
        >
          <Logo className="size-9" decorative />
          <span>
            The Long Way <span className="text-primary">Up</span>
          </span>
        </button>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={sound}
            aria-label={sound ? "Sound on" : "Sound off"}
            className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground"
          >
            {sound ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
          </button>
          {view === "play" && g && g.phase !== "legacy" && g.phase !== "epilogue" && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <button
                  type="button"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-sm text-muted-foreground hover:text-foreground"
                >
                  <RotateCcw className="size-4" /> New career
                </button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Abandon this career?</AlertDialogTitle>
                  <AlertDialogDescription>
                    {g.player.name} will vanish without so much as a testimonial. This can't be
                    undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep playing</AlertDialogCancel>
                  <AlertDialogAction onClick={restart}>Start again</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </header>
      <main
        key={screenKey}
        data-screen={`${screenKey}${g?.outcome && view === "play" ? "-o" : ""}`}
        className="flex-1 pb-8"
      >
        {body}
      </main>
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
