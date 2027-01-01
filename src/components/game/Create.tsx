import { FitWords } from "./fit";
import { useState, type CSSProperties } from "react";
import { ORIGINS, originOf } from "@/game/prologue";
import { randomSeed, surpriseFill } from "@/game/create";
import { getClub, getLeague, rngFrom } from "@/game/core";
import { dreamName } from "@/game/dream";
import { ArrowLeft, ArrowRight, Shuffle } from "lucide-react";
import { BACKGROUNDS, MODES, PACES, PERSONALITIES, POSITIONS, traitsFor } from "@/game/data";
import type { Challenge } from "@/game/challenges";
import type { PlayerSetup } from "@/game/types";
import { cn } from "@/lib/utils";
import { NationPicker } from "./NationPicker";
import { Btn, Crest, Flag, Heading, Panel, StickyBar } from "./ui";

import { DreamPicker } from "./Keepsakes";
function Option({
  active,
  title,
  blurb,
  onClick,
  extra,
  small = false,
}: {
  active: boolean;
  title: string;
  blurb: string;
  onClick: () => void;
  extra?: string;
  small?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "w-full rounded-xl border text-left transition duration-200 active:scale-[0.99]",
        small ? "p-2.5" : "p-3.5",
        // Solid, not see-through: the page glow must never wash out a selected card's text.
        active
          ? "border-primary bg-selected shadow-(--shadow-glow)"
          : "border-border bg-card hover:border-club/50",
      )}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-2">
        <span
          className={cn(
            "min-w-0 font-display font-bold uppercase tracking-wide",
            small ? "text-base leading-tight" : "text-xl",
            active && "text-primary",
          )}
        >
          {title}
        </span>
        {extra ? <span className="label-caps ml-auto shrink-0 whitespace-nowrap text-primary">{extra}</span> : null}
      </div>
      <p className={cn("mt-0.5", small ? "text-xs" : "text-sm", "text-foreground/75")}>{blurb}</p>
    </button>
  );
}

const STEPS = ["Who are you?", "What are you like?", "How will it go?", "What's the dream?"];

