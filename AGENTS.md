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

## PeerPulse
- Rebuilt from HeroPulse as PeerPulse; Space Grotesk/Inter, 20px radius. Softer dark theme by default plus a `.light` class on <html> (ThemeToggle, saved in localStorage pp-theme, applied by an inline script in __root) because the user wanted less dark and a light option.
- Real accounts (email, Google, Lovable) via Lovable Cloud auth; in-app pages live under src/routes/_authenticated/ (client-only gate). useMe (src/lib/demo-user.tsx) reads userId from route context. Role is chosen at /welcome: requester/volunteer via pp_onboard; admin only via the becomeAdmin server fn after checking the ADMIN_PASSWORD secret (pp_make_admin is service-role only).
- Data lives in public.pp_* tables, read only through the pp_snapshot RPC (filtered per demo actor, no direct table SELECT); every write goes through security-definer pp_* RPCs that enforce the rules (atomic claim, no critical/expired claims, 5 requests/hour, confirmation before counts). Every pp_* RPC rejects a p_actor that is not auth.uid(), so callers cannot act as someone else. pp_reset_demo is admin-only and deletes only seeded 00000000-… users.
- One snapshot query (pulseQuery in src/lib/pulse-data.ts) polled every 3s feeds all pages; mutations invalidate ["pulse"]. Fine at demo scale.
- Pure rules in src/lib/pulse-logic.ts, tested in src/test/pulse-logic.test.ts; UI pieces in src/components/pulse/.
- Recognition time windows are display-only UTC calendar filters in recognition-view.ts; the existing department leaderboard remains the sole confirmation-based counting source, preserving contribution rules.
- Shared page headings, category artwork and stat tiles provide the reference-style presentation without changing data actions or route structure.
- Legacy public.profiles / join_mission from HeroPulse are unused and left in place.
- Sample identity display aliases are applied at the snapshot boundary, keyed by exact seeded UUIDs, so real account names and stored records remain unchanged.
- Completion presentation lives on the existing request detail page and reads its persisted confirmation state; it never grants contributions or changes request actions.
- DevOps: .github/workflows/ci.yml gates every push (lint, typecheck, tests, build, container health check); keep `bun run ci` green before committing. The Dockerfile builds with NITRO_PRESET=node-server because containers run plain Node, while the hosted app keeps the default edge target, so never set a nitro preset in vite.config.ts.
- /api/public/health is the liveness probe used by Docker and CI; it must stay free of private data and database reads.
