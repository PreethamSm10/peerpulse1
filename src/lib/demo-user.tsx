import { useRouteContext } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { pulseQuery } from "./pulse-data";

// The signed-in account comes from the sign-in gate's route context; its PeerPulse profile comes from the snapshot.
export function useMe() {
  const ctx = useRouteContext({ strict: false }) as { userId?: string };
  const userId = ctx.userId ?? null;
  const { data } = useSuspenseQuery(pulseQuery(userId));
  return { userId, me: data.users.find((u) => u.id === userId) ?? null, snap: data };
}
