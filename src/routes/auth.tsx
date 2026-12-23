import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Btn } from "@/components/pulse/Btn";
import { Field, inputCls } from "@/components/pulse/Field";
import { ThemeToggle } from "@/components/pulse/ThemeToggle";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — PeerPulse" },
      { name: "description", content: "Sign in or create your PeerPulse student account." },
      { property: "og:title", content: "Sign in — PeerPulse" },
      { property: "og:description", content: "Sign in or create your PeerPulse student account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

const GOOGLE_G = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>`;

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/welcome" });
    });
    const { data } = supabase.auth.onAuthStateChange((e) => {
      if (e === "SIGNED_IN") void navigate({ to: "/welcome" });
    });
    return () => data.subscription.unsubscribe();
  }, [navigate]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res =
      mode === "signin"
        ? await supabase.auth.signInWithPassword({ email: email.trim(), password })
        : await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: { emailRedirectTo: window.location.origin + "/auth" },
          });
    setBusy(false);
    if (res.error) return void toast.error(res.error.message);
    if (mode === "signup" && !res.data.session) setSent(true);
  }

  async function social(p: "google" | "lovable") {
    const r = await lovable.auth.signInWithOAuth(p, {
      redirect_uri: window.location.origin + "/auth",
    });
    if (r.error) toast.error("Sign-in did not finish. Please try again.");
  }

  const google = "border border-google-border bg-google-bg text-google-text hover:brightness-95";
  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto w-full max-w-[420px] px-6 pb-12 pt-10">
        <div className="flex justify-end">
          <ThemeToggle />
        </div>
        <h1 className="mt-4 font-display text-3xl font-bold">
          {mode === "signin" ? "Welcome " : "Join "}
          <span className="text-primary">{mode === "signin" ? "back" : "PeerPulse"}</span>
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">Each student has their own account.</p>
        {sent ? (
          <p className="mt-6 rounded-2xl border border-border bg-card p-4 text-sm">
            Check your email and open the confirmation link, then come back to sign in.
          </p>
        ) : (
          <>
            <div className="mt-6 space-y-3">
              <Btn
                type="button"
                className={`w-full ${google}`}
                onClick={() => void social("google")}
              >
                <span
                  aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: GOOGLE_G }}
                  className="inline-flex"
                />
                Continue with Google
              </Btn>
              <Btn
                type="button"
                variant="secondary"
                className="w-full"
                onClick={() => void social("lovable")}
              >
                <LovableMark className="size-[18px]" />
                Continue with Lovable
              </Btn>
            </div>
            <div className="my-5 text-center text-xs text-muted-foreground">or use email</div>
            <form onSubmit={submit} className="space-y-4">
              <Field label="Email" htmlFor="email">
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  className={inputCls}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </Field>
              <Field label="Password" htmlFor="password">
                <input
                  id="password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  className={inputCls}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </Field>
              <Btn type="submit" className="w-full" disabled={busy}>
                {mode === "signin" ? "Sign in" : "Create account"}
              </Btn>
            </form>
            <button
              type="button"
              className="mt-4 w-full text-center text-sm font-semibold text-primary hover:underline"
              onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
            >
              {mode === "signin"
                ? "New here? Create an account"
                : "Already have an account? Sign in"}
            </button>
          </>
        )}
      </main>
    </div>
  );
}
