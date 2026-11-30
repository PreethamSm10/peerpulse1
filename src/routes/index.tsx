import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, HandHeart, MapPinned, Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/pulse/ThemeToggle";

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
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col px-6 pb-10 pt-10">
        <div className="flex justify-end"><ThemeToggle /></div>
        <h1 className="mt-6 font-display text-4xl font-bold leading-tight text-primary">
          Your campus needs help from people like you <span className="text-highlight">every day <Sparkles className="inline" size={26} /></span>
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          PeerPulse connects students who need a hand with classmates ready to help, from a spare calculator to finding the right lab.
        </p>
        <div className="campus-mark my-auto" aria-hidden="true"><span><BookOpen size={38} /></span><span><HandHeart size={42} /></span><span><MapPinned size={38} /></span></div>
        <p className="mb-4 text-center text-xs text-muted-foreground">A coordination tool, not an emergency service.</p>
        <Link to="/auth" className="block w-full rounded-full bg-cta py-4 text-center text-sm font-bold text-primary-foreground hover:brightness-95">
          Get started
        </Link>
      </main>
    </div>
  );
}
