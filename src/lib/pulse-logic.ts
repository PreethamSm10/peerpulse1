// Pure PeerPulse rules, tested in src/test/pulse-logic.test.ts. The database enforces the same rules for writes.
import { MILESTONES, type Category, type PRequest, type PUser, type Snapshot } from "./pulse-types";

const KEYWORDS: [Category, string[]][] = [
  [
    "Health and First Aid",
    ["injur", "hurt", "ankle", "bleed", "first aid", "faint", "dizzy", "sick", "fever", "sprain"],
  ],
  [
    "Equipment and Resources",
    [
      "calculator",
      "charger",
      "laptop",
      "cable",
      "multimeter",
      "lab coat",
      "breadboard",
      "pen",
      "stapler",
      "umbrella",
      "equipment",
    ],
  ],
  [
    "Academic Assistance",
    ["notes", "lecture", "exam", "lab", "assignment", "manual", "study", "quiz", "syllabus"],
  ],
  [
    "Campus Navigation",
    ["where", "find the", "looking for", "hall", "room", "office", "directions", "located"],
  ],
];

/** Rule-based suggestion (not AI): first category whose keyword appears in the description. */
export function suggestCategory(text: string): Category | null {
  const t = text.toLowerCase();
  for (const [cat, words] of KEYWORDS) if (words.some((w) => t.includes(w))) return cat;
  return null;
}

const ms = (iso: string) => new Date(iso).getTime();

export function isExpired(r: PRequest, now: number): boolean {
  return (
    r.status === "expired" || (r.status === "open" && r.deadline !== null && ms(r.deadline) < now)
  );
}

export function canClaim(r: PRequest, now: number): boolean {
  return r.status === "open" && r.priority !== "critical" && !isExpired(r, now);
}

const RANK = { critical: 0, high: 1, normal: 2 } as const;

/** Priority first, then the soonest deadline (no deadline last), then oldest. */
export function sortFeed(list: PRequest[]): PRequest[] {
  return [...list].sort((a, b) => {
    if (RANK[a.priority] !== RANK[b.priority]) return RANK[a.priority] - RANK[b.priority];
    const da = a.deadline ? ms(a.deadline) : Infinity;
    const db = b.deadline ? ms(b.deadline) : Infinity;
    if (da !== db) return da - db;
    return ms(a.created_at) - ms(b.created_at);
  });
}

export function feedFor(s: Snapshot, me: PUser, now: number): PRequest[] {
  if (me.availability !== "available") return [];
  const day = 24 * 3600 * 1000;
  return sortFeed(
    s.requests.filter(
      (r) => r.status === "open" || (r.status === "expired" && now - ms(r.created_at) < day),
    ),
  );
}

export function recommendedFor(list: PRequest[], me: PUser, now: number) {
  return list
    .filter((r) => canClaim(r, now) && me.interests.includes(r.category))
    .map((r) => ({ request: r, reason: `Matches your interest: ${r.category}` }));
}

export function claimFor(s: Snapshot, requestId: string) {
  return s.claims.find((c) => c.request_id === requestId);
}

/** Completions count only once the requester confirms. */
export function verifiedCompletions(s: Snapshot) {
  return s.requests
    .filter((r) => r.status === "completed" && r.confirmed_by_requester)
    .map((r) => ({ request: r, volunteerId: claimFor(s, r.id)?.volunteer_id }))
    .filter((x): x is { request: PRequest; volunteerId: string } => !!x.volunteerId);
}

export function milestoneFor(count: number) {
  const reached = MILESTONES.filter((m) => count >= m.at);
  const next = MILESTONES.find((m) => count < m.at) ?? null;
  const prevAt = reached.at(-1)?.at ?? 0;
  const progress = next ? Math.round(((count - prevAt) / (next.at - prevAt)) * 100) : 100;
  return {
    current: reached.at(-1)?.name ?? null,
    reached: reached.map((m) => m.name),
    next,
    progress,
  };
}

