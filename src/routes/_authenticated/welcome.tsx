import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { HandHeart, ShieldCheck, UserCog } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/pulse/AppShell";
import { Btn } from "@/components/pulse/Btn";
import { Field, inputCls } from "@/components/pulse/Field";
import { RouteError, RouteNotFound } from "@/components/pulse/RouteStates";
import { becomeAdmin } from "@/lib/admin.functions";
import { useMe } from "@/lib/demo-user";
import { pulseQuery, rpc } from "@/lib/pulse-data";
import { DEPARTMENTS, ROLE_HOME, type Role } from "@/lib/pulse-types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/welcome")({
  head: () => ({
    meta: [
      { title: "Choose your role — PeerPulse" },
      { name: "description", content: "Choose how you want to use PeerPulse." },
      { property: "og:title", content: "Choose your role — PeerPulse" },
      { property: "og:description", content: "Choose how you want to use PeerPulse." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(pulseQuery(context.userId)),
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
  component: Welcome,
});

const OPTIONS = [
  {
    role: "requester",
    title: "I need help",
    text: "Post and track campus requests.",
    Icon: HandHeart,
  },
  {
    role: "volunteer",
    title: "I want to help",
    text: "Claim and complete requests.",
    Icon: UserCog,
  },
  {
    role: "admin",
    title: "Admin",
    text: "Campus coordinator. Needs the admin password.",
    Icon: ShieldCheck,
  },
] as const;

function Welcome() {
  const { me } = useMe();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const makeAdmin = useServerFn(becomeAdmin);
  const [role, setRole] = useState<Role>(me?.role ?? "requester");
  const [name, setName] = useState(me?.name ?? "");
  const [dept, setDept] = useState<string>(me?.department ?? DEPARTMENTS[0]);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (role === "admin") {
        const r = await makeAdmin({
          data: { password, name, department: dept as (typeof DEPARTMENTS)[number] },
        });
        if (!r.ok) throw new Error(r.error);
      } else {
        await rpc("pp_onboard", { p_role: role, p_name: name, p_department: dept });
      }
      await qc.invalidateQueries({ queryKey: ["pulse"] });
      void navigate({ to: ROLE_HOME[role] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell>
      <h1 className="font-display text-3xl font-bold">
        What would you <span className="text-primary">like to be?</span>
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        You can change this later from the account menu.
      </p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <fieldset className="space-y-3">
          <legend className="sr-only">Role</legend>
          {OPTIONS.map(({ role: r, title, text, Icon }) => (
            <label
              key={r}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-[20px] border bg-card p-4",
                role === r ? "border-primary" : "border-border",
              )}
            >
              <input
                type="radio"
                name="role"
                value={r}
                checked={role === r}
                onChange={() => setRole(r)}
                className="sr-only"
              />
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                <Icon size={20} />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold">{title}</span>
                <span className="block text-xs text-muted-foreground">{text}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <Field label="Your name" htmlFor="name">
          <input
            id="name"
            required
            maxLength={60}
            className={inputCls}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>
        <Field label="Department" htmlFor="dept">
          <select
            id="dept"
            className={inputCls}
            value={dept}
            onChange={(e) => setDept(e.target.value)}
          >
            {DEPARTMENTS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </Field>
        {role === "admin" && (
          <Field label="Admin password" htmlFor="admin-password">
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="off"
              className={inputCls}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>
        )}
        <Btn type="submit" className="w-full" disabled={busy}>
          Continue
        </Btn>
      </form>
    </AppShell>
  );
}
