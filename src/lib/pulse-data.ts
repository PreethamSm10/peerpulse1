import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Snapshot } from "./pulse-types";

async function fetchSnapshot(userId: string | null): Promise<Snapshot> {
  // Rows come from one checked action that returns only what this demo person may see.
  const { data, error } = await supabase.rpc("pp_snapshot", { p_actor: userId ?? "00000000-0000-0000-0000-000000000000" });
  if (error) throw new Error(error.message);
  return data as unknown as Snapshot;
}

// Small demo dataset: one snapshot per demo person, polled every 3 seconds so chat and the feed stay current.
export const pulseQuery = (userId: string | null = null) =>
  queryOptions({ queryKey: ["pulse", userId], queryFn: () => fetchSnapshot(userId), refetchInterval: 3000 });

export async function rpc(name: string, args: Record<string, unknown>): Promise<unknown> {
  const { data, error } = await supabase.rpc(name as "pp_claim", args as never);
  if (error) throw new Error(error.message);
  return data;
}

export function usePulseAction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { name: string; args: Record<string, unknown>; success?: string }) => rpc(v.name, v.args),
    onSuccess: (_d, v) => {
      if (v.success) toast.success(v.success);
    },
    onError: (e) => toast.error(e.message),
    onSettled: () => qc.invalidateQueries({ queryKey: ["pulse"] }),
  });
}
