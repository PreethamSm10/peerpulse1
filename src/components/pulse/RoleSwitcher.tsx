import { useNavigate } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useDemoUser } from "@/lib/demo-user";
import { DEMO_USERS, ROLE_HOME, ROLE_LABEL, type Role } from "@/lib/pulse-types";

export function useChooseRole() {
  const { setUserId } = useDemoUser();
  const navigate = useNavigate();
  return (role: Role) => {
    setUserId(DEMO_USERS[role]);
    void navigate({ to: ROLE_HOME[role] });
  };
}

export function RoleSwitcher({ role }: { role: Role | null }) {
  const choose = useChooseRole();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label="Switch demo role" className="inline-flex h-10 min-w-0 items-center gap-1 rounded-full border border-border bg-card px-3 text-sm font-semibold hover:bg-secondary">
        <span className="truncate">{role ? ROLE_LABEL[role] : "Choose role"}</span>
        <ChevronDown size={16} className="shrink-0" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {(Object.keys(ROLE_LABEL) as Role[]).map((r) => (
          <DropdownMenuItem key={r} onSelect={() => choose(r)}>
            {ROLE_LABEL[r]} <span className="text-xs capitalize text-muted-foreground">({r})</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
