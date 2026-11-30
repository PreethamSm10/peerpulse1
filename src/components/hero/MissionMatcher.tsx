import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles } from "lucide-react";
import { recommendMissions } from "@/lib/recommend.functions";
import { useHero } from "@/lib/hero-store";
import { cn } from "@/lib/utils";

const TIMES = [30, 60, 90, 120];

export function MissionMatcher({ onOpen }: { onOpen: (id: string) => void }) {
  const { state } = useHero();
  const [goals, setGoals] = useState("");
  const [minutes, setMinutes] = useState(60);
  const recommend = useServerFn(recommendMissions);
  const m = useMutation({ mutationFn: recommend });
  const result = m.data;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (goals.trim().length < 3) return;
    m.mutate({
      data: {
        goals,
        minutes,
        missions: state.missions.map(({ id, title, description, location, distance_km, points, joined }) => ({ id, title, description, location, distance_km, points, joined })),
      },
    });
  };

  return (
    <section aria-labelledby="matcher-title" className="mx-5 rounded-[20px] border border-border bg-card p-4">
      <h2 id="matcher-title" className="flex items-center gap-2 font-display text-lg font-bold">
        <Sparkles size={20} className="text-primary" /> Find missions for you
      </h2>
      <form onSubmit={submit} className="mt-3 flex flex-col gap-3">
        <label className="text-sm text-muted-foreground" htmlFor="goals">Your fitness goals</label>
        <textarea
          id="goals"
          value={goals}
          onChange={(e) => setGoals(e.target.value)}
          maxLength={500}
          rows={3}
          placeholder="e.g. walk more, build strength, stay active outdoors"
          className="rounded-2xl border border-border bg-background p-3 text-sm placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        />
        <fieldset>
          <legend className="mb-2 text-sm text-muted-foreground">Time you have</legend>
          <div className="grid grid-cols-4 gap-2">
            {TIMES.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={minutes === t}
                onClick={() => setMinutes(t)}
                className={cn("rounded-full border py-2 text-sm font-semibold transition-all duration-150 active:scale-95", minutes === t ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:text-foreground")}
              >
                {t < 60 ? `${t}m` : `${t / 60}h`}
              </button>
            ))}
          </div>
        </fieldset>
        <button
          type="submit"
          disabled={m.isPending || goals.trim().length < 3}
          className="rounded-full bg-primary py-3 font-display font-bold text-primary-foreground transition-all duration-150 hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {m.isPending ? "Finding missions…" : "Suggest missions"}
        </button>
      </form>
      {m.isError && <p role="alert" className="mt-3 text-sm text-destructive">Something went wrong. Please try again.</p>}
      {result?.error && <p role="alert" className="mt-3 text-sm text-muted-foreground">{result.error}</p>}
      {result && result.recommendations.length > 0 && (
        <ul aria-label="Suggested missions" className="mt-4 flex flex-col gap-2">
          {result.recommendations.map((r) => {
            const mission = state.missions.find((x) => x.id === r.missionId);
            if (!mission) return null;
            return (
              <li key={r.missionId}>
                <button type="button" onClick={() => onOpen(mission.id)} className="flex w-full items-start gap-3 rounded-2xl border border-border bg-background p-3 text-left transition-all duration-150 hover:border-primary/60 active:scale-[0.98]">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl text-xl" style={{ background: `var(--${mission.gradient})` }} aria-hidden="true">{mission.icon_emoji}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate font-display font-bold">{mission.title}</span>
                      <span className="shrink-0 rounded-full bg-success px-2 py-0.5 text-xs font-bold text-on-light">{mission.points} PTS</span>
                    </span>
                    <span className="mt-1 block text-xs text-muted-foreground">{r.reason}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
