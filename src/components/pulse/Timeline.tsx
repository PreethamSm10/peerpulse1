import type { PEvent } from "@/lib/pulse-types";

export function Timeline({ events }: { events: PEvent[] }) {
  return (
    <ol className="space-y-3 border-l-2 border-border pl-4">
      {events.map((e) => (
        <li key={e.id} className="relative">
          <span
            className="absolute -left-[23px] top-1.5 size-3 rounded-full bg-primary"
            aria-hidden="true"
          />
          <p className="text-sm font-medium">{e.label}</p>
          <p className="text-xs text-muted-foreground">{new Date(e.at).toLocaleString()}</p>
        </li>
      ))}
    </ol>
  );
}
