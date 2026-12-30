import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  PiggyBank,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { money, pounds } from "@/game/core";
import {
  budgetOf,
  effectsOf,
  ownedList,
  quote,
  SHOP,
  SHOP_GROUPS,
  worthOf,
  type ShopItem,
} from "@/game/shop";
import type { Game, Receipt } from "@/game/types";
import { cn } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Btn, Chip, Panel, StickyBar } from "./ui";

export const ShopContext = createContext<() => void>(() => undefined);
export const useShop = () => useContext(ShopContext);

/** Always on screen during a career: what he has, what comes in and what goes out. */
export function MoneyBar({ g, open, onToggle }: { g: Game; open: boolean; onToggle: () => void }) {
  const b = budgetOf(g);
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={open}
      aria-label={`Money: savings ${money(g.savings)}, wage ${money(b.wage)} a week, costs ${money(b.costs)} a week. Open the money page.`}
      data-testid="money-bar"
      className="sticky top-1 z-30 mb-2 grid w-full shadow-lg backdrop-blur-md grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-2 rounded-xl border border-border bg-card px-3 py-1.5 text-left aria-pressed:border-primary"
    >
      <span className="min-w-0">
        <span className="label-caps flex items-center gap-1">
          <PiggyBank className="size-3.5" /> Savings
          {b.left !== 0 && (
            <span
              className={cn("normal-case tracking-normal", b.left < 0 && "text-destructive")}
              data-testid="money-weekly"
            >
              {b.left > 0 ? "+" : "−"}
              {money(Math.abs(b.left))}/wk
            </span>
          )}
        </span>
        <span
          className="block truncate font-display text-lg font-bold leading-tight tabular-nums text-primary"
          data-testid="money-savings"
        >
          {pounds(g.savings)}
        </span>
      </span>
      <span className="min-w-0">
        <span className="label-caps">Wage</span>
        <span
          className="block truncate text-sm font-semibold tabular-nums"
          data-testid="money-wage"
        >
          {money(b.wage)}/wk
        </span>
      </span>
      <span className="min-w-0">
        <span className="label-caps">Costs</span>
        <span
          className="block truncate text-sm font-semibold tabular-nums"
          data-testid="money-costs"
        >
          {money(b.costs)}/wk
        </span>
      </span>
      <ChevronRight
        className={cn("size-4 text-muted-foreground transition", open && "rotate-90")}
      />
    </button>
  );
}

function Row({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "in" | "out" | undefined;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span
        className={cn(
          "font-semibold tabular-nums",
          tone === "in" && "text-pitch",
          tone === "out" && "text-destructive",
        )}
      >
        {value}
      </span>
    </div>
  );
}

/** The sums: where the wage goes, and what is left. */
export function BudgetPanel({ g }: { g: Game }) {
  const b = budgetOf(g);
  const w = worthOf(g);
  const things = ownedList(g);
  return (
    <Panel>
      <div className="flex items-baseline justify-between gap-3">
        <span className="label-caps">In the bank</span>
        <span
          className="font-display text-3xl font-bold tabular-nums text-primary"
          data-testid="bank"
        >
          {pounds(g.savings)}
        </span>
      </div>
      <div className="mt-2 divide-y divide-border" data-testid="budget">
        <Row label="Wage, a week" value={money(b.wage)} tone="in" />
        {b.income > 0 && (
          <Row label="Rent and business, a week" value={money(b.income)} tone="in" />
        )}
        <Row label="Tax, rent, food and the agent" value={`-${money(b.living)}`} tone="out" />
        {b.upkeep > 0 && (
          <Row label="Running what you own" value={`-${money(b.upkeep)}`} tone="out" />
        )}
        <Row
          label="Left to save, a week"
          value={money(b.left)}
          tone={b.left < 0 ? "out" : undefined}
        />
        <Row
          label="That is, a year"
          value={money(b.left * 52)}
          tone={b.left < 0 ? "out" : undefined}
        />
        {g.invested > 0 && <Row label="Out on a punt" value={money(g.invested)} />}
        {w.assets > 0 && (
          <Row label="Houses, flats and the rest are worth" value={money(w.assets)} />
        )}
      </div>
      {b.left < 0 && (
        <p className="mt-2 text-sm text-destructive" data-testid="overspend">
          You are spending more than you earn. When the bank runs dry, things get sold for less than
          they cost.
        </p>
      )}
      {things.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5" data-testid="owned">
          {things.map((t) => (
            <Chip key={t} tone="pitch">
              {t}
            </Chip>
          ))}
        </div>
      )}
    </Panel>
  );
}

