<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Project rules

- Game rules live in `src/game` as pure functions that take a state and an injected random source and return a new state; screens in `src/components/game` only render and call them. Why: careers can be simulated in tests with a seeded generator.
- Careers are one serialisable object per slot (career, daily) in browser local storage, read only after mount; the only server data is the Daily Challenge leaderboard (`daily_scores` in Lovable Cloud, via `src/lib/daily.functions.ts`). Why: free, no sign-up, no hydration mismatch; scores need a shared table.
- Balancing changes are checked with the career simulation in `src/test/sim.ts` (`bunx vitest run`). Why: growth, endings and peaks interact.
- Club badges are hotlinked from TheSportsDB's CDN via the id-to-URL map in `src/game/badges.ts`; `Crest` falls back to the CSS crest when a club has no entry or the image fails. Why: no image files in the repo, and the game must still look right offline.
- Rules that depend on career mode read it through `isNW(g)`; saves from before modes existed have no mode and count as the normal one. Why: old saves keep working.
- Screens call rules through `step` in `engine.ts`, never `Math.random`. Why: a seed code replays the same dice.
- A new saved field gets a default in `migrate` in `engine.ts`. Why: older saves must keep loading.
- People, life events and curveballs are data in `src/game/people.ts` and `src/game/life.ts`; what a choice does is described by `Fx` fields and applied in one place, `applyFx`. Why: new events need no new code.
- The legacy card image draws badges through the same-site `/api/badge/$id` route, which only serves ids in the badge map. Why: the badge CDN sends no CORS headers, so a canvas cannot export them directly.
- Sounds are synthesised in `sound.ts`, off by default. Why: no audio files or autoplay.
- A season's league games live in `g.fixtures`, built and played by `src/game/season.ts`; cards carry the game index they sit at, and the table position, ticker and goal totals are all derived from those results. Why: scores, finish and stats can never disagree.
- A league game is settled once, as it is played (`markGames` in `season.ts`: whether he played, his goals); `goalsSoFar` and `sheetsSoFar` read those games plus off-league counts (`offG`, `offCs`) and what he carried over a January move. Why: goals and clean sheets never appear late or change on a result already read.
- The page theme comes from the current club's two colours through `clubTheme` in `src/components/game/theme.ts`, set as CSS variables on the root; success and danger colours stay fixed. Why: any club stays readable, and red clubs don't look like errors.
- `vite.config.ts` stamps a build id; `src/lib/fresh-build.ts` reloads a page behind `/api/version`. Screens run rules through `safeStep`. Why: no stale builds; a bug never costs a career.
- Story spends go through `priceOf` (`wageLinked` follows the wage); shop items are data in `shop.ts` with fixed prices, bought via `buyItem`, settled by `settleYear`. Why: believable money.
- Continental places and cards live in `europe.ts`; the report sets `g.euro`, `buildSeason` deals the nights. Why: qualifying and playing agree.

- The official logo is authored once in `src/components/game/logo.ts`; inline SVG, local icons and the legacy canvas use that geometry. Why: the nephew-selected crest stays consistent without external logo requests.
- Club crises, deadline day, the Ballon d'Or ceremony and the epilogue are written in `src/game/phase3.ts`; the engine runs them as cards (`cardMode` deadline or ceremony, card kind crisis) and applies them through `Fx`. Why: one card screen plays everything, and the bot in `src/test/sim.ts` can play them.
- One-off set pieces are capped per career with a flag. Why: no story twice.
- Each league's promotion, play-off and relegation places are fields on the league in `src/game/clubs.ts` (`autoUp`, `po`, `downN`, `rpo`); the season result and the table graphic both read them. Why: the rules and the picture cannot drift apart.
- A club that drops out of a modelled division moves to a lower league entry (fixture lists filled from `FILLERS` in `src/game/season.ts`) rather than being deleted. Why: old saves reference club ids.
- Recurring lines are picked with `fresh` in `core.ts`. Why: nothing reads the same twice.
- Extra abroad leagues and clubs live in `abroad.ts`. Why: one data module.
- English non-league clubs and leagues live in `src/game/nonleague.ts`; relegation goes through `dropLeague` there, not `league.down`. Why: the pyramid splits by geography.
- Goalkeeper retellings are keyed by story id (`GK_OVERRIDES`, `ARC_GK`, `BIG_GK`), applied in `buildCard`; traits come from `traitsFor(position)`. Why: keepers never get outfield text.
- Delayed consequences, arcs, rare events and the season goal are data in `src/game/arcs.ts`, triggered by a flag (details in `g.notes`) or `Fx.then`. Why: payoffs need no engine code.
- Big matches are three act cards in `src/game/bigmatch.ts`; `playAct` moves the score and settles the fixture. Why: score, text and table agree.
- Back pages: `press.ts` writes, engine `press` pastes into `g.pages`; the sticker album is derived by `album` in `stickers.ts`, never saved. Why: it matches the career.
- Real managers: `managers.ts` by club id; `setManager` picks from the seed, not the dice. Why: one place to edit.
- Home life is data in `home.ts` (`pickConundrum`, `partnerView`); January parks the season in `g.jan`, and a move re-deals the rest (`buildSeason({ from })`).
- Stories written in the short form live in `src/game/more/` (`card()` in `build.ts`) and are pushed into their pools. Why: new content is a few lines of data.
- Nations are rows in `nations.ts`; `faith` is set only where religion is part of daily life, and faith stories gate on `faithIs`. Why: no mismatched religion story.
- The Daily Challenge start derives from the UK date in `daily.ts`; `dailyDay.ts` imports nothing from the game. Why: the server validates days without loading the engine.
