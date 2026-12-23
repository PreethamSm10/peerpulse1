import { describe, expect, it } from "vitest";
import { recognitionWindow } from "@/lib/recognition-view";
import { departmentLeaderboard, verifiedCompletions } from "@/lib/pulse-logic";
import type { PRequest, Snapshot } from "@/lib/pulse-types";

const now = Date.parse("2026-11-30T10:00:00Z");
const request = (id: string, confirmed_at: string, confirmed_by_requester = true): PRequest => ({
  id,
  number: 1,
  requester_id: "s",
  category: "General Assistance",
  priority: "normal",
  description: "Campus help",
  block: "Library",
  department: "Civil",
  deadline: null,
  status: "completed",
  created_at: "2026-01-01T09:00:00Z",
  completed_at: confirmed_at,
  confirmed_at,
  confirmed_by_requester,
});
const snapshot: Snapshot = {
  users: [
    {
      id: "v",
      name: "Demo Volunteer",
      role: "volunteer",
      department: "Civil",
      block: null,
      identity_status: "demo",
      availability: "available",
      interests: [],
      approved: false,
    },
  ],
  requests: [
    request("today", "2026-11-30T09:00:00Z"),
    request("month", "2026-11-10T09:00:00Z"),
    request("year", "2026-02-01T09:00:00Z"),
    request("pending", "2026-11-30T09:00:00Z", false),
  ],
  claims: ["today", "month", "year", "pending"].map((id) => ({
    id,
    request_id: id,
    volunteer_id: "v",
    claimed_at: "2026-01-01T09:01:00Z",
  })),
  messages: [],
  notifications: [],
  reports: [],
  events: [],
  publicLeaderboard: true,
};

describe("Recognition display", () => {
  it("never adds an unconfirmed completion to leaderboard counts", () => {
    for (const period of ["day", "week", "month", "year"] as const) {
      const view = recognitionWindow(snapshot, period, now);
      expect(verifiedCompletions(view).some((v) => v.request.id === "pending")).toBe(false);
    }
    expect(departmentLeaderboard(recognitionWindow(snapshot, "year", now))[0]?.total).toBe(3);
  });
  it("filters calendar periods without altering the stored snapshot", () => {
    expect(departmentLeaderboard(recognitionWindow(snapshot, "day", now))[0]?.total).toBe(1);
    expect(departmentLeaderboard(recognitionWindow(snapshot, "week", now))[0]?.total).toBe(1);
    expect(departmentLeaderboard(recognitionWindow(snapshot, "month", now))[0]?.total).toBe(2);
    expect(snapshot.requests).toHaveLength(4);
  });
});
