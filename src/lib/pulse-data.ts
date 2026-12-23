import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Snapshot } from "./pulse-types";
import { studentDisplayName } from "./student-display";

async function fetchSnapshot(userId: string | null): Promise<Snapshot> {
  if (!userId)
    return {
      users: [],
      requests: [],
      claims: [],
      messages: [],
      notifications: [],
      reports: [],
      events: [],
      publicLeaderboard: true,
    };
  // Rows come from one checked action that returns only what the signed-in person may see.
  const { data, error } = await supabase.rpc("pp_snapshot", { p_actor: userId });
  if (error) throw new Error(error.message);
  const snapshot = data as unknown as Snapshot;
  return {
    ...snapshot,
    users: snapshot.users.map((user) => ({
      ...user,
      name: studentDisplayName(user.id, user.name),
    })),
  };
}

// Small demo dataset: one snapshot per signed-in person, polled every 3 seconds so chat and the feed stay current.
export const pulseQuery = (userId: string | null = null) =>
  queryOptions({
    queryKey: ["pulse", userId],
    queryFn: () => fetchSnapshot(userId),
    refetchInterval: 3000,
  });

export async function rpc(name: string, args: Record<string, unknown>): Promise<unknown> {
  const { data, error } = await supabase.rpc(name as "pp_claim", args as never);
  if (error) throw new Error(error.message);
  return data;
}

export function usePulseAction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { name: string; args: Record<string, unknown>; success?: string }) =>
      rpc(v.name, v.args),
    onSuccess: (_d, v) => {
      if (v.success) toast.success(v.success);
    },
    onError: (e) => toast.error(e.message),
    onSettled: () => qc.invalidateQueries({ queryKey: ["pulse"] }),
  });
}
