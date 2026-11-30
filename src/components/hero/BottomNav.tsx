import { Link, useLocation } from "@tanstack/react-router";
import { Award, Crown, House, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { to: "/home", label: "Home", Icon: House },
  { to: "/ranks", label: "Ranks", Icon: Crown },
  { to: "/rewards", label: "Rewards", Icon: Award },
  { to: "/community", label: "Community", Icon: Users },
] as const;

export function BottomNav() {
  const { pathname } = useLocation();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[390px] border-t border-border bg-card px-4 py-3 sm:absolute sm:rounded-b-[28px]">
      <ul className="flex items-center justify-between">
        {tabs.map(({ to, label, Icon }) => {
          const active = pathname === to;
          return (
            <li key={to}>
              <Link
                to={to}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-full px-4 py-2.5 transition-all duration-200 active:scale-95",
                  active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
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
