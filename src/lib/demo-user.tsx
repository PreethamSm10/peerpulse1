import { createContext, useContext, useState, type ReactNode } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { pulseQuery } from "./pulse-data";

// The chosen demo identity lives in memory only (no browser storage); a reload returns to the landing choice.
const Ctx = createContext<{ userId: string | null; setUserId: (id: string | null) => void } | null>(null);

export function DemoUserProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  return <Ctx.Provider value={{ userId, setUserId }}>{children}</Ctx.Provider>;
}

export function useDemoUser() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useDemoUser must be used inside DemoUserProvider");
  return c;
}

export function useMe() {
  const { userId } = useDemoUser();
  const { data } = useSuspenseQuery(pulseQuery(userId));
  return { me: data.users.find((u) => u.id === userId) ?? null, snap: data };
}
