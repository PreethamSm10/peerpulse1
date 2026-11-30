import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { applyJoin, applySavedProfile, type HeroState, type SavedProfile } from "./hero-logic";
import { createSeedState } from "@/data/seed";
import { supabase } from "@/integrations/supabase/client";

interface HeroCtx {
  state: HeroState;
  joinMission: (id: string) => void;
  markAchievementsSeen: () => void;
  loadProfile: (p: SavedProfile) => void;
}

const Ctx = createContext<HeroCtx | null>(null);

export function HeroProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<HeroState>(createSeedState);
  const stateRef = useRef(state);
  stateRef.current = state;

  const loadProfile = useCallback((p: SavedProfile) => {
    setState((s) => applySavedProfile(s, p));
  }, []);

  const joinMission = useCallback(async (id: string) => {
    const before = stateRef.current;
    const mission = before.missions.find((m) => m.id === id);
    const res = applyJoin(before, id);
    if (!mission || res.pointsAdded === 0) return;
    setState(res.state);
    toast.success(`+${res.pointsAdded} PTS`);
    if (res.unlockedSupercharged) toast("Achievement unlocked: Supercharged ⚡");

    const { data, error } = await supabase.rpc("join_mission", { p_mission_id: id, p_points: mission.points });
    if (error || !data) {
      setState(before);
      toast.error("Couldn't save that mission. Please try again.");
      return;
    }
    setState((s) => applySavedProfile(s, data));
  }, []);

  const markAchievementsSeen = useCallback(() => {
    setState((s) => ({
      ...s,
      unseenAchievements: 0,
      achievements: s.achievements.map((a) => ({ ...a, seen: a.unlocked ? true : a.seen })),
    }));
  }, []);

  return (
    <Ctx.Provider value={{ state, joinMission: (id) => void joinMission(id), markAchievementsSeen, loadProfile }}>
      {children}
    </Ctx.Provider>
  );
}

export function useHero() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useHero must be used inside HeroProvider");
  return c;
}
