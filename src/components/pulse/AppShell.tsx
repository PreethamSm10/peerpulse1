import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { AppHeader } from "./AppHeader";
import { BottomNav } from "./BottomNav";

export function AppShell({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <div className="min-h-screen bg-background">
      <div className={cn("relative mx-auto flex min-h-screen w-full flex-col", wide ? "max-w-[420px] lg:max-w-6xl" : "max-w-[420px]")}>
        <AppHeader />
        <main className="flex-1 overflow-x-hidden px-5 pb-28 pt-5">{children}</main>
        <BottomNav />
      </div>
    </div>
  );
}
