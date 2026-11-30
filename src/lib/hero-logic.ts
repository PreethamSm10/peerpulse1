export type Period = "day" | "week" | "month" | "year";
export const PERIODS: Period[] = ["day", "week", "month", "year"];

export interface Profile {
  id: string;
  name: string;
  avatar_initials: string;
  avatar_color: string;
  points: number;
  streak: number;
  rank: number;
  daily_rewards: number;
  weekly_missions: number;
}
export interface Mission {
  id: string;
  title: string;
  description: string;
  location: string;
  distance_km: number;
  heroes_count: number;
  points: number;
  icon_emoji: string;
  gradient: string;
  joined: boolean;
}
export interface Achievement {
  id: string;
  title: string;
  subtitle: string;
  unlocked: boolean;
  seen: boolean;
}
export interface Article {
  id: string;
  title: string;
  description: string;
  gradient: string;
}
export interface LeaderboardEntry {
  user_id: string;
  period: Period;
  points: number;
}

export interface HeroState {
  me: Profile;
  users: Profile[];
  missions: Mission[];
  achievements: Achievement[];
  articles: Article[];
  leaderboard: LeaderboardEntry[];
  unseenAchievements: number;
}

export const SUPERCHARGE_THRESHOLD = 5;

export interface JoinResult {
  state: HeroState;
  pointsAdded: number;
  unlockedSupercharged: boolean;
}

export function applyJoin(state: HeroState, missionId: string): JoinResult {
  const mission = state.missions.find((m) => m.id === missionId);
  if (!mission || mission.joined) return { state, pointsAdded: 0, unlockedSupercharged: false };

  const missions = state.missions.map((m) => (m.id === missionId ? { ...m, joined: true } : m));
  const joinedCount = missions.filter((m) => m.joined).length;
  const unlockedSupercharged = joinedCount === SUPERCHARGE_THRESHOLD;

  const me: Profile = {
    ...state.me,
    points: state.me.points + mission.points,
    streak: state.me.streak + 1,
    weekly_missions: state.me.weekly_missions + 1,
  };
  const leaderboard = state.leaderboard.map((e) =>
    e.user_id === me.id ? { ...e, points: e.points + mission.points } : e,
  );
  const achievements = unlockedSupercharged
    ? state.achievements.map((a) =>
        a.id === "supercharged" ? { ...a, unlocked: true, seen: false } : a,
      )
    : state.achievements;

  return {
    state: {
      ...state,
      me,
      missions,
      leaderboard,
      achievements,
      unseenAchievements: state.unseenAchievements + (unlockedSupercharged ? 1 : 0),
    },
    pointsAdded: mission.points,
    unlockedSupercharged,
  };
}

export interface RankedRow {
  rank: number;
  user: Profile;
  points: number;
}

export function sortLeaderboard(state: HeroState, period: Period): RankedRow[] {
  const all = [state.me, ...state.users];
  return state.leaderboard
    .filter((e) => e.period === period)
    .flatMap((e) => {
      const user = all.find((u) => u.id === e.user_id);
      return user ? [{ user, points: e.points }] : [];
    })
    .sort((a, b) => b.points - a.points)
    .map((r, i) => ({ ...r, rank: i + 1 }));
}

export interface SavedProfile {
  id: string;
  name: string;
  avatar_initials: string;
  points: number;
  streak: number;
  daily_rewards: number;
  weekly_missions: number;
  joined_mission_ids: string[];
}

/** Puts a signed-in hero's saved progress into the app state, replacing the demo "me". */
export function applySavedProfile(state: HeroState, p: SavedProfile): HeroState {
  const oldId = state.me.id;
  const joined = new Set(p.joined_mission_ids);
  const meBase: Profile = {
    ...state.me,
    id: p.id,
    name: p.name,
    avatar_initials: p.avatar_initials,
    points: p.points,
    streak: p.streak,
    daily_rewards: p.daily_rewards,
    weekly_missions: p.weekly_missions,
  };
  const leaderboard = [
    ...state.leaderboard.filter((e) => e.user_id !== oldId && e.user_id !== p.id),
    ...PERIODS.map((period) => ({ user_id: p.id, period, points: p.points })),
  ];
  const next: HeroState = {
    ...state,
    me: meBase,
    leaderboard,
    missions: state.missions.map((m) => ({ ...m, joined: joined.has(m.id) })),
    achievements: state.achievements.map((a) =>
      a.id === "supercharged" ? { ...a, unlocked: joined.size >= SUPERCHARGE_THRESHOLD } : a.id === "first-step" ? { ...a, unlocked: joined.size >= 1 } : a,
    ),
  };
  const rank = sortLeaderboard(next, "year").find((r) => r.user.id === p.id)?.rank ?? meBase.rank;
  return { ...next, me: { ...meBase, rank } };
}
