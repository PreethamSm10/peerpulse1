import { describe, expect, it } from "vitest";
import { applyJoin, PERIODS, sortLeaderboard } from "@/lib/hero-logic";
import { createSeedState } from "@/data/seed";

describe("hero logic", () => {
  it("joining a mission adds points, streak and weekly missions", () => {
    const { state } = applyJoin(createSeedState(), "m1");
    expect(state.me.points).toBe(12900);
    expect(state.me.streak).toBe(15);
    expect(state.me.weekly_missions).toBe(22);
    expect(state.missions.find((m) => m.id === "m1")?.joined).toBe(true);
  });

  it("joining the same mission twice does nothing", () => {
    const once = applyJoin(createSeedState(), "m1").state;
    expect(applyJoin(once, "m1").state.me.points).toBe(12900);
  });

  it("the 5th joined mission unlocks Supercharged", () => {
    let s = createSeedState();
    const results = ["m1", "m2", "m3", "m4", "m5"].map((id) => {
      const r = applyJoin(s, id);
      s = r.state;
      return r.unlockedSupercharged;
    });
    expect(results).toEqual([false, false, false, false, true]);
  });

  it("each period sorts by points descending", () => {
    const s = createSeedState();
    for (const p of PERIODS) {
      const rows = sortLeaderboard(s, p);
      expect(rows.length).toBe(12);
      rows.slice(1).forEach((r, i) => expect(rows[i]!.points).toBeGreaterThanOrEqual(r.points));
    }
  });
});
