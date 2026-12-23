import type { Snapshot } from "./pulse-types";

export const PERIODS = ["day", "week", "month", "year"] as const;
export type RecognitionPeriod = (typeof PERIODS)[number];

/** A display-only window; confirmation remains enforced by departmentLeaderboard. */
export function recognitionWindow(
  snapshot: Snapshot,
  period: RecognitionPeriod,
  now: number,
): Snapshot {
  const from = new Date(now);
  from.setUTCHours(0, 0, 0, 0);
  if (period === "week") from.setUTCDate(from.getUTCDate() - ((from.getUTCDay() + 6) % 7));
  if (period === "month") from.setUTCDate(1);
  if (period === "year") {
    from.setUTCMonth(0, 1);
  }
  return {
    ...snapshot,
    requests: snapshot.requests.filter(
      (r) =>
        r.confirmed_at !== null &&
        Date.parse(r.confirmed_at) >= from.getTime() &&
        Date.parse(r.confirmed_at) <= now,
    ),
  };
}
