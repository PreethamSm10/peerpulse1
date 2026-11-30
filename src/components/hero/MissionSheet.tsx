import { MapPin } from "lucide-react";
import type { Mission } from "@/lib/hero-logic";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";

export function MissionSheet({ mission, onClose, onJoin }: { mission: Mission | null; onClose: () => void; onJoin: (id: string) => void }) {
  return (
    <Drawer open={mission !== null} onOpenChange={(o) => !o && onClose()}>
      <DrawerContent className="mx-auto max-w-[390px] border-border bg-card">
        {mission && (
          <div className="px-5 pb-8 pt-4">
            <div className="flex h-28 items-center justify-center rounded-[20px]" style={{ background: `var(--${mission.gradient})` }}>
              <span className="text-5xl" aria-hidden="true">{mission.icon_emoji}</span>
            </div>
            <span className="mt-4 inline-block rounded-full border border-border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Demo mission</span>
            <DrawerTitle className="mt-2 font-display text-xl font-bold">{mission.title}</DrawerTitle>
            <p className="mt-1 text-sm text-muted-foreground"><span className="text-success">{mission.distance_km} km away</span> • {mission.heroes_count}+ Heroes • <span className="font-semibold text-success">{mission.points} PTS</span></p>
            <p className="mt-2 flex items-center gap-1.5 text-sm"><MapPin size={16} className="shrink-0 text-primary" />{mission.location}</p>
            <DrawerDescription className="mt-3 text-sm leading-relaxed text-muted-foreground">{mission.description}</DrawerDescription>
            <button
              type="button"
              disabled={mission.joined}
              onClick={() => onJoin(mission.id)}
              className="mt-6 w-full rounded-full bg-primary py-3.5 font-display font-bold text-primary-foreground transition-all duration-150 hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground"
            >
              {mission.joined ? "Joined" : "Join Mission"}
            </button>
          </div>
        )}
      </DrawerContent>
    </Drawer>
  );
}
