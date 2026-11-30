import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { applyJoin, type HeroState } from "./hero-logic";
import { createSeedState } from "@/data/seed";

interface HeroCtx {
  state: HeroState;
  joinMission: (id: string) => void;
  markAchievementsSeen: () => void;
}

const Ctx = createContext<HeroCtx | null>(null);

export function HeroProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<HeroState>(createSeedState);

  const joinMission = useCallback(
    (id: string) => {
      const res = applyJoin(state, id);
      if (res.pointsAdded === 0) return;
      setState(res.state);
      toast.success(`+${res.pointsAdded} PTS`);
      if (res.unlockedSupercharged) toast("Achievement unlocked: Supercharged ⚡");
    },
    [state],
  );

  const markAchievementsSeen = useCallback(() => {
    setState((s) => ({
      ...s,
      unseenAchievements: 0,
      achievements: s.achievements.map((a) => ({ ...a, seen: a.unlocked ? true : a.seen })),
    }));
  }, []);

  return <Ctx.Provider value={{ state, joinMission, markAchievementsSeen }}>{children}</Ctx.Provider>;
}

export function useHero() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useHero must be used inside HeroProvider");
  return c;
}
