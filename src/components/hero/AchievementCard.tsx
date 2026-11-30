import { Lock, Trophy } from "lucide-react";
import type { Achievement } from "@/lib/hero-logic";
import { cn } from "@/lib/utils";

export function AchievementCard({ achievement, wide }: { achievement: Achievement; wide?: boolean }) {
  const { unlocked } = achievement;
  return (
    <li className={cn("flex shrink-0 items-center gap-3 rounded-[20px] border border-border bg-card p-4", wide ? "w-full" : "w-[250px]", !unlocked && "opacity-60")}>
      <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-full", unlocked ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground")}>
        {unlocked ? <Trophy size={20} /> : <Lock size={20} />}
      </span>
      <div className="min-w-0">
        <h3 className="font-display font-bold">{achievement.title}</h3>
        <p className="text-xs text-muted-foreground">{unlocked ? achievement.subtitle : `Locked · ${achievement.subtitle}`}</p>
      </div>
    </li>
  );
}
