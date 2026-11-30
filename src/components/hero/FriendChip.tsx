import type { Profile } from "@/lib/hero-logic";
import { Avatar } from "./Avatar";

export function FriendChip({ user, points }: { user: Profile; points: number }) {
  return (
    <li className="flex shrink-0 items-center gap-2 rounded-full border border-border bg-card py-1.5 pl-1.5 pr-4">
      <Avatar initials={user.avatar_initials} color={user.avatar_color} size={30} />
      <span className="sr-only">{user.name}</span>
      <span className="font-display text-sm font-bold text-primary">{points} <span className="text-xs text-muted-foreground">PTS</span></span>
    </li>
  );
}
