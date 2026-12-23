import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, ArrowRight } from "lucide-react";
import { ThemeToggle } from "@/components/pulse/ThemeToggle";
import { Btn } from "@/components/pulse/Btn";
import { useNavigate } from "@tanstack/react-router";
import campusArt from "@/assets/campus-help.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PeerPulse — From Need to Help, Just One Pulse Away." },
      {
        name: "description",
        content:
          "Post urgent campus requests, get matched with a student volunteer and chat privately.",
      },
      { property: "og:title", content: "PeerPulse — From Need to Help, Just One Pulse Away." },
      {
        property: "og:description",
        content:
          "Post urgent campus requests, get matched with a student volunteer and chat privately.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

function Landing() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background">
      <main className="landing-page mx-auto w-full max-w-[480px] px-6 pb-7 pt-6 sm:px-8">
        <header className="flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold">
            <Activity size={23} className="text-primary" />
            PeerPulse
          </Link>
          <ThemeToggle />
        </header>
        <img
          src={campusArt}
          width={1024}
          height={1024}
          alt="Two students sharing a notebook on campus"
          className="landing-art mx-auto w-full object-contain"
        />
        <h1 className="font-display text-4xl font-bold leading-tight">
          From Need to Help,
          <br />
          <span className="text-primary">Just One Pulse Away.</span>
        </h1>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
          A spare calculator. The right lab. A helping hand. Your campus is closer than you think.
        </p>
        <div className="mt-7 flex items-center justify-between gap-4">
          <span aria-hidden="true" className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-muted-foreground/40" />
            <span className="h-1.5 w-5 rounded-full bg-primary" />
            <span className="size-1.5 rounded-full bg-muted-foreground/40" />
          </span>
          <Btn className="px-7 py-3.5" onClick={() => void navigate({ to: "/auth" })}>
            Get started
            <ArrowRight size={17} />
          </Btn>
        </div>
        <p className="mt-6 text-xs text-muted-foreground">
          A coordination tool, not an emergency service.
        </p>
      </main>
    </div>
  );
}
