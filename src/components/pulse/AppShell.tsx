import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { AppHeader } from "./AppHeader";
import { BottomNav } from "./BottomNav";

export function AppShell({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <div className="min-h-screen bg-background">
      <div
        className={cn(
          "relative mx-auto flex min-h-screen w-full flex-col",
          wide ? "max-w-[480px] lg:max-w-6xl" : "max-w-[480px]",
        )}
      >
        <AppHeader />
        <main className="min-w-0 flex-1 overflow-x-hidden px-5 pb-36 pt-3 sm:px-7">{children}</main>
        <BottomNav />
      </div>
    </div>
  );
}
