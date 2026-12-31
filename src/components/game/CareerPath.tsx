import { Trophy } from "lucide-react";
import { CLUBS } from "@/game/clubs";
import type { PathRow } from "@/game/hall";
import { Crest } from "./ui";

const NAMES = new Map(CLUBS.map((c) => [c.id, c.name]));

/** The road, season by season: club, months, league, age, games, goals and anything won. */
export function CareerPath({ rows, gk }: { rows: PathRow[]; gk: boolean }) {
  if (!rows.length) return null;
  return (
    <ol className="divide-y divide-border" data-testid="career-path">
      {rows.map((r) => (
        <li
          key={r.key}
          data-testid="path-row"
          className="grid grid-cols-[2.6rem_auto_minmax(0,1fr)_auto] items-center gap-2 py-2"
        >
          <span className="text-xs tabular-nums text-muted-foreground">{r.season.slice(2)}</span>
          <Crest clubId={r.clubId} size={24} />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">
              {NAMES.get(r.clubId) ?? "A club since gone"}
              {r.loan ? " (loan)" : ""}
            </span>
            <span className="block truncate text-xs text-muted-foreground">
              {r.months ? <span className="font-semibold text-primary">{r.months} · </span> : null}
              Age {r.age}
              {r.league ? ` · ${r.league}` : ""}
            </span>
            {r.trophies.length > 0 && (
              <span className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-primary">
                <Trophy className="size-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{r.trophies.join(", ")}</span>
              </span>
            )}
          </span>
          <span className="text-right text-xs tabular-nums">
            <span className="block font-semibold">{r.apps} games</span>
            <span className="block text-muted-foreground">
              {gk ? `${r.cs ?? 0} clean sheets` : `${r.goals} goal${r.goals === 1 ? "" : "s"}`}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}
