import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/pulse/AppShell";
import { Card } from "@/components/pulse/Card";
import { RouteError, RouteNotFound } from "@/components/pulse/RouteStates";
import { useMe } from "@/lib/demo-user";
import { pulseQuery } from "@/lib/pulse-data";
import { departmentLeaderboard, milestoneFor } from "@/lib/pulse-logic";

export const Route = createFileRoute("/recognition")({
  head: () => ({
    meta: [
      { title: "Recognition — PeerPulse" },
      { name: "description", content: "Department contributions from verified campus help." },
      { property: "og:title", content: "Recognition — PeerPulse" },
      { property: "og:description", content: "Department contributions from verified campus help." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(pulseQuery()),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: Recognition,
});

function Recognition() {
  const { snap } = useMe();
  const board = departmentLeaderboard(snap);
  return (
    <AppShell>
      <h1 className="font-display text-2xl font-bold">Recognition</h1>
      <p className="mt-1 text-sm text-muted-foreground">Verified, requester-confirmed completions by department. Demo display names only.</p>
      {!snap.publicLeaderboard ? (
        <p className="mt-6 text-sm font-semibold">Leaderboard hidden by department settings</p>
      ) : (
        <ol className="mt-5 space-y-3">
          {board.map((d, i) => (
            <li key={d.department}>
              <Card>
                <div className="flex items-center justify-between gap-3">
                  <p className="min-w-0 truncate font-display font-bold"><span className="text-highlight">#{i + 1}</span> {d.department}</p>
                  <span className="shrink-0 font-display text-lg font-bold text-primary">{d.total}</span>
                </div>
                <ul className="mt-3 space-y-2">
                  {d.people.map((p) => {
                    const m = milestoneFor(p.count);
                    return (
                      <li key={p.name} className="flex items-center justify-between gap-2 text-sm">
                        <span className="min-w-0 truncate">{p.name}</span>
                        <span className="flex shrink-0 items-center gap-2">
                          {m.current && <span className="rounded-full bg-highlight/15 px-2 py-0.5 text-[11px] font-semibold text-highlight">{m.current}</span>}
                          <span className="text-muted-foreground">{p.count}</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </Card>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-8 text-center text-xs text-muted-foreground">PeerPulse measures contributions. Departments give recognition.</p>
    </AppShell>
  );
}
