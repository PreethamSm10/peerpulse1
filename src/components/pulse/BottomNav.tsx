import { Link, useLocation } from "@tanstack/react-router";
import { Award, BarChart3, House, LayoutList, Plus, UserCheck } from "lucide-react";
import { useMe } from "@/lib/demo-user";
import { cn } from "@/lib/utils";

const TABS = {
  requester: [
    { to: "/my", label: "My requests", Icon: House },
    { to: "/request/new", label: "New request", Icon: Plus },
    { to: "/recognition", label: "Recognition", Icon: Award },
  ],
  volunteer: [
    { to: "/feed", label: "Feed", Icon: LayoutList },
    { to: "/volunteer", label: "Dashboard", Icon: UserCheck },
    { to: "/recognition", label: "Recognition", Icon: Award },
  ],
  admin: [
    { to: "/admin", label: "Admin", Icon: BarChart3 },
    { to: "/recognition", label: "Recognition", Icon: Award },
  ],
} as const;

export function BottomNav() {
  const { me } = useMe();
  const { pathname } = useLocation();
  if (!me) return null;
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-10 z-40 mx-auto w-full max-w-[480px] border-t border-border bg-background/95 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl"
    >
      <ul className="flex items-center justify-around">
        {TABS[me.role].map(({ to, label, Icon }) => {
          const active =
            pathname === to ||
            (pathname.startsWith("/requests/") &&
              to ===
                (me.role === "requester" ? "/my" : me.role === "volunteer" ? "/feed" : "/admin"));
          return (
            <li key={to}>
              <Link
                to={to}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-full px-4 py-2.5 transition-all duration-200 active:scale-95",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon size={20} />
                {active && <span className="text-sm font-semibold">{label}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
