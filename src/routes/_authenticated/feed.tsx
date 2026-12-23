import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AppShell } from "@/components/pulse/AppShell";
import { Btn } from "@/components/pulse/Btn";
import { inputCls } from "@/components/pulse/Field";
import { RequestCard } from "@/components/pulse/RequestCard";
import { RolePrompt } from "@/components/pulse/RolePrompt";
import { RouteError, RouteNotFound } from "@/components/pulse/RouteStates";
import { useNow } from "@/components/pulse/useNow";
import { useMe } from "@/lib/demo-user";
import { pulseQuery, usePulseAction } from "@/lib/pulse-data";
import { canClaim, feedFor, isExpired, recommendedFor } from "@/lib/pulse-logic";
import { BLOCKS, CATEGORIES, type PRequest } from "@/lib/pulse-types";
import { cn } from "@/lib/utils";
import { PageHeading } from "@/components/pulse/PageHeading";
import { StatCard } from "@/components/pulse/StatCard";
import { verifiedCompletions } from "@/lib/pulse-logic";

export const Route = createFileRoute("/_authenticated/feed")({
  head: () => ({
    meta: [
      { title: "Volunteer feed — PeerPulse" },
      { name: "description", content: "Open campus requests you can help with." },
      { property: "og:title", content: "Volunteer feed — PeerPulse" },
      { property: "og:description", content: "Open campus requests you can help with." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(pulseQuery(context.userId)),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: Feed,
});

function Feed() {
  const { me, snap } = useMe();
  const now = useNow();
  const qc = useQueryClient();
  const action = usePulseAction();
  const [cat, setCat] = useState("");
  const [prio, setPrio] = useState("");
  const [block, setBlock] = useState("");
  if (!me || me.role !== "volunteer")
    return (
      <AppShell>
        <RolePrompt role="volunteer" />
      </AppShell>
    );

  const all = feedFor(snap, me, now);
  const list = all.filter(
    (r) =>
      (!cat || r.category === cat) &&
      (!prio || r.priority === prio) &&
      (!block || r.block === block),
  );
  const recommended = recommendedFor(all, me, now);

  const claimButton = (r: PRequest) => {
    if (r.priority === "critical")
      return (
        <p className="rounded-2xl bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive">
          Critical: cannot be claimed. Open it for emergency contacts.
        </p>
      );
    if (isExpired(r, now))
      return (
        <Btn variant="secondary" className="w-full" disabled>
          Expired
        </Btn>
      );
    return (
      <Btn
        className="w-full"
        disabled={!canClaim(r, now) || action.isPending}
        onClick={() =>
          action.mutate(
            {
              name: "pp_claim",
              args: { p_actor: me.id, p_request: r.id },
              success: "Claimed! The requester has been notified.",
            },
            { onError: () => void qc.invalidateQueries({ queryKey: ["pulse"] }) },
          )
        }
      >
        Claim request
      </Btn>
    );
  };

  const filter = (
    label: string,
    value: string,
    set: (v: string) => void,
    options: readonly string[],
  ) => (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => set(e.target.value)}
      className={cn(inputCls, "w-auto shrink-0 rounded-full py-2")}
    >
      <option value="">{label}: all</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );

  return (
    <AppShell>
      <PageHeading accent="Lend a hand.">Your campus calls.</PageHeading>
      <div className="mt-5 grid grid-cols-3 gap-2">
        <StatCard label="Open requests" value={all.filter((r) => !isExpired(r, now)).length} />
        <StatCard label="For you" value={recommended.length} />
        <StatCard
          label="Confirmed help"
          value={verifiedCompletions(snap).filter((v) => v.volunteerId === me.id).length}
        />
      </div>
      {me.availability !== "available" ? (
        <p className="mt-4 text-sm text-muted-foreground">
          You're set as unavailable, so new requests are hidden. Turn availability on in your
          dashboard.
        </p>
      ) : (
        <>
          {recommended.length > 0 && (
            <section className="mt-7 space-y-3" aria-labelledby="rec-h">
              <h2 id="rec-h" className="font-display text-lg font-bold">
                Recommended <span className="text-primary">for you</span>
              </h2>
              <div className="request-carousel no-scrollbar">
                {recommended.map(({ request, reason }) => (
                  <RequestCard
                    key={request.id}
                    request={request}
                    now={now}
                    reason={reason}
                    action={claimButton(request)}
                    visual
                  />
                ))}
              </div>
            </section>
          )}
          <div
            className="no-scrollbar -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 pb-1"
            role="group"
            aria-label="Filters"
          >
            {filter("Category", cat, setCat, CATEGORIES)}
            {filter("Priority", prio, setPrio, ["normal", "high", "critical"])}
            {filter("Block", block, setBlock, BLOCKS)}
          </div>
          <section className="mt-4 space-y-3" aria-label="All requests">
            <h2 className="font-display text-lg font-bold">
              Campus requests <span className="text-muted-foreground text-sm">({list.length})</span>
            </h2>
            {list.length === 0 && (
              <p className="text-sm text-muted-foreground">No requests match these filters.</p>
            )}
            {list.map((r) => (
              <RequestCard key={r.id} request={r} now={now} action={claimButton(r)} />
            ))}
          </section>
        </>
      )}
    </AppShell>
  );
}
