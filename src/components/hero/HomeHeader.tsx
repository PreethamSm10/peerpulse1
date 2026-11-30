import { Menu } from "lucide-react";
import { IconButton } from "./IconButton";

export function HomeHeader({ name }: { name: string }) {
  return (
    <header className="flex items-center justify-between gap-3 px-5 pt-6">
      <p className="min-w-0 truncate font-display text-lg font-bold">👋 Welcome back, {name}!</p>
      <IconButton label="Open menu">
        <Menu size={20} />
      </IconButton>
    </header>
  );
}
