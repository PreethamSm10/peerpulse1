import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { DEPARTMENTS } from "./pulse-types";

export const becomeAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        password: z.string().min(1).max(200),
        name: z.string().trim().min(1).max(60),
        department: z.enum(DEPARTMENTS),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const expected = process.env["ADMIN_PASSWORD"];
    if (!expected) return { ok: false as const, error: "Admin access is not set up yet." };
    const a = new TextEncoder().encode(data.password);
    const b = new TextEncoder().encode(expected);
    let diff = a.length ^ b.length;
    for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
    if (diff !== 0) return { ok: false as const, error: "That admin password is not correct." };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.rpc("pp_make_admin", {
      p_user: context.userId,
      p_name: data.name,
      p_department: data.department,
    });
    if (error) {
      console.error(error);
      return { ok: false as const, error: "Could not switch to admin. Please try again." };
    }
    return { ok: true as const };
  });
