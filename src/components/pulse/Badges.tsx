import { cn } from "@/lib/utils";
import type { Priority, Status } from "@/lib/pulse-types";

const statusTone: Record<Status, string> = {
  open: "bg-stat-blue/15 text-stat-blue",
  matched: "bg-indigo/15 text-indigo",
  in_progress: "bg-highlight/15 text-highlight",
  completed: "bg-success/15 text-success",
  cancelled: "bg-muted text-muted-foreground",
  expired: "bg-muted text-muted-foreground",
  escalated: "bg-destructive/15 text-destructive",
};
const statusLabel: Record<Status, string> = {
  open: "Open", matched: "Matched", in_progress: "In Progress", completed: "Completed",
  cancelled: "Cancelled", expired: "Expired", escalated: "Escalated",
};

const pill = "inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-semibold";

export function StatusBadge({ status }: { status: Status }) {
  return <span className={cn(pill, statusTone[status])}>{statusLabel[status]}</span>;
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  const tone = priority === "critical" ? "bg-destructive text-on-light" : priority === "high" ? "bg-highlight/15 text-highlight" : "bg-secondary text-muted-foreground";
  return <span className={cn(pill, tone)}>{priority === "critical" ? "Critical" : priority === "high" ? "High" : "Normal"}</span>;
}

export function DemoBadge() {
  return <span className={cn(pill, "border border-highlight/40 bg-highlight/10 text-highlight")}>Demo data</span>;
}
