import { useEffect, useState } from "react";
import { ArrowLeft, Copy, Download, Share2 } from "lucide-react";
import { toast } from "sonner";
import { getClub } from "@/game/core";
import { careerPath } from "@/game/hall";
import { finalClubOf, seasonsAt } from "@/game/history";
import type { CareerStory, Epilogue, Game } from "@/game/types";
import { downloadBlob, renderEpilogueImage, renderStoryImage } from "./legacyImage";
import { CareerPath } from "./CareerPath";
import { Logo } from "./Logo";
import { BackPageView, useBook } from "./Scrapbook";
import { AgeBadge, Btn, Crest, Flag, StickyBar } from "./ui";
import { capsLine } from "@/game/intl";

const KICKER: Record<Epilogue["kind"], string> = {
  kid: "The family business",
  stand: "A name on a stand",
  street: "A name on a street",
  academy: "A shirt, asked for",
  forgotten: "Eight-point type",
};

/** The last screen of a career: years later, what was left behind. */
export function EpilogueScreen({
  g,
  ep,
  onBack,
  onNew,
  onHall,
}: {
  g: Game;
  ep: Epilogue;
  onBack: () => void;
  onNew: () => void;
  onHall?: () => void;
}) {
  const [img, setImg] = useState<Blob | null>(null);
  useEffect(() => {
    let live = true;
    renderEpilogueImage(g)
      .then((b) => live && setImg(b))
      .catch(() => undefined);
    return () => {
      live = false;
    };
    // The epilogue is written once; one picture is enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const text = [
    `THE LONG WAY UP - EPILOGUE, ${ep.year}`,
    `${g.player.name}: ${ep.title}`,
    "",
    ...ep.paras,
    "",
    "Built by Rob Spitz Labs - https://longwayup.robspitz.com",
  ].join("\n");
  const fileName = `${g.player.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "career"}-epilogue.png`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Epilogue copied.");
    } catch {
      toast.error("Couldn't copy. Your browser has said no.");
    }
  };
  const share = async () => {
    if (img) {
      const file = new File([img], fileName, { type: "image/png" });
      if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: "The Long Way Up" });
          return;
        } catch (err) {
          if ((err as DOMException).name === "AbortError") return;
        }
      }
    }
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "The Long Way Up", text });
      } catch {
        /* cancelled */
      }
    } else void copy();
  };
  return (
    <div data-testid="epilogue" data-kind={ep.kind}>
      <section className="screen-in crowd overflow-hidden rounded-2xl border border-primary/50 bg-(image:--gradient-pitch) p-5 shadow-(--shadow-glow)">
        <div className="relative">
          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
            <Logo className="size-16" />
            <div className="min-w-0">
              <div className="label-caps text-primary">Epilogue · {ep.year}</div>
              <div className="label-caps mt-0.5">{KICKER[ep.kind]}</div>
            </div>
            <AgeBadge age={ep.age} season={`${ep.year}`} small />
          </div>
          <h1 className="mt-4 text-5xl font-extrabold text-balance text-primary">{ep.title}</h1>
          <div className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2.5">
            <Crest clubId={ep.clubId} size={30} />
            <div className="min-w-0 truncate font-display text-lg font-bold uppercase">
              {g.player.name} · {getClub(ep.clubId).name}
            </div>
          </div>
          <p className="mt-1 text-sm text-foreground/80" data-testid="epilogue-club">
            {(() => {
              const n = seasonsAt(g.history, ep.clubId);
              const last = finalClubOf(g.history);
              const where =
                ep.kind === "kid"
                  ? `${getClub(ep.clubId).name} was your first club`
                  : `${getClub(ep.clubId).name} is where you played longest: ${n} season${n === 1 ? "" : "s"}`;
              return last && last !== ep.clubId
                ? `${where}. You finished at ${getClub(last).name}.`
                : `${where}.`;
            })()}
          </p>
          <div className="mt-4 space-y-3.5">
            {ep.paras.map((p, i) => (
              <p
                key={i}
                className="rise-in text-[1.04rem] leading-relaxed"
                style={{ animationDelay: `${i === 0 ? 0 : 120 + i * 140}ms` }}
              >
                {p}
              </p>
            ))}
          </div>
          <div className="mt-5 border-t border-border pt-2.5 text-xs text-muted-foreground">
            Built by Rob Spitz Labs · longwayup.robspitz.com
          </div>
        </div>
      </section>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Btn
          variant="ghost"
          disabled={!img}
          onClick={() => img && downloadBlob(img, fileName)}
          className="px-2 text-base"
        >
          <Download className="size-4" /> Image
        </Btn>
        <Btn variant="ghost" onClick={() => void share()} className="px-2 text-base">
          <Share2 className="size-4" /> Share
        </Btn>
        <Btn variant="ghost" onClick={() => void copy()} className="px-2 text-base">
          <Copy className="size-4" /> Copy
        </Btn>
      </div>
      {g.history.length > 0 && (
        <section className="panel mt-4 p-4" data-testid="epilogue-path">
          <div className="label-caps text-primary">The road you took</div>
          <p className="mt-1 mb-1 text-sm text-muted-foreground">
            {g.history.length} season{g.history.length === 1 ? "" : "s"}, start to finish, with
            every club, loan and mid-season move.
          </p>
          <CareerPath rows={careerPath(g.history)} gk={g.player.position === "GK"} />
          {onHall && (
            <Btn variant="ghost" className="mt-3" onClick={onHall}>
              Hall of Fame
            </Btn>
          )}
        </section>
      )}
      <StickyBar>
        <div className="grid grid-cols-2 gap-2">
          <Btn variant="ghost" onClick={onBack}>
            <ArrowLeft className="size-5" /> Career card
          </Btn>
          <Btn onClick={onNew}>New career</Btn>
        </div>
      </StickyBar>
    </div>
  );
}