export function departmentLeaderboard(s: Snapshot) {
  const byVolunteer = new Map<string, number>();
  for (const v of verifiedCompletions(s))
    byVolunteer.set(v.volunteerId, (byVolunteer.get(v.volunteerId) ?? 0) + 1);
  const depts = new Map<
    string,
    { department: string; total: number; people: { name: string; count: number }[] }
  >();
  for (const [id, count] of byVolunteer) {
    const u = s.users.find((x) => x.id === id);
    if (!u) continue;
    const d = depts.get(u.department) ?? { department: u.department, total: 0, people: [] };
    d.total += count;
    d.people.push({ name: u.name, count });
    depts.set(u.department, d);
  }
  return [...depts.values()]
    .map((d) => ({ ...d, people: d.people.sort((a, b) => b.count - a.count) }))
    .sort((a, b) => b.total - a.total);
}

export function adminStats(s: Snapshot, now: number) {
  const rs = s.requests;
  const responses = s.claims
    .map((c) => {
      const r = rs.find((x) => x.id === c.request_id);
      return r ? (ms(c.claimed_at) - ms(r.created_at)) / 60000 : null;
    })
    .filter((x): x is number => x !== null);
  return {
    total: rs.length,
    open: rs.filter((r) => r.status === "open").length,
    matched: rs.filter((r) => r.status === "matched").length,
    completed: rs.filter((r) => r.status === "completed").length,
    unresolved: rs.filter(
      (r) =>
        ["open", "matched", "in_progress"].includes(r.status) &&
        r.deadline !== null &&
        ms(r.deadline) < now,
    ).length,
    avgResponseMin: responses.length
      ? Math.round(responses.reduce((a, b) => a + b, 0) / responses.length)
      : 0,
    activeVolunteers: s.users.filter(
      (u) => u.role === "volunteer" && u.availability === "available",
    ).length,
  };
}

const dayKey = (t: number) => new Date(t).toISOString().slice(0, 10);

export function requestsPerDay(rs: PRequest[], now: number) {
  return Array.from({ length: 7 }, (_, i) => {
    const key = dayKey(now - (6 - i) * 86400000);
    return { day: key.slice(5), count: rs.filter((r) => dayKey(ms(r.created_at)) === key).length };
  });
}

export function countBy(rs: PRequest[], field: "category" | "department") {
  const m = new Map<string, number>();
  for (const r of rs) m.set(r[field], (m.get(r[field]) ?? 0) + 1);
  return [...m.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

/** Blocks with the most Equipment and Resources requests in the last 7 days (top three). */
export function resourceShortages(rs: PRequest[], now: number) {
  const m = new Map<string, number>();
  for (const r of rs)
    if (r.category === "Equipment and Resources" && now - ms(r.created_at) < 7 * 86400000)
      m.set(r.block, (m.get(r.block) ?? 0) + 1);
  return [...m.entries()]
    .map(([block, count]) => ({ block, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);
}

/** Anonymised CSV: never includes requester or volunteer names or ids. */
export function analyticsCsv(s: Snapshot): string {
  const rows = [
    [
      "category",
      "priority",
      "block",
      "department",
      "created_date",
      "status",
      "response_time_minutes",
    ],
  ];
  for (const r of s.requests) {
    const c = claimFor(s, r.id);
    rows.push([
      r.category,
      r.priority,
      r.block,
      r.department,
      r.created_at.slice(0, 10),
      r.status,
      c ? String(Math.round((ms(c.claimed_at) - ms(r.created_at)) / 60000)) : "",
    ]);
  }
  return rows.map((row) => row.map((v) => `"${v.replace(/"/g, '""')}"`).join(",")).join("\n");
}

export function timeRemaining(deadline: string | null, now: number): string | null {
  if (!deadline) return null;
  const diff = ms(deadline) - now;
  if (diff <= 0) return "Expired";
  const mins = Math.round(diff / 60000);
  if (mins < 60) return `Expires in ${mins} min`;
  const h = Math.floor(mins / 60);
  if (h < 24) return `Expires in ${h}h ${mins % 60}m`;
  return `Expires in ${Math.floor(h / 24)}d`;
}
