import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Award, CheckCircle2, Gift, HandHeart } from "lucide-react";
import { AppShell } from "@/components/hero/AppShell";
import { HomeHeader } from "@/components/hero/HomeHeader";
import { Avatar } from "@/components/hero/Avatar";
import { PeriodSwitch } from "@/components/hero/PeriodSwitch";
import { LeaderboardRow } from "@/components/hero/LeaderboardRow";
import { sortLeaderboard, type Period } from "@/lib/hero-logic";
import { useHero } from "@/lib/hero-store";

export const Route = createFileRoute("/_authenticated/ranks")({
  head: () => ({
    meta: [
      { title: "Ranks — HeroPulse" },
      { name: "description", content: "See where you stand on the hero leaderboard." },
      { property: "og:title", content: "Ranks — HeroPulse" },
      { property: "og:description", content: "See where you stand on the hero leaderboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Ranks,
});

function Ranks() {
  const { state } = useHero();
  const { me } = state;
  const [period, setPeriod] = useState<Period>("week");
  const rows = sortLeaderboard(state, period);
  const stats = [
    { Icon: Award, label: "12 Achievements" },
    { Icon: HandHeart, label: "2 participations" },
    { Icon: CheckCircle2, label: "25 tasks completed" },
    { Icon: Gift, label: "25 Rewards" },
  ];

  return (
    <AppShell>
      <div className="flex flex-col gap-6">
        <HomeHeader name={me.name} />
        <section aria-label="Your rank" className="flex items-center gap-3 px-5">
          <Avatar initials={me.avatar_initials} color={me.avatar_color} size={52} />
          <span className="shrink-0 rounded-full border border-highlight px-3 py-1 text-sm font-bold text-highlight">Rank #{me.rank}</span>
          <p className="ml-auto font-display">
            <span className="text-3xl font-bold text-primary" data-testid="rank-points">{me.points}</span>
            <span className="ml-1 text-xs font-semibold text-muted-foreground">PTS</span>
          </p>
        </section>
        <ul className="grid grid-cols-2 gap-3 px-5">
          {stats.map(({ Icon, label }) => (
            <li key={label} className="flex items-center gap-2 rounded-2xl border border-border bg-card px-3 py-3 text-sm">
              <Icon size={20} className="shrink-0 text-primary" />
              <span className="min-w-0">{label}</span>
            </li>
          ))}
        </ul>
        <h1 className="px-5 font-display text-3xl font-bold">Leaderboard</h1>
        <PeriodSwitch value={period} onChange={setPeriod} />
        <ol className="flex flex-col gap-2 px-5">
          {rows.map((r) => <LeaderboardRow key={r.user.id} row={r} isMe={r.user.id === me.id} />)}
        </ol>
      </div>
    </AppShell>
  );
}
