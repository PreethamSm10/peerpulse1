import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { IconButton } from "./IconButton";

export function SectionHeading({ title, arrowLabel, className, extra }: { title: string; arrowLabel?: string; className?: string; extra?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 px-5">
      <h2 className={cn("flex min-w-0 items-center gap-2 font-display text-lg font-bold", className)}>
        {title}
        {extra}
      </h2>
      {arrowLabel && (
        <IconButton label={arrowLabel} className="size-9">
          <ArrowRight size={18} />
        </IconButton>
      )}
    </div>
  );
}
