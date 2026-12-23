import { createFileRoute, Link } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { BarCard, LineCard } from "@/components/pulse/AdminCharts";
import { AppShell } from "@/components/pulse/AppShell";
import { Btn } from "@/components/pulse/Btn";
import { Card } from "@/components/pulse/Card";
import { RolePrompt } from "@/components/pulse/RolePrompt";
import { RouteError, RouteNotFound } from "@/components/pulse/RouteStates";
import { StatCard } from "@/components/pulse/StatCard";
import { useNow } from "@/components/pulse/useNow";
import { useMe } from "@/lib/demo-user";
import { pulseQuery, usePulseAction } from "@/lib/pulse-data";
import {
  adminStats,
  analyticsCsv,
  countBy,
  requestsPerDay,
  resourceShortages,
} from "@/lib/pulse-logic";
import { PageHeading } from "@/components/pulse/PageHeading";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin dashboard — PeerPulse" },
      { name: "description", content: "Anonymised campus demand, moderation and exports." },
      { property: "og:title", content: "Admin dashboard — PeerPulse" },
      { property: "og:description", content: "Anonymised campus demand, moderation and exports." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(pulseQuery(context.userId)),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: Admin,
});

function Admin() {
  const { me, snap } = useMe();
  const now = useNow();
  const action = usePulseAction();
  if (!me || me.role !== "admin")
    return (
      <AppShell>
        <RolePrompt role="admin" />
      </AppShell>
    );
  const s = adminStats(snap, now);
  const shortages = resourceShortages(snap.requests, now);
  const reports = snap.reports.filter((r) => r.status === "open");
  const escalated = snap.requests.filter((r) => r.status === "escalated");
  const volunteers = snap.users.filter((u) => u.role === "volunteer");
  const busy = action.isPending;

  const exportCsv = () => {
    const blob = new Blob([analyticsCsv(snap)], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "peerpulse-analytics.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <AppShell wide>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <PageHeading accent="In focus.">Campus pulse.</PageHeading>
        <div className="flex flex-wrap gap-2">
          <Btn variant="secondary" onClick={exportCsv}>
            <Download size={16} /> Export CSV
          </Btn>
        </div>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Anonymised analytics. Open a request to see identifiable details.
      </p>

      <div className="no-scrollbar mt-5 grid auto-cols-[130px] grid-flow-col gap-3 overflow-x-auto pb-2 lg:grid-flow-row lg:grid-cols-7 lg:auto-cols-auto">
        <StatCard label="Total requests" value={s.total} />
        <StatCard label="Open" value={s.open} />
        <StatCard label="Matched" value={s.matched} />
        <StatCard label="Completed" value={s.completed} />
        <StatCard label="Unresolved" value={s.unresolved} />
        <StatCard label="Avg first response" value={`${s.avgResponseMin} min`} />
        <StatCard label="Active volunteers" value={s.activeVolunteers} />
      </div>

      <div className="mt-5 grid gap-3 lg:grid-cols-2">
        <BarCard title="Category distribution" data={countBy(snap.requests, "category")} />
        <LineCard
          title="Requests per day (last 7 days)"
          data={requestsPerDay(snap.requests, now)}
        />
        <BarCard title="Department demand" data={countBy(snap.requests, "department")} />
        <Card>
          <h3 className="font-display text-base font-bold">Recurring resource shortages</h3>
          <p className="text-xs text-muted-foreground">
            Blocks with the most Equipment and Resources requests, last 7 days.
          </p>
          <ol className="mt-3 space-y-2">
            {shortages.length === 0 && (
              <li className="text-sm text-muted-foreground">None this week.</li>
            )}
            {shortages.map((x, i) => (
              <li key={x.block} className="flex justify-between text-sm">
                <span>
                  {i + 1}. {x.block}
                </span>
                <span className="font-semibold text-highlight">{x.count}</span>
              </li>
            ))}
          </ol>
        </Card>
      </div>

      <div className="mt-5 grid gap-3 lg:grid-cols-3">
        <Card className="space-y-3">
          <h2 className="font-display font-bold">Open reports ({reports.length})</h2>
          {reports.length === 0 && (
            <p className="text-sm text-muted-foreground">No open reports.</p>
          )}
          {reports.map((rep) => {
            const req = snap.requests.find((r) => r.id === rep.request_id);
            return (
              <div key={rep.id} className="space-y-2 rounded-2xl bg-secondary p-3 text-sm">
                <p className="break-words">{rep.reason}</p>
                <div className="flex items-center justify-between gap-2">
                  {req && (
                    <Link
                      to="/requests/$id"
                      params={{ id: req.id }}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      Request #{req.number}
                    </Link>
                  )}
                  <Btn
                    variant="secondary"
                    className="py-1.5"
                    disabled={busy}
                    onClick={() =>
                      action.mutate({
                        name: "pp_review_report",
                        args: { p_actor: me.id, p_report: rep.id },
                        success: "Report marked reviewed.",
                      })
                    }
                  >
                    Mark reviewed
                  </Btn>
                </div>
              </div>
            );
          })}
        </Card>
        <Card className="space-y-3">
          <h2 className="font-display font-bold">Escalated requests ({escalated.length})</h2>
          {escalated.length === 0 && (
            <p className="text-sm text-muted-foreground">Nothing escalated.</p>
          )}
          {escalated.map((r) => (
            <Link
              key={r.id}
              to="/requests/$id"
              params={{ id: r.id }}
              className="block rounded-2xl bg-secondary p-3 text-sm hover:bg-muted-foreground/20"
            >
              #{r.number} · {r.category} · {r.block}
            </Link>
          ))}
        </Card>
        <Card className="space-y-3">
          <h2 className="font-display font-bold">Volunteer approval</h2>
          <p className="text-xs text-muted-foreground">
            Approval is separate from identity verification.
          </p>
          {volunteers.map((v) => (
            <label key={v.id} className="flex items-center justify-between gap-3 text-sm">
              <span className="min-w-0 truncate">
                {v.name} <span className="text-muted-foreground">· {v.department}</span>
              </span>
              <Switch
                aria-label={`Approve ${v.name}`}
                checked={v.approved}
                disabled={busy}
                onCheckedChange={(c) =>
                  action.mutate({
                    name: "pp_set_approved",
                    args: { p_actor: me.id, p_user: v.id, p_approved: c },
                  })
                }
              />
            </label>
          ))}
          <hr className="border-border" />
          <label className="flex items-center justify-between gap-3 text-sm font-semibold">
            Show public leaderboard
            <Switch
              checked={snap.publicLeaderboard}
              disabled={busy}
              onCheckedChange={(c) =>
                action.mutate({ name: "pp_set_leaderboard", args: { p_actor: me.id, p_public: c } })
              }
            />
          </label>
        </Card>
      </div>
    </AppShell>
  );
}
