import { createFileRoute } from "@tanstack/react-router";
import { HandHeart, ShieldAlert, UserCog, BookOpen, MapPinned } from "lucide-react";
import { AppShell } from "@/components/pulse/AppShell";
import { Btn } from "@/components/pulse/Btn";
import { Card } from "@/components/pulse/Card";
import { useChooseRole } from "@/components/pulse/RoleSwitcher";
import { RouteError, RouteNotFound } from "@/components/pulse/RouteStates";
import { pulseQuery } from "@/lib/pulse-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PeerPulse — Campus help, when it matters" },
      { name: "description", content: "Post urgent campus requests, get matched with a student volunteer and chat privately." },
      { property: "og:title", content: "PeerPulse — Campus help, when it matters" },
      { property: "og:description", content: "Post urgent campus requests, get matched with a student volunteer and chat privately." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(pulseQuery()),
  component: Landing,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

const roles = [
  { role: "requester", label: "Continue as Requester", text: "Demo Student · post and track requests", Icon: HandHeart },
  { role: "volunteer", label: "Continue as Volunteer", text: "Demo Volunteer · claim and complete requests", Icon: UserCog },
  { role: "admin", label: "Continue as Admin", text: "Demo Admin · analytics and moderation", Icon: ShieldAlert },
] as const;

function Landing() {
  const choose = useChooseRole();
  return (
    <AppShell>
      <h1 className="font-display text-4xl font-bold leading-tight">
        PeerPulse.
        <br />
        <span className="text-primary">Campus help,<br />when it matters.</span>
      </h1>
      <div className="campus-mark" aria-hidden="true"><span><BookOpen size={38} /></span><span><HandHeart size={42} /></span><span><MapPinned size={38} /></span></div>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        Post an urgent campus request, like a spare calculator before your 2 PM lab. A student volunteer claims it, you chat privately and confirm when it's done.
      </p>
      <p className="mt-3 rounded-2xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-foreground">
        PeerPulse is a coordination tool, not an emergency service. It is a demo prototype with no official college affiliation.
      </p>
      <section aria-labelledby="demo-access" className="mt-6 space-y-3">
        <h2 id="demo-access" className="font-display text-lg font-bold">Demo access</h2>
        <p className="text-xs text-muted-foreground">Demo identities are not verified users. Switch roles anytime from the header.</p>
        {roles.map(({ role, label, text, Icon }) => (
          <Card key={role} className="flex items-center gap-3">
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-primary"><Icon size={20} /></span>
            <div className="min-w-0 flex-1">
              <Btn className="w-full" onClick={() => choose(role)}>{label}</Btn>
              <p className="mt-1.5 text-center text-xs text-muted-foreground">{text}</p>
            </div>
          </Card>
        ))}
      </section>
    </AppShell>
  );
}
