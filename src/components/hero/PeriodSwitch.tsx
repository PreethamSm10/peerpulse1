import { PERIODS, type Period } from "@/lib/hero-logic";
import { cn } from "@/lib/utils";

export function PeriodSwitch({ value, onChange }: { value: Period; onChange: (p: Period) => void }) {
  return (
    <div role="tablist" aria-label="Leaderboard period" className="mx-5 grid grid-cols-4 rounded-full border border-border bg-card p-1">
      {PERIODS.map((p) => (
        <button
          key={p}
          type="button"
          role="tab"
          aria-selected={value === p}
          onClick={() => onChange(p)}
          className={cn("rounded-full py-2 text-sm font-semibold capitalize transition-all duration-150 active:scale-95", value === p ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}
        >
          {p}
        </button>
      ))}
    </div>
  );
}
