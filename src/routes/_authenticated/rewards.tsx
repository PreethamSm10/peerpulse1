import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/hero/AppShell";
import { EmptyState } from "@/components/hero/EmptyState";

export const Route = createFileRoute("/_authenticated/rewards")({
  head: () => ({
    meta: [
      { title: "Rewards — HeroPulse" },
      { name: "description", content: "Redeem your points for perks from local partners — coming soon." },
      { property: "og:title", content: "Rewards — HeroPulse" },
      { property: "og:description", content: "Redeem your points for perks from local partners — coming soon." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <AppShell>
      <EmptyState title="Rewards" text="Redeem your points for perks from local partners — coming soon." />
    </AppShell>
  );
}
