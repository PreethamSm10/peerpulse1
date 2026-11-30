import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/hero/AppShell";
import { EmptyState } from "@/components/hero/EmptyState";

export const Route = createFileRoute("/_authenticated/community")({
  head: () => ({
    meta: [
      { title: "Community — HeroPulse" },
      { name: "description", content: "Meet fellow heroes and team up on missions — coming soon." },
      { property: "og:title", content: "Community — HeroPulse" },
      { property: "og:description", content: "Meet fellow heroes and team up on missions — coming soon." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <AppShell>
      <EmptyState title="Community" text="Meet fellow heroes and team up on missions — coming soon." />
    </AppShell>
  );
}
