import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function IconButton({ label, children, onClick, className }: { label: string; children: ReactNode; onClick?: () => void; className?: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn("inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground transition-all duration-150 hover:bg-secondary active:scale-95", className)}
    >
      {children}
    </button>
  );
}
