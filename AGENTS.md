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
- Rebuilt from HeroPulse as PeerPulse (campus assistance); keeps the HeroPulse dark palette, Space Grotesk/Inter and 20px card radius by user request, not the brief's light colors.
- No real sign-in: a demo identity is chosen in memory (src/lib/demo-user.tsx) so judges can switch roles; reload returns to the landing choice.
- Data lives in public.pp_* tables, read only through the pp_snapshot RPC (filtered per demo actor, no direct table SELECT); every write goes through security-definer pp_* RPCs that enforce the rules (atomic claim, no critical/expired claims, 5 requests/hour, confirmation before counts). Demo-only trust of p_actor is documented in README.
- One snapshot query (pulseQuery in src/lib/pulse-data.ts) polled every 3s feeds all pages; mutations invalidate ["pulse"]. Fine at demo scale.
- Pure rules in src/lib/pulse-logic.ts, tested in src/test/pulse-logic.test.ts; UI pieces in src/components/pulse/.
- Recognition time windows are display-only UTC calendar filters in recognition-view.ts; the existing department leaderboard remains the sole confirmation-based counting source, preserving contribution rules.
- Shared page headings, category artwork and stat tiles provide the reference-style presentation without changing data actions or route structure.
- Legacy public.profiles / join_mission from HeroPulse are unused and left in place.
