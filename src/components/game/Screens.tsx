import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  Download,
  Flame,
  Heart,
  ImageIcon,
  Plane,
  Share2,
  Snowflake,
  Target,
  Timer,
  Trophy,
  X,
} from "lucide-react";
import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { partnerView } from "@/game/home";
import { playableChoice, shotSpec, type Played } from "@/game/playable";
import { ShotGame } from "./Playable";
import { AlbumLine, FreshPage, SeasonSticker, useBook } from "./Scrapbook";
import {
  BallonReveal,
  DreamLetterPanel,
  TermsLetter,
  FarewellPanel,
  FrontPageView,
  LegendPanel,
  OfferLetterView,
  SealedDream,
  SealedEnvelope,
} from "./Keepsakes";
import { CARD_STYLES, type CardStyle } from "./legacyImage";
import {
  attrDefs,
  clubInfo,
  compact,
  getClub,
  isHome,
  isNW,
  marketValue,
  money,
  myClub,
  nationOf,
  ovrInt,
  seasonLabel,
  settledNow,
  wageBand,
  wageText,
  landOf,
} from "@/game/core";
import { PACES } from "@/game/data";
import { challengeResult, seedCode } from "@/game/challenges";
import {
  canRetire,
  careerSummary,
  curveballsSurvived,
  currentCard,
  famousMoments,
  legacyLine,
  lifeMoments,
  shareText,
  trainingOptions,
  trainingOutlook,
  focusOptions,
  planCost,
  trophyLabel,
  ageNow,
  contractLeft,
} from "@/game/engine";
import { isSummerLeague, midWindow, oppName } from "@/game/season";
import type { AttrChange, CapMark, Game, Offer, Pace, Role } from "@/game/types";
import { roleAsks, roleChance } from "@/game/roletalk";
import { cn } from "@/lib/utils";
import { downloadBlob, renderLegacyImage } from "./legacyImage";
import { Confetti, LifePanel, PeoplePanel, Post, SeasonStrip } from "./Phase2";
import { useShop, WorthPanel } from "./Money";
import { euroNow } from "@/game/europe";
import { callUpWatch, capsLine, intlBox } from "@/game/intl";
import { historyLines } from "@/game/history";
import { isCaptain, nextLoyalty } from "@/game/loyalty";
import { prologue } from "@/game/prologue";
import { budgetOf } from "@/game/shop";
import {
  AgeBadge,
  Btn,
  Chip,
  Crest,
  Flag,
  Heading,
  Meter,
  Panel,
  Stat,
  StickyBar,
  TableStrip,
  useCountUp,
} from "./ui";
import { FitWords } from "./fit";

const KIND_LABEL: Record<Offer["kind"], string> = {
  transfer: "Transfer",
  loan: "Season loan",
  free: "Free transfer",
  renewal: "New contract",
};

export type RoleAction = { ask: Role } | { take: boolean };

