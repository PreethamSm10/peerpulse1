import { cn } from "@/lib/utils";

export function StatTile({ value, label, tone, testId }: { value: string; label: string; tone: string; testId: string }) {
  return (
    <div className="min-w-0 rounded-2xl border border-border bg-card p-3">
      <p className={cn("font-display text-2xl font-bold", tone)} data-testid={testId}>{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
