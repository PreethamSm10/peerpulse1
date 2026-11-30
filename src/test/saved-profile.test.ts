import { describe, expect, it } from "vitest";
import { applySavedProfile } from "@/lib/hero-logic";
import { createSeedState } from "@/data/seed";

const saved = { id: "u-real", name: "Asha", avatar_initials: "A", points: 900, streak: 2, daily_rewards: 0, weekly_missions: 2, joined_mission_ids: ["m1", "m4"] };

describe("saved progress", () => {
  it("loads a hero's saved points, streak and joined missions", () => {
    const s = applySavedProfile(createSeedState(), saved);
    expect(s.me.points).toBe(900);
    expect(s.me.streak).toBe(2);
    expect(s.missions.filter((m) => m.joined).map((m) => m.id)).toEqual(["m1", "m4"]);
  });
  it("replaces the demo user on the leaderboard", () => {
    const s = applySavedProfile(createSeedState(), saved);
    expect(s.leaderboard.some((e) => e.user_id === "neel")).toBe(false);
    expect(s.leaderboard.filter((e) => e.user_id === "u-real")).toHaveLength(4);
  });
});
