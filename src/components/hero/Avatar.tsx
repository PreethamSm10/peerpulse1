import { cn } from "@/lib/utils";

export function Avatar({ initials, color, size = 40, className }: { initials: string; color: string; size?: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-flex shrink-0 items-center justify-center rounded-full font-display font-bold text-on-light", className)}
      style={{ width: size, height: size, background: `var(--${color})`, fontSize: size * 0.36 }}
    >
      {initials}
    </span>
  );
}
