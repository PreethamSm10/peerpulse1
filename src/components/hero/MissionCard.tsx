import type { Mission } from "@/lib/hero-logic";

export function MissionCard({ mission, onOpen }: { mission: Mission; onOpen: () => void }) {
  return (
    <li className="w-[260px] shrink-0">
      <button type="button" onClick={onOpen} className="w-full overflow-hidden rounded-[20px] border border-border bg-card text-left transition-all duration-150 hover:border-primary/60 active:scale-[0.98]">
        <div className="relative flex h-32 items-center justify-center" style={{ background: `var(--${mission.gradient})` }}>
          <span className="text-5xl" aria-hidden="true">{mission.icon_emoji}</span>
          <span className="absolute -right-6 -top-6 size-20 rounded-full bg-cta/10" />
          <span className="absolute -bottom-4 left-4 size-10 rounded-full bg-cta/10" />
          {mission.joined && <span className="absolute left-3 top-3 rounded-full bg-background/80 px-2.5 py-1 text-xs font-semibold">Joined</span>}
        </div>
        <div className="flex items-end justify-between gap-2 p-4">
          <div className="min-w-0">
            <h3 className="truncate font-display font-bold">{mission.title}</h3>
            <p className="mt-1 text-xs text-muted-foreground"><span className="text-success">{mission.distance_km} km away</span> • {mission.heroes_count}+ Heroes</p>
          </div>
          <span className="shrink-0 rounded-full bg-success px-2.5 py-1 text-xs font-bold text-on-light">{mission.points} PTS</span>
        </div>
      </button>
    </li>
  );
}
