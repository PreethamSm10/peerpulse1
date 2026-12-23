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
import { PageHeading } from "@/components/pulse/PageHeading";
import { StatCard } from "@/components/pulse/StatCard";

export const Route = createFileRoute("/_authenticated/my")({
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
  loader: ({ context }) => context.queryClient.ensureQueryData(pulseQuery(context.userId)),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: MyRequests,
});

const ACTIVE = ["open", "matched", "in_progress", "escalated"];

function MyRequests() {
  const { me, snap } = useMe();
  const now = useNow();
  if (!me || me.role !== "requester")
    return (
      <AppShell>
        <RolePrompt role="requester" />
      </AppShell>
    );
  const mine = snap.requests.filter((r) => r.requester_id === me.id);
  const active = mine.filter(
    (r) => ACTIVE.includes(r.status) || (r.status === "completed" && !r.confirmed_by_requester),
  );
  const history = mine.filter((r) => !active.includes(r));
  const name = (id?: string) => snap.users.find((u) => u.id === id)?.name ?? "—";
  return (
    <AppShell>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <PageHeading accent="Within reach.">Campus support.</PageHeading>
        <Link
          to="/request/new"
          aria-label="New request"
          title="New request"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-2xl text-primary-foreground hover:brightness-110"
        >
          +
        </Link>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-2">
        <StatCard label="Active" value={active.length} />
        <StatCard
          label="Confirmed help"
          value={mine.filter((r) => r.status === "completed" && r.confirmed_by_requester).length}
        />
        <StatCard label="Requests" value={mine.length} />
      </div>
      <section className="mt-5 space-y-3" aria-labelledby="active-h">
        <h2 id="active-h" className="font-display text-lg font-bold">
          My active requests
        </h2>
        {active.length === 0 && (
          <p className="text-sm text-muted-foreground">No active requests.</p>
        )}
        {active.map((r) => (
          <RequestCard
            key={r.id}
            request={r}
            now={now}
            reason={
              r.status === "completed" ? "Waiting for you to confirm help received" : undefined
            }
          />
        ))}
      </section>
      <section className="mt-8 space-y-3" aria-labelledby="hist-h">
        <h2 id="hist-h" className="font-display text-lg font-bold">
          History
        </h2>
        {history.length === 0 && <p className="text-sm text-muted-foreground">Nothing here yet.</p>}
        {history.map((r) => {
          const resolution = r.confirmed_at
            ? Math.round(
                (new Date(r.confirmed_at).getTime() - new Date(r.created_at).getTime()) / 60000,
              )
            : null;
          return (
            <Link key={r.id} to="/requests/$id" params={{ id: r.id }} className="block">
              <Card className="space-y-1.5 hover:border-muted-foreground">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold">#{r.number}</span>
                  <StatusBadge status={r.status} />
                </div>
                <p className="text-sm font-medium">{r.category}</p>
                <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <dt>Created</dt>
                  <dd className="text-right">{new Date(r.created_at).toLocaleString()}</dd>
                  <dt>Volunteer</dt>
                  <dd className="truncate text-right">
                    {name(claimFor(snap, r.id)?.volunteer_id)}
                  </dd>
                  {resolution !== null && (
                    <>
                      <dt>Resolution time</dt>
                      <dd className="text-right">{resolution} min</dd>
                    </>
                  )}
                </dl>
              </Card>
            </Link>
          );
        })}
      </section>
    </AppShell>
  );
}
