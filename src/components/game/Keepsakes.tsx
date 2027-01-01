import { ageNow } from "@/game/engine";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Equal, Mail, MailOpen, Trophy } from "lucide-react";
import { ballonStandings, farewell } from "@/game/ceremony";
import { clubInfo, getClub, money } from "@/game/core";
import { NONLEAGUE_IDS } from "@/game/nonleague";
import { dreamName, dreamVerdict, dreamsFor, sealedLetter } from "@/game/dream";
import { careerHonours } from "@/game/honours";
import { frontPage, journal } from "@/game/journal";
import { archetype, badges, breakthrough, clubSpells, peakOf, whatIf } from "@/game/legend";
import { offerLetter, type Lean } from "@/game/letters";
import type { DreamId, Game, Offer, PlayerSetup, Report } from "@/game/types";
import { cn } from "@/lib/utils";
import { Btn, Chip, Crest, Dots, fitWord, Panel, Stat } from "./ui";
import { FitWords } from "./fit";
import { OPEN_MS, UNFOLD_MS, useOpening } from "./motion";

const PAPER = "bg-[#efe7d3] text-[#16130f]";
const ordinal = (n: number) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] ?? s[v] ?? s[0]}`;
};

const SEAL_FACE =
  "inline-flex size-9 items-center justify-center rounded-full font-display text-xs font-extrabold shadow-[inset_0_-3px_0_rgba(0,0,0,0.25),0_2px_6px_rgba(0,0,0,0.4)]";

/** Dark or light lettering, whichever can be read on the wax. */
function inkOn(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return "#efe7d3";
  const n = parseInt(m[1] ?? "0", 16);
  const lum = 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
  return lum > 150 ? "#16130f" : "#f7f0dd";
}
/** The letters pressed into a seal: a club's initials, or a man's. */
export function initialsOf(name: string): string {
  const words = name
    .replace(/[^\p{L}\p{N} ]/gu, " ")
    .split(/\s+/)
    .filter((w) => w && !/^(of|the|de|da|del|la|le|and|und|e|y)$/i.test(w));
  const out = words.length >= 2 ? words.slice(0, 3).map((w) => w[0]).join("") : (words[0] ?? "").slice(0, 3);
  return out.toUpperCase() || "LWU";
}

/**
 * A wax seal in the sender's colours with the sender's initials, pressed slightly off-centre,
 * as they always are. It can be stamped on, or cracked in two.
 */
function Seal({
  className,
  broken = false,
  stamp = false,
  c1 = "#9c1c14",
  c2 = "#efe7d3",
  text = "LWU",
}: {
  className?: string;
  broken?: boolean;
  stamp?: boolean;
  c1?: string;
  c2?: string;
  text?: string;
}) {
  const wax: CSSProperties = {
    backgroundColor: c1,
    color: inkOn(c1),
    outline: `2px solid ${c2}`,
    outlineOffset: "-4px",
  };
  if (broken)
    return (
      <span
        aria-hidden="true"
        data-testid="seal-broken"
        data-seal={text}
        className={cn("relative inline-block size-9 shrink-0 -rotate-6", className)}
      >
        <span
          className={cn(SEAL_FACE, "seal-left absolute inset-0")}
          style={{ ...wax, clipPath: "polygon(0 0, 56% 0, 44% 48%, 58% 100%, 0 100%)" }}
        >
          {text}
        </span>
        <span
          className={cn(SEAL_FACE, "seal-right absolute inset-0")}
          style={{ ...wax, clipPath: "polygon(56% 0, 100% 0, 100% 100%, 58% 100%, 44% 48%)" }}
        >
          {text}
        </span>
      </span>
    );
  return (
    <span
      aria-hidden="true"
      data-testid="seal"
      data-seal={text}
      style={wax}
      className={cn(SEAL_FACE, "shrink-0 -rotate-6", stamp && "seal-stamp", className)}
    >
      {text}
    </span>
  );
}

/** The stock a club writes on: heavy cream at the top, a creased brown envelope in non-league. */
export type PaperKind = "heavy" | "plain" | "kraft";
export function paperOf(clubId: string, meta: Game["clubMeta"] = {}): PaperKind {
  const ci = clubInfo(meta, clubId);
  if (NONLEAGUE_IDS.includes(ci.league.id)) return "kraft";
  return ci.league.up === null && ci.league.base >= 72 && ci.tier === 1 ? "heavy" : "plain";
}
const PAPER_CLS: Record<PaperKind, string> = {
  heavy: "paper-heavy",
  plain: `${PAPER} shadow-[0_8px_22px_rgba(0,0,0,0.4)]`,
  kraft: "paper-kraft shadow-[0_8px_22px_rgba(0,0,0,0.4)]",
};
const FLAP_CLS: Record<PaperKind, string> = {
  heavy: "bg-[linear-gradient(to_bottom,#efe6cd,#e4d9bb)]",
  plain: "bg-[linear-gradient(to_bottom,#e6dcc2,#dcd1b4)]",
  kraft: "bg-[linear-gradient(to_bottom,#bb9c6c,#ad8e5f)]",
};

/**
 * The moving parts of an envelope: the flap, lined in the sender's colours, and the sheet that
 * comes out of it. Decoration only: it takes no taps and is never read out.
 */
function EnvelopeFx({
  opening,
  c1,
  c2,
  sheet = true,
  paper = "plain",
}: {
  opening: boolean;
  c1: string;
  c2: string;
  sheet?: boolean;
  paper?: PaperKind;
}) {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0">
      <span
        className={cn(
          "env-flap absolute inset-x-0 top-0 block h-16 rounded-t-xl",
          FLAP_CLS[paper],
          opening && "env-flap-open",
        )}
        style={{ "--c1": c1, "--c2": c2 } as CSSProperties}
      >
        <span className={cn("env-lining absolute inset-0 block", opening && "env-lining-open")} />
      </span>
      {sheet && <span
        className={cn(
          "env-sheet absolute inset-x-5 top-1 block h-16 rounded-sm bg-[#fbf7ea] shadow-[0_2px_8px_rgba(0,0,0,0.35)]",
          opening && "env-sheet-out",
        )}
      >
        <span className="block h-1.5 rounded-t-sm" style={{ background: `linear-gradient(90deg, ${c1} 50%, ${c2} 50%)` }} />
        <span className="mx-3 mt-2 block h-0.5 bg-[#16130f]/25" />
        <span className="mx-3 mt-1.5 block h-0.5 bg-[#16130f]/25" />
        <span className="mx-3 mt-1.5 block h-0.5 w-1/2 bg-[#16130f]/25" />
      </span>}
    </span>
  );
}

/**
 * The front of an envelope: who it is from and, when terms are given, the three numbers that
 * let offers be compared without opening any of them. The letter itself stays inside.
 */
export function SealedEnvelope({
  clubId,
  from,
  line,
  onOpen,
  testId = "envelope",
  terms,
  big = false,
  children,
}: {
  /** A letter that matters (a first club, a way home): it opens slowly enough to be felt. */
  big?: boolean;
  /** Written on the front: wage, role and length, in that order. */
  terms?: { label: string; value: string }[];
  clubId: string;
  from: string;
  line: string;
  onOpen: () => void;
  testId?: string;
  children?: ReactNode;
}) {
  // A tap opens it; a second tap while it is opening skips straight to the letter.
  const ms = big ? OPEN_MS.big : OPEN_MS.quick;
  const { opening, start } = useOpening(onOpen, ms);
  const club = getClub(clubId);
  const paper = paperOf(clubId);
  return (
    <button
      type="button"
      onClick={start}
      data-testid={testId}
      data-opening={opening ? "yes" : "no"}
      data-paper={paper}
      data-big={big ? "yes" : "no"}
      aria-label={`Open the sealed envelope from ${from}`}
      className={cn(
        PAPER_CLS[paper],
        "relative block w-full rounded-xl p-4 text-left transition active:scale-[0.99]",
        opening && "env-press",
      )}
      style={{ borderBottom: `${paper === "heavy" ? 6 : 4}px solid ${club.c1}`, "--env-ms": `${ms}ms` } as CSSProperties}
    >
      <EnvelopeFx opening={opening} c1={club.c1} c2={club.c2} paper={paper} />
      <span className="relative flex flex-wrap items-center gap-3">
        <Crest clubId={clubId} size={44} />
        <span className="min-w-32 flex-[1_1_0%]">
          <span className="block font-sans text-[0.65rem] font-bold tracking-widest text-[#5b554a] uppercase">
            {paper === "kraft" ? "Sealed offer · by hand" : paper === "heavy" ? "Sealed offer · private and confidential" : "Sealed offer · private"}
          </span>
          <FitWords
            as="span"
            text={from}
            className="block font-display text-2xl leading-none font-bold text-balance uppercase"
          />
          <span className="mt-0.5 block font-serif text-sm text-[#3d382f]">{line}</span>
        </span>
        <Seal broken={opening} c1={club.c1} c2={club.c2} text={initialsOf(club.name)} />
      </span>
      {terms && terms.length > 0 && (
        <span
          data-testid="envelope-terms"
          className="relative mt-3 cells-3 border-y border-[#16130f]/25 py-2 [--cells-gap:0.375rem]"
        >
          {terms.map((t) => (
            <span key={t.label} className="grow text-center">
              <span className="block font-sans text-[0.6rem] leading-tight font-bold tracking-wider text-[#5b554a] uppercase">
                {t.label}
              </span>
              <span className="block font-display text-lg leading-tight font-bold whitespace-nowrap tabular-nums uppercase">
                {t.value}
              </span>
            </span>
          ))}
        </span>
      )}
      {children && <span className="relative mt-2 flex flex-wrap gap-1.5">{children}</span>}
      <span className="relative mt-3 flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#16130f] font-display text-sm font-bold tracking-wider text-[#efe7d3] uppercase">
        {opening ? <MailOpen className="size-4" /> : <Mail className="size-4" />} Open the envelope
      </span>
    </button>
  );
}

const LEAN: Record<Lean, { icon: typeof ArrowUp; word: string; cls: string }> = {
  more: { icon: ArrowUp, word: "More", cls: "text-[#1d6b3a]" },
  same: { icon: Equal, word: "Same", cls: "text-[#5b554a]" },
  less: { icon: ArrowDown, word: "Less", cls: "text-[#9c1c14]" },
};

/** The offer as the club wrote it, with what it would cost him set out underneath. */
export function OfferLetterView({
  g,
  o,
  unfold = false,
  big = false,
}: {
  g: Game;
  o: Offer;
  /** Fresh out of its envelope: it unfolds rather than slides in. */
  unfold?: boolean;
  /** One of the letters that matter: it unfolds a little more slowly. */
  big?: boolean;
}) {
  const l = offerLetter(g, o);
  const club = getClub(o.clubId);
  return (
    <article
      data-testid="offer-letter"
      style={{ "--unfold-ms": `${big ? UNFOLD_MS.big : UNFOLD_MS.quick}ms` } as CSSProperties}
      className={cn(
        PAPER,
        unfold ? "letter-unfold" : "slide-in",
        "relative mt-3 overflow-hidden rounded-lg p-4 pt-5 font-serif shadow-[0_6px_18px_rgba(0,0,0,0.35)]",
      )}
    >
      <span
        aria-hidden="true"
        data-testid="letterhead"
        className="absolute inset-x-0 top-0 block h-1.5"
        style={{ background: `linear-gradient(90deg, ${club.c1} 50%, ${club.c2} 50%)` }}
      />
      <div className="flex items-center justify-between gap-3 border-b-2 border-[#16130f] pb-2">
        <div className="min-w-0">
          <FitWords as="div" text={l.from} className="font-display text-xl leading-none font-extrabold uppercase" />
          <div className="font-sans text-[0.62rem] font-bold tracking-widest uppercase">
            {o.kind === "renewal" ? "Contract offer" : o.kind === "loan" ? "Loan offer" : "Offer of employment"} · {g.year}
          </div>
        </div>
        <MailOpen className="size-6 shrink-0" aria-hidden="true" />
      </div>
      <div className="mt-2.5 space-y-2 text-[0.92rem] leading-snug">
        {l.paras.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <div className="mt-3 cells-3 [--cells-gap:0.375rem] font-sans" data-testid="trade-off">
        {l.trade.map((t) => {
          const L = LEAN[t.lean];
          return (
            <div key={t.what} className="rounded-md border border-[#16130f]/25 p-2">
              <div className="text-[0.6rem] font-bold tracking-widest uppercase">{t.what}</div>
              <div className={cn("flex items-center gap-1 font-display text-lg leading-tight font-extrabold uppercase", L.cls)}>
                <L.icon className="size-4 shrink-0" aria-hidden="true" />
                {L.word}
              </div>
              <div className="mt-0.5 text-[0.7rem] leading-tight text-[#3d382f]">{t.line}</div>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-right text-sm italic">Yours, {l.sign}</p>
    </article>
  );
}

/** The season report as tomorrow's front page. */
export function FrontPageView({ g, r }: { g: Game; r: Report }) {
  const p = frontPage(g, r);
  return (
    <article
      data-testid="front-page"
      className={cn(PAPER, "reveal-in rounded-md p-4 font-serif shadow-[0_8px_24px_rgba(0,0,0,0.45)]")}
    >
      <div className="text-center text-[1.7rem] leading-tight font-black" data-testid="masthead">
        {p.paper}
      </div>
      <div className="mt-1 flex flex-wrap justify-between gap-x-2 border-y-2 border-[#16130f] py-0.5 font-sans text-[0.62rem] font-bold tracking-wider uppercase">
        <span>{p.edition}</span>
        <span>{p.price}</span>
      </div>
      <div className="@container">
        <FitWords
          as="h2"
          testId="front-head"
          text={p.head}
          className="mt-2 font-display leading-[0.9] font-extrabold text-balance uppercase"
          style={{ fontSize: fitWord(p.head, 2.7) }}
        />
      </div>
      <p className="mt-1.5 font-sans text-sm font-bold" data-testid="front-deck">
        {p.deck}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {r.verdict && (
          <span
            data-testid="verdict"
            className="rounded-sm bg-[#16130f] px-2 py-0.5 font-display text-xs font-bold tracking-wider text-[#efe7d3] uppercase"
          >
            {r.verdict}
          </span>
        )}
        <span className="font-sans text-xs font-bold tracking-wide uppercase">
          Age {ageNow(g)} · {r.leagueName}
        </span>
        {p.honour && (
          <span
            data-testid="front-honour"
            className="inline-flex items-center gap-1 rounded-sm bg-[#9c1c14] px-2 py-0.5 font-display text-xs font-bold tracking-wider text-[#efe7d3] uppercase"
          >
            <Trophy className="size-3" /> The {p.honour}
          </span>
        )}
      </div>
      <p className="mt-2.5 text-[0.95rem] leading-snug first-letter:float-left first-letter:mr-1.5 first-letter:font-display first-letter:text-5xl first-letter:leading-[0.8] first-letter:font-extrabold">
        {p.story}
      </p>
      <div
        className="mt-3 border-y-2 border-[#16130f] py-1.5 text-center font-sans text-sm font-bold tabular-nums"
        data-testid="front-stats"
      >
        {p.stats}
      </div>
      {p.trophies.length > 0 && (
        <p className="mt-2 font-sans text-sm font-bold" data-testid="front-trophies">
          Silverware: {p.trophies.join(" · ")}
        </p>
      )}
      <div className="mt-2.5" data-testid="front-quotes">
        <div className="font-sans text-[0.62rem] font-bold tracking-widest uppercase">
          What the fans said
        </div>
        {p.quotes.map((q) => (
          <p key={q} className="mt-1 text-[0.85rem] leading-snug italic">
            {q}
          </p>
        ))}
      </div>
    </article>
  );
}

/**
 * New terms from the club at the season's end, as a letter of their own: a rise (or a clause
 * doing its work) is an event, not a line at the bottom of the report.
 */
export function TermsLetter({ g, r }: { g: Game; r: Report }) {
  const t = r.terms;
  if (!t) return null;
  const club = getClub(r.clubId);
  const up = t.to > t.from;
  const pct = t.from > 0 ? Math.round(Math.abs(t.to / t.from - 1) * 100) : 0;
  const first = g.player.name.trim().split(" ")[0] ?? g.player.name;
  const head =
    t.kind === "promotion" ? "Promotion clause" : t.kind === "relegation" ? "Relegation clause" : "Improved terms";
  return (
    <article
      data-testid="terms-letter"
      data-kind={t.kind}
      style={{ "--unfold-ms": `${UNFOLD_MS.big}ms` } as CSSProperties}
      className={cn(PAPER, "letter-unfold relative overflow-hidden rounded-xl p-4 font-serif shadow-[0_8px_22px_rgba(0,0,0,0.4)]")}
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 block h-1.5"
        style={{ background: `linear-gradient(90deg, ${club.c1} 50%, ${club.c2} 50%)` }}
      />
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
        <Crest clubId={r.clubId} size={40} />
        <div className="min-w-0">
          <div className="font-sans text-[0.65rem] font-bold tracking-widest text-[#5b554a] uppercase">
            A letter from the club · {head}
          </div>
          <FitWords
            as="div"
            text={up ? `A rise of ${pct}%` : `A cut of ${pct}%`}
            className="font-display text-2xl leading-none font-bold uppercase"
          />
        </div>
        <Seal c1={club.c1} c2={club.c2} text={initialsOf(club.name)} stamp />
      </div>
      <div className="mt-3 cells-2 border-y border-[#16130f]/25 py-2 text-center">
        <span className="grow">
          <span className="block font-sans text-[0.6rem] font-bold tracking-wider text-[#5b554a] uppercase">
            You were on
          </span>
          <span className="block font-display text-xl font-bold tabular-nums">{money(t.from)} / wk</span>
        </span>
        <span className="grow">
          <span className="block font-sans text-[0.6rem] font-bold tracking-wider text-[#5b554a] uppercase">
            From now
          </span>
          <span className={cn("block font-display text-xl font-bold tabular-nums", up ? "text-[#1d6b3a]" : "text-[#9c1c14]")}>
            {money(t.to)} / wk
          </span>
        </span>
      </div>
      <p className="mt-2.5 text-[0.92rem] leading-snug">
        Dear {first}, {t.why || (up ? "the board has looked at the season you have had and at what you are paid, and has moved the second to match the first." : "the terms of your contract have changed with the club's division.")}
      </p>
      <p className="mt-1.5 text-sm text-[#3d382f] italic">The Chairman, {club.name}</p>
    </article>
  );
}

/** The career so far, a page a season, newest first. */
export function JournalView({ g }: { g: Game }) {
  const j = journal(g);
  const t = j.totals;
  const gk = g.player.position === "GK";
  return (
    <section className="mt-4" data-testid="journal">
      <div className="cells-3" data-testid="journal-totals">
        <Stat label="Games" value={t.apps} sub={`${t.seasons} season${t.seasons === 1 ? "" : "s"}`} />
        {gk ? <Stat label="Clean sheets" value={t.cs ?? 0} /> : <Stat label="Goals" value={t.goals} sub={`${t.assists} assists`} />}
        <Stat label="Trophies" value={t.trophies} />
        <Stat
          label="Earned"
          value={t.earned > 0 ? money(t.earned) : "-"}
          sub={t.earnedPartial ? "wages since the journal began" : "every wage packet"}
        />
        <Stat label="In the bank" value={money(t.savings)} sub="what is left of it" />
        <Stat label="Peak value" value={t.peakValue > 0 ? money(t.peakValue) : "-"} />
        <Stat
          label="Peak rating"
          value={t.peakOvr}
          sub={t.peakClub ? `at ${t.peakAge}, ${t.peakClub}` : undefined}
        />
      </div>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground" data-testid="journal-money-note">
        Earned is every wage packet since the first. In the bank is what is left today, after tax,
        living, the shop and whatever else happened to it.
        {!gk && t.hatTricks > 0 ? ` Hat-tricks: ${t.hatTricks}.` : ""}
      </p>
      {j.entries.length === 0 && (
        <p className="mt-4 rounded-lg border border-border bg-card/70 p-4 text-sm text-muted-foreground" data-testid="journal-empty">
          Nothing written yet. The first page goes in at the end of the first season.
        </p>
      )}
      <ol className="mt-4 space-y-3">
        {j.entries.map((e) => (
          <li key={e.season} className="panel p-4" data-testid="journal-entry">
            <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
              <Crest clubId={e.clubId} size={38} />
              <div className="min-w-0">
                <div className="label-caps text-primary">
                  {e.season} · Age {e.age}
                </div>
                <div className="text-sm leading-snug text-muted-foreground">
                  <Dots text={`${e.club}${e.loan ? " (loan)" : ""} · ${e.league}`} />
                </div>
              </div>
            </div>
            <h3 className="mt-2 font-display text-2xl leading-none font-extrabold text-balance uppercase">
              {e.headline}
            </h3>
            <p className="mt-1.5 text-[0.92rem] leading-relaxed">{e.story}</p>
            <p className="mt-2 text-sm font-semibold tabular-nums" data-testid="journal-stats">
              {e.stats}
            </p>
            <p className="text-sm text-muted-foreground">{e.finish}</p>
            {(e.trophies.length > 0 || e.honour) && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {e.honour && <Chip tone="amber">The {e.honour}</Chip>}
                {e.trophies.map((x, i) => (
                  <Chip key={`${x}${i}`} tone="pitch">
                    {x}
                  </Chip>
                ))}
              </div>
            )}
            <dl className="mt-2 space-y-1 text-sm">
              {e.hat && (
                <div data-testid="journal-hat">
                  <dt className="label-caps inline">Hat-trick · </dt>
                  <dd className="inline">{e.hat.replace(/^a hat-trick /, "").replace(/^in /, "In ")}</dd>
                </div>
              )}
              {e.choice && (
                <div data-testid="journal-key">
                  <dt className="label-caps inline">Key moment · </dt>
                  <dd className="inline">{e.choice}</dd>
                </div>
              )}
              {e.wage !== null && (
                <div data-testid="journal-wage">
                  <dt className="label-caps inline">Wage that season · </dt>
                  <dd className="inline tabular-nums">{money(e.wage)} a week</dd>
                </div>
              )}
            </dl>
            <p className="mt-2 border-l-2 border-primary pl-3 text-sm text-foreground/85 italic">
              {e.quote}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Picking the dream, with the letter it goes in underneath. */
export function DreamPicker({
  p,
  onPick,
}: {
  p: PlayerSetup;
  onPick: (id: DreamId | null) => void;
}) {
  const letter = sealedLetter(p);
  return (
    <div className="space-y-3" data-testid="dream-pick">
      <p className="text-sm text-foreground/85">
        At sixteen you write one thing down and seal it in an envelope. It is opened the day you
        stop playing. Or skip it: nothing else changes.
      </p>
      <div className="space-y-2">
        {dreamsFor(p.position).map((d) => (
          <button
            key={d.id}
            type="button"
            aria-pressed={p.dream === d.id}
            data-testid={`dream-${d.id}`}
            onClick={() => onPick(d.id)}
            className={cn(
              "w-full rounded-xl border p-3 text-left transition",
              p.dream === d.id ? "border-primary bg-selected" : "border-input bg-secondary/40 hover:bg-accent",
            )}
          >
            <div className="font-display text-lg leading-tight font-bold uppercase">{d.name}</div>
            <p className="text-sm text-muted-foreground">{d.blurb}</p>
          </button>
        ))}
        <button
          type="button"
          aria-pressed={!p.dream}
          data-testid="dream-none"
          onClick={() => onPick(null)}
          className={cn(
            "w-full rounded-xl border border-dashed p-3 text-left transition",
            !p.dream ? "border-primary bg-selected" : "border-input bg-transparent hover:bg-accent",
          )}
        >
          <div className="font-display text-lg leading-tight font-bold uppercase">No dream</div>
          <p className="text-sm text-muted-foreground">
            Skip the letter. Just see how it goes, like most people.
          </p>
        </button>
      </div>
      {letter.length > 0 && (
        <article
          data-testid="dream-letter"
          className={cn(PAPER, "slide-in relative rounded-lg p-4 font-serif shadow-[0_6px_18px_rgba(0,0,0,0.35)]")}
        >
          <Seal key={p.dream ?? "none"} stamp className="absolute top-3 right-3" text={initialsOf(p.name || "L W U")} />
          <div className="font-sans text-[0.62rem] font-bold tracking-widest uppercase">
            To be opened when I retire
          </div>
          <div className="mt-2 space-y-1.5 pr-8 text-[0.92rem] leading-snug">
            {letter.map((l) => (
              <p key={l}>{l}</p>
            ))}
          </div>
        </article>
      )}
    </div>
  );
}

/** The envelope in the kit bag, on the day he picks his first club. */
export function SealedDream({ p }: { p: PlayerSetup }) {
  if (!dreamName(p)) return null;
  return (
    <div
      data-testid="sealed-dream"
      className={cn(PAPER, "mt-3 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-lg p-3 font-serif")}
    >
      <Seal stamp text={initialsOf(p.name || "L W U")} />
      <p className="text-sm leading-snug">
        In the bottom of your kit bag: the letter you wrote to yourself. Sealed. It is opened the
        day you stop playing, and not before.
      </p>
    </div>
  );
}

/** The letter, opened at the end: what he wanted against what happened. */
export function DreamLetterPanel({ g }: { g: Game }) {
  const v = dreamVerdict(g);
  const [open, setOpen] = useState(false);
  const { opening, start } = useOpening(() => setOpen(true), OPEN_MS.big);
  const mine = initialsOf(g.player.name);
  if (!v) return null;
  if (!open)
    return (
      <button
        type="button"
        onClick={start}
        data-testid="dream-sealed"
        data-opening={opening ? "yes" : "no"}
        data-big="yes"
        style={{ "--env-ms": `${OPEN_MS.big}ms` } as CSSProperties}
        className={cn(PAPER, "relative grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl p-4 text-left font-serif shadow-[0_8px_22px_rgba(0,0,0,0.4)]", opening && "env-press")}
      >
        <EnvelopeFx opening={opening} c1="#9c1c14" c2="#efe7d3" />
        <Seal broken={opening} className="relative" text={mine} />
        <span className="relative">
          <span className="block font-sans text-[0.65rem] font-bold tracking-widest uppercase">
            The letter you wrote at sixteen
          </span>
          <span className="block font-display text-2xl leading-none font-bold uppercase">
            Open it
          </span>
          <span className="block text-sm">It has been in the kit bag the whole time.</span>
        </span>
      </button>
    );
  return (
    <article
      data-testid="dream-verdict"
      data-grade={v.grade}
      style={{ "--unfold-ms": `${UNFOLD_MS.big}ms` } as CSSProperties}
      className={cn(PAPER, "letter-unfold rounded-xl p-4 font-serif shadow-[0_8px_22px_rgba(0,0,0,0.4)]")}
    >
      <div className="flex items-center justify-between gap-2 border-b-2 border-[#16130f] pb-1.5">
        <span className="font-sans text-[0.65rem] font-bold tracking-widest uppercase">
          The dream: {v.dream}
        </span>
        <span
          className={cn(
            "rounded-sm px-2 py-0.5 font-display text-xs font-bold tracking-wider text-[#efe7d3] uppercase",
            v.grade === "kept" ? "bg-[#1d6b3a]" : v.grade === "nearly" ? "bg-[#8a6a12]" : "bg-[#16130f]",
          )}
        >
          {v.title}
        </span>
      </div>
      <div className="mt-2.5 space-y-2 text-[0.95rem] leading-snug">
        {v.paras.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      <p className="mt-3 text-right text-sm italic">{v.sign}</p>
    </article>
  );
}

/** What sort of career it was: the label, the turning points, the badges and the road not taken. */
export function LegendPanel({ g }: { g: Game }) {
  const a = archetype(g);
  const bt = breakthrough(g);
  const pk = peakOf(g);
  const all = badges(g);
  const spells = clubSpells(g);
  const wi = whatIf(g);
  const hons = careerHonours(g.history);
  const [more, setMore] = useState(false);
  const shown = more ? all : all.slice(0, 6);
  return (
    <Panel className="border-primary/40">
      <div data-testid="legend">
        <div className="label-caps text-primary">The career, in two words</div>
        <FitWords
          testId="archetype"
          text={a.label}
          className="font-display text-4xl leading-none font-extrabold uppercase"
        />
        <p className="mt-1 text-sm text-foreground/85">{a.why}</p>
        <div className="mt-3 cells-2">
          <Stat
            label="Breakthrough"
            value={bt ? `Age ${bt.age}` : "Never quite"}
            sub={bt ? getClub(bt.clubId).name : "no 20-game season"}
          />
          <Stat
            label="Peak"
            value={pk ? `${pk.ovr} · ${money(pk.value)}` : "-"}
            sub={pk ? `at ${pk.age}, ${getClub(pk.clubId).name}` : undefined}
          />
        </div>
        {hons.length > 0 && (
          <div className="mt-3" data-testid="legend-honours">
            <div className="label-caps">Doubles and trebles</div>
            <ul className="mt-1 space-y-0.5 text-sm">
              {hons.map((h) => (
                <li key={h.season}>
                  <strong>The {h.name}</strong>, {h.season}, {getClub(h.clubId).name}: {h.trophies.join(", ")}
                </li>
              ))}
            </ul>
          </div>
        )}
        {all.length > 0 && (
          <div className="mt-3" data-testid="legend-badges">
            <div className="label-caps">Badges earned · {all.length}</div>
            <ul className="mt-1.5 flex flex-wrap gap-1.5">
              {shown.map((b) => (
                <li key={b.id} title={b.why}>
                  <Chip tone="amber">{b.name}</Chip>
                </li>
              ))}
              {all.length > 6 && (
                <li>
                  <button
                    type="button"
                    onClick={() => setMore(!more)}
                    data-testid="badges-more"
                    className="inline-flex min-h-7 items-center rounded-full border border-input px-2.5 font-display text-xs font-bold tracking-wider uppercase"
                  >
                    {more ? "Fewer" : `+${all.length - 6}`}
                  </button>
                </li>
              )}
            </ul>
            {more && (
              <ul className="mt-2 space-y-0.5 text-sm text-foreground/85">
                {all.map((b) => (
                  <li key={b.id}>
                    <strong>{b.name}:</strong> {b.why}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        {spells.length > 0 && (
          <div className="mt-3" data-testid="legend-clubs">
            <div className="label-caps">Club by club</div>
            <ul className="mt-1.5 space-y-1.5">
              {spells.map((s, i) => (
                <li key={`${s.clubId}${i}`} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 text-sm">
                  <Crest clubId={s.clubId} size={24} />
                  <span className="min-w-0 truncate">
                    {s.name}
                    {s.loan ? " (loan)" : ""}
                    <span className="text-muted-foreground">
                      {" "}
                      · {s.from === s.to ? s.from : `${s.from.slice(0, 4)}-${s.to.slice(-2)}`}
                    </span>
                  </span>
                  <span className="tabular-nums text-foreground/85">
                    {s.apps} gm{g.player.position === "GK" ? "" : ` · ${s.goals} gl`}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {wi && (
          <div className="mt-3 rounded-xl bg-muted/60 p-3" data-testid="what-if">
            <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2">
              <Crest clubId={wi.clubId} size={28} />
              <div className="font-display text-lg leading-tight font-bold uppercase">{wi.title}</div>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-foreground/85">{wi.text}</p>
          </div>
        )}
      </div>
    </Panel>
  );
}

/** The last home game, for a career that earned one. */
export function FarewellPanel({ g }: { g: Game }) {
  const f = farewell(g);
  if (!f) return null;
  return (
    <Panel className="border-primary/40">
      <div data-testid="farewell">
        <div className="label-caps text-primary">One last chapter · {f.title}</div>
        {f.paras.map((p) => (
          <p key={p} className="mt-1.5 text-[0.95rem] leading-relaxed">
            {p}
          </p>
        ))}
      </div>
    </Panel>
  );
}

/** Paris: the top ten read out from tenth to first, one name at a time. Skippable. */
export function BallonReveal({ g, onDone }: { g: Game; onDone: () => void }) {
  const s = ballonStandings(g);
  const [n, setN] = useState(0);
  const done = useRef(false);
  const finish = () => {
    setN(10);
    if (!done.current) {
      done.current = true;
      onDone();
    }
  };
  useEffect(() => {
    if (!s || n >= 10) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    const t = window.setTimeout(() => (n + 1 >= 10 ? finish() : setN(n + 1)), n === 8 ? 1500 : 750);
    return () => window.clearTimeout(t);
    // One tick per name; `finish` only closes over refs and setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  if (!s) return null;
  const rows = [...s.rows].reverse().slice(0, n);
  const winner = s.rows.find((r) => r.place === 1) ?? (s.you.place === 1 ? s.you : null);
  const live = n < 10;
  return (
    <Panel className="border-primary/50">
      <div data-testid="ballon-reveal" data-done={live ? "no" : "yes"}>
        <div className="flex items-center justify-between gap-2">
          <div className="label-caps text-primary">Ballon d'Or · The envelope, please</div>
          {live && (
            <span className="font-display text-4xl leading-none font-extrabold text-primary tabular-nums" data-testid="ballon-count">
              {10 - n}
            </span>
          )}
        </div>
        <ol className="mt-2 space-y-1" aria-live="polite">
          {rows.map((r) => (
            <li
              key={r.place}
              data-testid="ballon-row"
              data-you={r.you ? "yes" : "no"}
              className={cn(
                "slide-in grid grid-cols-[2.2rem_minmax(0,1fr)] items-baseline gap-2 rounded-lg px-2.5 py-1.5 text-sm",
                r.you ? "bg-primary font-bold text-primary-foreground" : r.place === 1 ? "bg-selected font-semibold" : "bg-muted/60",
              )}
            >
              <span className="font-display text-lg leading-none font-extrabold tabular-nums">{r.place}</span>
              <span className="min-w-0 truncate">
                {r.name}
                {r.club && <span className={r.you ? "opacity-80" : "text-muted-foreground"}> · {r.club}</span>}
              </span>
            </li>
          ))}
        </ol>
        {live ? (
          <div className="mt-3">
            <Btn variant="ghost" onClick={finish}>
              Skip to the result
            </Btn>
          </div>
        ) : (
          <div className="mt-3" data-testid="ballon-final">
            {winner && (
              <div
                data-testid="ballon-envelope"
                data-big="yes"
                style={{ "--env-ms": `${OPEN_MS.big}ms`, "--unfold-ms": `${UNFOLD_MS.big}ms` } as CSSProperties}
                className={cn("paper-heavy relative mt-[4.5rem] mb-3 rounded-lg px-3 pt-4 pb-3 text-center font-serif")}
              >
                <EnvelopeFx opening sheet={false} c1="#c9961a" c2="#e6c15a" />
                <div className="letter-unfold relative" style={{ animationDelay: `${Math.round(OPEN_MS.big * 0.55)}ms` }}>
                  <div className="font-sans text-[0.62rem] font-bold tracking-widest uppercase">
                    And the Ballon d'Or goes to
                  </div>
                  <FitWords
                    text={winner.name}
                    className="font-display text-2xl leading-tight font-extrabold text-balance uppercase"
                  />
                  {winner.club && <div className="text-sm text-[#3d382f]">{winner.club}</div>}
                </div>
              </div>
            )}
            <p className="text-[0.95rem] font-semibold">
              {s.you.place === 1
                ? "Your name is in the envelope."
                : s.you.place <= 10
                  ? `You finish ${ordinal(s.you.place)}.`
                  : `You finish ${ordinal(s.you.place)} of the thirty on the list: outside the ten read out.`}
            </p>
            <div className="mt-2" data-testid="ballon-quotes">
              <div className="label-caps">Back home</div>
              {s.quotes.map((q) => (
                <p key={q} className="mt-1 text-sm text-foreground/85 italic">
                  {q}
                </p>
              ))}
            </div>
          </div>
        )}
      </div>
    </Panel>
  );
}
