import { Link } from "@tanstack/react-router";
import { Activity } from "lucide-react";
import { useMe } from "@/lib/demo-user";
import { NotificationsBell } from "./NotificationsBell";
import { RoleSwitcher } from "./RoleSwitcher";
import { ThemeToggle } from "./ThemeToggle";

export function AppHeader() {
  const { me, snap } = useMe();
  return (
    <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 pb-4 pt-6 sm:px-7">
      <div className="min-w-0">
        <Link
          to="/my"
          className="flex min-w-0 items-center gap-2 font-display text-xl font-bold text-foreground"
        >
          <Activity size={23} className="shrink-0 text-primary" /> PeerPulse
        </Link>
        <p className="mt-2 truncate text-xs text-muted-foreground">
          {me ? `Welcome back, ${me.name}` : "Your campus. Your community."}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <ThemeToggle />
        <RoleSwitcher role={me?.role ?? null} />
        {me && (
          <NotificationsBell
            userId={me.id}
            items={snap.notifications.filter((n) => n.user_id === me.id)}
          />
        )}
      </div>
    </header>
  );
}
