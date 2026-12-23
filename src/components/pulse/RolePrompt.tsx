import { Link } from "@tanstack/react-router";
import { ROLE_LABEL, type Role } from "@/lib/pulse-types";

export function RolePrompt({ role }: { role?: Role }) {
  return (
    <div className="flex min-h-[55vh] flex-col items-center justify-center text-center">
      <h1 className="font-display text-2xl font-bold text-primary">Choose your role</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {role
          ? `This page is for the ${ROLE_LABEL[role]} role.`
          : "Tell us how you want to use PeerPulse."}
      </p>
      <Link
        to="/welcome"
        className="mt-5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:brightness-110"
      >
        Choose role
      </Link>
    </div>
  );
}