/** The career on one page: the road, the best of it, the regret, the rival and Row F. */
export function StoryScreen({
  g,
  story,
  onBack,
  onNew,
}: {
  g: Game;
  story: CareerStory;
  onBack: () => void;
  onNew: () => void;
}) {
  const [img, setImg] = useState<Blob | null>(null);
  useEffect(() => {
    let live = true;
    renderStoryImage(g)
      .then((b) => live && setImg(b))
      .catch(() => undefined);
    return () => {
      live = false;
    };
    // The story is written once; one picture is enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const text = [
    `THE LONG WAY UP - ${story.title.toUpperCase()}`,
    "",
    ...story.paras.flatMap((p) => [p.head.toUpperCase(), p.text, ""]),
    "Built by Rob Spitz Labs - https://longwayup.robspitz.com",
  ].join("\n");
  const fileName = `${g.player.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "career"}-story.png`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Story copied.");
    } catch {
      toast.error("Couldn't copy. Your browser has said no.");
    }
  };
  const share = async () => {
    if (img) {
      const file = new File([img], fileName, { type: "image/png" });
      if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: "The Long Way Up" });
          return;
        } catch (err) {
          if ((err as DOMException).name === "AbortError") return;
        }
      }
    }
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "The Long Way Up", text });
      } catch {
        /* cancelled */
      }
    } else void copy();
  };
  const last = g.history[g.history.length - 1]?.clubId ?? g.clubId;
  const openBook = useBook();
  const cuttings = (story.cuttings ?? []).flatMap((id) => g.pages.filter((p) => p.id === id));
  return (
    <div data-testid="story">
      <section className="screen-in crowd overflow-hidden rounded-2xl border border-primary/50 bg-(image:--gradient-pitch) p-5 shadow-(--shadow-glow)">
        <div className="relative">
          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
            <Logo className="size-16" />
            <div className="min-w-0">
              <div className="label-caps text-primary">The career, on one page</div>
              <div className="label-caps mt-0.5">{g.ending?.title}</div>
            </div>
            <Crest clubId={last} size={40} />
          </div>
          <h1 className="mt-4 text-4xl font-extrabold text-balance text-primary">
            {g.player.name}
          </h1>
          {g.caps > 0 && (
            <p
              className="mt-2 flex items-center gap-1.5 font-semibold text-primary"
              data-testid="story-caps"
            >
              <Flag nation={g.player.nation} size={20} />
              {g.player.nation} · {capsLine(g.caps, g.intlGoals ?? 0)}
            </p>
          )}
          <div className="mt-4 space-y-4">
            {story.paras.map((p) => (
              <div key={p.head} data-testid="story-para">
                <div className="label-caps text-primary">{p.head}</div>
                <p className="mt-1 text-[1.02rem] leading-relaxed">{p.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-5 border-t border-border pt-2.5 text-xs text-muted-foreground">
            Built by Rob Spitz Labs · longwayup.robspitz.com
          </div>
        </div>
      </section>
      {cuttings.length > 0 && (
        <section className="mt-4" data-testid="story-cuttings">
          <div className="label-caps mb-2 text-primary">The cuttings that were kept</div>
          <div className="space-y-3">
            {cuttings.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => openBook("pages")}
                className="block w-full text-left"
              >
                <BackPageView page={p} compact />
              </button>
            ))}
          </div>
        </section>
      )}
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Btn
          variant="ghost"
          disabled={!img}
          onClick={() => img && downloadBlob(img, fileName)}
          className="px-2 text-base"
        >
          <Download className="size-4" /> Image
        </Btn>
        <Btn variant="ghost" onClick={() => void share()} className="px-2 text-base">
          <Share2 className="size-4" /> Share
        </Btn>
        <Btn variant="ghost" onClick={() => void copy()} className="px-2 text-base">
          <Copy className="size-4" /> Copy
        </Btn>
      </div>
      <StickyBar>
        <div className="grid grid-cols-2 gap-2">
          <Btn variant="ghost" onClick={onBack}>
            <ArrowLeft className="size-5" /> Career card
          </Btn>
          <Btn onClick={onNew}>New career</Btn>
        </div>
      </StickyBar>
    </div>
  );
}
