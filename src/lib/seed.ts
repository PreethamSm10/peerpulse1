import type { HeroState, LeaderboardEntry, Period, Profile } from "./hero-logic";

const colors = ["av-1", "av-2", "av-3", "av-4", "av-5"];

const people: [string, string, Record<Period, number>][] = [
  ["Aarav Shah", "AS", { day: 410, week: 2300, month: 7100, year: 17800 }],
  ["Maya Iyer", "MI", { day: 560, week: 2150, month: 6400, year: 16850 }],
  ["Rohan Das", "RD", { day: 290, week: 2480, month: 6900, year: 16540 }],
  ["Zara Khan", "ZK", { day: 620, week: 1720, month: 5900, year: 15200 }],
  ["Ishaan Rao", "IR", { day: 180, week: 1990, month: 6100, year: 14760 }],
  ["Priya Nair", "PN", { day: 470, week: 1400, month: 4800, year: 13900 }],
  ["Kabir Mehta", "KM", { day: 350, week: 2050, month: 5300, year: 13150 }],
  ["Ananya Gupta", "AG", { day: 240, week: 1580, month: 4500, year: 11800 }],
  ["Dev Patel", "DP", { day: 510, week: 1210, month: 3900, year: 10450 }],
  ["Sara Thomas", "ST", { day: 130, week: 980, month: 4100, year: 9800 }],
  ["Vihaan Joshi", "VJ", { day: 390, week: 1650, month: 3600, year: 8900 }],
];

const neelPeriods: Record<Period, number> = { day: 320, week: 1850, month: 5200, year: 12400 };

export function createSeedState(): HeroState {
  const me: Profile = {
    id: "neel",
    name: "Neel",
    avatar_initials: "N",
    avatar_color: "av-me",
    points: 12400,
    streak: 14,
    rank: 21,
    daily_rewards: 11,
    weekly_missions: 21,
  };
  const users: Profile[] = people.map(([name, initials, p], i) => ({
    id: `u${i}`,
    name,
    avatar_initials: initials,
    avatar_color: colors[i % colors.length] ?? "av-1",
    points: p.year,
    streak: 0,
    rank: i + 1,
    daily_rewards: 0,
    weekly_missions: 0,
  }));
  const leaderboard: LeaderboardEntry[] = [];
  people.forEach(([, , p], i) => {
    (Object.keys(p) as Period[]).forEach((period) =>
      leaderboard.push({ user_id: `u${i}`, period, points: p[period] }),
    );
  });
  (Object.keys(neelPeriods) as Period[]).forEach((period) =>
    leaderboard.push({ user_id: "neel", period, points: neelPeriods[period] }),
  );

  return {
    me,
    users,
    leaderboard,
    unseenAchievements: 5,
    missions: [
      { id: "m1", title: "Clothes Donation Drive", description: "Help sort and pack donated winter clothes for families in shelters across the city.", distance_km: 1, heroes_count: 250, points: 500, icon_emoji: "👕", gradient: "grad-1", joined: false },
      { id: "m2", title: "Beach Cleanup Sunday", description: "Join a morning crew collecting plastic and litter along the shoreline.", distance_km: 2, heroes_count: 180, points: 350, icon_emoji: "🌊", gradient: "grad-2", joined: false },
      { id: "m3", title: "Tree Planting Drive", description: "Plant native saplings in the community park and learn how to care for them.", distance_km: 4, heroes_count: 120, points: 400, icon_emoji: "🌳", gradient: "grad-3", joined: false },
      { id: "m4", title: "Library Book Drive", description: "Collect, label and shelve donated books for the neighborhood children's library.", distance_km: 3, heroes_count: 90, points: 200, icon_emoji: "📚", gradient: "grad-4", joined: false },
      { id: "m5", title: "Food Bank Sorting", description: "Sort fresh produce and packaged food into weekly boxes for local families.", distance_km: 5, heroes_count: 150, points: 300, icon_emoji: "🥫", gradient: "grad-5", joined: false },
    ],
    achievements: [
      { id: "supercharged", title: "Supercharged", subtitle: "Most activities completed within 24 hours", unlocked: true, seen: false },
      { id: "first-step", title: "First Step", subtitle: "Completed your very first mission", unlocked: true, seen: false },
      { id: "green-thumb", title: "Green Thumb", subtitle: "Join 3 environmental missions", unlocked: false, seen: false },
    ],
    articles: [
      { id: "a1", title: "Small habits that outlast big promises", description: "Why ten minutes a week of helping out beats one grand gesture a year.", gradient: "grad-2" },
      { id: "a2", title: "How one street changed its recycling", description: "A neighborhood's simple sorting system that cut landfill waste in half.", gradient: "grad-3" },
      { id: "a3", title: "Why local volunteering builds stronger neighborhoods", description: "The surprising ways helping nearby creates trust between neighbors.", gradient: "grad-1" },
    ],
  };
}
