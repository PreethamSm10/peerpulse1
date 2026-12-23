import { describe, expect, it } from "vitest";
import {
  analyticsCsv,
  canClaim,
  milestoneFor,
  sortFeed,
  suggestCategory,
  verifiedCompletions,
} from "@/lib/pulse-logic";
import type { PRequest, Snapshot } from "@/lib/pulse-types";

const now = Date.parse("2026-11-30T10:00:00Z");
const req = (o: Partial<PRequest>): PRequest => ({
  id: "r",
  number: 1,
  requester_id: "s",
  category: "General Assistance",
  priority: "normal",
  description: "x",
  block: "Library",
  department: "Civil",
  deadline: null,
  status: "open",
  created_at: "2026-11-30T09:00:00Z",
  completed_at: null,
  confirmed_by_requester: false,
  confirmed_at: null,
  ...o,
});
const snap = (o: Partial<Snapshot>): Snapshot => ({
  users: [],
  requests: [],
  claims: [],
  messages: [],
  notifications: [],
  reports: [],
  events: [],
  publicLeaderboard: true,
  ...o,
});

describe("PeerPulse rules", () => {
  it("suggests a category from keywords", () => {
    expect(suggestCategory("Need a spare calculator for my lab")).toBe("Equipment and Resources");
    expect(suggestCategory("Notes for the last lecture")).toBe("Academic Assistance");
    expect(suggestCategory("hello")).toBeNull();
  });
  it("never lets critical or expired requests be claimed", () => {
    expect(canClaim(req({ priority: "critical" }), now)).toBe(false);
    expect(canClaim(req({ deadline: "2026-11-30T09:59:00Z" }), now)).toBe(false);
    expect(canClaim(req({ priority: "high" }), now)).toBe(true);
  });
  it("sorts by priority then time remaining", () => {
    const out = sortFeed([
      req({ id: "a" }),
      req({ id: "b", priority: "high", deadline: "2026-11-30T15:00:00Z" }),
      req({ id: "c", priority: "high", deadline: "2026-11-30T11:00:00Z" }),
    ]);
    expect(out.map((r) => r.id)).toEqual(["c", "b", "a"]);
  });
  it("counts completions only after requester confirmation", () => {
    const s = snap({
      requests: [
        req({ id: "a", status: "completed", confirmed_by_requester: false }),
        req({ id: "b", status: "completed", confirmed_by_requester: true }),
      ],
      claims: [
        { id: "1", request_id: "a", volunteer_id: "v", claimed_at: now.toString() },
        { id: "2", request_id: "b", volunteer_id: "v", claimed_at: now.toString() },
      ],
    });
    expect(verifiedCompletions(s).map((v) => v.request.id)).toEqual(["b"]);
  });
  it("reaches milestones at 1, 5, 15 and 30", () => {
    expect(milestoneFor(0).current).toBeNull();
    expect(milestoneFor(1).current).toBe("First Contribution");
    expect(milestoneFor(5).current).toBe("Helping Hand");
    expect(milestoneFor(30).current).toBe("Campus Contributor");
  });
  it("exports CSV without names", () => {
    const s = snap({
      users: [
        {
          id: "s",
          name: "Demo Student",
          role: "requester",
          department: "Civil",
          block: null,
          identity_status: "demo",
          availability: "available",
          interests: [],
          approved: false,
        },
      ],
      requests: [req({})],
    });
    const csv = analyticsCsv(s);
    expect(csv).not.toContain("Demo Student");
    expect(csv.split("\n")[0]).toContain("response_time_minutes");
  });
});
