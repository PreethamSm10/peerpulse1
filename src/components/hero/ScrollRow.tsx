import type { ReactNode } from "react";

export function ScrollRow({ children, label }: { children: ReactNode; label: string }) {
  return (
    <ul aria-label={label} className="no-scrollbar flex gap-3 overflow-x-auto px-5 pb-1">
      {children}
    </ul>
  );
}
