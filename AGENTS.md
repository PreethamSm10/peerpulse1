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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## HeroPulse
- App state lives in React context (src/lib/hero-store.tsx) seeded from src/data/seed.ts; the signed-in hero's progress comes from public.profiles and replaces the demo user via applySavedProfile.
- Game rules (join, unlock, leaderboard sort) are pure functions in src/lib/hero-logic.ts, tested in src/test/hero-logic.test.ts.
- App UI pieces live in src/components/hero/, one small component per file.
- AI mission suggestions run in src/lib/recommend.functions.ts via @lovable.dev/ai-gateway (Responses, strict json_schema) so prompts and keys stay server-side; the client sends the current missions list since state is client-only.
- All demo content (users, missions, articles, achievements) lives only in src/data/seed.ts and is labelled "Demo" in the UI, so it can be swapped for real data in one place.
- App tabs live under src/routes/_authenticated/ (client-only gate to /auth); /splash and /auth are public.
- Progress changes only through the join_mission RPC (security definer, points capped, once per mission); profiles has no client UPDATE grant so heroes can't edit their own points.
- Sign-out does a full page load to /auth so the previous hero's in-memory state is dropped.
