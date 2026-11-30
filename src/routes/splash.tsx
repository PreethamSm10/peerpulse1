import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/hero/AppShell";
import { SplashArt } from "@/components/hero/SplashArt";

export const Route = createFileRoute("/splash")({
  head: () => ({
    meta: [
      { title: "Become a hero — HeroPulse" },
      { name: "description", content: "The community calls for heroes like you, everyday." },
      { property: "og:title", content: "Become a hero — HeroPulse" },
      { property: "og:description", content: "The community calls for heroes like you, everyday." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Splash,
});

function Splash() {
  return (
    <AppShell nav={false}>
      <div className="flex flex-1 flex-col px-5 pb-8 pt-12">
        <h1 className="font-display text-[2.1rem] font-bold leading-tight text-primary">
          The community calls
          <br />
          for heroes like you
          <br />
          <span className="text-highlight">everyday ✦</span>
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          We just help listen to them and become the hero you know you can be
        </p>
        <div className="flex flex-1 items-center py-6">
          <SplashArt />
        </div>
        <Link
          to="/home"
          className="block w-full rounded-full bg-cta py-4 text-center font-display font-bold text-on-light transition-all duration-150 hover:brightness-90 active:scale-[0.98]"
        >
          Become a Hero
        </Link>
      </div>
    </AppShell>
  );
}
