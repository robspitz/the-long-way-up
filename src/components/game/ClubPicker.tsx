import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CLUBS, type Club, type League } from "@/game/clubs";
import { getLeague } from "@/game/core";
import { ownTouchScroll, quietOpen } from "./touchScroll";
import { Crest } from "./ui";

const plain = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

type ClubOption = { club: Club; league: League };
const OPTIONS: ClubOption[] = CLUBS.map((club) => ({
  club,
  league: getLeague(club.league),
})).sort((a, b) => a.club.name.localeCompare(b.club.name));

/** Every playable club, with a search that also understands leagues and countries. */
export function ClubPicker({ onPick }: { onPick: (clubId: string) => void }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const needle = plain(q.trim());
    if (!needle) return OPTIONS;
    return OPTIONS.filter(({ club, league }) =>
      plain(`${club.name} ${league.name} ${league.countryName}`).includes(needle),
    );
  }, [q]);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQ("");
      }}
    >
      <DialogTrigger asChild>
        <button
          type="button"
          data-testid="club-start-trigger"
          aria-haspopup="dialog"
          className="inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-primary/45 bg-primary/10 px-5 font-display text-lg font-bold uppercase tracking-wider text-primary transition duration-200 hover:bg-primary/15 active:scale-[0.98]"
        >
          Start at your club
        </button>
      </DialogTrigger>
      <DialogContent
        onOpenAutoFocus={quietOpen}
        className="flex h-[min(88dvh,44rem)] w-[calc(100%_-_2rem)] max-w-md flex-col gap-0 overflow-hidden border-border bg-background p-0"
      >
        <DialogHeader className="px-4 pt-4 pb-2 text-left">
          <DialogTitle className="font-display text-xl uppercase tracking-wide">
            Start at your club
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {CLUBS.length} clubs. Start at sixteen, wherever you choose.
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
              placeholder="Club, league or country"
              aria-label="Search clubs"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              className="h-11 w-full rounded-xl border border-input bg-muted/60 pr-3 pl-9 text-base outline-hidden placeholder:text-muted-foreground/60 focus-visible:border-primary"
            />
          </label>
          <p className="px-1 pt-2 text-xs text-muted-foreground" aria-live="polite">
            {shown.length === OPTIONS.length
              ? `${OPTIONS.length} clubs`
              : `${shown.length} of ${OPTIONS.length} clubs`}
          </p>
        </div>
        <div
          ref={ownTouchScroll}
          role="listbox"
          aria-label="Clubs"
          className="mt-1 min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-2 pb-3 [-webkit-overflow-scrolling:touch]"
        >
          {shown.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">
              No club by that name. Try the league or the country instead.
            </p>
          )}
          {open && shown.map(({ club, league }) => (
            <button
              key={club.id}
              type="button"
              role="option"
              aria-selected={false}
              aria-label={`${club.name}, ${league.name}, ${league.countryName}`}
              onClick={() => {
                setOpen(false);
                setQ("");
                onPick(club.id);
              }}
              className="grid min-h-14 w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-lg px-3 py-2 text-left active:bg-muted"
            >
              <Crest clubId={club.id} size={30} />
              <span className="min-w-0">
                <span className="block truncate font-semibold">{club.name}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {league.name} · {league.countryName}
                </span>
              </span>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
