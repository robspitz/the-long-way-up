import { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Check,
  Copy,
  Plane,
  Share2,
  Trophy,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  attrDefs,
  clubInfo,
  getClub,
  isHome,
  isNW,
  money,
  myClub,
  ovrInt,
  seasonLabel,
  settledNow,
  valueOf,
  wageBand,
  wageText,
} from "@/game/core";
import { MODES, TRAINING } from "@/game/data";
import { careerSummary, currentCard, shareText } from "@/game/engine";
import type { Game, Offer } from "@/game/types";
import { cn } from "@/lib/utils";
import { Btn, Chip, Crest, Flag, Heading, Meter, Panel, Stat } from "./ui";

const KIND_LABEL: Record<Offer["kind"], string> = {
  transfer: "Transfer",
  loan: "Season loan",
  free: "Free transfer",
  renewal: "New contract",
};

function OfferCard({
  g,
  o,
  i,
  onAccept,
}: {
  g: Game;
  o: Offer;
  i: number;
  onAccept: (o: Offer, request: boolean) => void;
}) {
  const ci = clubInfo(g.clubMeta, o.clubId);
  const abroad = !isHome(g, ci.league.country);
  const band = wageBand(ci);
  const first = g.clubId === "";
  return (
    <Panel i={i}>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
        <Crest clubId={o.clubId} size={50} />
        <div className="min-w-0">
          <h2 className="truncate text-2xl font-bold">{ci.club.name}</h2>
          <div className="truncate text-sm text-muted-foreground">
            {ci.league.name} ·{" "}
            {["Title contenders", "Top-half side", "Mid-table", "Strugglers"][ci.tier - 1]}
          </div>
        </div>
      </div>
      <p className="mt-2.5 text-sm italic text-muted-foreground">{ci.club.note}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {!first && <Chip tone="amber">{KIND_LABEL[o.kind]}</Chip>}
        <Chip tone={o.role === "Star" || o.role === "Starter" ? "pitch" : "muted"}>
          Role: {o.role}
        </Chip>
        {ci.club.nw && <Chip tone="amber">North West</Chip>}
        {abroad && (
          <Chip>
            <Plane className="mr-1 size-3" />
            Abroad
          </Chip>
        )}
        {o.stance === "clause" && <Chip tone="pitch">Release clause met</Chip>}
        {o.stance === "blocked" && <Chip tone="bad">Club won't sell</Chip>}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Stat label="Wage / wk" value={money(o.wage)} />
        <Stat
          label={o.kind === "loan" ? "Loan" : "Contract"}
          value={`${o.years} yr${o.years > 1 ? "s" : ""}`}
        />
        <Stat
          label={o.fee ? "Fee" : "Squad level"}
          value={o.fee ? money(o.fee) : Math.round(ci.rating)}
        />
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Typical wages here: {money(band[0])} to {money(band[1])} a week.
        {o.clause ? ` Release clause: ${money(o.clause)}.` : ""}
      </p>
      <p className="mt-2.5 border-l-2 border-primary pl-3 text-[0.95rem] leading-relaxed">
        {o.reason}
      </p>
      <div className="mt-3.5">
        {o.stance === "blocked" ? (
          <>
            <Btn variant="danger" onClick={() => onAccept(o, true)}>
              Hand in a transfer request
            </Btn>
            <p className="mt-1.5 text-xs text-muted-foreground">
              The chairman called the bid 'derisory'. Forcing it through will cost you with the
              press and the new fans.
            </p>
          </>
        ) : (
          <Btn onClick={() => onAccept(o, false)}>
            {o.kind === "renewal"
              ? "Sign the new deal"
              : o.kind === "loan"
                ? "Go on loan"
                : `Sign for ${ci.club.name}`}
          </Btn>
        )}
      </div>
    </Panel>
  );
}

export function OffersScreen({
  g,
  onAccept,
  onStay,
}: {
  g: Game;
  onAccept: (o: Offer, request: boolean) => void;
  onStay: () => void;
}) {
  const first = g.clubId === "";
  const expired = !first && g.contractYears <= 0;
  return (
    <div>
      <Heading
        kicker={first ? "Age 16 · First club" : `Summer ${g.year} · Transfer window`}
        title={first ? "Pick your first club" : expired ? "Out of contract" : "Stay or go?"}
      >
        {first
          ? "A few clubs have been in touch. Bigger clubs mean better coaching and a longer wait; smaller ones mean football now, in the cold."
          : expired
            ? "Your deal has run out. These are the clubs willing to put a contract in front of you."
            : g.offers.length
              ? "Your agent has laid the options out on a pub table."
              : "Nobody has rung. Your agent says this is 'a good sign', without elaborating."}
      </Heading>
      <div className="space-y-3">
        {!first && !expired && (
          <Panel pitch>
            <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
              <Crest clubId={g.clubId} size={44} />
              <div className="min-w-0">
                <h2 className="truncate text-2xl font-bold">Stay at {myClub(g).club.name}</h2>
                <div className="text-sm text-muted-foreground">
                  {g.role} · {wageText(g.wage)} · {g.contractYears} yr
                  {g.contractYears > 1 ? "s" : ""} left
                </div>
              </div>
            </div>
            <Btn variant="pitch" className="mt-3" onClick={onStay}>
              Stay put
            </Btn>
          </Panel>
        )}
        {g.offers.map((o, i) => (
          <OfferCard key={o.id} g={g} o={o} i={i + 1} onAccept={onAccept} />
        ))}
      </div>
    </div>
  );
}

export function Hub({ g, onGo, onRetire }: { g: Game; onGo: () => void; onRetire: () => void }) {
  const ci = myClub(g);
  const defs = attrDefs(g.player.position);
  const showCs = g.history.some((h) => h.cs !== null);
  const expired = g.contractYears <= 0;
  const [confirm, setConfirm] = useState(false);
  return (
    <div>
      <Heading kicker={`Summer ${g.year} · Season ${g.seasonNo + 1}`} title={g.player.name} />
      <div className="space-y-3">
        <Panel pitch className="crowd overflow-hidden">
          <div className="relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
              <Crest clubId={g.clubId} size={56} />
              <div className="min-w-0">
                <div className="truncate font-display text-2xl font-bold uppercase leading-tight">
                  {ci.club.name}
                </div>
                <div className="truncate text-sm text-muted-foreground">
                  {ci.league.name}
                  {g.parentClubId ? ` · on loan from ${getClub(g.parentClubId).name}` : ""}
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <Chip tone="amber">Age {g.age}</Chip>
                  <Chip>{g.player.position}</Chip>
                  <Chip tone="pitch">{g.role}</Chip>
                </div>
              </div>
            </div>
            <div className="text-center">
              <div
                className="font-display text-6xl font-extrabold leading-none text-primary"
                data-testid="overall"
              >
                {ovrInt(g)}
              </div>
              <div className="label-caps">Overall</div>
            </div>
          </div>
          <p className="relative mt-3 flex flex-wrap items-center gap-x-1.5 text-sm text-muted-foreground">
            <Flag nation={g.player.nation} size={18} />
            <span>
              {g.player.nation} · {g.player.trait} · {g.player.personality} · {g.player.background}
              {g.caps ? ` · ${g.caps} caps` : ""}
            </span>
          </p>
          <div className="relative mt-2.5" data-testid="mode">
            <Chip tone={isNW(g) ? "amber" : "muted"}>Mode: {modeName(g)}</Chip>
          </div>
        </Panel>

        {g.news.length > 0 && (
          <Panel i={1} className="border-primary/30">
            <div className="label-caps mb-1.5 text-primary">News</div>
            <ul className="space-y-1.5 text-[0.95rem] leading-relaxed">
              {g.news.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          </Panel>
        )}

        <Panel i={2}>
          <div className="label-caps mb-2.5">Attributes</div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-3">
            {defs.map(([name], i) => (
              <Meter key={name} label={name} value={g.attrs[i] ?? 0} />
            ))}
          </div>
        </Panel>

        <div className="rise-in grid grid-cols-2 gap-2" style={{ animationDelay: "210ms" }}>
          <Stat label="Value" value={money(valueOf(ovrInt(g), g.age, g.lastRating))} />
          <Stat label="Wage" value={wageText(g.wage)} />
          <Stat
            label="Contract"
            value={
              expired ? "Expired" : `${g.contractYears} yr${g.contractYears > 1 ? "s" : ""} left`
            }
            sub={g.releaseClause ? `Release clause ${money(g.releaseClause)}` : undefined}
          />
          <Stat label="Savings" value={money(g.savings)} />
        </div>

        <Panel i={4}>
          <div className="label-caps mb-2.5">How things stand</div>
          <div className="space-y-3">
            <Meter label="Morale" value={g.meters.morale} />
            <Meter label="Fitness" value={g.meters.fitness} />
            <Meter label="Manager Trust" value={g.meters.trust} />
            <Meter label="Fan Love" value={g.meters.fans} />
            <Meter label="Media" value={g.meters.media} />
            {settledNow(g) < 100 && (
              <Meter label={`Settled in ${ci.league.countryName}`} value={settledNow(g)} />
            )}
          </div>
        </Panel>

        <Panel i={5}>
          <div className="mb-2 flex items-center justify-between">
            <span className="label-caps">Career history</span>
            {g.trophies.length > 0 && (
              <Chip tone="amber">
                <Trophy className="mr-1 size-3" />
                {g.trophies.length}
              </Chip>
            )}
          </div>
          {g.history.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nothing yet. Every legend's page starts blank, as does everyone else's.
            </p>
          ) : (
            <div className="-mx-1 overflow-x-auto">
              <table className="w-full min-w-[26rem] text-sm tabular-nums">
                <thead>
                  <tr className="label-caps text-left">
                    <th className="px-1 py-1.5 font-semibold">Season</th>
                    <th className="px-1 font-semibold">Club</th>
                    <th className="px-1 text-right font-semibold">Apps</th>
                    <th className="px-1 text-right font-semibold">G</th>
                    <th className="px-1 text-right font-semibold">A</th>
                    {showCs && <th className="px-1 text-right font-semibold">CS</th>}
                    <th className="px-1 text-right font-semibold">Rtg</th>
                    <th className="px-1 text-right font-semibold">Ovr</th>
                  </tr>
                </thead>
                <tbody>
                  {[...g.history].reverse().map((h) => (
                    <tr key={h.season} className="border-t border-border">
                      <td className="px-1 py-2 whitespace-nowrap">{h.season}</td>
                      <td className="px-1">
                        <span className="flex items-center gap-1.5">
                          <Crest clubId={h.clubId} size={18} />
                          <span className="max-w-28 truncate">
                            {getClub(h.clubId).name}
                            {h.loan ? " (loan)" : ""}
                          </span>
                          {h.trophies.length > 0 && (
                            <Trophy
                              className="size-3.5 shrink-0 text-primary"
                              aria-label={h.trophies.join(", ")}
                            />
                          )}
                        </span>
                      </td>
                      <td className="px-1 text-right">{h.apps}</td>
                      <td className="px-1 text-right">{h.goals}</td>
                      <td className="px-1 text-right">{h.assists}</td>
                      {showCs && <td className="px-1 text-right">{h.cs ?? "-"}</td>}
                      <td className="px-1 text-right">{h.rating ? h.rating.toFixed(2) : "-"}</td>
                      <td className="px-1 text-right font-bold text-primary">{h.ovr}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <Btn onClick={onGo}>
          {g.seasonNo === 0
            ? "Start pre-season"
            : expired
              ? "See who wants you"
              : "Summer decisions"}{" "}
          <ArrowRight className="size-5" />
        </Btn>
        {g.age >= 30 &&
          (confirm ? (
            <Panel className="border-destructive/40">
              <p className="text-[0.95rem]">
                Hang up the boots at {g.age}? There is no coming back, except possibly as a pundit.
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Btn variant="ghost" onClick={() => setConfirm(false)}>
                  Not yet
                </Btn>
                <Btn variant="danger" onClick={onRetire}>
                  Yes, retire
                </Btn>
              </div>
            </Panel>
          ) : (
            <Btn variant="ghost" onClick={() => setConfirm(true)}>
              Retire
            </Btn>
          ))}
      </div>
    </div>
  );
}

export function TrainingScreen({ g, onPick }: { g: Game; onPick: (id: string) => void }) {
  return (
    <div>
      <Heading kicker={`Pre-season ${g.year}`} title="How will you spend the summer?">
        One focus for the summer. Growth slows with age; Fitness keeps the decline at bay.
      </Heading>
      <div className="space-y-2">
        {TRAINING.map((t, i) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onPick(t.id)}
            style={{ animationDelay: `${i * 60}ms` }}
            className="panel rise-in w-full p-4 text-left transition duration-200 hover:border-primary/60 active:scale-[0.99]"
          >
            <div className="font-display text-xl font-bold uppercase tracking-wide">{t.name}</div>
            <p className="mt-0.5 text-sm text-muted-foreground">{t.blurb}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

function odds(p: number): { text: string; tone: "pitch" | "amber" | "bad" } {
  if (p >= 0.68) return { text: "Good odds", tone: "pitch" };
  if (p >= 0.48) return { text: "Evens", tone: "amber" };
  if (p >= 0.3) return { text: "Risky", tone: "bad" };
  return { text: "Long shot", tone: "bad" };
}

export function CardScreen({
  g,
  onChoose,
  onNext,
}: {
  g: Game;
  onChoose: (i: number) => void;
  onNext: () => void;
}) {
  const card = currentCard(g);
  if (!card) return null;
  const out = g.outcome;
  const season = card.kind !== "tournament";
  return (
    <div>
      <div className="screen-in mb-3 grid grid-cols-3 gap-3 rounded-xl border border-border bg-card/70 p-3">
        <Meter compact label="Form" value={g.form} />
        <Meter
          compact
          label={season ? "Mgr Trust" : "Morale"}
          value={season ? g.meters.trust : g.meters.morale}
        />
        <Meter compact label="Fan Love" value={g.meters.fans} />
      </div>
      <Panel
        pitch={card.kind !== "event"}
        className={cn("crowd overflow-hidden", card.kind === "injury" && "border-destructive/40")}
      >
        <div className="relative">
          <div className="flex items-center justify-between gap-2">
            <span className="label-caps text-primary">{card.stage}</span>
            {season && card.kind !== "event" && (
              <span className="label-caps">{seasonLabel(g.year)}</span>
            )}
          </div>
          <h1 className="mt-2 text-4xl font-extrabold text-balance">{card.title}</h1>
          <p className="mt-3 text-[1.02rem] leading-relaxed">{card.body}</p>
        </div>
      </Panel>

      {!out ? (
        <div className="mt-3 space-y-2">
          {card.choices.map((c, i) => {
            const o = c.p !== null ? odds(c.p) : null;
            return (
              <button
                key={i}
                type="button"
                onClick={() => onChoose(i)}
                style={{ animationDelay: `${120 + i * 70}ms` }}
                className="panel rise-in w-full p-4 text-left transition duration-200 hover:border-primary/60 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-ring"
              >
                <div className="text-[1.05rem] font-semibold leading-snug">{c.label}</div>
                {(c.tag || o) && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {c.tag && <Chip tone="amber">{c.tag}</Chip>}
                    {o && <Chip tone={o.tone}>{o.text}</Chip>}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="mt-3 space-y-3" data-testid="outcome">
          <Panel
            className={cn(
              out.success === true && "border-pitch/50",
              out.success === false && "border-destructive/50",
            )}
          >
            {out.success !== null && (
              <div
                className={cn(
                  "mb-2 inline-flex items-center gap-1.5 font-display text-lg font-bold uppercase tracking-wider",
                  out.success ? "text-pitch" : "text-destructive",
                )}
              >
                {out.success ? <Check className="size-5" /> : <X className="size-5" />}
                {out.success ? "It comes off" : "It does not come off"}
              </div>
            )}
            <p className="text-[1.02rem] leading-relaxed">{out.text}</p>
            {out.deltas.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {out.deltas.map((d, i) => (
                  <Chip key={i} tone={d.good ? "pitch" : "bad"}>
                    {d.label} {d.amount}
                  </Chip>
                ))}
              </div>
            )}
          </Panel>
          <Btn onClick={onNext}>
            Continue <ArrowRight className="size-5" />
          </Btn>
        </div>
      )}
    </div>
  );
}

function Change({ label, from, to }: { label: string; from: string; to: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-t border-border py-2 first:border-t-0">
      <span className="label-caps">{label}</span>
      <span className="text-right font-display text-lg font-bold">
        {from !== to && (
          <span className="mr-1.5 text-sm font-semibold text-muted-foreground line-through">
            {from}
          </span>
        )}
        {to}
      </span>
    </div>
  );
}

export function ReportScreen({ g, onNext }: { g: Game; onNext: () => void }) {
  const r = g.report;
  if (!r) return null;
  const d = r.ovrTo - r.ovrFrom;
  return (
    <div>
      <Heading
        kicker={`Season report · ${r.season}`}
        title={getClub(r.clubId).name}
        crestId={r.clubId}
      />
      <div className="space-y-3">
        <Panel pitch className="crowd overflow-hidden">
          <p className="relative text-[1.02rem] leading-relaxed">{r.story}</p>
        </Panel>
        <div className="rise-in grid grid-cols-4 gap-2" style={{ animationDelay: "80ms" }}>
          <Stat label="Apps" value={r.apps} />
          <Stat label="Goals" value={r.goals} />
          <Stat label="Assists" value={r.assists} />
          <Stat
            label={r.cs !== null ? "Cl. sheets" : "Rating"}
            value={r.cs !== null ? r.cs : r.rating ? r.rating.toFixed(2) : "-"}
          />
        </div>
        {r.cs !== null && (
          <div className="rise-in">
            <Stat label="Average rating" value={r.rating ? r.rating.toFixed(2) : "-"} />
          </div>
        )}
        <Panel i={2}>
          <div className="flex items-center justify-between">
            <span className="label-caps">League</span>
            <Chip>{r.leagueName}</Chip>
          </div>
          <div className="mt-1 font-display text-2xl font-bold uppercase">{r.finish}</div>
          {r.finishNotes.map((n, i) => (
            <p key={i} className="mt-1.5 text-sm text-muted-foreground">
              {n}
            </p>
          ))}
          {r.trophies.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {r.trophies.map((t) => (
                <Chip key={t} tone="amber">
                  <Trophy className="mr-1 size-3" />
                  {t}
                </Chip>
              ))}
            </div>
          )}
        </Panel>
        <Panel i={3}>
          <div className="flex items-center justify-between">
            <span className="label-caps">Development</span>
            <span
              className={cn(
                "inline-flex items-center gap-1 font-display text-2xl font-extrabold",
                d > 0 ? "text-pitch" : d < 0 ? "text-destructive" : "text-foreground",
              )}
            >
              {d > 0 ? (
                <ArrowUp className="size-5" />
              ) : d < 0 ? (
                <ArrowDown className="size-5" />
              ) : null}
              {r.ovrTo} <span className="label-caps">overall</span>
            </span>
          </div>
          {r.attrChanges.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">
              No change. You are exactly the player you were, for better or worse.
            </p>
          ) : (
            <ul className="mt-2 space-y-2">
              {r.attrChanges.map((c) => (
                <li
                  key={c.name}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3"
                >
                  <div className="min-w-0">
                    <span className="font-semibold">{c.name}</span>
                    <span className="block text-xs text-muted-foreground">{c.reason}</span>
                  </div>
                  <span
                    className={cn(
                      "font-display text-lg font-bold tabular-nums",
                      c.to > c.from ? "text-pitch" : "text-destructive",
                    )}
                  >
                    {c.to > c.from ? "+" : ""}
                    {c.to - c.from} <span className="text-sm text-muted-foreground">({c.to})</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel i={4}>
          <div className="label-caps mb-1">Money and standing</div>
          <Change label="Value" from={money(r.valueFrom)} to={money(r.valueTo)} />
          <Change label="Wage" from={wageText(r.wageFrom)} to={wageText(r.wageTo)} />
          <Change label="Savings" from={money(r.savingsFrom)} to={money(r.savingsTo)} />
          <Change label="Role" from={r.roleFrom} to={r.roleTo} />
          {r.wageNote && <p className="mt-1.5 text-sm text-muted-foreground">{r.wageNote}</p>}
        </Panel>
        <Panel i={5} className={cn(r.intlCalled && "border-primary/40")}>
          <div className="flex items-center justify-between">
            <span className="label-caps">International</span>
            {r.intlCalled ? (
              <Chip tone="amber">Called up</Chip>
            ) : r.intlChance > 0 ? (
              <Chip>{Math.round(r.intlChance * 100)}% chance</Chip>
            ) : null}
          </div>
          <p className="mt-1.5 text-[0.95rem] leading-relaxed">{r.intlText}</p>
        </Panel>
        <Btn onClick={onNext}>
          On to the summer <ArrowRight className="size-5" />
        </Btn>
      </div>
    </div>
  );
}

export function TournamentResult({ g, onNext }: { g: Game; onNext: () => void }) {
  const t = g.tournament;
  if (!t) return null;
  return (
    <div>
      <Heading kicker={t.name} title={`${g.player.nation}: ${t.stage}`} />
      <Panel pitch className="crowd overflow-hidden">
        <p className="relative text-[1.02rem] leading-relaxed">{t.text}</p>
        <div className="relative mt-3 flex flex-wrap gap-1.5">
          <Chip tone="amber">{g.caps} caps</Chip>
          {t.stage === "Winners" && (
            <Chip tone="amber">
              <Trophy className="mr-1 size-3" />
              {t.name}
            </Chip>
          )}
        </div>
      </Panel>
      <Btn className="mt-4" onClick={onNext}>
        Back to club football <ArrowRight className="size-5" />
      </Btn>
    </div>
  );
}

export function Legacy({ g, onNew }: { g: Game; onNew: () => void }) {
  const s = careerSummary(g);
  const e = g.ending;
  if (!e) return null;
  const text = shareText(g);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Career copied. Go and bore someone with it.");
    } catch {
      toast.error("Couldn't copy. Your browser has said no.");
    }
  };
  const share = async () => {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "The Long Way Up", text });
      } catch {
        /* cancelled */
      }
    } else void copy();
  };
  const showCs = g.history.some((h) => h.cs !== null);
  return (
    <div>
      <Heading kicker={e.kind === "forced" ? "Full time" : "Retired"} title="The final whistle">
        {e.text}
      </Heading>
      <div className="space-y-3">
        <section
          className="rise-in crowd overflow-hidden rounded-2xl border border-primary/50 bg-(image:--gradient-pitch) p-5 shadow-(--shadow-glow)"
          data-testid="career-card"
        >
          <div className="relative">
            <div className="label-caps text-primary">The Long Way Up · Career card</div>
            <h2 className="mt-2 text-5xl font-extrabold text-primary">{e.title}</h2>
            <div className="mt-2 font-display text-2xl font-bold uppercase">{g.player.name}</div>
            <div className="flex flex-wrap items-center gap-x-1.5 text-sm text-muted-foreground">
              <Flag nation={g.player.nation} size={18} />
              <span>
                {g.player.nation} · {g.player.position} · {START(g)}-{g.year} · finished at {g.age}
              </span>
            </div>
            <div className="mt-2">
              <Chip tone={isNW(g) ? "amber" : "muted"}>Mode: {modeName(g)}</Chip>
            </div>
            <p className="mt-3 text-[0.95rem] leading-relaxed">{e.blurb}</p>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <Stat label="Peak" value={s.peak} />
              <Stat label="Apps" value={s.apps} />
              <Stat label="Goals" value={s.goals} />
              <Stat label="Assists" value={s.assists} />
              <Stat label={showCs ? "Cl. sheets" : "Seasons"} value={showCs ? s.cs : s.seasons} />
              <Stat label="Caps" value={s.caps} />
            </div>
            <div className="label-caps mt-4 mb-2">Clubs ({s.clubs.length})</div>
            <div className="flex flex-wrap gap-2.5">
              {s.clubs.map((id) => (
                <span
                  key={id}
                  className="flex flex-col items-center gap-1"
                  title={getClub(id).name}
                >
                  <Crest clubId={id} size={34} />
                </span>
              ))}
            </div>
            <div className="label-caps mt-4 mb-1.5">Trophies ({s.trophies.length})</div>
            {s.trophies.length ? (
              <div className="flex flex-wrap gap-1.5">
                {s.trophies.map((t, i) => (
                  <Chip key={i} tone="amber">
                    {t.name} {t.year}
                  </Chip>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                None. The mantelpiece has a nice clock on it instead.
              </p>
            )}
            <div className="mt-4 border-t border-border pt-2.5 text-xs text-muted-foreground">
              Built by Rob Spitz Labs · robspitz.com
            </div>
          </div>
        </section>
        <div className="grid grid-cols-2 gap-2">
          <Btn variant="ghost" onClick={() => void copy()}>
            <Copy className="size-5" /> Copy
          </Btn>
          <Btn variant="ghost" onClick={() => void share()}>
            <Share2 className="size-5" /> Share
          </Btn>
        </div>
        <Btn onClick={onNew}>New career</Btn>
      </div>
    </div>
  );
}

const modeName = (g: Game) =>
  MODES.find((m) => m.id === (isNW(g) ? "northwest" : "open"))?.name ?? "The Long Way Up";
const START = (g: Game) => g.year - g.history.length;
