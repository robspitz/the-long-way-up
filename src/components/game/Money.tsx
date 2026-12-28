import { createContext, useContext } from "react";
import { ArrowLeft, ChevronRight, PiggyBank, ShoppingBag } from "lucide-react";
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
import type { Game } from "@/game/types";
import { cn } from "@/lib/utils";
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

function ItemCard({ g, it, onBuy }: { g: Game; it: ShopItem; onBuy: (id: string) => void }) {
  const q = quote(g, it.id);
  if (!q) return null;
  const fx = effectsOf(it);
  const mine = q.why === "Yours";
  return (
    <div
      className={cn("rounded-xl border bg-card p-3", mine ? "border-pitch/50" : "border-border")}
      data-testid="shop-item"
      data-id={it.id}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="font-semibold leading-snug">{it.name}</div>
          <p className="mt-0.5 text-sm leading-snug text-muted-foreground">{it.blurb}</p>
        </div>
        <div className="shrink-0 text-right">
          <div className="font-display text-xl font-bold tabular-nums">{pounds(q.cost)}</div>
          {q.tradeIn > 0 && (
            <div className="text-xs text-muted-foreground">after {money(q.tradeIn)} trade-in</div>
          )}
          {q.owned > 1 && <div className="text-xs text-pitch">You have {q.owned}</div>}
        </div>
      </div>
      {fx && <p className="mt-1.5 text-xs text-muted-foreground">{fx}</p>}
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
          className="min-h-11 rounded-lg bg-(image:--gradient-amber) px-4 font-display text-base font-bold uppercase tracking-wider text-primary-foreground transition active:scale-[0.98] disabled:bg-none disabled:bg-muted disabled:text-muted-foreground"
        >
          {q.owned > 0 && it.repeat === "many" ? "Buy another" : "Buy"}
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
        {r && (
          <Panel pitch className="border-pitch/40">
            <div data-testid="receipt">
              <div className="label-caps">Bought</div>
              <div className="font-semibold">{r.name}</div>
              <p className="mt-1 text-[0.95rem] leading-relaxed">{r.said}</p>
              {r.press && <p className="mt-1.5 text-sm text-destructive">{r.press}</p>}
              <div className="mt-2 flex flex-wrap items-baseline gap-x-2 text-sm tabular-nums">
                <span className="text-muted-foreground">Savings</span>
                <span>{pounds(r.from)}</span>
                <span className="text-muted-foreground">−{pounds(r.cost)}</span>
                <span className="text-muted-foreground">=</span>
                <span className="font-display text-xl font-bold text-primary">{pounds(r.to)}</span>
              </div>
            </div>
          </Panel>
        )}
        <BudgetPanel g={g} />
        {!open && (
          <p
            className="rounded-xl bg-muted/60 px-3 py-2 text-sm text-muted-foreground"
            data-testid="shop-closed"
          >
            The shops open in the summer, between seasons. Until then you can look.
          </p>
        )}
        {SHOP_GROUPS.map((gr) => (
          <section key={gr.id} data-testid={`shop-${gr.id}`}>
            <div className="mb-1.5 mt-4 flex items-baseline justify-between gap-3">
              <h2 className="font-display text-lg font-bold uppercase tracking-wider">{gr.name}</h2>
            </div>
            <p className="mb-2 text-xs text-muted-foreground">{gr.note}</p>
            <div className="space-y-2">
              {SHOP.filter((it) => it.group === gr.id).map((it) => (
                <ItemCard key={it.id} g={g} it={it} onBuy={onBuy} />
              ))}
            </div>
          </section>
        ))}
      </div>
      <StickyBar>
        <Btn variant="ghost" onClick={onBack}>
          <ArrowLeft className="size-5" /> Back to the football
        </Btn>
      </StickyBar>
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
