import type { RankedRow } from "@/lib/hero-logic";
import { cn } from "@/lib/utils";
import { Avatar } from "./Avatar";

const medal: Record<number, string> = { 1: "ring-highlight text-highlight", 2: "ring-silver text-silver", 3: "ring-bronze text-bronze" };

export function LeaderboardRow({ row, isMe }: { row: RankedRow; isMe: boolean }) {
  const m = medal[row.rank];
  return (
    <li data-testid="leaderboard-row" className={cn("flex items-center gap-3 rounded-[20px] border bg-card px-4 py-3", isMe ? "border-primary/70" : "border-border")}>
      <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold", m ? `ring-2 ${m}` : "text-muted-foreground")}>#{row.rank}</span>
      <Avatar initials={row.user.avatar_initials} color={row.user.avatar_color} size={36} />
      <span className="min-w-0 flex-1 truncate font-medium">{isMe ? `${row.user.name} (you)` : row.user.name}</span>
      <span className="shrink-0 font-display font-bold text-primary">{row.points} <span className="text-xs text-muted-foreground">PTS</span></span>
    </li>
  );
}
