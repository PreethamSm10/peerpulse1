import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Snapshot } from "./pulse-types";

async function fetchSnapshot(): Promise<Snapshot> {
  await supabase.rpc("pp_expire_overdue");
  const [users, requests, claims, messages, notifications, reports, events, settings] = await Promise.all([
    supabase.from("pp_users").select("*").order("name"),
    supabase.from("pp_requests").select("*").order("created_at", { ascending: false }),
    supabase.from("pp_claims").select("*"),
    supabase.from("pp_messages").select("*").order("sent_at"),
    supabase.from("pp_notifications").select("*").order("created_at", { ascending: false }),
    supabase.from("pp_reports").select("*").order("created_at", { ascending: false }),
    supabase.from("pp_events").select("*").order("at"),
    supabase.from("pp_settings").select("*").eq("id", 1).maybeSingle(),
  ]);
  for (const r of [users, requests, claims, messages, notifications, reports, events, settings])
    if (r.error) throw new Error(r.error.message);
  return {
    users: (users.data ?? []) as Snapshot["users"],
    requests: (requests.data ?? []) as Snapshot["requests"],
    claims: claims.data ?? [],
    messages: messages.data ?? [],
    notifications: notifications.data ?? [],
    reports: (reports.data ?? []) as Snapshot["reports"],
    events: events.data ?? [],
    publicLeaderboard: settings.data?.public_leaderboard ?? true,
  };
}

// Small demo dataset: one snapshot, polled every 3 seconds so chat and the feed stay current.
export const pulseQuery = queryOptions({ queryKey: ["pulse"], queryFn: fetchSnapshot, refetchInterval: 3000 });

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
