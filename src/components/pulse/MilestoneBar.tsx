import { milestoneFor } from "@/lib/pulse-logic";

export function MilestoneBar({ count }: { count: number }) {
  const m = milestoneFor(count);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="font-semibold">{m.current ?? "No milestone yet"}</span>
        <span className="text-xs text-muted-foreground">
          {m.next ? `Next: ${m.next.name} (${m.next.at})` : "All milestones reached"}
        </span>
      </div>
      <div
        className="mt-2 h-2.5 overflow-hidden rounded-full bg-secondary"
        role="progressbar"
        aria-label="Recognition milestone progress"
        aria-valuenow={m.progress}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${m.progress}%` }}
        />
      </div>
      <p className="mt-1.5 text-xs text-muted-foreground">
        Recognition milestone, not an official award.
      </p>
    </div>
  );
}
