import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/pulse/AppShell";
import { Card } from "@/components/pulse/Card";
import { RouteError, RouteNotFound } from "@/components/pulse/RouteStates";
import { useMe } from "@/lib/demo-user";
import { pulseQuery } from "@/lib/pulse-data";
import { departmentLeaderboard, milestoneFor } from "@/lib/pulse-logic";
import { useState } from "react";
import { Award, Trophy, Users } from "lucide-react";
import { PageHeading } from "@/components/pulse/PageHeading";
import { Btn } from "@/components/pulse/Btn";
import { StatCard } from "@/components/pulse/StatCard";
import { useNow } from "@/components/pulse/useNow";
import { PERIODS, recognitionWindow, type RecognitionPeriod } from "@/lib/recognition-view";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/recognition")({
  head: () => ({
    meta: [
      { title: "Recognition — PeerPulse" },
      { name: "description", content: "Department contributions from verified campus help." },
      { property: "og:title", content: "Recognition — PeerPulse" },
      {
        property: "og:description",
        content: "Department contributions from verified campus help.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(pulseQuery(context.userId)),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: Recognition,
});

function Recognition() {
  const { snap } = useMe();
  const now = useNow();
  const [period, setPeriod] = useState<RecognitionPeriod>("year");
  const board = departmentLeaderboard(recognitionWindow(snap, period, now));
  const total = board.reduce((n, d) => n + d.total, 0);
  const people = board.reduce((n, d) => n + d.people.length, 0);
  const medals = [
    "text-highlight border-highlight",
    "text-silver border-silver",
    "text-bronze border-bronze",
  ];
  return (
    <AppShell>
      <PageHeading accent="Worth celebrating.">Campus kindness.</PageHeading>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Requester-confirmed contributions. Campus kindness, recognised.
      </p>
      {snap.publicLeaderboard && (
        <div className="mt-5 grid grid-cols-3 gap-2">
          <StatCard label="Confirmed help" value={total} />
          <StatCard label="Volunteers" value={people} />
          <StatCard label="Departments" value={board.length} />
        </div>
      )}
      <h2 className="mt-8 font-display text-xl font-bold">Department leaderboard</h2>
      <div
        className="mt-4 grid grid-cols-4 rounded-full bg-secondary p-1"
        role="group"
        aria-label="Leaderboard period"
      >
        {PERIODS.map((p) => (
          <Btn
            key={p}
            variant="secondary"
            aria-pressed={period === p}
            onClick={() => setPeriod(p)}
            className={cn(
              "border-0 px-2 py-2 text-xs capitalize",
              period === p
                ? "bg-primary text-primary-foreground hover:bg-primary"
                : "bg-transparent text-muted-foreground",
            )}
          >
            {p}
          </Btn>
        ))}
      </div>
      {!snap.publicLeaderboard ? (
        <p className="mt-6 text-sm font-semibold">Leaderboard hidden by department settings</p>
      ) : (
        <ol className="mt-5 space-y-3">
          {board.length === 0 && (
            <li className="py-6 text-sm text-muted-foreground">
              No confirmed contributions this {period}.
            </li>
          )}
          {board.map((d, i) => (
            <li key={d.department}>
              <Card>
                <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                  <span className="text-xs font-semibold text-muted-foreground">#{i + 1}</span>
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold">{d.department}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      <span className="font-display text-xl font-bold text-primary">{d.total}</span>{" "}
                      confirmed
                    </p>
                  </div>
                  <span
                    className={cn(
                      "grid size-11 shrink-0 place-items-center rounded-full border-2",
                      medals[i] ?? "text-muted-foreground border-border",
                    )}
                    aria-label={i < 3 ? `${["Gold", "Silver", "Bronze"][i]} medal` : "Department"}
                  >
                    {i < 3 ? <Award size={24} /> : <Users size={22} />}
                  </span>
                </div>
                <ul className="mt-4 space-y-3 border-t border-border pt-3">
                  {d.people.map((p) => {
                    const m = milestoneFor(p.count);
                    return (
                      <li
                        key={p.name}
                        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 text-sm"
                      >
                        <div className="min-w-0">
                          <p className="truncate">{p.name}</p>
                          {m.current && (
                            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-highlight/10 px-2 py-1 text-[11px] font-semibold text-highlight">
                              <Trophy size={11} />
                              {m.current}
                            </span>
                          )}
                        </div>
                        <span className="font-display font-bold text-muted-foreground">
                          {p.count}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </Card>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-8 text-center text-xs text-muted-foreground">
        PeerPulse measures contributions. Departments give recognition.
      </p>
    </AppShell>
  );
}
