import { Link } from "@tanstack/react-router";
import { Clock, MapPin } from "lucide-react";
import type { ReactNode } from "react";
import { isExpired, timeRemaining } from "@/lib/pulse-logic";
import type { PRequest } from "@/lib/pulse-types";
import { PriorityBadge, StatusBadge } from "./Badges";
import { Card } from "./Card";

export function RequestCard({ request: r, now, reason, action }: { request: PRequest; now: number; reason?: string | undefined; action?: ReactNode }) {
  const expired = isExpired(r, now);
  const remaining = timeRemaining(r.deadline, now);
  return (
    <Card className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <PriorityBadge priority={r.priority} />
        <StatusBadge status={expired ? "expired" : r.status} />
        {r.priority === "high" && !expired && <span className="text-xs font-semibold text-highlight">Time-sensitive</span>}
      </div>
      <Link to="/requests/$id" params={{ id: r.id }} className="block rounded-md hover:text-primary">
        <p className="text-xs font-medium text-muted-foreground">{r.category}</p>
        <p className="mt-0.5 font-medium leading-snug">{r.description}</p>
      </Link>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1"><MapPin size={13} /> {r.block}</span>
        {remaining && <span className="inline-flex items-center gap-1"><Clock size={13} /> {expired ? "Expired" : remaining}</span>}
      </div>
      {reason && <p className="text-xs font-semibold text-teal">{reason}</p>}
      {action}
    </Card>
  );
}
