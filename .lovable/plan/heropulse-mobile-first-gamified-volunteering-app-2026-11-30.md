# HeroPulse – mobile-first gamified volunteering app

The brief mentions a screenshot, but none was attached, so the layout follows the written spec only.

## Screens
- **/splash** – lavender two-line headline, yellow "everyday ✦", muted subtext, original floating-card + avatar illustration (gradients/SVG), white "Become a Hero" pill → /home. `/` redirects to /splash.
- **/home** – welcome header + hamburger, points card (12400 PTS), 3 stat tiles (streak / daily rewards / weekly missions), Friends Leaderboard chips, Latest Missions scroll (tap → bottom sheet with "Join Mission"), New Achievements (yellow, unseen count badge starting at 5), "View achievements" toggles a full list inline, Reads for heroes article scroll.
- **/ranks** – header, profile row with yellow "Rank #21" pill and points, 2x2 stat chips, Leaderboard with day/week/month/year segmented control, 12 ranked rows with gold/silver/bronze rings for top 3 and lavender border on Neel's row.
- **/rewards**, **/community** – empty-state title + one line.
- Fixed bottom tab bar (Home, Ranks, Rewards, Community); active tab = lavender pill with icon + label, others icon-only.

## Behaviour
- Joining a mission: +points, streak +1, weekly missions +1, "+N PTS" toast, button disabled for that mission. Reflected on Home and Ranks (incl. Neel's leaderboard points for every period, re-sorted).
- 5 joined missions → "Supercharged" unlocked toast (it's seeded unlocked, so the toast + marking it fresh/unseen fires at the 5th join).
- Period switch re-sorts instantly.
- No localStorage/sessionStorage; state resets on reload.

## Technical details
- Data in React context with seeded data (`src/lib/seed.ts`, `src/lib/hero-store.tsx`) — the spec allows this; no Cloud needed for a single demo user.
- Pure helpers (`applyJoin`, `sortLeaderboard`) with vitest tests for: join updates points/streak/weekly, 5th join unlocks Supercharged, each period sorts descending.
- Design tokens in `src/styles.css` (oklch equivalents of the given hex values: bg, surface, border, accent, highlight, success, stat-blue, muted), Space Grotesk + Inter via `<link>` in `__root.tsx`, radius 20/16/full.
- Desktop: 390px app frame, 28px radius, centered on lavender→white gradient; only scroll rows overflow horizontally (`min-w-0`, `overflow-x-auto` rows).
- Components under `src/components/hero/`: AppShell, BottomNav, HomeHeader, PointsCard, StatTile, FriendChip, MissionCard, MissionSheet (shadcn-style Drawer/Sheet), AchievementCard, ArticleCard, LeaderboardRow, PeriodSwitch, Avatar, SplashArt, EmptyState. Toasts via sonner.
- Routes: `src/routes/splash.tsx`, `home.tsx`, `ranks.tsx`, `rewards.tsx`, `community.tsx`, each with its own head(); `index.tsx` redirects.
- Verify with Playwright at 390px: splash→home, nav pills, join flow, 5 joins unlock toast, period re-sort, no horizontal page overflow.
