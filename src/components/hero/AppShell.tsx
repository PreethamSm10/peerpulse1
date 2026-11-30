import type { ReactNode } from "react";
import { BottomNav } from "./BottomNav";

export function AppShell({ children, nav = true }: { children: ReactNode; nav?: boolean }) {
  return (
    <div className="min-h-screen sm:flex sm:items-center sm:justify-center sm:py-8" style={{ background: "var(--frame-bg)" }}>
      <div className="relative mx-auto flex min-h-screen w-full max-w-[390px] flex-col overflow-hidden bg-background sm:min-h-[820px] sm:rounded-[28px] sm:shadow-2xl">
        <main className={nav ? "flex-1 pb-28" : "flex flex-1 flex-col"}>{children}</main>
        {nav && <BottomNav />}
      </div>
    </div>
  );
}
