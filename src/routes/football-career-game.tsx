import { Link, createFileRoute } from "@tanstack/react-router";
import { Logo } from "@/components/game/Logo";

const URL = "https://longwayup.robspitz.com/football-career-game";
const TITLE = "Football career game: free, no sign-up | The Long Way Up";
const DESCRIPTION =
  "A free football career game you play in the browser. Start at 16, sign for a real club and play season by season until the phone stops ringing. No sign-up.";

export const Route = createFileRoute("/football-career-game")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "The Long Way Up: a football career game" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: URL },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "VideoGame",
          name: "The Long Way Up",
          url: "https://longwayup.robspitz.com/",
          description: DESCRIPTION,
          genre: ["Sports", "Simulation"],
          gamePlatform: "Web browser",
          applicationCategory: "Game",
          operatingSystem: "Any",
          author: { "@type": "Organization", name: "Rob Spitz Labs", url: "https://robspitz.com" },
          offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
        }),
      },
    ],
  }),
  component: FootballCareerGame,
});

const SECTIONS: { h: string; p: string[] }[] = [
  {
    h: "What kind of football career game is it?",
    p: [
      "The Long Way Up is a text-led football career game. You make one footballer, aged sixteen, and play his whole career a season at a time: the matches that matter, the decisions in between, and the summers when the phone either rings or doesn't.",
      "You are not the manager. You don't pick the team, and you find out you've been dropped the same way everybody else does.",
    ],
  },
  {
    h: "How a career goes, season by season",
    p: [
      "You choose a name, a nationality, a position and what sort of character he is. Goalkeepers get their own stories and their own numbers. Then the first offers arrive and you sign for a club.",
      "Each season is a run of moments: a penalty in the last minute, a row over a bonus, a derby, a decision at home. What you choose moves the score, the league table, the manager's trust and your wage. At the end there is a season report with the real results, your goals, and what it all did to you.",
      "In the summer you decide how to spend it, then look at the offers: stay, move, go on loan, go abroad. There is a January window as well, and now and then a deadline day involving a fax machine.",
    ],
  },
  {
    h: "Real clubs, from non-league to the Champions League",
    p: [
      "The clubs and divisions are real. You can start in English non-league and work up the pyramid, with promotion, play-offs and relegation where each league actually has them. Offers come from abroad too, and some careers end up in Europe on a Wednesday night.",
      "If you are good enough, your country calls. Most players are not, and the game is honest about that.",
    ],
  },
  {
    h: "What else is in it",
    p: [
      "A Daily Challenge gives everybody the same start once a day, with a leaderboard. There is a scrapbook of newspaper back pages and a sticker album that fills in as the career goes on, a shop for the houses, cars and holidays, and a partner and family whose opinions on a move abroad you will hear.",
      "When it is over you get a legacy page, the story of the career, and a look at what he did afterwards.",
    ],
  },
  {
    h: "Free, no sign-up, and no retirement age",
    p: [
      "The game is free and runs in the browser, on a phone or anything bigger. There is no account to make. The career saves on the device you play on.",
      "Nobody retires you at a set age. A career ends when the contract runs out and no club makes an offer, or when you decide you've had enough.",
    ],
  },
];

function FootballCareerGame() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4">
      <header className="flex h-14 items-center">
        <Link
          to="/"
          className="flex min-w-0 items-center gap-2 font-display text-sm font-extrabold uppercase tracking-[0.08em]"
        >
          <Logo className="size-9" decorative />
          <span className="whitespace-nowrap">
            The Long Way <span className="text-primary">Up</span>
          </span>
        </Link>
      </header>
      <main className="flex-1 pb-8">
        <div className="label-caps mt-4 text-primary">Free in your browser</div>
        <h1 className="mt-2 text-5xl font-extrabold leading-[0.9]">
          A football career game, one season at a time
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          Start at sixteen with a kit bag and an agent who doesn't return calls. Sign for a real club.
          Finish whenever the phone stops ringing.
        </p>
        <Link
          to="/"
          data-testid="play-top"
          className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-(image:--gradient-amber) px-5 font-display text-lg font-bold uppercase tracking-wider text-primary-foreground shadow-(--shadow-glow) transition duration-200 hover:brightness-110"
        >
          Play the game
        </Link>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          Free. No sign-up. Saves on this device.
        </p>
        {SECTIONS.map((s) => (
          <section key={s.h} className="mt-8">
            <h2 className="text-2xl font-bold leading-tight">{s.h}</h2>
            {s.p.map((t) => (
              <p key={t} className="mt-3 leading-relaxed text-foreground/85">
                {t}
              </p>
            ))}
          </section>
        ))}
        <Link
          to="/"
          data-testid="play-bottom"
          className="mt-8 inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-input bg-secondary/60 px-5 font-display text-lg font-bold uppercase tracking-wider text-foreground transition duration-200 hover:bg-accent"
        >
          Start a career
        </Link>
      </main>
      <footer className="pb-6 pt-2 text-center text-xs text-muted-foreground">
        <a
          href="https://robspitz.com"
          target="_blank"
          rel="noreferrer"
          className="underline-offset-4 hover:text-primary hover:underline"
        >
          Built by Rob Spitz Labs
        </a>
      </footer>
    </div>
  );
}
