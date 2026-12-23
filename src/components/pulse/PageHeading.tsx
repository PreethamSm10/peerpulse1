import type { ReactNode } from "react";

export function PageHeading({ children, accent }: { children: ReactNode; accent: string }) {
  return (
    <h1 className="font-display text-3xl font-bold leading-tight sm:text-4xl">
      {children}
      <br />
      <span className="text-primary">{accent}</span>
    </h1>
  );
}
