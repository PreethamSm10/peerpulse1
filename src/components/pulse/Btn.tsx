import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const variants = {
  primary: "bg-primary text-primary-foreground hover:brightness-110",
  secondary: "border border-border bg-secondary text-foreground hover:bg-muted-foreground/20",
  danger: "bg-destructive text-on-light hover:brightness-110",
  teal: "bg-teal text-on-light hover:brightness-110",
} as const;

export function Btn({
  variant = "primary",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof variants }) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-all duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100",
        variants[variant],
        className,
      )}
    />
  );
}