/** What was just bought, shown on the thing itself so nobody has to scroll to find out. */
function ReceiptNote({ r }: { r: Receipt }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [r.id, r.to]);
  return (
    <div
      ref={ref}
      data-testid="receipt"
      role="status"
      className="mb-2.5 rounded-lg bg-pitch/15 px-3 py-2"
    >
      <div className="label-caps text-pitch">Bought · {r.name}</div>
      <p className="mt-0.5 text-[0.95rem] leading-relaxed">{r.said}</p>
      {r.press && <p className="mt-1.5 text-sm text-destructive">{r.press}</p>}
      <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 text-sm tabular-nums">
        <span className="text-muted-foreground">Savings</span>
        <span>{pounds(r.from)}</span>
        <span className="text-muted-foreground">−{pounds(r.cost)}</span>
        <span className="text-muted-foreground">=</span>
        <span className="font-display text-xl font-bold text-primary">{pounds(r.to)}</span>
      </div>
    </div>
  );
}

function ItemCard({
  g,
  it,
  onBuy,
  receipt,
  compact = false,
}: {
  g: Game;
  it: ShopItem;
  onBuy: (id: string) => void;
  receipt?: Receipt | null;
  compact?: boolean;
}) {
  const q = quote(g, it.id);
  if (!q) return null;
  const fx = effectsOf(it);
  const mine = q.why === "Yours";
  return (
    <div
      className={cn(
        "rounded-xl border bg-card p-3",
        compact && "p-2.5",
        mine || receipt ? "border-pitch/50" : "border-border",
      )}
      data-testid="shop-item"
      data-id={it.id}
    >
      {receipt && <ReceiptNote r={receipt} />}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="font-semibold leading-snug">{it.name}</div>
          {!compact && (
            <p className="mt-0.5 text-sm leading-snug text-muted-foreground">{it.blurb}</p>
          )}
        </div>
        <div className="shrink-0 text-right">
          <div className="font-display text-xl font-bold tabular-nums">{pounds(q.cost)}</div>
          {q.tradeIn > 0 && (
            <div className="text-xs text-muted-foreground">after {money(q.tradeIn)} trade-in</div>
          )}
          {q.owned > 1 && <div className="text-xs text-pitch">You have {q.owned}</div>}
        </div>
      </div>
      {!compact && fx && <p className="mt-1.5 text-xs text-muted-foreground">{fx}</p>}
      <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0 text-sm">
          {q.ok ? (
            <span data-testid="before-after">
              <span className="text-muted-foreground">Savings </span>
              <span className="tabular-nums">{pounds(g.savings)}</span>
              <span className="text-muted-foreground"> → </span>
              <span className={cn("font-semibold tabular-nums", q.tight && "text-destructive")}>
                {pounds(q.after)}
              </span>
              {q.tight && (
                <span className="block text-xs text-destructive">
                  Leaves less than three months of bills.
                </span>
              )}
            </span>
          ) : (
            <span className={mine ? "text-pitch" : "text-muted-foreground"}>{q.why}</span>
          )}
        </div>
        <button
          type="button"
          disabled={!q.ok}
          onClick={() => onBuy(it.id)}
          data-testid={`quick-buy-${it.id}`}
          aria-label={`Quick buy ${it.name}`}
          className="min-h-11 rounded-lg bg-(image:--gradient-amber) px-3 font-display text-sm font-bold uppercase tracking-wider text-primary-foreground transition active:scale-[0.98] disabled:bg-none disabled:bg-muted disabled:text-muted-foreground"
        >
          Quick buy
        </button>
      </div>
    </div>
  );
}

