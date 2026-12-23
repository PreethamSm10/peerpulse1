import { createFileRoute, notFound } from "@tanstack/react-router";
import { Eye } from "lucide-react";
import { CompletionView } from "@/components/pulse/CompletionView";
import { AppShell } from "@/components/pulse/AppShell";
import { PriorityBadge, StatusBadge } from "@/components/pulse/Badges";
import { Btn } from "@/components/pulse/Btn";
import { Card } from "@/components/pulse/Card";
import { ChatPanel } from "@/components/pulse/ChatPanel";
import { EmergencyPanel } from "@/components/pulse/EmergencyPanel";
import { ReportDialog } from "@/components/pulse/ReportDialog";
import { RolePrompt } from "@/components/pulse/RolePrompt";
import { RouteError, RouteNotFound } from "@/components/pulse/RouteStates";
import { Timeline } from "@/components/pulse/Timeline";
import { useNow } from "@/components/pulse/useNow";
import { useMe } from "@/lib/demo-user";
import { pulseQuery, usePulseAction } from "@/lib/pulse-data";
import { canClaim, claimFor, isExpired } from "@/lib/pulse-logic";

export const Route = createFileRoute("/_authenticated/requests/$id")({
  head: () => ({
    meta: [
      { title: "Request — PeerPulse" },
      { name: "description", content: "Campus request status, chat and actions." },
      { property: "og:title", content: "Request — PeerPulse" },
      { property: "og:description", content: "Campus request status, chat and actions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: async ({ context, params }) => {
    const snap = await context.queryClient.fetchQuery(pulseQuery(context.userId));
    if (!snap.requests.some((r) => r.id === params.id)) throw notFound();
  },
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: RequestDetail,
});

function RequestDetail() {
  const { id } = Route.useParams();
  const { me, snap } = useMe();
  const now = useNow();
  const action = usePulseAction();
  const r = snap.requests.find((x) => x.id === id);
  if (!me)
    return (
      <AppShell>
        <RolePrompt />
      </AppShell>
    );
  if (!r)
    return (
      <AppShell>
        <p className="text-sm text-muted-foreground">This request no longer exists.</p>
      </AppShell>
    );

  const claim = claimFor(snap, r.id);
  const volunteer = snap.users.find((u) => u.id === claim?.volunteer_id);
  const isRequester = me.id === r.requester_id;
  const isAssigned = !!claim && me.id === claim.volunteer_id;
  const isAdmin = me.role === "admin";
  const privileged = isRequester || isAssigned || isAdmin;
  const expired = isExpired(r, now);
  const act = (a: string, success: string) =>
    action.mutate({
      name: "pp_act",
      args: { p_actor: me.id, p_request: r.id, p_action: a },
      success,
    });
  const busy = action.isPending;
  const canEscalate =
    !["completed", "cancelled", "escalated"].includes(r.status) &&
    (isAdmin || isRequester || r.priority === "critical");
  const openReports = snap.reports.filter((x) => x.request_id === r.id && x.status === "open");

  return (
    <AppShell>
      {isAdmin && (
        <p className="mb-4 flex items-center gap-2 rounded-2xl border border-highlight/40 bg-highlight/10 px-3 py-2 text-xs font-semibold text-highlight">
          <Eye size={14} /> Administrative access
        </p>
      )}
      {privileged && r.status === "completed" && (
        <CompletionView confirmed={r.confirmed_by_requester} role={me.role} />
      )}
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-display text-sm font-bold text-muted-foreground">#{r.number}</span>
        <PriorityBadge priority={r.priority} />
        <StatusBadge status={expired ? "expired" : r.status} />
      </div>
      <p className="mt-4 text-xs font-semibold text-primary">{r.category}</p>
      <h1 className="mt-2 break-words font-display text-3xl font-bold leading-tight">
        {r.description}
      </h1>
      <dl className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-sm">
        <dt className="text-muted-foreground">Category</dt>
        <dd>{r.category}</dd>
        <dt className="text-muted-foreground">Block</dt>
        <dd>{r.block}</dd>
        <dt className="text-muted-foreground">Created</dt>
        <dd>{new Date(r.created_at).toLocaleString()}</dd>
        <dt className="text-muted-foreground">Deadline</dt>
        <dd>{r.deadline ? new Date(r.deadline).toLocaleString() : "None"}</dd>
        {privileged && (
          <>
            <dt className="text-muted-foreground">Volunteer</dt>
            <dd>{volunteer?.name ?? "Not assigned yet"}</dd>
          </>
        )}
      </dl>

      {r.priority === "critical" && (
        <div className="mt-5">
          <EmergencyPanel
            canEscalate={canEscalate}
            pending={busy}
            onEscalate={() => act("escalate", "Escalated. Campus admins have been notified.")}
          />
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        {me.role === "volunteer" && !claim && r.priority !== "critical" && (
          <Btn
            disabled={!canClaim(r, now) || busy}
            onClick={() =>
              action.mutate({
                name: "pp_claim",
                args: { p_actor: me.id, p_request: r.id },
                success: "Claimed! The requester has been notified.",
              })
            }
          >
            {expired ? "Expired" : "Claim request"}
          </Btn>
        )}
        {isAssigned && r.status === "matched" && (
          <Btn disabled={busy} onClick={() => act("start", "Marked as in progress.")}>
            Start helping
          </Btn>
        )}
        {isAssigned && r.status === "in_progress" && (
          <Btn
            variant="teal"
            disabled={busy}
            onClick={() =>
              act("complete", "Marked completed. Waiting for the requester to confirm.")
            }
          >
            Mark completed
          </Btn>
        )}
        {isRequester && r.status === "completed" && !r.confirmed_by_requester && (
          <>
            <Btn
              variant="teal"
              disabled={busy}
              onClick={() => act("confirm", "Thanks for confirming!")}
            >
              Confirm help received
            </Btn>
            <Btn
              variant="secondary"
              disabled={busy}
              onClick={() => act("not_resolved", "Reopened for another volunteer.")}
            >
              Not resolved
            </Btn>
          </>
        )}
        {isRequester && ["open", "matched"].includes(r.status) && (
          <Btn
            variant="secondary"
            disabled={busy}
            onClick={() => act("cancel", "Request cancelled.")}
          >
            Cancel request
          </Btn>
        )}
        {isAdmin && r.priority !== "critical" && canEscalate && (
          <Btn
            variant="danger"
            disabled={busy}
            onClick={() => act("escalate", "Escalated to campus support.")}
          >
            Escalate
          </Btn>
        )}
        {(isRequester || isAssigned) && <ReportDialog actorId={me.id} requestId={r.id} />}
      </div>

      {isAdmin && openReports.length > 0 && (
        <Card className="mt-5 space-y-2">
          <h2 className="font-display font-bold">Open reports</h2>
          {openReports.map((rep) => (
            <div key={rep.id} className="flex items-center justify-between gap-3 text-sm">
              <span className="min-w-0 break-words">{rep.reason}</span>
              <Btn
                variant="secondary"
                className="shrink-0 py-1.5"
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
          ))}
        </Card>
      )}

      <Card className="mt-5">
        <h2 className="mb-4 font-display font-bold">Status timeline</h2>
        <Timeline events={snap.events.filter((e) => e.request_id === r.id)} />
      </Card>

      {privileged && claim && (
        <Card className="mt-5">
          <h2 className="mb-3 font-display font-bold">Private chat</h2>
          <ChatPanel
            me={me}
            requestId={r.id}
            users={snap.users}
            readOnly={isAdmin && !isRequester && !isAssigned}
            messages={snap.messages.filter((m) => m.request_id === r.id)}
          />
        </Card>
      )}
    </AppShell>
  );
}
