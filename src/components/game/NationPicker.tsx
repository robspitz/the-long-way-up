import { useCallback, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { NATIONS } from "@/game/data";
import { cn } from "@/lib/utils";
import { ownTouchScroll, quietOpen } from "./touchScroll";
import { Flag } from "./ui";

const plain = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

/** A searchable nationality list: type to filter, or jump by letter. */
export function NationPicker({
  value,
  onChange,
  labelledBy,
}: {
  value: string;
  onChange: (nation: string) => void;
  labelledBy: string;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const shown = useMemo(() => {
    const k = plain(q.trim());
    return k ? NATIONS.filter((n) => plain(n.name).includes(k)) : NATIONS;
  }, [q]);
  const letters = useMemo(() => [...new Set(NATIONS.map((n) => n.name[0] ?? ""))], []);
  const firstOf = useMemo(() => {
    const m = new Map<string, string>();
    for (const n of shown) {
      const l = n.name[0] ?? "";
      if (!m.has(l)) m.set(l, n.name);
    }
    return m;
  }, [shown]);
  const ownList = useCallback((el: HTMLDivElement | null) => {
    list.current = el;
    return ownTouchScroll(el);
  }, []);
  const jump = (l: string) => {
    const el = list.current;
    const target = el?.querySelector<HTMLElement>(`[data-letter="${l}"]`);
    if (!el || !target) return;
    // Scroll only the list: scrollIntoView can also move the dialog or the page on phones.
    const top =
      target.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop - 4;
    el.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setQ("");
      }}
    >
      <DialogTrigger asChild>
        <button
          type="button"
          aria-labelledby={labelledBy}
          data-testid="nation-trigger"
          className="grid min-h-12 w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5 rounded-xl border border-input bg-muted/60 px-3 text-left text-base"
        >
          <Flag nation={value} />
          <span className="truncate">{value}</span>
          <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
        </button>
      </DialogTrigger>
      <DialogContent
        onOpenAutoFocus={quietOpen}
        className="flex h-[min(88dvh,44rem)] max-w-md flex-col gap-0 overflow-hidden border-border bg-background p-0"
      >
        <DialogHeader className="px-4 pt-4 pb-2 text-left">
          <DialogTitle className="font-display text-xl uppercase tracking-wide">
            Nationality
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {NATIONS.length} nations. Type to search, or jump to a letter.
          </DialogDescription>
        </DialogHeader>
        <div className="px-4">
          <label className="relative block">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search nations"
              aria-label="Search nations"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              className="h-11 w-full rounded-xl border border-input bg-muted/60 pr-3 pl-9 text-base outline-hidden placeholder:text-muted-foreground/60 focus-visible:border-primary"
            />
          </label>
        </div>
        {!q.trim() && (
          <div
            ref={ownTouchScroll}
            className="flex gap-1 overflow-x-auto overscroll-x-contain px-4 pt-2 pb-1 [scrollbar-width:none]"
            aria-label="Jump to a letter"
          >
            {letters.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => jump(l)}
                aria-label={`Jump to ${l}`}
                className="min-h-8 min-w-8 shrink-0 rounded-lg border border-border bg-background font-display text-sm font-bold text-muted-foreground active:border-primary active:text-primary"
              >
                {l}
              </button>
            ))}
          </div>
        )}
        <div
          ref={ownList}
          role="listbox"
          aria-label="Nations"
          className="mt-1 min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain px-2 pb-3 [-webkit-overflow-scrolling:touch]"
        >
          {shown.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">
              No nation by that name. Check the spelling, or the atlas.
            </p>
          )}
          {shown.map((n) => {
            const l = n.name[0] ?? "";
            const head = firstOf.get(l) === n.name;
            return (
              <div key={n.name} {...(head ? { "data-letter": l } : {})} className="scroll-mt-1">
                {head && !q.trim() && (
                  <div className="label-caps sticky top-0 z-10 bg-background px-3 py-1.5">{l}</div>
                )}
                <button
                  type="button"
                  role="option"
                  aria-selected={n.name === value}
                  onClick={() => {
                    onChange(n.name);
                    setOpen(false);
                    setQ("");
                  }}
                  className={cn(
                    "grid min-h-11 w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg px-3 text-left text-base",
                    n.name === value ? "bg-selected text-primary" : "active:bg-muted",
                  )}
                >
                  <Flag nation={n.name} />
                  <span className="truncate">{n.name}</span>
                  {n.name === value && <Check className="size-4" aria-hidden />}
                </button>
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
