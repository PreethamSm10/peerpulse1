import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/hero/AppShell";
import { HomeHeader } from "@/components/hero/HomeHeader";
import { PointsCard } from "@/components/hero/PointsCard";
import { StatTile } from "@/components/hero/StatTile";
import { SectionHeading } from "@/components/hero/SectionHeading";
import { ScrollRow } from "@/components/hero/ScrollRow";
import { FriendChip } from "@/components/hero/FriendChip";
import { MissionCard } from "@/components/hero/MissionCard";
import { MissionSheet } from "@/components/hero/MissionSheet";
import { AchievementCard } from "@/components/hero/AchievementCard";
import { ArticleCard } from "@/components/hero/ArticleCard";
import { useHero } from "@/lib/hero-store";
import { MissionMatcher } from "@/components/hero/MissionMatcher";

export const Route = createFileRoute("/_authenticated/home")({
  head: () => ({
    meta: [
      { title: "Home — HeroPulse" },
      { name: "description", content: "Your points, streaks, missions and achievements." },
      { property: "og:title", content: "Home — HeroPulse" },
      { property: "og:description", content: "Your points, streaks, missions and achievements." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const { state, joinMission, markAchievementsSeen } = useHero();
  const { me } = state;
  const [openId, setOpenId] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const open = state.missions.find((m) => m.id === openId) ?? null;
  const friends = state.users.slice(0, 3);

  return (
    <AppShell>
      <div className="flex flex-col gap-7">
        <HomeHeader name={me.name} />
        <PointsCard me={me} />
        <div className="-mt-3 grid grid-cols-3 gap-3 px-5">
          <StatTile value={`${me.streak}x`} label="Task streak" tone="text-highlight" testId="streak" />
          <StatTile value={String(me.daily_rewards)} label="Daily Rewards" tone="text-success" testId="daily" />
          <StatTile value={String(me.weekly_missions)} label="Weekly Missions" tone="text-stat-blue" testId="weekly" />
        </div>

        <section className="flex flex-col gap-3">
          <SectionHeading title="Friends Leaderboard" />
          <ScrollRow label="Friends">
            {friends.map((f) => <FriendChip key={f.id} user={f} points={f.points} />)}
          </ScrollRow>
        </section>

        <section className="flex flex-col gap-3">
          <SectionHeading title="Latest Missions" extra={<span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Demo</span>} arrowLabel="See all missions" />
          <ScrollRow label="Missions">
            {state.missions.map((m) => <MissionCard key={m.id} mission={m} onOpen={() => setOpenId(m.id)} />)}
          </ScrollRow>
        </section>

        <MissionMatcher onOpen={setOpenId} />

        <section className="flex flex-col gap-3">
          <SectionHeading
            title="New Achievements"
            className="text-highlight"
            extra={state.unseenAchievements > 0 ? (
              <span aria-label={`${state.unseenAchievements} new`} className="rounded-full bg-highlight px-2 py-0.5 text-xs font-bold text-on-light">{state.unseenAchievements}</span>
            ) : null}
          />
          <ScrollRow label="Achievements">
            {state.achievements.filter((a) => a.unlocked).map((a) => <AchievementCard key={a.id} achievement={a} />)}
          </ScrollRow>
          <div className="px-5">
            <button
              type="button"
              aria-expanded={showAll}
              onClick={() => { setShowAll((v) => !v); markAchievementsSeen(); }}
              className="w-full rounded-full border border-primary py-3 font-display font-bold text-primary transition-all duration-150 hover:bg-primary/10 active:scale-[0.98]"
            >
              {showAll ? "Hide achievements" : "View achievements"}
            </button>
          </div>
          {showAll && (
            <ul aria-label="All achievements" className="flex flex-col gap-3 px-5">
              {state.achievements.map((a) => <AchievementCard key={a.id} achievement={a} wide />)}
            </ul>
          )}
        </section>

        <section className="flex flex-col gap-3">
          <SectionHeading title="Reads for heroes" extra={<span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Demo</span>} arrowLabel="See all reads" />
          <ScrollRow label="Articles">
            {state.articles.map((a) => <ArticleCard key={a.id} article={a} />)}
          </ScrollRow>
        </section>
      </div>
      <MissionSheet mission={open} onClose={() => setOpenId(null)} onJoin={joinMission} />
    </AppShell>
  );
}
