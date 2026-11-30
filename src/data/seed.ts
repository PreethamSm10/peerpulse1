// DEMO CONTENT: every name, mission, location and article below is sample data.
// Replace this file with real data when it is available; nothing else needs to change.
import type { HeroState, LeaderboardEntry, Period, Profile } from "@/lib/hero-logic";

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
      { id: "m1", location: "Maple Street Community Hall", title: "Clothes Donation Drive", description: "Sort, fold and pack donated clothes for local shelters. Mostly standing at tables with some lifting of filled boxes, in 2-hour shifts.", distance_km: 1, heroes_count: 250, points: 500, icon_emoji: "👕", gradient: "grad-1", joined: false },
      { id: "m2", location: "Sunrise Beach, north entrance", title: "Beach Cleanup Sunday", description: "Walk the shoreline with a crew picking up plastic and litter. Lots of walking on sand and bending, about 90 minutes outdoors.", distance_km: 2, heroes_count: 180, points: 350, icon_emoji: "🌊", gradient: "grad-2", joined: false },
      { id: "m3", location: "Riverside Park, east lawn", title: "Tree Planting Drive", description: "Dig, plant and water native saplings. Hands-on outdoor work with shovels, kneeling and carrying water, about 2 to 3 hours.", distance_km: 4, heroes_count: 120, points: 400, icon_emoji: "🌱", gradient: "grad-3", joined: false },
      { id: "m4", location: "Oakwood Public Library", title: "Library Book Drive", description: "Label and shelve donated books for the children's section. Light work, mostly seated or standing, with short sessions of about 1 hour.", distance_km: 3, heroes_count: 90, points: 200, icon_emoji: "📚", gradient: "grad-4", joined: false },
      { id: "m5", location: "Harbor Food Bank warehouse", title: "Food Bank Sorting", description: "Sort produce and packaged food into weekly family boxes. Standing work with regular lifting of crates, in 90-minute shifts.", distance_km: 5, heroes_count: 150, points: 300, icon_emoji: "🥫", gradient: "grad-5", joined: false },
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
