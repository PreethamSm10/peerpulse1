import { MoreHorizontal } from "lucide-react";
import type { Profile } from "@/lib/hero-logic";
import { Avatar } from "./Avatar";
import { IconButton } from "./IconButton";

export function PointsCard({ me }: { me: Profile }) {
  return (
    <section aria-label="Your points" className="mx-5 flex items-center gap-4 rounded-[20px] border border-border bg-card p-4">
      <Avatar initials={me.avatar_initials} color={me.avatar_color} size={52} />
      <p className="min-w-0 flex-1 font-display">
        <span className="text-4xl font-bold text-primary" data-testid="points">{me.points}</span>
        <span className="ml-1.5 text-xs font-semibold text-muted-foreground">PTS</span>
      </p>
      <IconButton label="More options"><MoreHorizontal size={20} /></IconButton>
    </section>
  );
}
