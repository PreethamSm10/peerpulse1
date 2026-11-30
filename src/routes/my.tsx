import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/pulse/AppShell";
import { StatusBadge } from "@/components/pulse/Badges";
import { Card } from "@/components/pulse/Card";
import { RequestCard } from "@/components/pulse/RequestCard";
import { RolePrompt } from "@/components/pulse/RolePrompt";
import { RouteError, RouteNotFound } from "@/components/pulse/RouteStates";
import { useNow } from "@/components/pulse/useNow";
import { useMe } from "@/lib/demo-user";
import { pulseQuery } from "@/lib/pulse-data";
import { claimFor } from "@/lib/pulse-logic";

export const Route = createFileRoute("/my")({
  head: () => ({
    meta: [
      { title: "My requests — PeerPulse" },
      { name: "description", content: "Track your active campus requests and history." },
      { property: "og:title", content: "My requests — PeerPulse" },
      { property: "og:description", content: "Track your active campus requests and history." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(pulseQuery()),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: MyRequests,
});

const ACTIVE = ["open", "matched", "in_progress", "escalated"];

function MyRequests() {
  const { me, snap } = useMe();
  const now = useNow();
  if (!me || me.role !== "requester") return <AppShell><RolePrompt role="requester" /></AppShell>;
  const mine = snap.requests.filter((r) => r.requester_id === me.id);
  const active = mine.filter((r) => ACTIVE.includes(r.status) || (r.status === "completed" && !r.confirmed_by_requester));
  const history = mine.filter((r) => !active.includes(r));
  const name = (id?: string) => snap.users.find((u) => u.id === id)?.name ?? "—";
  return (
    <AppShell>
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold">My requests</h1>
        <Link to="/request/new" className="shrink-0 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:brightness-110">New request</Link>
      </div>
      <section className="mt-5 space-y-3" aria-labelledby="active-h">
        <h2 id="active-h" className="font-display text-lg font-bold">Active</h2>
        {active.length === 0 && <p className="text-sm text-muted-foreground">No active requests.</p>}
        {active.map((r) => (
          <RequestCard key={r.id} request={r} now={now} reason={r.status === "completed" ? "Waiting for you to confirm help received" : undefined} />
        ))}
      </section>
      <section className="mt-8 space-y-3" aria-labelledby="hist-h">
        <h2 id="hist-h" className="font-display text-lg font-bold">History</h2>
        {history.length === 0 && <p className="text-sm text-muted-foreground">Nothing here yet.</p>}
        {history.map((r) => {
          const resolution = r.confirmed_at ? Math.round((new Date(r.confirmed_at).getTime() - new Date(r.created_at).getTime()) / 60000) : null;
          return (
            <Link key={r.id} to="/requests/$id" params={{ id: r.id }} className="block">
              <Card className="space-y-1.5 hover:border-muted-foreground">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold">#{r.number}</span>
                  <StatusBadge status={r.status} />
                </div>
                <p className="text-sm font-medium">{r.category}</p>
                <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <dt>Created</dt><dd className="text-right">{new Date(r.created_at).toLocaleString()}</dd>
                  <dt>Volunteer</dt><dd className="truncate text-right">{name(claimFor(snap, r.id)?.volunteer_id)}</dd>
                  {resolution !== null && <><dt>Resolution time</dt><dd className="text-right">{resolution} min</dd></>}
                </dl>
              </Card>
            </Link>
          );
        })}
      </section>
    </AppShell>
  );
}
