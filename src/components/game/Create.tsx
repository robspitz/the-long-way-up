import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BACKGROUNDS, MODES, NATIONS, PERSONALITIES, POSITIONS, TRAITS } from "@/game/data";
import type { Challenge } from "@/game/challenges";
import type { PlayerSetup } from "@/game/types";
import { cn } from "@/lib/utils";
import { Btn, Flag, Heading, Panel } from "./ui";

function Option({
  active,
  title,
  blurb,
  onClick,
  extra,
}: {
  active: boolean;
  title: string;
  blurb: string;
  onClick: () => void;
  extra?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "w-full rounded-xl border p-3.5 text-left transition duration-200 active:scale-[0.99]",
        active
          ? "border-primary bg-amber-soft shadow-(--shadow-glow)"
          : "border-border bg-card hover:border-pitch/50",
      )}
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-display text-xl font-bold uppercase tracking-wide">{title}</span>
        {extra ? <span className="label-caps shrink-0 text-primary">{extra}</span> : null}
      </div>
      <p className="mt-0.5 text-sm text-muted-foreground">{blurb}</p>
    </button>
  );
}

const STEPS = [
  "Who are you?",
  "Where do you play?",
  "What's your thing?",
  "What are you like?",
  "Where did you come from?",
  "How far will you go?",
];

export function Create({
  onDone,
  onBack,
  challenge = null,
  seedCode = null,
}: {
  onDone: (p: PlayerSetup) => void;
  onBack: () => void;
  challenge?: Challenge | null;
  seedCode?: string | null;
}) {
  // A challenge that fixes the mode skips the last question.
  const steps = challenge?.mode ? STEPS.slice(0, -1) : STEPS;
  const [step, setStep] = useState(0);
  const [p, setP] = useState<PlayerSetup>({
    name: "",
    nation: "England",
    position: "CM",
    foot: "Right",
    trait: "Engine",
    personality: "Professional",
    background: "Non-League Kid",
    mode: "open",
  });
  const set = <K extends keyof PlayerSetup>(k: K, v: PlayerSetup[K]) =>
    setP((o) => ({ ...o, [k]: v }));
  const canNext = step !== 0 || p.name.trim().length > 0;

  return (
    <div key={step}>
      <Heading
        kicker={`${challenge ? "Challenge" : "New career"} · Step ${step + 1} of ${steps.length}`}
        title={STEPS[step] ?? ""}
      />
      <div className="mb-4 flex gap-1.5" aria-hidden="true">
        {steps.map((_, i) => (
          <span
            key={i}
            className={cn(
              "h-1 flex-1 rounded-full transition-colors duration-300",
              i <= step ? "bg-primary" : "bg-muted",
            )}
          />
        ))}
      </div>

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
              className="h-12 w-full rounded-xl border border-input bg-muted/60 px-4 text-lg outline-hidden placeholder:text-muted-foreground/60 focus-visible:border-primary"
            />
          </div>
          <div>
            <span className="label-caps mb-1.5 block" id="nat-label">
              Nationality
            </span>
            <Select value={p.nation} onValueChange={(v) => set("nation", v)}>
              <SelectTrigger
                aria-labelledby="nat-label"
                className="h-12 w-full rounded-xl border-input bg-muted/60 px-4 text-lg"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                {NATIONS.map((n) => (
                  <SelectItem key={n.name} value={n.name}>
                    <span className="flex items-center gap-2.5">
                      <Flag nation={n.name} />
                      {n.name}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <span className="label-caps mb-1.5 block">Strong foot</span>
            <div className="grid grid-cols-3 gap-2">
              {(["Left", "Right", "Both"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={p.foot === f}
                  onClick={() => set("foot", f)}
                  className={cn(
                    "h-12 rounded-xl border font-display text-lg font-bold uppercase tracking-wide transition",
                    p.foot === f
                      ? "border-primary bg-amber-soft text-primary"
                      : "border-border bg-card text-muted-foreground",
                  )}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        </Panel>
      )}

      {step === 1 && (
        <div className="space-y-3">
          <div className="pitch-lines rise-in relative mx-auto aspect-[3/4] w-full max-w-xs overflow-hidden rounded-2xl border border-pitch/30 shadow-(--shadow-card)">
            {POSITIONS.map((pos) => (
              <button
                key={pos.id}
                type="button"
                aria-pressed={p.position === pos.id}
                aria-label={pos.name}
                onClick={() => set("position", pos.id)}
                style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                className={cn(
                  "absolute grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 font-display text-base font-extrabold transition duration-200",
                  p.position === pos.id
                    ? "scale-110 border-primary bg-primary text-primary-foreground shadow-(--shadow-glow)"
                    : "border-foreground/40 bg-background/70 text-foreground",
                )}
              >
                {pos.id}
              </button>
            ))}
          </div>
          <Panel>
            <div className="font-display text-2xl font-bold uppercase">
              {POSITIONS.find((x) => x.id === p.position)?.name}
            </div>
            <p className="text-sm text-muted-foreground">
              {POSITIONS.find((x) => x.id === p.position)?.blurb}
            </p>
          </Panel>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-2">
          {TRAITS.map((t) => (
            <Option
              key={t.id}
              active={p.trait === t.id}
              title={t.id}
              blurb={t.blurb}
              onClick={() => set("trait", t.id)}
            />
          ))}
        </div>
      )}
      {step === 3 && (
        <div className="space-y-2">
          {PERSONALITIES.map((t) => (
            <Option
              key={t.id}
              active={p.personality === t.id}
              title={t.id}
              blurb={t.blurb}
              onClick={() => set("personality", t.id)}
            />
          ))}
          <p className="px-1 pt-1 text-sm text-muted-foreground">
            Your trait and personality unlock their own options in events and matches.
          </p>
        </div>
      )}
      {step === 4 && (
        <div className="space-y-2">
          {BACKGROUNDS.map((t) => (
            <Option
              key={t.id}
              active={p.background === t.id}
              title={t.id}
              blurb={t.blurb}
              extra={`Starts ${t.start[0]}-${t.start[1]}`}
              onClick={() => set("background", t.id)}
            />
          ))}
        </div>
      )}
      {step === 5 && (
        <div className="space-y-2">
          {MODES.map((m) => (
            <Option
              key={m.id}
              active={p.mode === m.id}
              title={m.name}
              blurb={m.blurb}
              onClick={() => set("mode", m.id)}
            />
          ))}
        </div>
      )}

      <div className="mt-5 grid grid-cols-[auto_minmax(0,1fr)] gap-2">
        <Btn
          variant="ghost"
          className="w-auto px-4"
          onClick={() => (step === 0 ? onBack() : setStep(step - 1))}
        >
          <ArrowLeft className="size-5" />
          <span className="sr-only">Back</span>
        </Btn>
        {step < steps.length - 1 ? (
          <Btn disabled={!canNext} onClick={() => setStep(step + 1)}>
            Next <ArrowRight className="size-5" />
          </Btn>
        ) : (
          <Btn onClick={() => onDone(p)}>Sign the forms</Btn>
        )}
      </div>
    </div>
  );
}
