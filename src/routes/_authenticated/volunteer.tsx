import { createFileRoute } from "@tanstack/react-router";
import { Switch } from "@/components/ui/switch";
import { AppShell } from "@/components/pulse/AppShell";
import { Card } from "@/components/pulse/Card";
import { MilestoneBar } from "@/components/pulse/MilestoneBar";
import { RequestCard } from "@/components/pulse/RequestCard";
import { RolePrompt } from "@/components/pulse/RolePrompt";
import { RouteError, RouteNotFound } from "@/components/pulse/RouteStates";
import { useNow } from "@/components/pulse/useNow";
import { useMe } from "@/lib/demo-user";
import { pulseQuery, usePulseAction } from "@/lib/pulse-data";
import { verifiedCompletions } from "@/lib/pulse-logic";
import { CATEGORIES } from "@/lib/pulse-types";
import { PageHeading } from "@/components/pulse/PageHeading";
import { StatCard } from "@/components/pulse/StatCard";
import { Award } from "lucide-react";

export const Route = createFileRoute("/_authenticated/volunteer")({
  head: () => ({
    meta: [
      { title: "Volunteer dashboard — PeerPulse" },
      {
        name: "description",
        content: "Your availability, assignments and verified contributions.",
      },
      { property: "og:title", content: "Volunteer dashboard — PeerPulse" },
      {
        property: "og:description",
        content: "Your availability, assignments and verified contributions.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(pulseQuery(context.userId)),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: VolunteerDashboard,
});

function VolunteerDashboard() {
  const { me, snap } = useMe();
  const now = useNow();
  const action = usePulseAction();
  if (!me || me.role !== "volunteer")
    return (
      <AppShell>
        <RolePrompt role="volunteer" />
      </AppShell>
    );
  const myClaims = new Set(
    snap.claims.filter((c) => c.volunteer_id === me.id).map((c) => c.request_id),
  );
  const active = snap.requests.filter(
    (r) => myClaims.has(r.id) && ["matched", "in_progress"].includes(r.status),
  );
  const verified = verifiedCompletions(snap).filter((v) => v.volunteerId === me.id);
  const save = (availability: string, interests: string[]) =>
    action.mutate({
      name: "pp_update_volunteer",
      args: { p_actor: me.id, p_availability: availability, p_interests: interests },
    });

  return (
    <AppShell>
      <PageHeading accent="Real impact.">A little help.</PageHeading>
      <p className="mt-4 font-semibold">{me.name}</p>
      <p className="text-sm text-muted-foreground">
        {me.department}
        {me.approved ? " · approved volunteer" : ""}
      </p>
      <div className="mt-5 grid grid-cols-3 gap-2">
        <StatCard label="Confirmed help" value={verified.length} />
        <StatCard label="Assignments" value={active.length} />
        <StatCard label="Interests" value={me.interests.length} />
      </div>
      <Card className="mt-5 flex items-center justify-between gap-3">
        <div>
          <p className="font-semibold">
            {me.availability === "available" ? "Available" : "Unavailable"}
          </p>
          <p className="text-xs text-muted-foreground">
            Unavailable volunteers don't see new requests.
          </p>
        </div>
        <Switch
          aria-label="Availability"
          checked={me.availability === "available"}
          disabled={action.isPending}
          onCheckedChange={(v) => save(v ? "available" : "unavailable", me.interests)}
        />
      </Card>
      <Card className="mt-3">
        <fieldset>
          <legend className="font-semibold">Interests</legend>
          <p className="text-xs text-muted-foreground">Used for "Recommended for you".</p>
          <div className="mt-3 space-y-2">
            {CATEGORIES.map((c) => (
              <label key={c} className="flex items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  className="size-5 accent-[var(--primary)]"
                  checked={me.interests.includes(c)}
                  disabled={action.isPending}
                  onChange={(e) =>
                    save(
                      me.availability,
                      e.target.checked ? [...me.interests, c] : me.interests.filter((i) => i !== c),
                    )
                  }
                />
                {c}
              </label>
            ))}
          </div>
        </fieldset>
      </Card>
      <Card className="mt-5">
        <p className="mb-3 flex items-center gap-2 font-semibold">
          <Award className="text-highlight" size={22} /> {verified.length} verified contribution
          {verified.length === 1 ? "" : "s"}
        </p>
        <MilestoneBar count={verified.length} />
      </Card>
      <section className="mt-6 space-y-3" aria-labelledby="act-h">
        <h2 id="act-h" className="font-display text-lg font-bold">
          Active assignments ({active.length})
        </h2>
        {active.length === 0 && (
          <p className="text-sm text-muted-foreground">
            No active assignments. Claim one from the feed.
          </p>
        )}
        {active.map((r) => (
          <RequestCard key={r.id} request={r} now={now} />
        ))}
      </section>
      <section className="mt-6 space-y-2" aria-labelledby="hist-h">
        <h2 id="hist-h" className="font-display text-lg font-bold">
          Contribution history
        </h2>
        <p className="text-xs text-muted-foreground">
          Only completions confirmed by the requester.
        </p>
        {verified.map(({ request: r }) => (
          <Card key={r.id} className="flex items-center justify-between gap-3 p-3">
            <span className="min-w-0 truncate text-sm">
              #{r.number} · {r.category}
            </span>
            <span className="shrink-0 text-xs text-muted-foreground">
              {r.confirmed_at ? new Date(r.confirmed_at).toLocaleDateString() : ""}
            </span>
          </Card>
        ))}
      </section>
    </AppShell>
  );
}
