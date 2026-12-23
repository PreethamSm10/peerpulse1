import { Link } from "@tanstack/react-router";
import { Bell } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { usePulseAction } from "@/lib/pulse-data";
import type { PNotification } from "@/lib/pulse-types";

export function NotificationsBell({ userId, items }: { userId: string; items: PNotification[] }) {
  const unread = items.filter((n) => !n.is_read).length;
  const action = usePulseAction();
  return (
    <Popover
      onOpenChange={(open) =>
        open && unread > 0 && action.mutate({ name: "pp_mark_read", args: { p_actor: userId } })
      }
    >
      <PopoverTrigger
        aria-label={`Notifications, ${unread} unread`}
        className="relative inline-flex size-10 items-center justify-center rounded-full border border-border bg-card hover:bg-secondary"
      >
        <Bell size={18} />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-primary px-1 text-center text-[11px] font-bold leading-5 text-primary-foreground">
            {unread}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent align="end" className="max-h-96 w-80 overflow-y-auto p-2">
        <p className="px-2 py-1.5 font-display text-sm font-bold">Notifications</p>
        {items.length === 0 && (
          <p className="px-2 py-3 text-sm text-muted-foreground">Nothing yet.</p>
        )}
        <ul>
          {items.slice(0, 20).map((n) => (
            <li key={n.id}>
              {n.request_id ? (
                <Link
                  to="/requests/$id"
                  params={{ id: n.request_id }}
                  className="block rounded-xl px-2 py-2 text-sm hover:bg-secondary"
                >
                  <span className={n.is_read ? "text-muted-foreground" : "font-semibold"}>
                    {n.message}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {new Date(n.created_at).toLocaleString()}
                  </span>
                </Link>
              ) : (
                <p className="px-2 py-2 text-sm">{n.message}</p>
              )}
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