/** The squad-role half of a negotiation: what can be asked for, the odds, and any counter. */
function RoleTalks({
  g,
  o,
  onRole,
}: {
  g: Game;
  o: Offer;
  onRole: (o: Offer, a: RoleAction) => void;
}) {
  const agent = g.people.agent.name.split(" ")[0] ?? g.people.agent.name;
  const asks = roleAsks(o);
  const pushes = o.rolePush ?? 0;
  const btn =
    "min-h-11 rounded-xl border border-input bg-secondary/60 px-2 font-display text-sm font-bold uppercase tracking-wider hover:bg-accent";
  return (
    <div
      className="mt-3 rounded-xl border border-input bg-background/40 p-3"
      data-testid="role-talks"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="label-caps">Squad role</span>
        <Chip tone="muted">Offered: {o.role}</Chip>
      </div>
      {o.counter ? (
        <div data-testid="role-counter">
          <p className="mt-2 text-sm leading-snug">
            Their counter:{" "}
            <strong>
              {o.counter.role}, {money(o.counter.wage)} a week
            </strong>{" "}
            {o.counter.role === o.role
              ? `instead of ${money(o.wage)}. More money, same place in the squad.`
              : `instead of ${o.role} on ${money(o.wage)}. The role you asked for, for less money.`}
          </p>
          <div className="mt-2 cells-2">
            <button type="button" className={btn} onClick={() => onRole(o, { take: true })}>
              Take the counter
            </button>
            <button type="button" className={btn} onClick={() => onRole(o, { take: false })}>
              Keep the original
            </button>
          </div>
        </div>
      ) : asks.length === 0 ? (
        <p className="mt-2 text-xs text-muted-foreground">
          {o.role === "Star"
            ? "There is nothing above Star to ask for. Enjoy it."
            : `${agent} has been in twice about the role. That is the lot.`}
        </p>
      ) : (
        <>
          <div className={cn("mt-2 grid gap-2", asks.length > 1 && "grid-cols-2")}>
            {asks.map((r) => (
              <button
                key={r}
                type="button"
                className={btn}
                data-testid={`role-ask-${r}`}
                onClick={() => onRole(o, { ask: r })}
              >
                Ask for {r} · {Math.round(roleChance(g, o, r) * 100)}%
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            {agent}'s odds go on your form, age, how you rate against their squad, the size of the
            club and the length of the deal. They may agree, counter or say no.
            {pushes === 1
              ? " This would be the second push: there is a small chance they withdraw the offer."
              : ""}
          </p>
        </>
      )}
    </div>
  );
}

function OfferCard({
  g,
  o,
  i,
  onAccept,
  onHaggle,
  onRole,
  open,
  onToggle,
  sealed = false,
}: {
  g: Game;
  o: Offer;
  i: number;
  onAccept: (o: Offer, request: boolean) => void;
  onHaggle: (o: Offer, what: "wage" | "clause") => void;
  onRole: (o: Offer, a: RoleAction) => void;
  open: boolean;
  onToggle: () => void;
  /** Not opened yet: only the front of the envelope shows. */
  sealed?: boolean;
}) {
  const ci = clubInfo(g.clubMeta, o.clubId);
  const abroad = !isHome(g, ci.league.country);
  const band = wageBand(ci);
  const first = g.clubId === "";
  const agent = g.people.agent.name.split(" ")[0] ?? g.people.agent.name;
  const talk = o.talk ?? [];
  const view = partnerView(g, o);
  // The letters that matter open slowly enough to be felt: a first club, a way home, and the
  // first time one of the game's great clubs writes.
  const elite = ci.tier === 1 && ci.league.up === null && ci.league.base >= 76;
  const big =
    first ||
    !!o.home ||
    (elite && o.kind !== "loan" && !(myClub(g).tier === 1 && myClub(g).league.base >= 76));
  if (sealed && !open && !o.gone)
    return (
      <div className="rise-in" style={{ "--i": i } as CSSProperties}>
        <SealedEnvelope
          clubId={o.clubId}
          from={ci.club.name}
          line={`${ci.league.name} · ${landOf(ci).replace(/^the /, "")}`}
          onOpen={onToggle}
          big={big}
          testId="offer-head"
          terms={[
            { label: "Wage / wk", value: money(o.wage) },
            { label: "Role", value: o.role },
            {
              label: o.kind === "loan" ? "Loan" : "Contract",
              value: `${o.years} yr${o.years > 1 ? "s" : ""}`,
            },
          ]}
        >
          {!first && (
            <span className="rounded-full bg-[#16130f]/10 px-2 py-0.5 font-display text-[0.7rem] font-bold tracking-wider uppercase">
              {KIND_LABEL[o.kind]}
            </span>
          )}
          {o.home && (
            <span className="rounded-full bg-[#1d6b3a] px-2 py-0.5 font-display text-[0.7rem] font-bold tracking-wider text-[#efe7d3] uppercase">
              Homecoming
            </span>
          )}
          {o.rival && (
            <span className="rounded-full bg-[#9c1c14] px-2 py-0.5 font-display text-[0.7rem] font-bold tracking-wider text-[#efe7d3] uppercase">
              The old enemy
            </span>
          )}
          {o.forced && (
            <span className="rounded-full bg-[#9c1c14] px-2 py-0.5 font-display text-[0.7rem] font-bold tracking-wider text-[#efe7d3] uppercase">
              Already agreed
            </span>
          )}
          {o.stance === "blocked" && (
            <span data-testid="envelope-stance" className="max-w-full rounded-md bg-[#9c1c14] px-2 py-1 font-sans text-xs leading-snug font-semibold text-[#efe7d3]">
              Club won't sell
            </span>
          )}
          {o.stance === "clause" && (
            <span data-testid="envelope-stance" className="max-w-full rounded-md bg-[#1d6b3a] px-2 py-1 font-sans text-xs leading-snug font-semibold text-[#efe7d3]">
              Release clause met
            </span>
          )}
          {o.fee !== null && o.fee > 0 && (
            <span data-testid="envelope-fee" className="max-w-full rounded-md bg-[#16130f]/10 px-2 py-1 font-sans text-xs leading-snug tabular-nums text-[#3d382f]">
              Transfer fee <span className="inline-block font-semibold">{money(o.fee)}</span>
            </span>
          )}
        </SealedEnvelope>
      </div>
    );
  return (
    <Panel i={i} className={cn(o.gone && "opacity-60", open && "border-primary/50")}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        data-testid="offer-head"
        className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 text-left"
      >
        <Crest clubId={o.clubId} size={open ? 50 : 42} />
        <span className="min-w-0">
          <FitWords
            as="span"
            text={ci.club.name}
            className="block font-display text-2xl font-bold uppercase leading-none text-balance"
          />
          <span className="mt-0.5 block text-sm text-muted-foreground">
            {ci.league.name} ·{" "}
            {["Title contenders", "Top-half side", "Mid-table", "Strugglers"][ci.tier - 1]}
          </span>
        </span>
        <ChevronDown
          className={cn("size-5 text-muted-foreground transition-transform", open && "rotate-180")}
        />
      </button>
      {!open && (
        <p className="mt-2 text-sm font-medium tabular-nums" data-testid="offer-summary">
          {o.role} · {money(o.wage)}/wk · {o.years} yr{o.years > 1 ? "s" : ""}
          {o.fee ? ` · fee ${money(o.fee)}` : ""}
          {o.gone ? " · withdrawn" : ""}
        </p>
      )}
      {open && <p className="mt-2.5 text-sm italic text-muted-foreground">{ci.club.note}</p>}
      <div className={cn("flex flex-wrap gap-1.5", open ? "mt-3" : "mt-2")}>
        {!first && (
          <Chip tone="amber">
            {g.jan && o.kind === "loan"
              ? isSummerLeague(ci.league)
                ? "Loan till December"
                : "Loan till May"
              : KIND_LABEL[o.kind]}
          </Chip>
        )}
        {o.forced && <Chip tone="bad">Already agreed</Chip>}
        {o.home && <Chip tone="pitch">Homecoming · captain</Chip>}
        {!open && (
          <Chip tone={o.role === "Star" || o.role === "Starter" ? "pitch" : "muted"}>
            Role: {o.role}
          </Chip>
        )}
        {ci.club.nw && <Chip tone="amber">North West</Chip>}
        {abroad && (
          <Chip>
            <Plane className="mr-1 size-3" />
            {/* Another club in the country he already lives in is not a move abroad. */}
            {g.clubId && myClub(g).league.country === ci.league.country
              ? `Stays in ${landOf(ci).replace(/^the /, "")}`
              : `Abroad · ${landOf(ci).replace(/^the /, "")}`}
          </Chip>
        )}
        {o.stance === "clause" && <Chip tone="pitch">Release clause met</Chip>}
        {o.stance === "blocked" && <Chip tone="bad">Club won't sell</Chip>}
      </div>
      {!open && !o.gone && (
        <button
          type="button"
          onClick={onToggle}
          className="mt-2.5 min-h-10 w-full rounded-xl border border-input bg-secondary/60 font-display text-sm font-bold uppercase tracking-wider hover:bg-accent"
        >
          Look at this offer
        </button>
      )}
      {open && (
        <div data-testid="offer-details">
          {/* The terms, once: everything else on the card is about why, not how much. */}
          <div className="mb-3 cells-2" data-testid="offer-terms">
            <Stat label="Wage / wk" value={money(o.wage)} />
            <Stat label="Role" value={o.role} />
            <Stat
              label={o.kind === "loan" ? "Loan" : "Contract"}
              value={`${o.years} yr${o.years > 1 ? "s" : ""}`}
              sub={o.kind === "loan" ? undefined : `to age ${g.age + o.years}`}
            />
            <Stat
              label={o.fee ? "Fee" : "Squad level"}
              value={o.fee ? money(o.fee) : Math.round(ci.rating)}
            />
          </div>
          <OfferLetterView g={g} o={o} unfold big={big} />
          <p className="mt-2 text-xs text-muted-foreground">
            First-team wages here run from {money(band[0])} to {money(band[1])} a week.
            {o.wage < band[0]
              ? g.age <= 20
                ? " Under-21s are on youth terms, a fraction of that; it rises with age."
                : " This is below their usual floor: you would be making up the numbers."
              : ""}
            {o.clause ? ` Release clause: ${money(o.clause)}.` : ""}
          </p>
          {view && (
            <div
              className="mt-2.5 rounded-xl bg-muted/60 px-3 py-2 text-sm"
              data-testid="partner-view"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="label-caps">What {g.people.family.partner} thinks</span>
                <Chip
                  tone={view.mood === "for" ? "pitch" : view.mood === "against" ? "bad" : "muted"}
                >
                  {view.mood === "for" ? "For it" : view.mood === "against" ? "Against" : "Unsure"}
                </Chip>
              </div>
              <p className="mt-1 leading-snug">{view.line}</p>
            </div>
          )}
          {talk.length > 0 && (
            <div className="mt-2.5 space-y-1.5" data-testid="haggle-talk">
              <div className="label-caps">Across the table</div>
              {talk.map((line, k) => (
                <p
                  key={k}
                  style={{ animationDelay: `${k * 650}ms` }}
                  className={cn(
                    "slide-in rounded-xl px-3 py-2 text-sm",
                    line.startsWith(agent) ? "mr-6 bg-selected" : "ml-6 bg-muted",
                  )}
                >
                  {line}
                </p>
              ))}
            </div>
          )}
          {o.note && (
            <p
              style={{ animationDelay: `${talk.length * 650}ms` }}
              className={cn(
                "slide-in mt-2.5 rounded-xl px-3 py-2 text-sm font-medium",
                o.gone
                  ? "border border-destructive/50 bg-background/70 text-foreground"
                  : "border border-primary/50 bg-background/70 text-foreground",
              )}
              data-testid="haggle-note"
            >
              {o.note}
            </p>
          )}
          {!o.gone && !o.haggled && o.kind !== "loan" && (
            <div className="mt-3 cells-2">
              <button
                type="button"
                onClick={() => onHaggle(o, "wage")}
                className="min-h-11 rounded-xl border border-input bg-secondary/60 px-2 font-display text-sm font-bold uppercase tracking-wider hover:bg-accent"
              >
                Send {agent} in for more money
              </button>
              <button
                type="button"
                onClick={() => onHaggle(o, "clause")}
                className="min-h-11 rounded-xl border border-input bg-secondary/60 px-2 font-display text-sm font-bold uppercase tracking-wider hover:bg-accent"
              >
                Send {agent} in for a release clause
              </button>
              <p className="basis-full! text-xs text-muted-foreground">
                {g.people.agent.name} ({g.people.agent.style}) negotiates for you, and gets one go
                at each offer.
              </p>
            </div>
          )}
          {!o.gone && <RoleTalks g={g} o={o} onRole={onRole} />}
          <div className={cn("mt-3.5", o.gone && "hidden")}>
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
              <Btn variant={o.rival ? "danger" : "primary"} onClick={() => onAccept(o, false)}>
                {o.rival
                  ? `Cross the divide to ${ci.club.name}`
                  : o.kind === "renewal"
                    ? "Sign the new deal"
                    : o.kind === "loan"
                      ? "Go on loan"
                      : o.forced
                        ? `Go to ${ci.club.name}`
                        : `Sign for ${ci.club.name}`}
              </Btn>
            )}
          </div>
        </div>
      )}
    </Panel>
  );
}

function StayCard({
  g,
  renewal,
  expired,
  onStay,
  onAccept,
  onHaggle,
  onRole,
}: {
  g: Game;
  renewal: Offer | null;
  expired: boolean;
  onStay: () => void;
  onAccept: (o: Offer, request: boolean) => void;
  onHaggle: (o: Offer, what: "wage" | "clause") => void;
  onRole: (o: Offer, a: RoleAction) => void;
}) {
  const ci = myClub(g);
  const agent = g.people.agent.name.split(" ")[0] ?? g.people.agent.name;
  const view = renewal ? partnerView(g, renewal) : null;
  const talk = renewal?.talk ?? [];
  // The club he is already at never hides its terms: only a new club's offer arrives sealed.
  return (
    <Panel pitch className="border-primary/30">
      <div data-testid="stay-card">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
          <Crest clubId={g.clubId} size={44} />
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-bold uppercase leading-none text-balance">
              {expired ? `Contract expired at ${ci.club.name}` : `Stay at ${ci.club.name}`}
            </h2>
            <div className="mt-1 text-sm text-muted-foreground">{ci.league.name}</div>
          </div>
        </div>
        {!expired && (
          <div
            className="mt-4 rounded-xl border border-input bg-background/50 p-3"
            data-testid="current-deal"
          >
            <div className="label-caps">Current deal</div>
            <div className="mt-1 font-display text-xl font-bold">{wageText(g.wage)}</div>
            <div className="mt-1 text-sm text-muted-foreground">
              {g.role} · {contractLeft(g)}
            </div>
            <Btn variant="pitch" className="mt-3" onClick={onStay}>
              Stay put on current deal
            </Btn>
          </div>
        )}
        {renewal && !renewal.gone && (
          <div
            className={cn(
              "rounded-xl border border-primary/40 bg-primary/5 p-3",
              expired ? "mt-4" : "mt-3",
            )}
            data-testid="renewal-section"
          >
            <div className="label-caps text-primary">Renew at {ci.club.name} - new contract</div>
            <div className="mt-2 cells-3" data-testid="new-contract">
              <Stat label="Wage / wk" value={money(renewal.wage)} />
              <Stat label="Contract" value={`${renewal.years} yr${renewal.years > 1 ? "s" : ""}`} />
              <Stat label="Role" value={renewal.role} />
            </div>
            <OfferLetterView g={g} o={renewal} />
            {view && (
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {g.people.family.partner}: {view.line}
              </p>
            )}
            {talk.length > 0 && (
              <div className="mt-2.5 space-y-1.5" data-testid="haggle-talk">
                {talk.map((line, k) => (
                  <p
                    key={k}
                    className={cn(
                      "rounded-xl px-3 py-2 text-sm",
                      line.startsWith(agent) ? "mr-6 bg-selected" : "ml-6 bg-muted",
                    )}
                  >
                    {line}
                  </p>
                ))}
              </div>
            )}
            {renewal.note && (
              <p
                className="mt-2.5 rounded-xl border border-primary/50 bg-background/70 px-3 py-2 text-sm font-medium"
                data-testid="haggle-note"
              >
                {renewal.note}
              </p>
            )}
            {!renewal.haggled && (
              <div className="mt-3 cells-2">
                <button
                  type="button"
                  onClick={() => onHaggle(renewal, "wage")}
                  className="min-h-11 rounded-xl border border-input bg-secondary/60 px-2 font-display text-sm font-bold uppercase tracking-wider hover:bg-accent"
                >
                  Send {agent} in for more money
                </button>
                <button
                  type="button"
                  onClick={() => onHaggle(renewal, "clause")}
                  className="min-h-11 rounded-xl border border-input bg-secondary/60 px-2 font-display text-sm font-bold uppercase tracking-wider hover:bg-accent"
                >
                  Send {agent} in for a release clause
                </button>
              </div>
            )}
            <RoleTalks g={g} o={renewal} onRole={onRole} />
            <Btn className="mt-3" onClick={() => onAccept(renewal, false)}>
              Sign new contract
            </Btn>
          </div>
        )}
      </div>
    </Panel>
  );
}

export function OffersScreen({
  g,
  onAccept,
  onStay,
  onRefuse,
  onHaggle,
  onRole,
  onRetire,
}: {
  g: Game;
  onAccept: (o: Offer, request: boolean) => void;
  onStay: () => void;
  onRefuse: () => void;
  onHaggle: (o: Offer, what: "wage" | "clause") => void;
  onRole: (o: Offer, a: RoleAction) => void;
  onRetire: () => void;
}) {
  const [quit, setQuit] = useState(false);
  const first = g.clubId === "";
  const jan = g.jan !== null;
  const expired = !first && !jan && g.contractYears <= 0;
  const sold = jan && g.offers.some((o) => o.forced && !o.gone);
  const loans = g.offers.length > 0 && g.offers.every((o) => o.kind === "loan");
  const renewal = sold
    ? null
    : (g.offers.find((o) => !first && o.clubId === g.clubId && o.kind === "renewal" && !o.gone) ??
      null);
  // The current club lives only in the Stay card, never in the list of other offers.
  const otherOffers = g.offers.filter((o) => first || o.clubId !== g.clubId);
  // One other offer open at a time; the Stay card always shows both of its choices.
  const [openId, setOpenId] = useState<string | null>(null);
  // Every offer arrives sealed; an envelope once opened stays opened.
  const [unsealed, setUnsealed] = useState<Set<string>>(
    // Talks already under way mean the envelope was opened before he left the screen.
    () =>
      new Set(
        g.offers
          .filter((o) => o.talk?.length || o.counter || o.haggled || o.rolePush)
          .map((o) => o.id),
      ),
  );
  return (
    <div>
      <Heading
        kicker={
          first
            ? "Age 16 · First club"
            : jan
              ? `${midWindow(g)} ${midWindow(g) === "January" ? g.year + 1 : g.year} · Transfer window`
              : `Summer ${g.year} · Transfer window`
        }
        title={
          first
            ? "Pick your first club"
            : sold
              ? "You've been sold"
              : expired
                ? "Out of contract"
                : jan && loans
                  ? "A way out, till May"
                  : "Stay or go?"
        }
        age={ageNow(g)}
        season={seasonLabel(g.year)}
      >
        {first
          ? "A few clubs have been in touch. Bigger clubs mean better coaching and a longer wait; smaller ones mean football now, in the cold. Each has written to you: open an envelope to read the offer."
          : sold
            ? `${g.people.agent.name} rang at seven in the morning, which he has never done. The clause in your contract has been met, and ${myClub(g).club.name} have taken the money. All that's left is your signature.`
            : jan && loans
              ? `You have not been getting a game, and it is ${midWindow(g)}. ${g.people.agent.name} has found somewhere that would actually put you on the pitch for the rest of the season.`
              : jan
                ? `Half the season gone, and the phone has rung. ${g.people.agent.name} says ${midWindow(g)} is when clubs pay for being in a hurry.`
                : expired
                  ? "Your deal has run out. These are the clubs willing to put a contract in front of you."
                  : g.offers.length
                    ? `${g.people.agent.name} has laid the envelopes out on a pub table. Open one to read the offer.`
                    : `Nobody has rung. ${g.people.agent.name} says this is 'a good sign', without elaborating.`}
      </Heading>
      {g.offers.some((o) => !isHome(g, clubInfo(g.clubMeta, o.clubId).league.country)) && (
        <p className="mb-3 text-sm text-muted-foreground" data-testid="abroad-note">
          {nationOf(g).home.includes("ENG")
            ? "Abroad means outside Britain: expect a spell of settling in."
            : `You are ${g.player.nation === "USA" ? "American" : `from ${g.player.nation}`} by passport and North West by upbringing, so England counts as home${nationOf(g).home.length ? ", and so does the country on the passport" : ""}. Abroad means anywhere else, and takes some settling into.`}
        </p>
      )}
      <div className="space-y-3">
        {first && (
          <Panel className="border-primary/30">
            <div data-testid="prologue">
              <div className="label-caps mb-1.5 text-primary">Prologue · How you got here</div>
              {prologue(g).map((line) => (
                <p key={line} className="mt-1.5 text-[0.95rem] leading-relaxed first:mt-0">
                  {line}
                </p>
              ))}
              <SealedDream p={g.player} />
            </div>
          </Panel>
        )}
        {!first && !sold && (!expired || renewal) && (
          <StayCard
            g={g}
            renewal={renewal}
            expired={expired}
            onAccept={onAccept}
            onHaggle={onHaggle}
            onRole={onRole}
            onStay={onStay}
          />
        )}
        {otherOffers.map((o, i) => (
          <OfferCard
            key={o.id}
            g={g}
            o={o}
            i={i + 1}
            onAccept={onAccept}
            onHaggle={onHaggle}
            onRole={onRole}
            open={openId === o.id}
            sealed={!unsealed.has(o.id)}
            onToggle={() => {
              setUnsealed((u) => new Set(u).add(o.id));
              setOpenId(openId === o.id ? null : o.id);
            }}
          />
        ))}
        {sold && (
          <Panel>
            <div className="label-caps">Or</div>
            <p className="mt-1 text-sm text-muted-foreground">
              You can refuse to sign. The buyers may lose patience and walk away, or the club may
              make staying very uncomfortable indeed.
            </p>
            <div className="mt-3" data-testid="refuse-sale">
              <Btn variant="danger" onClick={onRefuse}>
                Dig your heels in
              </Btn>
            </div>
          </Panel>
        )}
        {canRetire(g) && (
          <Panel className={quit ? "border-destructive/40" : ""}>
            <div className="label-caps">Had enough?</div>
            {quit ? (
              <>
                <p className="mt-1 text-[0.95rem]">
                  Hang up the {g.player.position === "GK" ? "gloves" : "boots"} at {g.age}? There is
                  no coming back, except possibly as a pundit.
                </p>
                <div className="mt-3 cells-2">
                  <Btn variant="ghost" onClick={() => setQuit(false)}>
                    Not yet
                  </Btn>
                  <Btn variant="danger" onClick={onRetire}>
                    Yes, retire
                  </Btn>
                </div>
              </>
            ) : (
              <>
                <p className="mt-1 text-sm text-muted-foreground">
                  If none of these is worth getting out of bed for, you can retire now and see how
                  the career is remembered.
                </p>
                <div className="mt-3" data-testid="retire-offers">
                  <Btn variant="ghost" onClick={() => setQuit(true)}>
                    Retire from football
                  </Btn>
                </div>
              </>
            )}
          </Panel>
        )}
      </div>
    </div>
  );
}

/** What came of the January window, read before the season picks up again. */
export function JanuaryNews({ g, onNext }: { g: Game; onNext: () => void }) {
  const ci = myClub(g);
  return (
    <div>
      <Heading
        kicker={`${midWindow(g)} ${midWindow(g) === "January" ? g.year + 1 : g.year} · Window shut`}
        title={g.parentClubId ? "On loan" : ci.club.name}
        age={ageNow(g)}
        season={seasonLabel(g.year)}
      >
        The window has closed. This is where it left you.
      </Heading>
      <Panel pitch>
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
          <Crest clubId={g.clubId} size={48} />
          <div className="min-w-0">
            <h2 className="truncate text-2xl font-bold">{ci.club.name}</h2>
            <div className="text-sm text-muted-foreground">
              {ci.league.name} · {g.role} · {wageText(g.wage)}
            </div>
          </div>
        </div>
        <ul className="mt-3 space-y-2 text-[0.95rem] leading-relaxed" data-testid="jan-news">
          {g.news.map((n, i) => (
            <li key={i} className="border-l-2 border-primary pl-3">
              {n}
            </li>
          ))}
        </ul>
      </Panel>
      <div className="mt-4">
        <Btn onClick={onNext}>Back to the season</Btn>
      </div>
    </div>
  );
}

export function Hub({
  g,
  onGo,
  onRetire,
  onPace,
}: {
  g: Game;
  onGo: () => void;
  onRetire: () => void;
  onPace: (p: Pace) => void;
}) {
  const ci = myClub(g);
  const defs = attrDefs(g.player.position);
  const showCs = g.history.some((h) => h.cs !== null);
  const gk = g.player.position === "GK";
  const expired = g.contractYears <= 0;
  const [confirm, setConfirm] = useState(false);
  const openShop = useShop();
  const openBook = useBook();
  const eu = euroNow(g);
  const b = budgetOf(g);
  return (
    <div>
      <Heading
        kicker={`Summer ${g.year} · Season ${g.seasonNo + 1}`}
        title={g.player.name}
        age={ageNow(g)}
        season={seasonLabel(g.year)}
      />
      <div className="space-y-3">
        <Panel pitch className="crowd overflow-hidden">
          <div className="relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
              <Crest clubId={g.clubId} size={56} />
              <div className="min-w-0">
                <FitWords
                  testId="club-name"
                  text={ci.club.name}
                  className="font-display text-2xl font-bold uppercase leading-none text-balance"
                />
                <div className="mt-0.5 text-sm text-foreground/75">
                  {ci.league.name}
                  {g.parentClubId ? ` · on loan from ${getClub(g.parentClubId).name}` : ""}
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <Chip>{g.player.position}</Chip>
                  <Chip tone="pitch">{g.role}</Chip>
                  {isCaptain(g) && (
                    <span data-testid="captain-chip">
                      <Chip tone="amber">Captain</Chip>
                    </span>
                  )}
                </div>
                {!g.parentClubId && g.clubSeasons >= 2 && (
                  <p className="mt-1.5 text-xs text-foreground/75" data-testid="loyalty-line">
                    {g.clubSeasons} seasons here
                    {(() => {
                      const nx = nextLoyalty(g);
                      return nx ? ` · ${nx.what} at ${nx.seasons}` : "";
                    })()}
                  </p>
                )}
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
          <p className="relative mt-3 flex flex-wrap items-center gap-x-1.5 text-sm text-foreground/75">
            <Flag nation={g.player.nation} size={18} />
            <span>
              {g.player.nation} · {g.player.trait} · {g.player.personality}
            </span>
          </p>
          <IntlLine g={g} />
          <div className="relative mt-2.5 flex flex-wrap gap-1.5" data-testid="mode">
            <Chip>Started as: {g.player.background}</Chip>
            <Chip tone={isNW(g) ? "amber" : "muted"}>{modeName(g)}</Chip>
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
          <div className="label-caps mb-2.5">How things stand</div>
          <div className="cells-2 gap-y-3! [--cells-gap:1rem]">
            <Meter label="Confidence" value={g.meters.confidence} />
            <Meter label="Morale" value={g.meters.morale} />
            <Meter label="Manager Trust" value={g.meters.trust} />
            <Meter label="Fitness" value={g.meters.fitness} />
            <Meter label="Fan Love" value={g.meters.fans} />
            <Meter label="Media" value={g.meters.media} />
            {settledNow(g) < 100 && (
              <div className="basis-full!">
                <Meter label={`Settled in ${ci.league.countryName}`} value={settledNow(g)} />
              </div>
            )}
          </div>
        </Panel>

        <PeoplePanel g={g} i={3} />

        <Panel i={4}>
          <div className="label-caps mb-2.5">Attributes</div>
          <div className="cells-2 gap-y-3! [--cells-gap:1rem]">
            {defs.map(([name], i) => (
              <Meter key={name} label={name} value={g.attrs[i] ?? 0} />
            ))}
          </div>
        </Panel>

        <div className="rise-in cells-2" style={{ animationDelay: "300ms" }}>
          <Stat label="Value" value={money(marketValue(g))} />
          <Stat label="Wage" value={wageText(g.wage)} />
          <Stat
            label="Contract"
            value={
              contractLeft(g)
            }
            sub={g.releaseClause ? `Release clause ${money(g.releaseClause)}` : undefined}
          />
          <Stat
            label="Savings"
            value={money(g.savings)}
            sub={`${b.left < 0 ? "Losing" : "Saving"} ${money(Math.abs(b.left))}/wk`}
          />
        </div>
        {eu && (
          <Panel i={4}>
            <div data-testid="euro-ticket">
              <div className="label-caps">This season</div>
              <div className="font-display text-xl font-bold uppercase tracking-wide text-primary">
                {eu.name}
              </div>
              <p className="text-sm text-muted-foreground">
                {getClub(g.clubId).name} are in it{eu.via ? ` (${eu.via})` : ""}
                {eu.qual ? ", starting with the qualifying rounds in July." : "."}
              </p>
            </div>
          </Panel>
        )}
        <div data-testid="open-shop">
          <Btn variant="ghost" onClick={openShop}>
            <ShoppingBag className="size-5" /> Spend some money
          </Btn>
        </div>
        <div data-testid="open-journal">
          <Btn variant="ghost" onClick={() => openBook("journal")}>
            <BookOpen className="size-5" /> Career journal
          </Btn>
        </div>

        <LifePanel g={g} />
        {famousMoments(g).length > 0 && (
          <Panel i={5}>
            <div className="label-caps mb-1.5">They still talk about</div>
            <ul className="space-y-1 text-[0.95rem] leading-relaxed" data-testid="memories">
              {famousMoments(g).map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </Panel>
        )}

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
            <div className="overflow-x-auto overscroll-x-contain">
            <table className="w-full min-w-60 table-fixed text-[0.8rem] tabular-nums" data-testid="history">
              <thead>
                <tr className="label-caps text-left">
                  <th className="w-[2.9rem] py-1.5 font-semibold">Year</th>
                  <th className="font-semibold">Club</th>
                  <th className="w-7 text-right font-semibold">Ap</th>
                  {gk ? (
                    <>
                      <th className="w-6 text-right font-semibold">CS</th>
                      <th className="w-8 text-right font-semibold">Sv</th>
                      <th className="w-7 text-right font-semibold">GA</th>
                    </>
                  ) : (
                    <>
                      <th className="w-6 text-right font-semibold">G</th>
                      <th className="w-6 text-right font-semibold">A</th>
                      {showCs && <th className="w-6 text-right font-semibold">CS</th>}
                    </>
                  )}
                  <th className="w-9 text-right font-semibold">Rtg</th>
                  <th className="w-8 text-right font-semibold">Ovr</th>
                </tr>
              </thead>
              <tbody>
                {[...g.history]
                  .reverse()
                  .flatMap((rec) => [...historyLines(rec)].reverse())
                  .map((h) => (
                    <tr
                      key={h.key}
                      className="border-t border-border"
                      data-testid={h.months ? "history-stint" : "history-row"}
                    >
                      <td className="py-2 whitespace-nowrap">{h.season.slice(2)}</td>
                      <td className="min-w-0">
                        <span className="flex min-w-0 items-center gap-1">
                          <Crest clubId={h.clubId} size={16} />
                          <span className="min-w-0">
                            <span className="block truncate">
                              {getClub(h.clubId).name}
                              {h.loan ? " (loan)" : ""}
                              {h.caps ? ` · ${capsLine(h.caps, h.intlGoals)}` : ""}
                            </span>
                            <span
                              className="block truncate text-[0.7rem] text-muted-foreground"
                              data-testid="history-meta"
                            >
                              {h.months ? (
                                <span className="font-semibold text-primary">{h.months} · </span>
                              ) : null}
                              Age {h.age}
                              {h.leagueName ? ` · ${h.leagueName}` : ""}
                            </span>
                          </span>
                          {h.trophies.length > 0 && (
                            <Trophy
                              className="size-3 shrink-0 text-primary"
                              aria-label={h.trophies.join(", ")}
                            />
                          )}
                        </span>
                      </td>
                      <td className="text-right">{h.apps}</td>
                      {gk ? (
                        <>
                          <td className="text-right">{h.cs ?? "-"}</td>
                          <td className="text-right">{h.saves ?? "-"}</td>
                          <td className="text-right">{h.conceded ?? "-"}</td>
                        </>
                      ) : (
                        <>
                          <td className="text-right">{h.goals}</td>
                          <td className="text-right">{h.assists}</td>
                          {showCs && <td className="text-right">{h.cs ?? "-"}</td>}
                        </>
                      )}
                      <td className="text-right">{h.rating ? h.rating.toFixed(1) : "-"}</td>
                      <td className="text-right font-bold text-primary">{h.ovr ?? "-"}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
            </div>
          )}
        </Panel>

        <Panel i={5}>
          <div className="label-caps mb-2">Pace</div>
          <div className="cells-2" data-testid="pace">
            {PACES.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={g.pace === p.id}
                onClick={() => onPace(p.id)}
                className={cn(
                  "min-h-11 rounded-xl border px-3 font-display text-base font-bold uppercase tracking-wider transition",
                  g.pace === p.id
                    ? "border-primary bg-selected text-primary"
                    : "border-border bg-card text-muted-foreground",
                )}
              >
                {p.name}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">
            {PACES.find((p) => p.id === g.pace)?.blurb}
          </p>
        </Panel>

        {canRetire(g) &&
          (confirm ? (
            <Panel className="border-destructive/40">
              <p className="text-[0.95rem]">
                Hang up the {g.player.position === "GK" ? "gloves" : "boots"} at {g.age}? There is
                no coming back, except possibly as a pundit.
              </p>
              <div className="mt-3 cells-2">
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
              Retire from football
            </Btn>
          ))}
      </div>
      <StickyBar>
        <Btn onClick={onGo}>
          {g.seasonNo === 0
            ? "Start pre-season"
            : expired
              ? "See who wants you"
              : g.offers.some((o) => !o.gone)
                ? "Summer decisions"
                : "Start pre-season"}{" "}
          <ArrowRight className="size-5" />
        </Btn>
      </StickyBar>
    </div>
  );
}

function PlanNote({ g, id }: { g: Game; id: string }) {
  const look = trainingOutlook(g, id);
  if (!look.note) return null;
  return (
    <p
      data-testid="plan-note"
      className={`mt-1.5 text-sm font-medium ${look.strain ? "text-destructive" : look.rounded ? "text-pitch" : "text-primary"}`}
    >
      {look.note}
    </p>
  );
}

export function TrainingScreen({
  g,
  onPick,
}: {
  g: Game;
  onPick: (id: string, focus?: string) => void;
}) {
  const opts = trainingOptions(g);
  return (
    <div>
      <Heading
        kicker={`Pre-season ${g.year}`}
        title="How will you spend the summer?"
        age={ageNow(g)}
        season={seasonLabel(g.year)}
      >
        One plan for the summer, from this year's options. Tap a plan to spread the work evenly, or
        tap one thing under it to put most of the summer into that. Growth slows with age; the same
        work pays less each summer you repeat it; mixing it up pays best.
      </Heading>
      {g.flags["preWin"] ? (
        <p className="mb-3 text-sm text-foreground/80" data-testid="plan-first">
          The summer comes first. The phone, and whoever is on the other end of it, comes after.
        </p>
      ) : null}
      <div className="space-y-2">
        {opts.map((t, i) => {
          const focus = focusOptions(g, t.id);
          return (
            <div
              key={t.id}
              style={{ animationDelay: `${i * 60}ms` }}
              className="panel rise-in overflow-hidden transition duration-200 hover:border-primary/60"
            >
              <button
                type="button"
                data-testid="plan"
                onClick={() => onPick(t.id)}
                className="w-full p-4 text-left active:scale-[0.99]"
              >
                <div className="font-display text-xl font-bold uppercase tracking-wide">
                  {t.name.replace("{mentor}", g.people.mentor.name)}
                </div>
                <p className="mt-0.5 text-sm text-muted-foreground">{t.blurb}</p>
                <p className="mt-1.5 text-sm font-medium text-primary">{t.effect}</p>
                {planCost(g, t.id) > 0 && (
                  <p className="mt-1 text-sm font-semibold tabular-nums" data-testid="plan-price">
                    Costs {money(planCost(g, t.id))}, paid from your savings
                  </p>
                )}
                <PlanNote g={g} id={t.id} />
              </button>
              {focus.length > 0 && (
                <div
                  className="border-t border-border/70 bg-background/35 px-4 pt-2.5 pb-3"
                  data-testid="plan-focus-row"
                >
                  <div className="label-caps">Or work on one thing</div>
                  <div className="mt-1.5 cells-2 [--cells-gap:0.375rem]">
                    {focus.map((f) => (
                      <button
                        key={f.name}
                        type="button"
                        data-testid="plan-focus"
                        onClick={() => onPick(t.id, f.name)}
                        className="grow rounded-lg border border-input bg-card/80 px-3 py-2 text-left transition hover:border-primary/60 active:scale-[0.99]"
                      >
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="font-semibold whitespace-nowrap">{f.name}</span>
                          <span className="shrink-0 font-display text-lg font-bold tabular-nums text-muted-foreground">
                            {f.now}
                          </span>
                        </span>
                        <span className="block text-xs font-medium text-primary" data-testid="focus-gain">
                          {f.gain}
                        </span>
                        {f.note && (
                          <span className="block text-xs text-muted-foreground" data-testid="focus-note">
                            {f.note}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** A label that says the same thing as the number beside it. */
function odds(p: number): { text: string; tone: "pitch" | "amber" | "bad" } {
  const pct = Math.round(p * 100);
  // "Evens" means evens: 48 to 52. Either side of that it says which way it leans.
  const word =
    pct >= 72
      ? "Likely"
      : pct >= 58
        ? "Good chance"
        : pct >= 53
          ? "Better than evens"
          : pct >= 48
            ? "Evens"
            : pct >= 40
              ? "Worse than evens"
              : pct >= 28
                ? "Risky"
                : "Long shot";
  return { text: `${word} · ${pct}%`, tone: pct >= 58 ? "pitch" : pct >= 40 ? "amber" : "bad" };
}

function Scoreboard({ g, minute, score, fix, opp: other, after, ft, comp }: Scoreline & { g: Game }) {
  const real = fix !== undefined ? g.fixtures[fix] : undefined;
  if (!real && !other) return null;
  // A cup final is not one of the league games: it has an opponent and nothing else.
  const f = real ?? { home: true, done: false, gf: 0, ga: 0, opp: "", name: other ?? "" };
  const me = myClub(g).club.name;
  const opp = oppName(f);
  const [a, b] = f.done ? [f.gf, f.ga] : score;
  // Once something has happened the clock has moved on: never "Kick-off" under a ninth-minute goal.
  const clock = f.done
    ? "Full time"
    : after && ft
      ? ft
      : after
        ? minute < 45
          ? "First half"
          : minute < 90
            ? "Second half"
            : "Late on"
        : minute === 0
          ? "Kick-off"
          : minute === 45
            ? "Half-time"
            : minute >= 120
              ? "Penalties"
              : `${minute}'`;
  return (
    <div
      data-testid="scoreboard"
      className="mt-2.5 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2.5 rounded-xl bg-background/55 px-3 py-2"
    >
      <span className="rounded-md bg-primary px-1.5 py-0.5 font-display text-sm font-extrabold text-primary-foreground tabular-nums">
        {clock}
      </span>
      <span className="min-w-0">
        {/* Which competition: two games against the same side are never mistaken for one. */}
        <span className="label-caps block text-muted-foreground" data-testid="score-comp">
          {comp ?? (real ? myClub(g).league.name : "Cup")}
        </span>
        <span className="block font-display text-lg font-bold uppercase leading-tight">
          {f.home ? me : opp}{" "}
          <span className="text-primary tabular-nums">
            {f.home ? a : b}-{f.home ? b : a}
          </span>{" "}
          {f.home ? opp : me}
        </span>
      </span>
    </div>
  );
}
/** The competition a match story belongs to, when its stage names one ("May · FA Cup final"). */
function compOf(card: { stage: string; fix?: number | undefined; kind: string }): string | undefined {
  if (card.fix !== undefined) return undefined;
  if (card.kind === "tournament") return card.stage.split(" · ")[0];
  const tail = card.stage.split(" · ").slice(1).join(" · ");
  return tail && !/^(Home|Away) v /.test(tail) ? tail : undefined;
}

interface Scoreline {
  minute: number;
  score: [number, number];
  fix?: number | undefined;
  opp?: string | undefined;
  /** Shown under a result, after the words. */
  after?: boolean;
  /** The game is over: said in place of the minute. */
  ft?: string;
  /** The competition, when it is not the league. */
  comp?: string | undefined;
}

export function CardScreen({
  g,
  onChoose,
  onNext,
  playable = false,
  onPlay,
}: {
  g: Game;
  onChoose: (i: number) => void;
  onNext: () => void;
  /** Playable moments (Beta) switched on for this device. */
  playable?: boolean;
  onPlay?: (i: number, r: Played) => void;
}) {
  // The big chance being played by hand, if any: remembered only for the card it was tapped on.
  const [hand, setHand] = useState<{ key: string; i: number } | null>(null);
  // Paris: the result waits for the countdown, or for the skip.
  const [revealed, setRevealed] = useState(false);
  // The result of a choice is brought to the top of the screen, under the money bar: it is
  // never left above the fold or behind the button.
  const outRef = useRef<HTMLDivElement>(null);
  const hasOut = g.outcome !== null;
  useEffect(() => {
    if (hasOut) outRef.current?.scrollIntoView?.({ block: "start" });
  }, [hasOut, g.cardIndex, g.seasonNo]);
  const card = currentCard(g);
  if (!card) return null;
  const ballonNight = card.id === "ballon" && g.cardMode === "ceremony" && g.ballon !== null;
  const out = g.outcome;
  const handKey = `${g.seasonNo}|${g.cardIndex}|${card.id}`;
  const handNow = hand && hand.key === handKey ? hand.i : null;
  const season = card.kind !== "tournament";
  const offPitch =
    card.kind === "event" ||
    card.kind === "life" ||
    card.kind === "crisis" ||
    card.kind === "deadline" ||
    card.kind === "ceremony";
  // Real life and prize-givings don't come with odds printed on them.
  const plain = card.kind === "life" || card.kind === "ceremony";
  // The season's one decision at home gets a screen of its own. Saves from before it was marked still get the look.
  const personal =
    card.personal ??
    (card.kind === "life" && card.stage.startsWith("Home ·") ? { theme: "Home", who: [] } : null);
  return (
    <div>
      {out?.big && <Confetti />}
      <SeasonStrip g={g} />
      {personal && (
        <div
          data-testid="personal-banner"
          className="screen-in mb-3 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl bg-home px-3.5 py-3 text-background"
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-background/15">
            <Heart className="size-6" fill="currentColor" />
          </span>
          <div className="min-w-0">
            <div className="font-display text-2xl font-extrabold uppercase leading-none tracking-wide">
              Personal moment
            </div>
            <div className="mt-1 text-sm font-semibold leading-snug">
              Away from football · this season's decision at home
            </div>
          </div>
        </div>
      )}
      <div
        data-testid="meters"
        className="screen-in mb-3 flex flex-wrap gap-x-2.5 gap-y-2 rounded-xl border border-border bg-card/70 p-3"
      >
        <div className="flex min-w-max flex-[1_1_0%] gap-2.5">
          <Meter compact label="Form" value={g.form} />
          <Meter compact label="Confid." value={g.meters.confidence} />
        </div>
        <div className="flex min-w-max flex-[1_1_0%] gap-2.5">
          <Meter
            compact
            label={season ? "Mgr Trust" : "Morale"}
            value={season ? g.meters.trust : g.meters.morale}
          />
          <Meter compact label="Fan Love" value={g.meters.fans} />
        </div>
      </div>
      {Math.abs(g.streak) >= 2 && (
        <div className="mb-3" data-testid="streak">
          <Chip tone={g.streak > 0 ? "pitch" : "bad"}>
            {g.streak > 0 ? (
              <Flame className="mr-1 size-3" />
            ) : (
              <Snowflake className="mr-1 size-3" />
            )}
            {g.streak > 0 ? "On a roll" : "Cold streak"}: {Math.abs(g.streak)} in a row
          </Chip>
        </div>
      )}
      <Panel
        pitch={!offPitch}
        className={cn(
          "flip-in overflow-hidden",
          personal ? "panel-home" : "crowd",
          (card.kind === "injury" || card.kind === "crisis") && "border-destructive/40",
          (card.kind === "life" || card.kind === "deadline" || card.kind === "ceremony") &&
            "border-primary/50",
        )}
      >
        <div className="relative">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className={cn("label-caps", personal ? "text-home" : "text-primary")}>
                  {personal
                    ? `${personal.theme} · ${card.stage.replace(/^Home · /, "")}`
                    : card.stage}
                </span>
                {card.curve && <Chip tone="amber">Curveball</Chip>}
                {card.rare && <Chip tone="amber">Once in a blue moon</Chip>}
                {card.act && (
                  <span data-testid="act">
                    <Chip tone="pitch">
                      Big match · part {card.act.n} of {card.act.of}
                    </Chip>
                  </span>
                )}
                {card.kind === "crisis" && <Chip tone="bad">Club in crisis</Chip>}
              </div>
              <FitWords as="h1" text={card.title} className="mt-2 text-4xl font-extrabold text-balance" />
            </div>
            <AgeBadge age={ageNow(g)} season={seasonLabel(g.year)} small />
          </div>
          {/* Before the choice the score sits in the header; afterwards it follows the words. */}
          {!out && (card.fix !== undefined || card.opp) && (
            <Scoreboard
              g={g}
              fix={card.fix}
              opp={card.opp}
              minute={card.minute ?? 60}
              score={card.score ?? [0, 0]}
              comp={compOf(card)}
            />
          )}
          {card.clock && (
            <div
              data-testid="deadline-clock"
              className="mt-2.5 rounded-xl bg-background/55 px-3 py-2"
              role="img"
              aria-label={`${card.clock.time}. ${card.clock.left} minutes until the window shuts.`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="flex items-center gap-1.5 font-display text-2xl font-extrabold text-primary tabular-nums">
                  <Timer className="size-5" /> {card.clock.time}
                </span>
                <span
                  className={cn(
                    "label-caps",
                    card.clock.left <= 60 ? "text-destructive" : "text-muted-foreground",
                  )}
                >
                  {card.clock.left} min to the deadline
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className={cn(
                    "h-full rounded-full transition-[width] duration-700",
                    card.clock.left <= 60 ? "bg-destructive" : "bg-primary",
                  )}
                  style={{ width: `${Math.max(3, Math.min(100, (card.clock.left / 295) * 100))}%` }}
                />
              </div>
            </div>
          )}
          {personal && personal.who.length > 0 && (
            <ul
              className="mt-3 flex flex-wrap gap-2"
              data-testid="personal-who"
              aria-label="Who this is about"
            >
              {personal.who.map((w) => (
                <li
                  key={w.role + w.name}
                  className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2 rounded-full bg-background/40 py-1 pl-1 pr-3"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-home font-display text-base font-extrabold text-background">
                    {w.name
                      .replace(/^Your /, "")
                      .charAt(0)
                      .toUpperCase()}
                  </span>
                  <span className="min-w-0 leading-tight">
                    <span className="block text-[0.65rem] font-bold uppercase tracking-wider text-home">
                      {w.role}
                    </span>
                    <span className="block truncate text-sm font-semibold">{w.name}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-[1.02rem] leading-relaxed">{card.body}</p>
        </div>
      </Panel>

      {!out && handNow !== null && onPlay ? (
        <div className="mt-3">
          <ShotGame
            key={handKey}
            spec={shotSpec(g, card, handNow)}
            kit={{ c1: getClub(g.clubId).c1, c2: getClub(g.clubId).c2 }}
            title={card.choices[handNow]?.label ?? card.title}
            onSkip={() => {
              setHand(null);
              onChoose(handNow);
            }}
            onDone={(r) => {
              setHand(null);
              onPlay(handNow, r);
            }}
          />
          <button
            type="button"
            className="mt-2 w-full py-2 text-center text-sm text-muted-foreground underline underline-offset-4"
            onClick={() => setHand(null)}
          >
            Back to the choices
          </button>
        </div>
      ) : !out ? (
        <div className="mt-3 space-y-2">
          {card.choices.map((c, i) => {
            const o = c.p !== null && !plain ? odds(c.p) : null;
            const anyOdds = !plain && card.choices.some((x) => x.p !== null);
            return (
              <button
                key={i}
                type="button"
                data-testid="choice"
                onClick={() =>
                  playable && onPlay && playableChoice(g, card, i)
                    ? setHand({ key: handKey, i })
                    : onChoose(i)
                }
                style={{ animationDelay: `${120 + i * 70}ms` }}
                className={cn(
                  "panel rise-in w-full p-4 text-left transition duration-200 hover:border-primary/60 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-ring",
                  personal && "border-home/50 hover:border-home",
                )}
              >
                <div className="text-[1.05rem] font-semibold leading-snug">{c.label}</div>
                {(c.tag || o || anyOdds) && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {c.tag && <Chip tone="amber">{c.tag}</Chip>}
                    {o && <Chip tone={o.tone}>{o.text}</Chip>}
                    {/* An option with nothing to go wrong says so, next to the ones with odds. */}
                    {!o && anyOdds && <Chip tone="muted">No gamble</Chip>}
                    {playable && onPlay && playableChoice(g, card, i) && (
                      <Chip tone="pitch">Playable</Chip>
                    )}
                  </div>
                )}
                {c.hint && (
                  <div className="mt-2 text-xs text-muted-foreground" data-testid="hint">
                    Affects: {c.hint}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="slide-in mt-3 scroll-mt-16 space-y-3" data-testid="outcome" ref={outRef}>
          {ballonNight && <BallonReveal g={g} onDone={() => setRevealed(true)} />}
          <Panel
            className={cn(
              ballonNight && !revealed && "hidden",
              personal && "border-home/60",
              !plain && out.success === true && "border-pitch/50",
              !plain && out.success === false && "border-destructive/50",
            )}
          >
            {out.success !== null && !plain && (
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
            {personal && (
              <div className="mb-2 inline-flex items-center gap-1.5 font-display text-lg font-bold uppercase tracking-wider text-home">
                <Heart className="size-5" fill="currentColor" /> What it changed at home
              </div>
            )}
            <p className="text-[1.02rem] leading-relaxed">{out.text}</p>
            {(card.fix !== undefined || card.opp) && (
              <Scoreboard
                g={g}
                fix={card.fix}
                opp={card.opp}
                minute={card.minute ?? 60}
                score={card.score ?? [0, 0]}
                comp={compOf(card)}
                after
                {...(card.ft ? { ft: card.ft } : {})}
              />
            )}
            {out.deltas.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {out.deltas.map((d, i) => (
                  <Chip key={i} tone={d.good ? "pitch" : "bad"}>
                    {d.label} {d.amount}
                  </Chip>
                ))}
              </div>
            )}
            {out.post && (
              <div className="mt-3">
                <Post g={g} text={out.post} />
              </div>
            )}
          </Panel>
          {out.page && (
            <div className="mt-3">
              <FreshPage g={g} id={out.page} />
            </div>
          )}
          {/* In the flow, under the result: the button never sits on top of what just happened. */}
          <StickyBar className="mt-0" inFlow>
            <Btn onClick={onNext}>
              Continue <ArrowRight className="size-5" />
            </Btn>
          </StickyBar>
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
        age={ageNow(g)}
        season={r.season}
      />
      {r.trophies.length > 0 && <Confetti />}
      <div className="space-y-3">
        <FrontPageView g={g} r={r} />
        {r.terms && <TermsLetter g={g} r={r} />}
        {(r.pages ?? []).map((id) => (
          <FreshPage key={id} g={g} id={id} />
        ))}
        <Panel>
          <SeasonSticker g={g} />
        </Panel>
        {r.home && (
          <div data-testid="report-home">
            <Panel className="border-home/50">
              <div className="label-caps mb-1 flex items-center gap-1.5 text-home">
                <Heart className="size-3.5" fill="currentColor" /> Away from football
              </div>
              <div className="font-display text-xl font-bold uppercase tracking-wide">
                {r.home.title}
              </div>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {r.home.who ? `With ${r.home.who}. ` : ""}You chose: {r.home.chose}
              </p>
            </Panel>
          </div>
        )}
        {r.goal && (
          <div data-testid="goal-result">
            <Panel className={cn(r.goal.met ? "border-pitch/50" : "border-destructive/30")}>
              <div className="flex items-center justify-between gap-2">
                <span className="label-caps flex items-center gap-1.5">
                  <Target className="size-3.5" /> This season's goal
                </span>
                <Chip tone={r.goal.met ? "pitch" : "bad"}>{r.goal.met ? "Done" : "Missed"}</Chip>
              </div>
              <p className="mt-1 text-[0.95rem]">
                {r.goal.text}.{" "}
                <span className="text-muted-foreground" data-testid="goal-outcome">
                  You finished on: {r.goal.result}.
                </span>
              </p>
            </Panel>
          </div>
        )}
        {r.gk ? (
          <div
            className="rise-in cells-3"
            style={{ animationDelay: "80ms" }}
            data-testid="gk-stats"
          >
            <Stat label="Apps" value={r.apps} sub={r.games ? `of ${r.games} games` : undefined} />
            <Stat label="Cl. sheets" value={r.cs ?? 0} />
            <Stat label="Saves" value={r.gk.saves} />
            <Stat label="Conceded" value={r.gk.conceded} />
            <Stat label="Errors" value={r.gk.errors} sub="leading to goals" />
            <Stat label="Rating" value={r.rating ? r.rating.toFixed(2) : "-"} />
          </div>
        ) : (
          <div className="rise-in cells-4" style={{ animationDelay: "80ms" }}>
            <Stat label="Apps" value={r.apps} sub={r.games ? `of ${r.games} games` : undefined} />
            <Stat
              label="Goals"
              value={r.goals}
              sub={r.hats ? `${r.hats} hat-trick${r.hats === 1 ? "" : "s"}` : undefined}
            />
            <Stat label="Assists" value={r.assists} />
            <Stat
              label={r.cs !== null ? "Cl. sheets" : "Rating"}
              value={r.cs !== null ? r.cs : r.rating ? r.rating.toFixed(2) : "-"}
            />
          </div>
        )}
        {r.cs !== null && !r.gk && (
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
          {r.table && (
            <div className="mt-8 mb-1">
              <TableStrip {...r.table} />
            </div>
          )}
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
          {r.devNote && (
            <p className="mt-2 text-sm leading-relaxed text-foreground/85" data-testid="dev-note">
              <span className="label-caps mr-1.5 text-primary">Why</span>
              {r.devNote}
            </p>
          )}
          {r.attrChanges.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">
              No change. You are exactly the player you were, for better or worse.
            </p>
          ) : (
            <div className="mt-3 space-y-3">
              {groupByReason(r.attrChanges).map(([reason, list]) => (
                <div key={reason}>
                  <div className="label-caps mb-1.5">
                    {(list[0]?.to ?? 0) > (list[0]?.from ?? 0) ? "Up" : "Down"}: {reason}
                  </div>
                  <ul className="space-y-2">
                    {list.map((c) => (
                      <li
                        key={c.name}
                        className="grid grid-cols-[minmax(0,1fr)_2rem] items-end gap-3"
                      >
                        <Meter label={c.name} value={c.to} from={c.from} />
                        <span
                          className={cn(
                            "text-right font-display text-lg font-bold leading-none tabular-nums",
                            c.to > c.from ? "text-pitch" : "text-destructive",
                          )}
                        >
                          {c.to > c.from ? "+" : ""}
                          {c.to - c.from}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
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
        {r.rival && (
          <Panel i={5} className={cn(r.rival.ahead ? "border-pitch/40" : "border-destructive/30")}>
            <div className="flex items-center justify-between">
              <span className="label-caps">Rival watch</span>
              <Chip tone={r.rival.ahead ? "pitch" : "bad"}>
                {r.rival.ahead ? "You're ahead" : "He's ahead"}
              </Chip>
            </div>
            <div className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
              <Crest clubId={r.rival.clubId} size={36} />
              <p className="text-[0.95rem] leading-relaxed" data-testid="rival-line">
                {r.rival.line}
              </p>
            </div>
          </Panel>
        )}
        <Panel i={5}>
          <div className="label-caps mb-1">Off the pitch</div>
          <Change label="Followers" from={compact(r.followersFrom)} to={compact(r.followersTo)} />
          {r.notes.map((n, i) => (
            <p key={i} className="border-t border-border py-2 text-[0.95rem] leading-relaxed">
              {n}
            </p>
          ))}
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
          {(r.intlCaps ?? 0) > 0 && (
            <div className="mt-2 cells-3" data-testid="report-caps">
              <Stat label="Caps this season" value={r.intlCaps} />
              <Stat label="Goals" value={r.intlGoals ?? 0} />
              <Stat label="Career" value={g.caps} sub={capsLine(g.caps, g.intlGoals ?? 0)} />
            </div>
          )}
          {/* Said once: an uncapped player gets the call-up watch, everyone else the season's line. */}
          {intlBox(g, r).text && (
            <p className="mt-1.5 text-[0.95rem] leading-relaxed" data-testid="intl-text">
              {intlBox(g, r).text}
            </p>
          )}
          {r.intlMark && <CapMarkCard mark={r.intlMark} nation={g.player.nation} />}
          {intlBox(g, r).watch && <IntlLine g={g} bare />}
        </Panel>
      </div>
      <StickyBar>
        <Btn onClick={onNext}>
          On to the summer <ArrowRight className="size-5" />
        </Btn>
      </StickyBar>
    </div>
  );
}

export function TournamentResult({ g, onNext }: { g: Game; onNext: () => void }) {
  const t = g.tournament;
  if (!t) return null;
  return (
    <div>
      <Heading
        kicker={t.name}
        title={`${g.player.nation}: ${t.stage}`}
        age={ageNow(g)}
        season={seasonLabel(g.year)}
      />
      {t.stage === "Winners" && <Confetti />}
      <Panel pitch className="crowd overflow-hidden">
        <p className="relative text-[1.02rem] leading-relaxed">{t.text}</p>
        {t.mark && <CapMarkCard mark={t.mark} nation={g.player.nation} />}
        <div className="relative mt-3 flex flex-wrap gap-1.5">
          {(t.caps ?? 0) > 0 && (
            <Chip tone="pitch">This tournament: {capsLine(t.caps ?? 0, t.goals ?? 0)}</Chip>
          )}
          <Chip tone="amber">Career: {capsLine(g.caps, g.intlGoals ?? 0)}</Chip>
          {t.stage === "Winners" && (
            <Chip tone="amber">
              <Trophy className="mr-1 size-3" />
              {t.name}
            </Chip>
          )}
        </div>
      </Panel>
      <StickyBar>
        <Btn onClick={onNext}>
          Back to club football <ArrowRight className="size-5" />
        </Btn>
      </StickyBar>
    </div>
  );
}

export function Legacy({
  g,
  onNew,
  onEpilogue,
  onStory,
  hall,
}: {
  g: Game;
  onNew: () => void;
  onEpilogue: () => void;
  onStory: () => void;
  /** Where this career stands in the Hall of Fame on this device. */
  hall?: { score: number; rank: number; of: number; onOpen: () => void };
}) {
  const s = careerSummary(g);
  const gk = g.player.position === "GK";
  const saves = g.history.reduce((a, h) => a + (h.saves ?? 0), 0);
  const e = g.ending;
  const ch = challengeResult(g);
  const code = seedCode(g);
  const text = shareText(g, [
    ch ? `Challenge: ${ch.name} - ${ch.done ? "completed" : "not completed"}` : ``,
    `Seed code: ${code}`,
  ]);
  const moments = famousMoments(g);
  const life = lifeMoments(g);
  const curves = curveballsSurvived(g);
  const line = legacyLine(g);
  const peak = useCountUp(s.peak, 1400);
  const [img, setImg] = useState<{ blob: Blob; url: string } | null>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [style, setStyle] = useState<CardStyle>("classic");
  useEffect(() => {
    let url = "";
    let live = true;
    setImg(null);
    renderLegacyImage(g, style)
      .then((blob) => {
        if (!live) return;
        url = URL.createObjectURL(blob);
        setImg({ blob, url });
      })
      .catch(() => live && setImgFailed(true));
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
    // The career is over: one picture for each look is enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [style]);
  const fileName = `${g.player.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "career"}-the-long-way-up${style === "classic" ? "" : `-${style}`}.png`;
  const shareImage = async () => {
    if (!img) return;
    const file = new File([img.blob], fileName, { type: "image/png" });
    if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "The Long Way Up" });
        return;
      } catch (err) {
        if ((err as DOMException).name === "AbortError") return;
      }
    }
    downloadBlob(img.blob, fileName);
    toast.success("Image saved. Sharing isn't available here, so it's in your downloads.");
  };
  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success("Seed code copied.");
    } catch {
      toast.error("Couldn't copy. Your browser has said no.");
    }
  };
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
  if (!e) return null;
  return (
    <div>
      <Heading
        kicker={e.kind === "forced" ? "Full time" : "Retired"}
        title="The final whistle"
        age={ageNow(g)}
        season={`${g.year}`}
      >
        {e.text}
      </Heading>
      {(s.trophies.length > 0 || ch?.done) && <Confetti />}
      <div className="space-y-3">
        {e.after && (
          <Panel className="border-primary/30">
            <div className="label-caps mb-1 text-primary">Afterwards · {e.after.title}</div>
            <p className="text-[0.95rem] leading-relaxed" data-testid="after-text">
              {e.after.text}
            </p>
          </Panel>
        )}
        <section
          className="reveal-in crowd overflow-hidden rounded-2xl border border-primary/50 bg-(image:--gradient-pitch) p-5 shadow-(--shadow-glow)"
          data-testid="career-card"
        >
          <div className="relative">
            <div className="label-caps text-primary">The Long Way Up · Career card</div>
            <FitWords as="h2" text={e.title} className="mt-2 text-5xl font-extrabold text-primary" />
            <div className="mt-2 font-display text-2xl font-bold uppercase">{g.player.name}</div>
            <div className="flex flex-wrap items-center gap-x-1.5 text-sm text-muted-foreground">
              <Flag nation={g.player.nation} size={18} />
              <span>
                {g.player.nation} · {g.player.position} · {START(g)}-{g.year} · finished at {g.age}
              </span>
            </div>
            <div className="mt-2">
              <Chip tone={isNW(g) ? "amber" : "muted"}>{modeName(g)}</Chip>
            </div>
            {ch && (
              <div className="mt-2" data-testid="challenge-result">
                <Chip tone={ch.done ? "pitch" : "bad"}>
                  Challenge: {ch.name} · {ch.done ? "Completed" : "Not completed"}
                </Chip>
              </div>
            )}
            <p className="mt-3 text-[0.95rem] leading-relaxed">{e.blurb}</p>
            {line && <p className="mt-1.5 text-sm text-primary">{line}</p>}
            <div className="mt-4 cells-3">
              <Stat label="Peak" value={peak} />
              <Stat label="Apps" value={s.apps} />
              {gk ? (
                <>
                  <Stat label="Cl. sheets" value={s.cs} />
                  <Stat label="Saves" value={saves} />
                  <Stat label="Seasons" value={s.seasons} />
                </>
              ) : (
                <>
                  <Stat
                    label="Goals"
                    value={s.goals}
                    sub={
                      g.history.some((h) => h.hats)
                        ? `${g.history.reduce((a, h) => a + (h.hats ?? 0), 0)} hat-tricks`
                        : undefined
                    }
                  />
                  <Stat label="Assists" value={s.assists} />
                  <Stat
                    label={showCs ? "Cl. sheets" : "Seasons"}
                    value={showCs ? s.cs : s.seasons}
                  />
                </>
              )}
              <Stat
                label="Caps"
                value={s.caps}
                {...(s.caps > 0 && !gk
                  ? { sub: `${s.intlGoals} goal${s.intlGoals === 1 ? "" : "s"}` }
                  : {})}
              />
            </div>
            {s.caps > 0 && (
              <p
                className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-primary"
                data-testid="legacy-caps"
              >
                <Flag nation={g.player.nation} size={18} />
                {g.player.nation} international · {capsLine(s.caps, s.intlGoals)}
              </p>
            )}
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
                    {trophyLabel(t)}
                  </Chip>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                None. The mantelpiece has a nice clock on it instead.
              </p>
            )}
            {moments.length > 0 && (
              <>
                <div className="label-caps mt-4 mb-1.5">Remembered for</div>
                <ul className="space-y-1 text-sm leading-relaxed">
                  {moments.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </>
            )}
            {curves.length > 0 && (
              <>
                <div className="label-caps mt-4 mb-1.5">Life happened</div>
                <div className="flex flex-wrap gap-1.5" data-testid="curveballs">
                  {curves.map((c) => (
                    <Chip key={c} tone="amber">
                      {c}
                    </Chip>
                  ))}
                </div>
              </>
            )}
            {life.length > 0 && (
              <ul className="mt-3 space-y-1 text-sm leading-relaxed text-muted-foreground">
                {life.slice(-5).map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            )}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-border pt-2.5 text-xs text-muted-foreground">
              <span>Built by Rob Spitz Labs · longwayup.robspitz.com</span>
              <button
                type="button"
                onClick={() => void copyCode()}
                className="ml-auto font-display text-sm font-bold tracking-widest whitespace-nowrap text-primary"
                data-testid="seed-code"
                aria-label={`Copy seed code ${code}`}
              >
                {code}
              </button>
            </div>
          </div>
        </section>
        <div className="cells-2">
          <Btn variant="ghost" onClick={() => void copy()}>
            <Copy className="size-5" /> Copy
          </Btn>
          <Btn variant="ghost" onClick={() => void share()}>
            <Share2 className="size-5" /> Share
          </Btn>
        </div>
        {hall && (
          <Panel className="border-primary/40">
            <div
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3"
              data-testid="hall-line"
            >
              <div className="min-w-0">
                <div className="label-caps text-primary">Hall of Fame</div>
                <p className="mt-0.5 text-sm">
                  Legacy score{" "}
                  <strong className="tabular-nums">{hall.score.toLocaleString("en-GB")}</strong>
                  {hall.rank > 0
                    ? hall.of > 1
                      ? `: number ${hall.rank} of the ${hall.of} careers finished on this device.`
                      : ": the first career in your Hall of Fame."
                    : "."}
                </p>
              </div>
              <Btn variant="ghost" className="w-auto px-4 text-base" onClick={hall.onOpen}>
                Open
              </Btn>
            </div>
          </Panel>
        )}
        <LegendPanel g={g} />
        <DreamLetterPanel g={g} />
        <FarewellPanel g={g} />
        <WorthPanel g={g} />
        <AlbumLine g={g} />
        <Panel>
          <div className="label-caps mb-2 flex items-center gap-1.5">
            <ImageIcon className="size-3.5" /> Career card image
          </div>
          <div className="mb-2 cells-4 [--cells-gap:0.375rem]" role="group" aria-label="Card style" data-testid="card-styles">
            {CARD_STYLES.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={style === c.id}
                onClick={() => setStyle(c.id)}
                className={cn(
                  "min-h-10 rounded-lg border font-display text-sm font-bold tracking-wide uppercase",
                  style === c.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-input bg-secondary/60",
                )}
              >
                {c.name}
              </button>
            ))}
          </div>
          {img ? (
            <img
              src={img.url}
              alt={`Career card for ${g.player.name}: ${e.title}`}
              className="w-full rounded-xl border border-border"
              data-testid="legacy-image"
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              {imgFailed
                ? "The picture wouldn't draw on this device. The text version above still copies."
                : "Developing the photograph..."}
            </p>
          )}
          <div className="mt-3 cells-2">
            <Btn disabled={!img} onClick={() => img && downloadBlob(img.blob, fileName)}>
              <Download className="size-5" /> Download
            </Btn>
            <Btn variant="ghost" disabled={!img} onClick={() => void shareImage()}>
              <Share2 className="size-5" /> Share image
            </Btn>
          </div>
        </Panel>
        <Btn variant="ghost" onClick={onNew}>
          New career
        </Btn>
      </div>
      <StickyBar>
        <div className="cells-2">
          <Btn variant="ghost" onClick={onStory} className="px-2 text-base">
            <BookOpen className="size-5" /> The story
          </Btn>
          <Btn onClick={onEpilogue} className="px-2 text-base">
            {g.epilogue ? "Epilogue" : "Years later..."} <ArrowRight className="size-5" />
          </Btn>
        </div>
      </StickyBar>
    </div>
  );
}

/** Each reason is said once, with the attributes it explains underneath. */
function groupByReason(list: AttrChange[]): [string, AttrChange[]][] {
  const out: [string, AttrChange[]][] = [];
  for (const c of list) {
    const up = c.to > c.from;
    const hit = out.find(([r, l]) => r === c.reason && (l[0]?.to ?? 0) > (l[0]?.from ?? 0) === up);
    if (hit) hit[1].push(c);
    else out.push([c.reason, [c]]);
  }
  return out;
}

/** Where the career may go, said plainly: the start in life is shown separately. */
const modeName = (g: Game) =>
  isNW(g) ? "Mode: Never Leave The North West" : "Mode: The Long Way Up · any club, anywhere";
const START = (g: Game) => g.year - g.history.length;

/** Capped: the running total. Uncapped: how far off the phone call is. */
function IntlLine({ g, bare }: { g: Game; bare?: boolean }) {
  const w = callUpWatch(g);
  if (g.caps > 0) {
    if (bare) return null;
    return (
      <p
        className="relative mt-2 flex flex-wrap items-center gap-1.5 text-sm font-semibold text-primary"
        data-testid="caps-line"
      >
        <Flag nation={g.player.nation} size={18} />
        {g.player.nation}: {capsLine(g.caps, g.intlGoals ?? 0)}
        {!g.intlActive && (
          <span className="font-normal text-foreground/70">· no longer picked</span>
        )}
      </p>
    );
  }
  if (!w) return null;
  return (
    <div className="relative mt-2.5" data-testid="callup-watch">
      <div className="flex items-baseline justify-between gap-2">
        <span className="label-caps">{g.player.nation} call-up</span>
        <span className="text-xs font-semibold text-primary">{w.label}</span>
      </div>
      <div
        className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-label={`Progress towards ${/^[AEIOU]/.test(g.player.nation) ? "an" : "a"} ${g.player.nation} call-up`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(w.pct * 100)}
      >
        <div className="h-full rounded-full bg-primary" style={{ width: `${w.pct * 100}%` }} />
      </div>
      {/* What the bar measures, in numbers, so the threshold is never a secret. */}
      <p
        className="mt-1 text-xs font-semibold tabular-nums text-muted-foreground"
        data-testid="callup-numbers"
      >
        Your overall {w.ovr} · {g.player.nation} pick from about {w.need}
        {g.role === "Star" || g.role === "Starter" ? "" : " · and from players who start"}
      </p>
      <p className="mt-1 text-sm leading-snug text-foreground/75">{w.line}</p>
    </div>
  );
}

function CapMarkCard({ mark, nation }: { mark: CapMark; nation: string }) {
  return (
    <div
      className="mt-2.5 rounded-xl border border-primary/50 bg-primary/10 p-3"
      data-testid="cap-milestone"
    >
      <div className="flex items-center gap-2">
        <Flag nation={nation} size={22} />
        <span className="font-display text-lg font-extrabold uppercase tracking-wide text-primary">
          {mark.title}
        </span>
      </div>
      <p className="mt-1 text-[0.95rem] leading-relaxed">{mark.text}</p>
    </div>
  );
}
