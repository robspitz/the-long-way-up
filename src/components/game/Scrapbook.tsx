import { createContext, useContext, useState } from "react";
import { ArrowLeft, Download, Repeat, Share2 } from "lucide-react";
import { toast } from "sonner";
import { BADGES } from "@/game/badges";
import { getClub, initials } from "@/game/core";
import { album, type Sticker } from "@/game/stickers";
import type { BackPage, Game } from "@/game/types";
import { downloadBlob } from "./legacyImage";
import { kitOf, renderAlbumImage, renderBackPageImage } from "./scrapImage";
import { Btn, Flag, StickyBar } from "./ui";

export type BookTab = "stickers" | "pages";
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
function Bust({ c1, c2, grey = false }: { c1: string; c2: string; grey?: boolean }) {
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
    </svg>
  );
}

export function StickerCard({ st, name, nation }: { st: Sticker; name: string; nation: string }) {
  if (!st.got)
    return (
      <div
        data-testid="sticker"
        data-got="false"
        className="@container grid aspect-[5/7] place-items-center rounded-[6%] border-2 border-dashed border-foreground/40 text-center"
      >
        <div>
          <div className="font-display text-[30cqw] leading-none font-extrabold text-foreground/50">
            {st.no}
          </div>
          <div className="font-display text-[13cqw] font-bold tracking-wider text-primary">
            {st.kind === "next" ? "SOON" : "NEED"}
          </div>
          <div className="px-1 text-[7.5cqw] leading-tight text-muted-foreground">
            {st.kind === "next" ? st.line : "The one nobody has"}
          </div>
        </div>
      </div>
    );
  const [c1, c2] = kitOf(st);
  return (
    <div className="relative" data-testid="sticker" data-got="true" data-foil={st.foil}>
      <div
        className={`@container aspect-[5/7] rounded-[6%] p-[4.5%] shadow-[0_4px_10px_rgba(0,0,0,0.45)] ${st.foil ? "foil" : "bg-white"}`}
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
            <Bust c1={c1} c2={c2} />
          </div>
          {st.foil && (
            <div className="foil pointer-events-none absolute inset-x-0 top-0 h-[72%] opacity-35 mix-blend-screen" />
          )}
          <div className="absolute top-[3%] left-[4%] rounded-[3cqw] bg-[#101614]/85 px-[4cqw] font-display text-[9cqw] leading-[1.35] font-extrabold text-white">
            {st.no}
          </div>
          <div className="absolute top-[3%] right-[4%] grid size-[25cqw] place-items-center">
            {st.kind === "intl" ? <Flag nation={nation} size={26} /> : <Badge clubId={st.clubId} />}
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
            className="absolute inset-x-0 bottom-0 h-[28%] border-t-[3px] bg-[#101614] px-[5%] pt-[2%]"
            style={{ borderColor: c1 }}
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
      {st.dupes > 0 && (
        <div
          className="absolute -right-1 -bottom-2 rounded-md bg-[#101614] px-1.5 py-0.5 font-display text-[0.65rem] font-bold tracking-wide text-[#f2b632] shadow"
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
      <div className="mt-1 flex justify-between gap-2 border-y-2 border-[#16130f] py-0.5 font-sans text-[0.62rem] font-bold tracking-wider uppercase">
        <span>{page.date}</span>
        <span>Sport · Back page</span>
      </div>
      <h2
        data-testid="headline"
        className={`mt-2 font-display leading-[0.88] font-extrabold text-balance text-[#16130f] uppercase ${compact ? "text-4xl" : "text-[3.4rem]"}`}
      >
        {page.head}
      </h2>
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
          <div className="mt-2 columns-2 gap-4 text-[0.8rem] leading-snug">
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

/** A page fresh off the press, with the way into the scrapbook. */
export function FreshPage({ g, id }: { g: Game; id: string }) {
  const open = useBook();
  const page = g.pages.find((p) => p.id === id);
  if (!page) return null;
  return (
    <div className="screen-in" data-testid="fresh-page">
      <div className="label-caps mb-1.5 text-primary">Tomorrow&apos;s back page</div>
      <BackPageView page={page} />
      <button
        type="button"
        onClick={() => open("pages")}
        className="mt-2 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
      >
        {g.people.family.parent.replace(/^y/, "Y")} has cut it out. Open the scrapbook
      </button>
    </div>
  );
}

/** The sticker a season earns, shown on the season report. */
export function SeasonSticker({ g }: { g: Game }) {
  const open = useBook();
  const a = album(g);
  const st = [...a.stickers].reverse().find((s) => s.kind === "club");
  if (!st) return null;
  return (
    <div
      className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-4"
      data-testid="season-sticker"
    >
      <StickerCard st={{ ...st, dupes: 0 }} name={g.player.name} nation={g.player.nation} />
      <div className="min-w-0">
        <div className="label-caps text-primary">
          {st.got ? (st.foil ? "New sticker: a shiny" : "New sticker") : "Sticker: need"}
        </div>
        <p className="mt-1 text-sm leading-relaxed">
          {st.got
            ? st.foil
              ? `No. ${st.no} is a shiny, on account of the silverware. Do not swap it.`
              : st.dupes > 1
                ? `No. ${st.no}. You opened one packet and got ${st.dupes + 1} of them.`
                : `No. ${st.no}, straight in the album. It looks nothing like you.`
            : `No. ${st.no} was not in any packet in the shop. Somebody at school has it.`}
        </p>
        <button
          type="button"
          onClick={() => open("stickers")}
          className="mt-1.5 text-sm font-semibold text-primary underline underline-offset-4"
        >
          Open the album · got {a.got}, need {a.need}
        </button>
      </div>
    </div>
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
      <h1 className="text-3xl font-extrabold">{g.player.name}</h1>
      <div className="mt-3 grid grid-cols-2 gap-2" role="tablist">
        {(
          [
            ["stickers", `Stickers · ${a.got}`],
            ["pages", `Back pages · ${g.pages.length}`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => onTab(id)}
            className={`h-11 rounded-lg border font-display text-base font-bold tracking-wide uppercase ${tab === id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card/70 text-foreground"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "stickers" ? (
        <section className="mt-4" data-testid="album">
          <div className="flex items-baseline justify-between gap-2">
            <div className="font-display text-lg font-extrabold tracking-wide uppercase">
              Got {a.got} · Need {a.need} · Swaps {a.swaps}
            </div>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-x-3 gap-y-5">
            {a.stickers.map((st) => (
              <StickerCard key={st.no} st={st} name={g.player.name} nation={g.player.nation} />
            ))}
          </div>
          <ul className="mt-5 space-y-2 text-sm leading-relaxed" data-testid="album-lines">
            {a.lines.map((l) => (
              <li key={l} className="rounded-lg border border-border bg-card/70 p-3">
                {l}
              </li>
            ))}
          </ul>
          {a.canSwap && (
            <div className="mt-3" data-testid="swap">
              <Btn onClick={onSwap}>
                <Repeat className="size-5" /> Swap {a.price} for the one you need
              </Btn>
            </div>
          )}
          <div className="mt-3 grid grid-cols-2 gap-2">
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
              <div className="mt-2 grid grid-cols-2 gap-2">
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