export function Create({
  onDone,
  onBack,
  challenge = null,
  seedCode = null,
  keeping = null,
  startClub = null,
}: {
  /** The second value is the dice "Surprise me" rolled, or null to let the career roll its own. */
  onDone: (p: PlayerSetup, seed: number | null) => void;
  onBack: () => void;
  /** The last saved career name on this device; empty or null means there is no saved career. */
  keeping?: string | null;
  /** A club chosen through "Start at your club"; null keeps the ordinary random offers. */
  startClub?: string | null;
  challenge?: Challenge | null;
  seedCode?: string | null;
}) {
  const [step, setStep] = useState(0);
  const previousName = keeping?.trim() ?? "";
  const [p, setP] = useState<PlayerSetup>({
    // A returning player may reuse their own name; a fresh device never gets one invented.
    name: previousName,
    nation: "England",
    position: "CM",
    foot: "Right",
    trait: "Engine",
    personality: "Professional",
    background: "Non-League Kid",
    mode: "open",
    pace: "full",
  });
  // What the player has picked himself: "Surprise me" leaves those alone.
  // A returning player's own name counts as picked; an empty field is the dice's to fill.
  const [chosen, setChosen] = useState<Set<string>>(() => new Set(previousName ? ["name"] : []));
  // The dice "Surprise me" last rolled: they deal the first offers too, so each tap changes those.
  const [seed, setSeed] = useState<number | null>(null);
  const [rolls, setRolls] = useState(0);
  // A career started from a seed code or a challenge keeps the dice it was sent.
  const fixedDice = seedCode !== null;
  const set = <K extends keyof PlayerSetup>(k: K, v: PlayerSetup[K]) => {
    setChosen((c) => new Set(c).add(k));
    setP((o) => {
      const n = { ...o, [k]: v };
      // Goalkeepers have their own traits: changing position never leaves the wrong kind chosen.
      const ok = traitsFor(n.position);
      if (!ok.some((t) => t.id === n.trait)) n.trait = ok[0]?.id ?? n.trait;
      return n;
    });
  };
  const named = p.name.trim().length > 0;
  // Rerolls everything he hasn't answered himself, and the dice that deal his first offers.
  const surprise = () => {
    const dice = randomSeed();
    const mine = new Set(chosen);
    if (!p.name.trim()) mine.delete("name");
    setP((o) => surpriseFill(o, mine, rngFrom((dice ^ 0x5bd1e995) >>> 0).rng));
    if (!fixedDice) setSeed(dice);
    setRolls((n) => n + 1);
    setStep(0);
    window.scrollTo({ top: 0 });
  };
  const rolled: [string, string][] = [
    ["Name", p.name],
    ["Nationality", p.nation],
    ["Position", POSITIONS.find((x) => x.id === p.position)?.name ?? p.position],
    ["Foot", p.foot],
    ["Your thing", p.trait],
    ["Personality", p.personality],
    ["Came from", p.background],
    ["Started", ORIGINS.find((o) => o.id === originOf(p))?.name ?? ""],
    ["Dream", dreamName(p) ?? "No dream"],
  ];
  const pos = POSITIONS.find((x) => x.id === p.position);
  const chosenClub = startClub ? getClub(startClub) : null;
  const chosenLeague = chosenClub ? getLeague(chosenClub.league) : null;

  return (
    <div key={step}>
      <Heading
        kicker={`${challenge ? "Challenge" : "New career"} · Step ${step + 1} of ${STEPS.length}`}
        title={STEPS[step] ?? ""}
      />
      <div className="mb-4 flex gap-1.5" aria-hidden="true">
        {STEPS.map((_, i) => (
          <span
            key={i}
            className={cn(
              "h-1 flex-1 rounded-full transition-colors duration-300",
              i <= step ? "bg-primary" : "bg-muted",
            )}
          />
        ))}
      </div>

      {step === 0 && rolls > 0 && (
        <Panel className="mb-3 border-primary">
          <div data-testid="surprise-card" data-roll={rolls} data-dice={seed ?? "fixed"}>
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <div className="label-caps flex items-center gap-1.5 text-primary">
                <Shuffle key={rolls} className="dice-in size-4" aria-hidden="true" />
                The dice say · Roll {rolls}
              </div>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="min-h-8 text-sm font-semibold text-foreground/80 underline underline-offset-4"
              >
                Change something
              </button>
            </div>
            <dl key={rolls} className="mt-2 flex flex-wrap gap-1.5" aria-live="polite">
              {rolled.map(([what, value], i) => (
                <div
                  key={what}
                  data-testid={`rolled-${what.toLowerCase().replace(/ /g, "-")}`}
                  style={{ "--i": i } as CSSProperties}
                  className="dice-in max-w-full rounded-lg border border-input bg-secondary/60 px-2 py-1"
                >
                  <dt className="label-caps">{what}</dt>
                  <dd className="flex items-center gap-1.5 font-display text-sm leading-tight font-bold uppercase">
                    {what === "Nationality" && <Flag nation={value} size={18} />}
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-sm text-foreground/85" data-testid="surprise-dice-note">
              {fixedDice
                ? "The clubs stay as the code says: a seeded career keeps its dice."
                : chosenClub
                  ? `${chosenClub.name} stay your first club. Everything after that has been reshuffled.`
                  : "Different clubs will write to you, too: the dice behind the first offers were rolled again."}
            </p>
          </div>
        </Panel>
      )}
      {step === 0 && (
        <Panel className="mb-3 border-primary/40">
          <p className="text-sm text-foreground/85" data-testid="keeping-note">
            {previousName
              ? `${previousName}'s career, scrapbook and stickers stay on this device until this one kicks off. Go back now and nothing is lost.`
              : "Your player's career starts here. There is no saved career on this device to replace."}
          </p>
        </Panel>
      )}
      {chosenClub && chosenLeague && step === 0 && (
        <Panel className="mb-3 border-primary/40">
          <div
            data-testid="club-start-note"
            className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3"
          >
            <Crest clubId={chosenClub.id} size={42} />
            <div className="min-w-0">
              <div className="label-caps text-primary">Your club · Age 16</div>
              <div className="truncate font-display text-xl font-bold uppercase">
                {chosenClub.name}
              </div>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {chosenLeague.name} · {chosenLeague.countryName}. Your first contract is here.
              </p>
            </div>
          </div>
        </Panel>
      )}
      {(challenge || seedCode) && step === 0 && (
        <Panel className="mb-3 border-primary/40">
          <div className="label-caps text-primary">
            {challenge ? `Challenge · ${challenge.name}` : "Seeded career"}
          </div>
          <p className="mt-1 text-sm">
            {challenge ? challenge.goal : "Same code, same dice as whoever sent it."}
          </p>
          {seedCode && <p className="mt-1 text-xs text-muted-foreground">Seed code {seedCode}</p>}
        </Panel>
      )}

      {step === 0 && (
        <div className="space-y-3">
          <Panel className="space-y-4">
            <div>
              <label htmlFor="pname" className="label-caps mb-1.5 block">
                Name
              </label>
              <input
                id="pname"
                value={p.name}
                onChange={(e) => set("name", e.target.value.slice(0, 28))}
                placeholder="e.g. Rob Spitz"
                autoComplete="off"
                aria-describedby={previousName ? "name-prefill-note" : undefined}
                className="h-12 w-full rounded-xl border border-input bg-muted/60 px-4 text-lg outline-hidden placeholder:text-muted-foreground/60 focus-visible:border-primary"
              />
              {previousName && (
                <p
                  id="name-prefill-note"
                  data-testid="name-prefill-note"
                  className="mt-1.5 text-xs text-muted-foreground"
                >
                  Using your last saved name. You can edit it.
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-3">
              <div className="min-w-36 flex-[1_1_0%]">
                <span className="label-caps mb-1.5 block" id="nat-label">
                  Nationality
                </span>
                <NationPicker
                  value={p.nation}
                  onChange={(v) => set("nation", v)}
                  labelledBy="nat-label"
                />
              </div>
              <div>
                <span className="label-caps mb-1.5 block">Strong foot</span>
                <div className="cells-3 [--cells-gap:0.25rem]">
                  {(["Left", "Right", "Both"] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      aria-pressed={p.foot === f}
                      aria-label={`${f} foot`}
                      onClick={() => set("foot", f)}
                      className={cn(
                        "min-h-12 rounded-xl border px-2.5 font-display text-base font-bold uppercase tracking-wide transition",
                        p.foot === f
                          ? "border-primary bg-selected text-primary"
                          : "border-border bg-card text-muted-foreground",
                      )}
                    >
                      {f[0]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Panel>
          <Panel>
            <div className="flex flex-wrap items-center gap-4">
              <div className="pitch-lines relative aspect-[3/4] w-40 shrink-0 overflow-hidden rounded-2xl border border-pitch/30 shadow-(--shadow-card)">
                {POSITIONS.map((x) => (
                  <button
                    key={x.id}
                    type="button"
                    aria-pressed={p.position === x.id}
                    aria-label={x.name}
                    onClick={() => set("position", x.id)}
                    style={{ left: `${x.x}%`, top: `${x.y}%` }}
                    className={cn(
                      "absolute grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 font-display text-sm font-extrabold transition duration-200",
                      p.position === x.id
                        ? "scale-110 border-primary bg-primary text-primary-foreground shadow-(--shadow-glow)"
                        : "border-foreground/40 bg-background/70 text-foreground",
                    )}
                  >
                    {x.id}
                  </button>
                ))}
              </div>
              <div className="min-w-[6.5rem] flex-[1_1_0%]">
                <div className="label-caps">Position</div>
                <FitWords
                  text={pos?.name ?? ""}
                  minPx={14}
                  className="font-display text-2xl font-bold uppercase leading-tight"
                />
                <p className="mt-1 text-sm text-muted-foreground">{pos?.blurb}</p>
              </div>
            </div>
          </Panel>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <div>
            <div className="label-caps mb-1.5">Your thing</div>
            <div className="cells-2">
              {traitsFor(p.position).map((t) => (
                <Option
                  key={t.id}
                  small
                  active={p.trait === t.id}
                  title={t.id}
                  blurb={t.blurb}
                  onClick={() => set("trait", t.id)}
                />
              ))}
            </div>
          </div>
          <div>
            <div className="label-caps mb-1.5">Your personality</div>
            <div className="cells-2">
              {PERSONALITIES.map((t) => (
                <Option
                  key={t.id}
                  small
                  active={p.personality === t.id}
                  title={t.id}
                  blurb={t.blurb}
                  onClick={() => set("personality", t.id)}
                />
              ))}
            </div>
            <p className="px-1 pt-2 text-sm text-muted-foreground">
              Your trait and personality unlock their own options in events and matches.
            </p>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div>
            <div className="label-caps mb-1.5">Where you came from</div>
            <div className="cells-2">
              {BACKGROUNDS.map((t) => (
                <Option
                  key={t.id}
                  small
                  active={p.background === t.id}
                  title={t.id}
                  blurb={t.blurb}
                  extra={`${t.start[0]}-${t.start[1]}`}
                  onClick={() => set("background", t.id)}
                />
              ))}
            </div>
          </div>
          <div>
            <div className="label-caps mb-1.5">How it started</div>
            <div className="space-y-2" data-testid="origins">
              {ORIGINS.map((o) => (
                <Option
                  key={o.id}
                  small
                  active={originOf(p) === o.id}
                  title={o.name}
                  blurb={`${o.blurb} ${o.effect}`}
                  onClick={() => set("origin", o.id)}
                />
              ))}
            </div>
          </div>
          {!challenge?.mode && (
            <div>
              <div className="label-caps mb-1.5">How far you'll go</div>
              <div className="space-y-2">
                {MODES.map((m) => (
                  <Option
                    key={m.id}
                    small
                    active={p.mode === m.id}
                    title={m.name}
                    blurb={m.blurb}
                    onClick={() => set("mode", m.id)}
                  />
                ))}
              </div>
            </div>
          )}
          <div>
            <div className="label-caps mb-1.5">Pace</div>
            <div className="cells-2">
              {PACES.map((m) => (
                <Option
                  key={m.id}
                  small
                  active={p.pace === m.id}
                  title={m.name}
                  blurb={m.blurb}
                  onClick={() => set("pace", m.id)}
                />
              ))}
            </div>
            <p className="px-1 pt-2 text-sm text-muted-foreground">
              You can switch pace any summer.
            </p>
          </div>
        </div>
      )}

      {step === 3 && (
        <DreamPicker
          p={p}
          onPick={(id) => {
            if (id) set("dream", id);
            // No dream: the field is left off altogether, as on a save from before dreams.
            else
              setP((o) => {
                const { dream: _none, ...rest } = o;
                return rest;
              });
          }}
        />
      )}

      <StickyBar>
        {step === 0 && (
          <button
            type="button"
            onClick={surprise}
            data-testid="surprise"
            className="mb-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-input bg-secondary px-4 font-display text-base font-bold uppercase tracking-wider text-foreground disabled:opacity-40"
          >
            <Shuffle className="size-4" /> {rolls ? "Surprise me again" : "Surprise me with the rest"}
          </button>
        )}
        {step === 2 && !p.dream && (
          // The dream is optional: nobody who does not want one pays a tap for it.
          <button
            type="button"
            data-testid="skip-dream"
            onClick={() => onDone(p, seed)}
            className="mb-2 inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-input bg-secondary px-4 text-center font-display text-base font-bold uppercase tracking-wider text-foreground"
          >
            Sign the forms now · no dream
          </button>
        )}
        <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2">
          <Btn
            variant="ghost"
            className="w-auto bg-secondary px-4"
            onClick={() => (step === 0 ? onBack() : setStep(step - 1))}
          >
            <ArrowLeft className="size-5" />
            <span className="sr-only">Back</span>
          </Btn>
          {step === 0 && rolls > 0 && named ? (
            <Btn onClick={() => onDone(p, seed)}>Sign the forms</Btn>
          ) : step < STEPS.length - 1 ? (
            <Btn disabled={step === 0 && !named} onClick={() => setStep(step + 1)}>
              Next <ArrowRight className="size-5" />
            </Btn>
          ) : (
            <Btn onClick={() => onDone(p, seed)}>
              {p.dream ? "Seal it and sign the forms" : "Skip the dream and sign the forms"}
            </Btn>
          )}
        </div>
      </StickyBar>
    </div>
  );
}
