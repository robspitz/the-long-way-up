import { useCallback, useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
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
import {
  acceptOffer,
  afterReport,
  afterTournament,
  choose,
  chooseTraining,
  loadGame,
  newGame,
  next,
  openWindow,
  retire,
  SAVE_KEY,
  stay,
} from "@/game/engine";
import type { Game as GameState } from "@/game/types";
import { Create } from "./Create";
import {
  CardScreen,
  Hub,
  Legacy,
  OffersScreen,
  ReportScreen,
  TournamentResult,
  TrainingScreen,
} from "./Screens";
import { Btn, Crest } from "./ui";

const rng = () => Math.random();

function Title({
  hasSave,
  onNew,
  onContinue,
}: {
  hasSave: boolean;
  onNew: () => void;
  onContinue: () => void;
}) {
  return (
    <div className="flex min-h-[78dvh] flex-col justify-center">
      <div className="screen-in">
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
        className="rise-in mt-6 flex gap-3"
        style={{ animationDelay: "150ms" }}
        aria-hidden="true"
      >
        {["accrington-stanley", "celtic", "real-betis", "fc-st-pauli", "napoli", "york-city"].map(
          (id) => (
            <Crest key={id} clubId={id} size={38} />
          ),
        )}
      </div>
      <div className="rise-in mt-8 space-y-2.5" style={{ animationDelay: "250ms" }}>
        {hasSave && <Btn onClick={onContinue}>Continue career</Btn>}
        <Btn variant={hasSave ? "ghost" : "primary"} onClick={onNew}>
          {hasSave ? "Start a new career" : "Start a career"}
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
  const [view, setView] = useState<"title" | "create" | "play">("title");

  useEffect(() => {
    setG(loadGame(window.localStorage.getItem(SAVE_KEY)));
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

  const screenKey =
    view === "play" && g ? `${g.phase}-${g.seasonNo}-${g.cardIndex}-${g.cardMode}` : view;
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [screenKey]);

  const act = useCallback((fn: (s: GameState) => GameState) => setG((s) => (s ? fn(s) : s)), []);
  const restart = () => {
    setG(null);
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
      />
    );
  else if (view === "create" || !g)
    body = (
      <Create
        onBack={() => setView("title")}
        onDone={(p) => {
          setG(newGame(p, rng));
          setView("play");
        }}
      />
    );
  else if (g.phase === "firstOffers" || g.phase === "window")
    body = (
      <OffersScreen
        g={g}
        onAccept={(o, req) => act((s) => acceptOffer(s, o.id, rng, req))}
        onStay={() => act(stay)}
      />
    );
  else if (g.phase === "hub")
    body = <Hub g={g} onGo={() => act(openWindow)} onRetire={() => act(retire)} />;
  else if (g.phase === "training")
    body = <TrainingScreen g={g} onPick={(id) => act((s) => chooseTraining(s, id, rng))} />;
  else if (g.phase === "cards")
    body = (
      <CardScreen
        g={g}
        onChoose={(i) => act((s) => choose(s, i, rng))}
        onNext={() => act((s) => next(s, rng))}
      />
    );
  else if (g.phase === "report")
    body = <ReportScreen g={g} onNext={() => act((s) => afterReport(s, rng))} />;
  else if (g.phase === "tournamentResult")
    body = <TournamentResult g={g} onNext={() => act((s) => afterTournament(s, rng))} />;
  else body = <Legacy g={g} onNew={restart} />;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4">
      <header className="flex h-14 items-center justify-between">
        <button
          type="button"
          onClick={() => setView("title")}
          className="font-display text-lg font-extrabold uppercase tracking-[0.14em]"
        >
          The Long Way <span className="text-primary">Up</span>
        </button>
        {view === "play" && g && g.phase !== "legacy" && (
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
      </header>
      <main key={screenKey} className="flex-1 pb-8">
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
      </footer>
    </div>
  );
}
