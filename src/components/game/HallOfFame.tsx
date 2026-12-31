import { useState } from "react";
import { ArrowLeft, ChevronDown } from "lucide-react";
import type { HallEntry } from "@/game/hall";
import { cn } from "@/lib/utils";
import { CareerPath } from "./CareerPath";
import { Btn, Chip, Crest, Flag, Heading, Panel, StickyBar } from "./ui";

const MEDALS = ["🥇", "🥈", "🥉"];
const MEDAL_NAMES = ["Gold", "Silver", "Bronze"];
const fmt = (n: number) => n.toLocaleString("en-GB");

function Compare({ a, b }: { a: HallEntry; b: HallEntry }) {
  const rows: [string, number, number][] = [
    ["Legacy score", a.score, b.score],
    ["Peak overall", a.peak, b.peak],
    ["Games", a.apps, b.apps],
    ["Goals", a.goals, b.goals],
    ["Clean sheets", a.cs, b.cs],
    ["Caps", a.caps, b.caps],
    ["Trophies", a.trophies.length, b.trophies.length],
    ["Seasons", a.seasons, b.seasons],
    ["Clubs", a.clubs.length, b.clubs.length],
  ];
  return (
    <Panel className="border-primary/50">
      <div data-testid="hall-compare">
        <div className="label-caps mb-2 text-primary">Side by side</div>
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-2 text-sm">
          <div className="truncate font-display text-lg font-bold uppercase">{a.name}</div>
          <span />
          <div className="truncate text-right font-display text-lg font-bold uppercase">
            {b.name}
          </div>
          <div className="truncate text-xs text-muted-foreground">{a.title}</div>
          <span />
          <div className="truncate text-right text-xs text-muted-foreground">{b.title}</div>
          {rows.map(([label, x, y]) => (
            <div
              key={label}
              className="col-span-3 grid grid-cols-subgrid border-t border-border py-1.5"
            >
              <span className={cn("tabular-nums", x > y && "font-bold text-primary")}>
                {fmt(x)}
              </span>
              <span className="label-caps text-center">{label}</span>
              <span className={cn("text-right tabular-nums", y > x && "font-bold text-primary")}>
                {fmt(y)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
}

/** Every career finished on this device, best first, with its road and a way to compare two. */
export function HallScreen({
  hall,
  current,
  onBack,
}: {
  hall: HallEntry[];
  /** The career just finished, if it is one of them. */
  current: string | null;
  onBack: () => void;
}) {
  const [open, setOpen] = useState<string | null>(current);
  const [picked, setPicked] = useState<string[]>([]);
  const top = hall[0]?.score ?? 0;
  const pick = (id: string) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p.slice(-1), id]));
  const [a, b] = picked.map((id) => hall.find((h) => h.id === id));
  return (
    <div data-testid="hall">
      <Heading kicker="Careers finished on this device" title="Hall of Fame">
        {hall.length
          ? "Every career you have seen through to the end, ranked by legacy score. Tap one for its road. Tap Compare on two to see them side by side."
          : "Nobody is in here yet. Finish a career, any career, and it goes on the wall."}
      </Heading>
      <div className="space-y-3">
        {a && b && <Compare a={a} b={b} />}
        {hall.map((h, i) => {
          const isOpen = open === h.id;
          const gk = h.position === "GK";
          return (
            <Panel
              key={h.id}
              className={cn(h.id === current && "border-primary/60", isOpen && "border-primary/40")}
            >
              <div data-testid="hall-row" data-id={h.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : h.id)}
                  className="grid w-full grid-cols-[2rem_auto_minmax(0,1fr)_auto] items-center gap-2.5 text-left"
                >
                  {i < 3 ? (
                    <span
                      role="img"
                      aria-label={`${MEDAL_NAMES[i]} medal`}
                      className="text-2xl leading-none"
                      data-testid={`hall-place-${i + 1}`}
                    >
                      {MEDALS[i]}
                    </span>
                  ) : (
                    <span
                      className="text-center font-display text-lg font-bold text-muted-foreground"
                      data-testid={`hall-place-${i + 1}`}
                    >
                      {i + 1}
                    </span>
                  )}
                  <Crest clubId={h.lastClub} size={36} />
                  <span className="min-w-0">
                    <span className="block truncate font-display text-xl font-bold uppercase leading-tight">
                      {h.name}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {h.title} · {h.from}-{h.to}
                      {h.id === current ? " · just finished" : ""}
                    </span>
                  </span>
                  <span className="text-right">
                    <span
                      className="block font-display text-2xl font-extrabold leading-none text-primary tabular-nums"
                      data-testid="hall-score"
                    >
                      {fmt(h.score)}
                    </span>
                    <ChevronDown
                      className={cn(
                        "ml-auto mt-1 size-4 text-muted-foreground transition-transform",
                        isOpen && "rotate-180",
                      )}
                    />
                  </span>
                </button>
                <div
                  className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"
                  aria-hidden="true"
                >
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${top > 0 ? Math.max(3, (h.score / top) * 100) : 0}%` }}
                  />
                </div>
                {isOpen && (
                  <div className="mt-3" data-testid="hall-detail">
                    <p className="flex flex-wrap items-center gap-x-1.5 text-sm text-muted-foreground">
                      <Flag nation={h.nation} size={16} />
                      <span>
                        {h.nation} · {h.position} · retired at {h.age}
                      </span>
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Chip>Peak {h.peak}</Chip>
                      <Chip>{fmt(h.apps)} games</Chip>
                      <Chip>{gk ? `${h.cs} clean sheets` : `${h.goals} goals`}</Chip>
                      {h.caps > 0 && <Chip>{h.caps} caps</Chip>}
                      <Chip tone={h.trophies.length ? "amber" : "muted"}>
                        {h.trophies.length} troph{h.trophies.length === 1 ? "y" : "ies"}
                      </Chip>
                    </div>
                    <div className="label-caps mt-3 mb-1">The road</div>
                    <CareerPath rows={h.path} gk={gk} />
                  </div>
                )}
                {hall.length > 1 && (
                  <button
                    type="button"
                    aria-pressed={picked.includes(h.id)}
                    onClick={() => pick(h.id)}
                    data-testid="hall-pick"
                    className={cn(
                      "mt-3 min-h-11 w-full rounded-xl border px-3 font-display text-sm font-bold uppercase tracking-wider",
                      picked.includes(h.id)
                        ? "border-primary bg-selected text-foreground"
                        : "border-input bg-secondary/60 text-foreground hover:bg-accent",
                    )}
                  >
                    {picked.includes(h.id) ? "Comparing" : "Compare"}
                  </button>
                )}
              </div>
            </Panel>
          );
        })}
      </div>
      <StickyBar>
        <Btn variant="ghost" onClick={onBack}>
          <ArrowLeft className="size-5" /> Back
        </Btn>
      </StickyBar>
    </div>
  );
}
