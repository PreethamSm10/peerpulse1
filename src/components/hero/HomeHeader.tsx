import { useQueryClient } from "@tanstack/react-query";
import { LogOut, Menu } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";

export function HomeHeader({ name }: { name: string }) {
  const queryClient = useQueryClient();
  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    window.location.replace("/auth");
  };
  return (
    <header className="flex items-center justify-between gap-3 px-5 pt-6">
      <p className="min-w-0 truncate font-display text-lg font-bold">👋 Welcome back, {name}!</p>
      <DropdownMenu>
        <DropdownMenuTrigger aria-label="Open menu" className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground transition-all duration-150 hover:bg-secondary active:scale-95">
          <Menu size={20} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => void signOut()}>
            <LogOut size={16} /> Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
