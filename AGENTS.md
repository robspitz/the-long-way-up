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
- No backend: the whole career is one serialisable object saved to browser local storage, read only after mount. Why: free, no sign-up, and no hydration mismatch.
- Balancing changes are checked with the career simulation in `src/test/sim.ts` (`bunx vitest run`). Why: growth, endings and peaks interact.
- Club badges are hotlinked from TheSportsDB's CDN via the id-to-URL map in `src/game/badges.ts`; `Crest` falls back to the CSS crest when a club has no entry or the image fails. Why: no image files in the repo, and the game must still look right offline.
- Rules that depend on career mode read it through `isNW(g)`; saves from before modes existed have no mode and count as the normal one. Why: old saves keep working.
