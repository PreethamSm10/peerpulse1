// Shared PeerPulse types and fixed lists. All people and requests in the database are DEMO DATA.
export const CATEGORIES = [
  "Academic Assistance",
  "Equipment and Resources",
  "Health and First Aid",
  "Campus Navigation",
  "General Assistance",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const BLOCKS = [
  "Main Block",
  "Lab Block",
  "Library",
  "Hostel A",
  "Hostel B",
  "Sports Ground",
] as const;
export const DEPARTMENTS = ["Computer Science", "Electronics", "Mechanical", "Civil"] as const;

export type Role = "requester" | "volunteer" | "admin";
export type Priority = "normal" | "high" | "critical";
export type Status =
  "open" | "matched" | "in_progress" | "completed" | "cancelled" | "expired" | "escalated";

export const DEMO_USERS: Record<Role, string> = {
  requester: "00000000-0000-0000-0000-000000000001",
  volunteer: "00000000-0000-0000-0000-000000000002",
  admin: "00000000-0000-0000-0000-000000000005",
};
export const ROLE_LABEL: Record<Role, string> = {
  requester: "Requester",
  volunteer: "Volunteer",
  admin: "Admin",
};
export const ROLE_HOME: Record<Role, "/my" | "/feed" | "/admin"> = {
  requester: "/my",
  volunteer: "/feed",
  admin: "/admin",
};

export interface PUser {
  id: string;
  name: string;
  role: Role;
  department: string;
  block: string | null;
  identity_status: string;
  availability: "available" | "unavailable";
  interests: string[];
  approved: boolean;
}
export interface PRequest {
  id: string;
  number: number;
  requester_id: string;
  category: Category;
  priority: Priority;
  description: string;
  block: string;
  department: string;
  deadline: string | null;
  status: Status;
  created_at: string;
  completed_at: string | null;
  confirmed_by_requester: boolean;
  confirmed_at: string | null;
}
export interface PClaim {
  id: string;
  request_id: string;
  volunteer_id: string;
  claimed_at: string;
}
export interface PMessage {
  id: string;
  request_id: string;
  sender_id: string;
  text: string;
  sent_at: string;
}
export interface PNotification {
  id: string;
  user_id: string;
  request_id: string | null;
  type: string;
  message: string;
  is_read: boolean;
  created_at: string;
}
export interface PReport {
  id: string;
  reporter_id: string;
  request_id: string;
  reason: string;
  status: "open" | "reviewed";
  created_at: string;
}
export interface PEvent {
  id: string;
  request_id: string;
  label: string;
  actor_id: string | null;
  at: string;
}

export interface Snapshot {
  users: PUser[];
  requests: PRequest[];
  claims: PClaim[];
  messages: PMessage[];
  notifications: PNotification[];
  reports: PReport[];
  events: PEvent[];
  publicLeaderboard: boolean;
}

export const MILESTONES = [
  { name: "First Contribution", at: 1 },
  { name: "Helping Hand", at: 5 },
  { name: "Community Champion", at: 15 },
  { name: "Campus Contributor", at: 30 },
] as const;
