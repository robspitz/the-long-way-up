import { createContext, useContext, useState } from "react";
import { ArrowLeft, Download, Repeat, RotateCw, Scissors, Share2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { BADGES } from "@/game/badges";
import { getClub, initials } from "@/game/core";
import { album, HONOURS, packet, type Sticker } from "@/game/stickers";
import type { BackPage, Game } from "@/game/types";
import { downloadBlob } from "./legacyImage";
import { kitOf, light, renderAlbumImage, renderBackPageImage } from "./scrapImage";
import { FitWords } from "./fit";
import { Btn, Flag, StickyBar } from "./ui";
import { cn } from "@/lib/utils";

import { JournalView } from "./Keepsakes";
export type BookTab = "stickers" | "pages" | "journal";
/** Opens the scrapbook from anywhere in the game. */
export const BookContext = createContext<(tab: BookTab) => void>(() => undefined);
export const useBook = () => useContext(BookContext);

const slugOf = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "career";

async function saveImage(make: () => Promise<Blob>, file: string, share: boolean) {
  try {
    const blob = await make();
    if (share) {
      const f = new File([blob], file, { type: "image/png" });
      if (typeof navigator.canShare === "function" && navigator.canShare({ files: [f] })) {
        try {
          await navigator.share({ files: [f], title: "The Long Way Up" });
          return;
        } catch (err) {
          if ((err as DOMException).name === "AbortError") return;
        }
      }
    }
    downloadBlob(blob, file);
  } catch {
    toast.error("The picture wouldn't develop. Try again.");
  }
}

function Badge({ clubId }: { clubId: string }) {
  const src = BADGES[clubId];
  const [failed, setFailed] = useState(false);
  const club = getClub(clubId);
  if (!src || failed)
    return (
      <span
        className="grid size-full place-items-center rounded-full font-display text-[9cqw] font-extrabold text-white"
        style={{ background: club.c1, textShadow: "0 1px 2px rgba(0,0,0,.6)" }}
      >
        {initials(club.name)}
      </span>
    );
  return (
    <img
      src={`${src}/small`}
      alt=""
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="size-full object-contain drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]"
    />
  );
}

/** Head and shoulders in the club's shirt. Nobody's sticker ever looked like them anyway. */
function Bust({
  c1,
  c2,
  grey = false,
  shirt = 0,
}: {
  c1: string;
  c2: string;
  grey?: boolean;
  shirt?: number;
}) {
  return (
    <svg viewBox="0 0 100 100" className="size-full" aria-hidden="true">
      <path
        d="M8 100 Q10 66 36 62 L64 62 Q90 66 92 100 Z"
        fill={grey ? "#4a463d" : c1}
        stroke="#101614"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M38 62 L50 76 L62 62 Z" fill={grey ? "#8c8778" : c2} />
      <rect x="43" y="50" width="14" height="15" fill="#1c2622" />
      <ellipse cx="50" cy="36" rx="17" ry="20" fill="#1c2622" />
      {shirt > 0 && !grey && (
        <text
          x="50"
          y="97"
          textAnchor="middle"
          fontSize="20"
          fontWeight="800"
          fontFamily="Barlow Condensed, Arial Narrow, sans-serif"
          fill={light(c1) ? "#101614" : "#ffffff"}
          data-testid="shirt-no"
        >
          {shirt}
        </text>
      )}
    </svg>
  );
}

/** The front of a sticker that is stuck in. */
function Front({ st, name, nation }: { st: Sticker; name: string; nation: string }) {
  const [c1, c2] = kitOf(st);
  const shiny = st.gold ? "foil-gold" : st.foil ? "foil" : "";
  return (
    <div
      className={cn(
        "@container size-full rounded-[6%] p-[4.5%] shadow-[0_4px_10px_rgba(0,0,0,0.45)]",
        shiny || "bg-white",
      )}
    >
      <div className="relative h-full overflow-hidden rounded-[4%] bg-linear-to-br from-[#f4f1e6] to-[#cfd3c6]">
        <div
          className="absolute inset-0 opacity-90"
          style={{ background: c1, clipPath: "polygon(0 0, 62% 0, 0 50%)" }}
        />
        <div
          className="absolute inset-0 opacity-55"
          style={{ background: c2, clipPath: "polygon(100% 16%, 100% 62%, 40% 72%)" }}
        />
        <div className="absolute inset-x-[7%] bottom-[28%] aspect-square">
          <Bust c1={c1} c2={c2} shirt={st.shirt} />
        </div>
        {shiny && (
          <div
            className={cn(
              shiny,
              "pointer-events-none absolute inset-x-0 top-0 h-[72%] mix-blend-screen",
              st.gold ? "opacity-45" : "opacity-35",
            )}
          />
        )}
        <div className="absolute top-[3%] left-[4%] rounded-[3cqw] bg-[#101614]/85 px-[4cqw] font-display text-[9cqw] leading-[1.35] font-extrabold text-white">
          {st.no}
        </div>
        <div className="absolute top-[3%] right-[4%] grid size-[25cqw] place-items-center">
          {st.kind === "club" ? <Badge clubId={st.clubId} /> : <Flag nation={nation} size={26} />}
        </div>
        {st.rating !== null && (
          <div
            className="absolute right-[5%] bottom-[23%] z-10 grid size-[21cqw] place-items-center rounded-full border-2 border-[#101614] bg-[#f2b632] font-display text-[8.5cqw] font-extrabold text-[#101614]"
            title="Season rating"
          >
            {st.rating.toFixed(1)}
          </div>
        )}
        <div
          className="absolute inset-x-0 bottom-0 min-h-[28%] border-t-[3px] bg-[#101614] px-[5%] pt-[2%] pb-[1%]"
          style={{ borderColor: st.gold ? "#f2b632" : c1 }}
        >
          <div className="truncate font-display text-[10.5cqw] leading-tight font-extrabold text-white uppercase">
            {name}
          </div>
          <div className="truncate text-[6.6cqw] leading-tight text-[#c9d2c7]">{st.line}</div>
          <div className="truncate font-display text-[7.5cqw] leading-tight font-bold text-[#f2b632] uppercase">
            {st.season}
            {st.loan ? " · loan" : ""}
          </div>
        </div>
      </div>
    </div>
  );
}

/** A gap in the album: the outline of whoever is meant to be there. */
function Gap({ st }: { st: Sticker }) {
  return (
    <div className="@container relative size-full overflow-hidden rounded-[6%] border-2 border-dashed border-foreground/40 bg-background/40">
      <div className="absolute inset-x-[10%] bottom-[16%] aspect-square opacity-45">
        <Bust c1="#000" c2="#000" grey />
      </div>
      <div className="absolute top-[4%] left-[6%] font-display text-[17cqw] leading-none font-extrabold text-foreground/70">
        {st.no}
      </div>
      <div className="absolute inset-x-0 bottom-[3%] text-center">
        <div className="font-display text-[13cqw] leading-none font-bold tracking-wider text-primary">
          {st.kind === "next" ? "SOON" : "NEED"}
        </div>
        <div className="truncate px-1 text-[7cqw] leading-tight text-foreground/80">
          {st.kind === "club" ? "The one nobody has" : st.line}
        </div>
      </div>
    </div>
  );
}

/** The back: the season in numbers, or how to get hold of one that is missing. */
function Back({ st }: { st: Sticker }) {
  return (
    <div className="@container min-h-full w-full rounded-[6%] bg-[#efe7d3] p-[6%] text-[#16130f] shadow-[0_4px_10px_rgba(0,0,0,0.45)]">
      <div className="flex items-baseline justify-between gap-1 border-b-2 border-[#16130f] pb-[2%] font-display text-[9cqw] leading-none font-extrabold uppercase">
        <span>No. {st.no}</span>
        <span className="truncate text-[7cqw]">{st.kind === "club" ? st.season : st.line}</span>
      </div>
      {st.got ? (
        <dl className="mt-[4%] space-y-[2.5%]">
          {st.back.map((r) => (
            <div key={r.k} className="flex flex-wrap justify-between gap-x-[4%] text-[7cqw] leading-tight">
              <dt className="font-bold tracking-wide uppercase opacity-70">{r.k}</dt>
              <dd className="ml-auto text-right font-semibold text-balance">{r.v}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-[6%] text-[8cqw] leading-snug font-semibold">
          <span className="block font-display text-[9cqw] font-extrabold uppercase">
            How to get it
          </span>
          {st.hint}
        </p>
      )}
    </div>
  );
}

/** One sticker. Tap it and it turns over. */
export function StickerCard({ st, name, nation }: { st: Sticker; name: string; nation: string }) {
  const [turned, setTurned] = useState(false);
  return (
    <div
      className="relative"
      data-testid="sticker"
      data-got={st.got}
      data-foil={st.foil}
      data-gold={st.gold}
    >
      <button
        type="button"
        aria-pressed={turned}
        aria-label={`Sticker ${st.no}, ${st.got ? `${st.season}, ${st.line}` : "missing"}. Turn it over.`}
        onClick={() => setTurned((v) => !v)}
        className="block aspect-[5/7] w-full rounded-[6%] text-left perspective-[700px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <div
          className={cn(
            "relative size-full transition-transform duration-500 transform-3d",
            turned && "rotate-y-180",
          )}
        >
          <div className="absolute inset-0 backface-hidden">
            {st.got ? <Front st={st} name={name} nation={nation} /> : <Gap st={st} />}
          </div>
          <div
            className="absolute inset-0 rotate-y-180 backface-hidden"
            data-testid="sticker-back"
            aria-hidden={!turned}
          >
            <Back st={st} />
          </div>
        </div>
      </button>
      {st.dupes > 0 && (
        <div
          className="pointer-events-none absolute -right-1 -bottom-2 rounded-md bg-[#101614] px-1.5 py-0.5 font-display text-[0.65rem] font-bold tracking-wide text-[#f2b632] shadow"
          data-testid="dupes"
        >
          +{st.dupes} swaps
        </div>
      )}
    </div>
  );
}

/** A newspaper back page, as it came through the letterbox. */
export function BackPageView({ page, compact = false }: { page: BackPage; compact?: boolean }) {
  const club = getClub(page.clubId);
  return (
    <article
      data-testid="back-page"
      className="rounded-md bg-[#efe7d3] p-4 font-serif text-[#16130f] shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
    >
      <div className="text-center text-2xl leading-tight font-black">{page.paper}</div>
      <div className="mt-1 flex flex-wrap justify-between gap-x-2 border-y-2 border-[#16130f] py-0.5 font-sans text-[0.62rem] font-bold tracking-wider uppercase">
        <span>{page.date}</span>
        <span>Sport · Back page</span>
      </div>
      <FitWords
        as="h2"
        testId="headline"
        text={page.head}
        className={`mt-2 font-display leading-[0.88] font-extrabold text-balance text-[#16130f] uppercase ${compact ? "text-4xl" : "text-[3.4rem]"}`}
      />
      {!compact && (
        <>
          <div className="halftone relative mt-3 aspect-[16/9] overflow-hidden">
            <div className="absolute inset-x-[28%] -bottom-[18%] aspect-square mix-blend-multiply">
              <Bust c1={club.c1} c2={club.c2} grey />
            </div>
            <div className="absolute top-2 left-2 size-12 grayscale">
              <Badge clubId={page.clubId} />
            </div>
            {page.score && (
              <div className="absolute right-0 bottom-2 bg-[#16130f] px-2.5 py-1 font-display text-lg font-extrabold text-[#efe7d3] uppercase">
                {page.score}
              </div>
            )}
          </div>
          <p className="mt-1 text-[0.72rem] leading-snug italic">{page.caption}</p>
          <div className="mt-2 columns-[8.5rem] gap-4 text-[0.8rem] leading-snug">
            {page.paras.map((t) => (
              <p key={t} className="mb-2">
                {t}
              </p>
            ))}
          </div>
          <div className="mt-1 border-t-2 border-[#16130f] pt-1.5 font-sans text-[0.68rem] font-bold tracking-wide uppercase">
            {page.inside.map((l) => (
              <div key={l}>Inside: {l}</div>
            ))}
          </div>
        </>
      )}
    </article>
  );
}

/**
 * A cutting that has gone into the scrapbook: the headline on a slip of newsprint, not a whole
 * newspaper. The season gets one newspaper, in the report; everything else is kept here.
 */
export function FreshPage({ g, id }: { g: Game; id: string }) {
  const open = useBook();
  const page = g.pages.find((p) => p.id === id);
  if (!page) return null;
  return (
    <button
      type="button"
      onClick={() => open("pages")}
      data-testid="fresh-page"
      aria-label={`Cutting for the scrapbook: ${page.head}. Open the scrapbook`}
      className="screen-in grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-md bg-[#efe7d3] px-3 py-2.5 text-left font-serif text-[#16130f] shadow-[0_4px_12px_rgba(0,0,0,0.35)]"
    >
      <Scissors className="size-5 shrink-0 text-[#5b554a]" />
      <span className="min-w-0">
        <span className="block font-sans text-[0.62rem] font-bold tracking-widest text-[#5b554a] uppercase">
          Cutting for the scrapbook · {page.paper}
        </span>
        <span
          data-testid="cutting-head"
          className="block font-display text-xl leading-tight font-extrabold text-balance uppercase"
        >
          {page.head}
        </span>
        <span className="mt-0.5 block text-[0.8rem] leading-snug text-[#3d382f]">
          {g.people.family.parent.replace(/^y/, "Y")} has cut it out. Tap to open the scrapbook.
        </span>
      </span>
    </button>
  );
}

/** Packets already torn open, so going back to the report does not seal them again. */
const torn = new Set<string>();

/** The packet a season earns, on the season report: tear it open and see who is inside. */
export function SeasonSticker({ g }: { g: Game }) {
  const open = useBook();
  const a = album(g);
  const inside = packet(g);
  const st = inside.find((s) => s.kind === "club");
  const key = `${g.seed}:${g.player.name}:${g.history.length}`;
  const [state, setState] = useState<"sealed" | "tearing" | "open">(
    torn.has(key) ? "open" : "sealed",
  );
  if (!st) return null;
  const season = st.season;
  const best = inside.find((s) => s.gold && s.got) ?? inside.find((s) => s.foil && s.got);
  const tear = () => {
    torn.add(key);
    setState("tearing");
    window.setTimeout(() => setState("open"), 820);
  };
  if (state !== "open")
    return (
      <div className="text-center" data-testid="packet" data-state={state}>
        <div className="label-caps text-primary">This season&apos;s packet</div>
        <button
          type="button"
          onClick={tear}
          disabled={state === "tearing"}
          aria-label={`Open the ${season} sticker packet`}
          className="relative mx-auto mt-3 block h-[13em] w-[9em] text-base focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <span className={cn("absolute inset-0 block", state === "sealed" && "pack-wobble")}>
            <span
              className={cn(
                "foil absolute inset-x-0 top-0 block h-[14%] rounded-t-md border-b-2 border-dashed border-[#101614]/50",
                state === "tearing" && "pack-top",
              )}
            />
            <span
              className={cn(
                "absolute inset-x-0 top-[14%] bottom-0 grid place-items-center overflow-hidden rounded-b-md bg-linear-to-br from-[#1f6b45] via-[#134a30] to-[#0b2a1c] shadow-[0_10px_24px_rgba(0,0,0,0.5)]",
                state === "tearing" && "pack-body",
              )}
            >
              <span className="foil absolute inset-x-0 top-[26%] grid min-h-[46%] place-items-center px-2 py-1 text-center font-display leading-none font-extrabold text-[#101614] uppercase">
                <span>
                  <span className="block text-lg">The Long Way Up</span>
                  <span className="mt-1 block text-sm">Stickers · {season}</span>
                </span>
              </span>
              <span className="absolute bottom-2 font-display text-xs font-bold tracking-wider text-[#f2b632] uppercase">
                {inside.length} inside
              </span>
            </span>
          </span>
        </button>
        <div className="mt-3">
          <Btn onClick={tear} disabled={state === "tearing"}>
            <Sparkles className="size-5" /> Tear it open
          </Btn>
        </div>
      </div>
    );
  return (
    <div data-testid="season-sticker">
      <div className="label-caps text-center text-primary">
        {best?.gold
          ? "In the packet: the gold one"
          : best
            ? "In the packet: a shiny"
            : st.got
              ? "In the packet"
              : "In the packet: not the one you needed"}
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-3">
        {inside.map((s, i) => (
          <div
            key={s.no}
            className="sticker-deal relative w-[8.5rem]"
            style={{ animationDelay: `${i * 220}ms` }}
          >
            <StickerCard st={{ ...s, dupes: 0 }} name={g.player.name} nation={g.player.nation} />
            {s.got && (
              <div
                className="shine-sweep pointer-events-none absolute inset-0 rounded-[6%]"
                style={{ animationDelay: `${520 + i * 220}ms` }}
              />
            )}
          </div>
        ))}
      </div>
      <p className="mt-3 text-center text-sm leading-relaxed">
        {best?.gold
          ? `No. ${best.no}, the gold one. Nobody at school has ever seen it. Put it down carefully.`
          : !st.got
            ? `No. ${st.no} was not in the packet, or any packet in the shop. ${a.holder} has it.`
            : st.foil
              ? `No. ${st.no} is a shiny, on account of the silverware. Do not swap it.`
              : st.dupes > 1
                ? `No. ${st.no}. You opened one packet and got ${st.dupes + 1} of them.`
                : `No. ${st.no}, straight in the album. It looks nothing like you.`}{" "}
        Tap a sticker to turn it over.
      </p>
      <div className="mt-1 text-center">
        <button
          type="button"
          onClick={() => open("stickers")}
          className="text-sm font-semibold text-primary underline underline-offset-4"
        >
          Open the album · {a.pct}% complete
        </button>
      </div>
    </div>
  );
}

/** How full the album ended up, on the legacy screen. */
export function AlbumLine({ g }: { g: Game }) {
  const open = useBook();
  const a = album(g);
  return (
    <div
      className="panel grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4"
      data-testid="legacy-album"
    >
      <div className="min-w-0">
        <div className="label-caps">Sticker album</div>
        <div className="font-display text-xl font-bold">
          {a.pct}% complete · got {a.got} of {a.total}
        </div>
        <button
          type="button"
          onClick={() => open("stickers")}
          className="text-sm font-semibold text-primary underline underline-offset-4"
        >
          Open the album
        </button>
      </div>
      <div className="font-display text-4xl leading-none font-extrabold text-primary tabular-nums">
        {a.pct}%
      </div>
    </div>
  );
}

/** The album, a page a country, with what is still missing and how to get it. */
function AlbumPages({ g, onSwap }: { g: Game; onSwap: () => void }) {
  const a = album(g);
  const home = a.pages.findIndex((p) => p.stickers.some((s) => s.kind === "next"));
  const [at, setAt] = useState(home >= 0 ? home : 0);
  const page = a.pages[Math.min(at, a.pages.length - 1)];
  const missing = a.stickers.find((s) => s.kind === "club" && !s.got);
  if (!page) return null;
  const gaps = page.stickers.filter((s) => !s.got);
  return (
    <>
      <div className="rounded-xl border border-border bg-card/70 p-3" data-testid="album-progress">
        <div className="flex items-baseline justify-between gap-2">
          <div className="font-display text-3xl leading-none font-extrabold text-primary tabular-nums">
            {a.pct}%
          </div>
          <div className="font-display text-base font-bold tracking-wide uppercase">
            Got {a.got} of {a.total} · Need {a.need}
          </div>
        </div>
        <div
          className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-label="Album complete"
          aria-valuenow={a.pct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="h-full rounded-full bg-primary" style={{ width: `${a.pct}%` }} />
        </div>
      </div>
      <div
        className="mt-3 rounded-xl border border-primary/50 bg-card/70 p-3"
        data-testid="swaps-pile"
      >
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="min-w-0">
            <div className="label-caps flex items-center gap-1.5 text-primary">
              <Repeat className="size-3.5" /> Swaps pile
            </div>
            <p className="mt-0.5 text-sm leading-snug">
              {missing
                ? `${a.holder} has No. ${missing.no} and wants ${a.price} of your spares.${a.canSwap ? "" : ` You have ${a.swaps}: the next packets will bring more.`}`
                : a.swapped
                  ? "Swap done. The rest are in a shoebox, in case."
                  : "Nothing to swap for yet. The spares are piling up anyway."}
            </p>
          </div>
          <div className="text-center">
            <div className="font-display text-3xl leading-none font-extrabold tabular-nums">
              {a.swaps}
            </div>
            <div className="label-caps">spares</div>
          </div>
        </div>
        {a.canSwap && (
          <div className="mt-2.5" data-testid="swap">
            <Btn onClick={onSwap}>
              <Repeat className="size-5" /> Swap {a.price} with {a.holder} for No. {missing?.no}
            </Btn>
          </div>
        )}
      </div>
      <div
        className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1"
        role="tablist"
        aria-label="Album pages"
      >
        {a.pages.map((p, i) => (
          <button
            key={p.name}
            type="button"
            role="tab"
            aria-selected={i === at}
            onClick={() => setAt(i)}
            data-testid="album-page-tab"
            className={cn(
              "min-h-11 shrink-0 rounded-lg border px-3 text-left font-display leading-tight font-bold tracking-wide uppercase",
              i === at
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card/70 text-foreground",
            )}
          >
            <span className="block text-base">{p.name}</span>
            <span className="block text-xs opacity-80">
              {p.got}/{p.total} · {p.pct}%
            </span>
          </button>
        ))}
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-2" data-testid="album-page">
        <h2 className="font-display text-xl font-extrabold tracking-wide uppercase">
          {page.name === HONOURS ? "Honours and shinies" : page.name}
        </h2>
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <RotateCw className="size-3.5" /> Tap to turn over
        </span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
        {page.stickers.map((st) => (
          <StickerCard key={st.no} st={st} name={g.player.name} nation={g.player.nation} />
        ))}
      </div>
      {gaps.length > 0 && (
        <div className="mt-5" data-testid="album-hints">
          <div className="label-caps mb-1.5">Still to find on this page</div>
          <ul className="space-y-1.5 text-sm leading-snug">
            {gaps.map((s) => (
              <li
                key={s.no}
                className="grid grid-cols-[3rem_minmax(0,1fr)] gap-2 rounded-lg border border-border bg-card/70 p-2.5"
              >
                <span className="font-display text-lg leading-none font-extrabold text-primary">
                  {s.no}
                </span>
                <span>{s.hint}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

export function ScrapbookScreen({
  g,
  tab,
  onTab,
  onBack,
  onSwap,
}: {
  g: Game;
  tab: BookTab;
  onTab: (t: BookTab) => void;
  onBack: () => void;
  onSwap: () => void;
}) {
  const a = album(g);
  const pages = [...g.pages].reverse();
  const slug = slugOf(g.player.name);
  return (
    <div data-testid="scrapbook">
      <div className="label-caps text-primary">Career scrapbook</div>
      <FitWords as="h1" text={g.player.name} className="text-3xl font-extrabold" />
      <div className="mt-3 cells-3 [--cells-gap:0.375rem]" role="tablist">
        {(
          [
            ["journal", "Journal"],
            ["stickers", `Stickers ${a.pct}%`],
            ["pages", `Pages ${g.pages.length}`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => onTab(id)}
            className={`min-h-11 rounded-lg border px-1.5 py-1 whitespace-nowrap font-display text-sm font-bold tracking-wide uppercase ${tab === id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card/70 text-foreground"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "journal" ? (
        <JournalView g={g} />
      ) : tab === "stickers" ? (
        <section className="mt-4" data-testid="album">
          <AlbumPages g={g} onSwap={onSwap} />
          <ul className="mt-5 space-y-2 text-sm leading-relaxed" data-testid="album-lines">
            {a.lines.map((l) => (
              <li key={l} className="rounded-lg border border-border bg-card/70 p-3">
                {l}
              </li>
            ))}
          </ul>
          <div className="mt-3 cells-2">
            <Btn
              variant="ghost"
              className="px-2 text-base"
              onClick={() =>
                void saveImage(() => renderAlbumImage(g), `${slug}-sticker-album.png`, false)
              }
            >
              <Download className="size-4" /> Image
            </Btn>
            <Btn
              variant="ghost"
              className="px-2 text-base"
              onClick={() =>
                void saveImage(() => renderAlbumImage(g), `${slug}-sticker-album.png`, true)
              }
            >
              <Share2 className="size-4" /> Share
            </Btn>
          </div>
        </section>
      ) : (
        <section className="mt-4 space-y-6" data-testid="cuttings">
          {pages.length === 0 && (
            <p className="rounded-lg border border-border bg-card/70 p-4 text-sm leading-relaxed">
              Nothing yet. The back page is kept for promotions, titles, relegations, finals,
              derbies and last-day deciders. {g.people.family.parent.replace(/^y/, "Y")} has the
              scissors ready.
            </p>
          )}
          {pages.map((p) => (
            <div key={p.id}>
              <BackPageView page={p} />
              <div className="mt-2 cells-2">
                <Btn
                  variant="ghost"
                  className="px-2 text-base"
                  onClick={() =>
                    void saveImage(
                      () => renderBackPageImage(p, g.player.name),
                      `${slug}-${slugOf(p.head)}.png`,
                      false,
                    )
                  }
                >
                  <Download className="size-4" /> Image
                </Btn>
                <Btn
                  variant="ghost"
                  className="px-2 text-base"
                  onClick={() =>
                    void saveImage(
                      () => renderBackPageImage(p, g.player.name),
                      `${slug}-${slugOf(p.head)}.png`,
                      true,
                    )
                  }
                >
                  <Share2 className="size-4" /> Share
                </Btn>
              </div>
            </div>
          ))}
        </section>
      )}
      <StickyBar>
        <Btn onClick={onBack} className="w-full">
          <ArrowLeft className="size-5" /> Back to the career
        </Btn>
      </StickyBar>
    </div>
  );
}
