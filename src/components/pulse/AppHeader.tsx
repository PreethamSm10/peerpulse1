import { Link } from "@tanstack/react-router";
import { Activity } from "lucide-react";
import { useMe } from "@/lib/demo-user";
import { NotificationsBell } from "./NotificationsBell";
import { RoleSwitcher } from "./RoleSwitcher";

export function AppHeader() {
  const { me, snap } = useMe();
  return (
    <header className="flex items-center justify-between gap-2 px-5 pt-5">
      <Link to="/" className="flex min-w-0 items-center gap-2 font-display text-lg font-bold text-primary">
        <Activity size={22} className="shrink-0" /> PeerPulse
      </Link>
      <div className="flex min-w-0 items-center gap-2">
        <RoleSwitcher role={me?.role ?? null} />
        {me && <NotificationsBell userId={me.id} items={snap.notifications.filter((n) => n.user_id === me.id)} />}
      </div>
    </header>
  );
}