export function MoneyScreen({
  g,
  onBack,
  onBuy,
}: {
  g: Game;
  onBack: () => void;
  onBuy: (id: string) => void;
}) {
  const open = g.phase === "hub";
  const r = g.receipt;
  const [showRest, setShowRest] = useState(false);
  const [grp, setGrp] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [pending, setPending] = useState<ShopItem | null>(null);
  // What he can pay for today comes first, cheapest first; the thing he has just bought stays put.
  const quotes = useMemo(() => new Map(SHOP.map((it) => [it.id, quote(g, it.id)])), [g]);
  const groupName = (it: ShopItem) => SHOP_GROUPS.find((x) => x.id === it.group)?.name ?? "";
  const needle = query.trim().toLowerCase();
  const matches = (it: ShopItem) =>
    !needle || `${it.name} ${it.blurb} ${groupName(it)}`.toLowerCase().includes(needle);
  const inGroup = (it: ShopItem) => grp === "all" || it.group === grp;
  const can = SHOP.filter((it) => quotes.get(it.id)?.ok || r?.id === it.id).sort(
    (x, y) => (quotes.get(x.id)?.cost ?? 0) - (quotes.get(y.id)?.cost ?? 0),
  );
  const canIds = new Set(can.map((it) => it.id));
  const rest = SHOP.filter((it) => !canIds.has(it.id));
  const visibleCan = can.filter((it) => matches(it) && inGroup(it));
  const visibleRest = rest.filter((it) => matches(it) && inGroup(it));
  const highlights = visibleCan.slice(0, 3);
  const more = visibleCan.slice(3);
  const cheapest = rest.length ? Math.min(...rest.map((it) => it.price)) : 0;
  const pendingQuote = pending ? quotes.get(pending.id) : null;
  const renderItem = (it: ShopItem, compact = false) => (
    <div key={it.id} data-testid={compact ? "shop-highlight-item" : undefined}>
      <div className="label-caps mb-0.5 px-1">{groupName(it)}</div>
      <ItemCard
        g={g}
        it={it}
        compact={compact}
        onBuy={(id) => setPending(SHOP.find((x) => x.id === id) ?? null)}
        receipt={r?.id === it.id ? r : null}
      />
    </div>
  );
  return (
    <div data-testid="money-screen">
      <div className="mb-3 mt-1">
        <div className="label-caps flex items-center gap-1.5">
          <ShoppingBag className="size-3.5" /> Money
        </div>
        <h1 className="font-display text-3xl font-extrabold uppercase leading-none tracking-wide">
          What you've got
        </h1>
      </div>
      <div className="space-y-3">
        <BudgetPanel g={g} />
        <p
          className="rounded-xl bg-muted/60 px-3 py-2 text-sm text-muted-foreground"
          data-testid="shop-open"
        >
          {open
            ? "The shops are open. So are the travel agents: it is the summer."
            : "The shops are open all year. Only holidays wait for the summer break."}
        </p>
        <section
          data-testid="shop-tools"
          className="sticky top-16 z-20 -mx-1 space-y-2 bg-background/95 px-1 py-2 backdrop-blur-md"
        >
          <label className="relative block">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <input
              value={query}
              onChange={(e) => {
                const value = e.target.value;
                setQuery(value);
                // A search is an explicit look for something: show matching out-of-reach items too.
                // Clearing it puts the long tail away again.
                setShowRest(value.trim().length > 0);
              }}
              placeholder="Search houses, cars, treats…"
              aria-label="Search shop"
              data-testid="shop-search"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              className="h-11 w-full rounded-xl border border-input bg-muted/60 pr-10 pl-9 text-base outline-hidden placeholder:text-muted-foreground/60 focus-visible:border-primary"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear shop search"
                onClick={() => {
                  setQuery("");
                  setShowRest(false);
                }}
                className="absolute top-1/2 right-2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            )}
          </label>
          <div
            className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none]"
            data-testid="shop-filter"
            aria-label="Shop categories"
          >
            {[{ id: "all", name: `All (${can.length})` }, ...SHOP_GROUPS].map((gr) => (
              <button
                key={gr.id}
                type="button"
                aria-pressed={grp === gr.id}
                onClick={() => setGrp(gr.id)}
                className={cn(
                  "h-9 shrink-0 rounded-full border px-3 text-sm font-semibold whitespace-nowrap",
                  grp === gr.id
                    ? "border-primary bg-selected text-primary"
                    : "border-border bg-card text-muted-foreground",
                )}
              >
                {gr.name}
              </button>
            ))}
          </div>
        </section>
        <section data-testid="shop-affordable">
          <div className="mb-1.5 mt-2 flex items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-bold uppercase tracking-wider">
              You can afford
            </h2>
            {visibleCan.length > 0 && (
              <span className="text-xs text-muted-foreground">
                {visibleCan.length} within reach
              </span>
            )}
          </div>
          {visibleCan.length === 0 ? (
            <p className="rounded-xl bg-muted/60 px-3 py-2 text-sm text-muted-foreground">
              {needle || grp !== "all"
                ? "Nothing you can afford matches that search or category."
                : `Nothing in the shops today, at these prices. ${
                    budgetOf(g).left > 0
                      ? `You are putting away ${money(budgetOf(g).left)} a week; the cheapest thing on the shelves is ${money(cheapest)}.`
                      : "The window displays are free."
                  }`}
            </p>
          ) : (
            <>
              <div data-testid="shop-highlights" className="space-y-2">
                <div className="flex items-baseline justify-between gap-2 px-1">
                  <h3 className="font-display text-base font-bold uppercase tracking-wider text-primary">
                    Quick picks
                  </h3>
                  <span className="text-xs text-muted-foreground">Cheapest first</span>
                </div>
                {highlights.map((it) => renderItem(it, true))}
              </div>
              {more.length > 0 && (
                <div data-testid="shop-more" className="mt-4 space-y-2">
                  <h3 className="label-caps px-1">More you can afford</h3>
                  {more.map((it) => renderItem(it))}
                </div>
              )}
            </>
          )}
        </section>
        {visibleRest.length > 0 && (
          <section data-testid="shop-rest">
            <button
              type="button"
              aria-expanded={showRest}
              onClick={() => setShowRest((v) => !v)}
              data-testid="shop-rest-toggle"
              className="mt-2 grid min-h-11 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border border-input bg-secondary px-3 text-left font-display text-base font-bold uppercase tracking-wider"
            >
              <span className="truncate">
                {showRest ? "Hide" : "Show"} {needle ? "matching" : "the rest"} (
                {visibleRest.length}){!needle && " — owned, or out of reach"}
              </span>
              <ChevronDown
                className={cn("size-5 transition-transform", showRest && "rotate-180")}
              />
            </button>
            {showRest && (
              <div className="space-y-2" data-testid="shop-rest-items">
                {visibleRest.map((it) => renderItem(it))}
              </div>
            )}
          </section>
        )}
        {needle && visibleCan.length === 0 && visibleRest.length === 0 && (
          <p
            data-testid="shop-empty"
            className="rounded-xl bg-muted/60 px-3 py-4 text-center text-sm text-muted-foreground"
          >
            Nothing in the shop matches “{query.trim()}”.
          </p>
        )}
      </div>
      <StickyBar>
        <Btn variant="ghost" onClick={onBack}>
          <ArrowLeft className="size-5" /> Back to the football
        </Btn>
      </StickyBar>
      <AlertDialog
        open={pending !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) setPending(null);
        }}
      >
        <AlertDialogContent
          data-testid="quick-buy-confirm"
          className="w-[calc(100%_-_2rem)] max-w-md rounded-xl border-border bg-background"
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-2xl uppercase tracking-wide">
              Quick buy?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Check the damage before you tap. Nothing is spent until you confirm.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {pending && pendingQuote && (
            <div
              className="rounded-xl border border-border bg-muted/50 p-3"
              data-testid="buy-confirm-details"
            >
              <div className="font-semibold">{pending.name}</div>
              <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 text-sm">
                <span className="text-muted-foreground">Price</span>
                <span className="font-semibold tabular-nums">{pounds(pendingQuote.cost)}</span>
                <span className="text-muted-foreground">Savings before</span>
                <span className="tabular-nums" data-testid="confirm-before">
                  {pounds(g.savings)}
                </span>
                <span className="text-muted-foreground">Savings after</span>
                <span
                  className="font-display text-xl font-bold tabular-nums text-primary"
                  data-testid="confirm-after"
                >
                  {pounds(pendingQuote.after)}
                </span>
              </div>
              {pendingQuote.tight && (
                <p className="mt-2 text-xs text-destructive">
                  Leaves less than three months of bills.
                </p>
              )}
            </div>
          )}
          <AlertDialogFooter className="gap-2 sm:flex-col-reverse sm:space-x-0">
            <AlertDialogCancel className="mt-0 min-h-11">Keep my money</AlertDialogCancel>
            <AlertDialogAction
              data-testid="confirm-buy"
              disabled={!pendingQuote?.ok}
              onClick={() => {
                if (pending && pendingQuote?.ok) onBuy(pending.id);
                setPending(null);
              }}
              className="min-h-11 bg-(image:--gradient-amber) font-display text-base font-bold uppercase tracking-wider text-primary-foreground hover:brightness-110"
            >
              Confirm quick buy
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/** What he walked away with. */
export function WorthPanel({ g }: { g: Game }) {
  const w = worthOf(g);
  return (
    <Panel>
      <div className="label-caps mb-1">What he walked away with</div>
      <div className="grid grid-cols-3 gap-2 text-center" data-testid="worth">
        <div>
          <div className="font-display text-xl font-bold tabular-nums">{money(w.savings)}</div>
          <div className="label-caps">In the bank</div>
        </div>
        <div>
          <div className="font-display text-xl font-bold tabular-nums">{money(w.assets)}</div>
          <div className="label-caps">Bricks and business</div>
        </div>
        <div>
          <div className="font-display text-xl font-bold tabular-nums">{money(w.income)}</div>
          <div className="label-caps">Coming in a year</div>
        </div>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        {w.income >= 100000
          ? "He need never work again, and mentions it less often than you'd think."
          : w.income > 0
            ? "The rent turns up every month, whatever the score was."
            : w.total >= 1000000
              ? "Comfortable, provided nobody mentions a restaurant."
              : w.total >= 50000
                ? "Enough for a deposit and a sit-down."
                : "The medals are in a shoebox. The shoebox is paid for."}
      </p>
    </Panel>
  );
}
