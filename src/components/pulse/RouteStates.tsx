import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Btn } from "./Btn";

export function RouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center">
      <h1 className="font-display text-xl font-bold">This page didn't load</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {error instanceof Error ? error.message : "Something went wrong."}
      </p>
      <Btn
        className="mt-5"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Try again
      </Btn>
    </div>
  );
}

export function RouteNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center">
      <h1 className="font-display text-xl font-bold">Request not found</h1>
      <Link to="/" className="mt-4 text-sm font-semibold text-primary hover:underline">
        Back to PeerPulse
      </Link>
    </div>
  );
}
