import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { AppShell } from "@/components/hero/AppShell";
import { GoogleLogo } from "@/components/hero/GoogleLogo";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — HeroPulse" },
      { name: "description", content: "Sign in to HeroPulse to save your points, streaks and missions." },
      { property: "og:title", content: "Sign in — HeroPulse" },
      { property: "og:description", content: "Sign in to HeroPulse to save your points, streaks and missions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

const field = "w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";
const providerBtn = "flex w-full items-center justify-center gap-2.5 rounded-full py-3 text-sm font-medium transition-all duration-150 active:scale-[0.98]";

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkEmail, setCheckEmail] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/home`, data: { name: name.trim() } },
      });
      setBusy(false);
      if (error) return setError(error.message);
      if (!data.session) return setCheckEmail(true);
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) return setError(error.message === "Invalid login credentials" ? "That email and password don't match." : error.message);
    }
    navigate({ to: "/home", replace: true });
  };

  const social = async (provider: "google" | "lovable") => {
    setError(null);
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
    if (result.error) return setError("Sign-in didn't finish. Please try again.");
    if (result.redirected) return;
    navigate({ to: "/home", replace: true });
  };

  return (
    <AppShell nav={false}>
      <div className="flex flex-1 flex-col px-5 pb-8 pt-12">
        <h1 className="font-display text-3xl font-bold text-primary">
          {mode === "signin" ? "Welcome back, hero" : "Become a hero"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">Sign in to keep your points, streak and missions.</p>

        {checkEmail ? (
          <p role="status" className="mt-8 rounded-[20px] border border-border bg-card p-4 text-sm">
            Check your email for a confirmation link, then come back and sign in.
          </p>
        ) : (
          <>
            <div className="mt-8 flex flex-col gap-3">
              <button type="button" onClick={() => social("google")} className={`${providerBtn} border border-google-border bg-google-bg text-google-text hover:brightness-125`}>
                <GoogleLogo /> Continue with Google
              </button>
              <button type="button" onClick={() => social("lovable")} className={`${providerBtn} border border-border bg-card text-foreground hover:bg-secondary`}>
                <LovableMark className="size-[18px]" /> Continue with Lovable
              </button>
            </div>
            <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="h-px flex-1 bg-border" /> or with email <span className="h-px flex-1 bg-border" />
            </div>
            <form onSubmit={submit} className="flex flex-col gap-3">
              {mode === "signup" && (
                <input aria-label="Your name" placeholder="Your name" required maxLength={40} value={name} onChange={(e) => setName(e.target.value)} className={field} />
              )}
              <input type="email" aria-label="Email" placeholder="Email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
              <input type="password" aria-label="Password" placeholder="Password" required minLength={6} autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <button type="submit" disabled={busy} className="mt-1 rounded-full bg-cta py-3.5 font-display font-bold text-on-light transition-all duration-150 hover:brightness-90 active:scale-[0.98] disabled:opacity-60">
                {busy ? "One moment…" : mode === "signin" ? "Sign in" : "Create account"}
              </button>
            </form>
            <button type="button" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(null); }} className="mt-5 text-sm text-muted-foreground transition-colors hover:text-foreground">
              {mode === "signin" ? "New here? Create an account" : "Already a hero? Sign in"}
            </button>
          </>
        )}
      </div>
    </AppShell>
  );
}
