import { Link } from "@tanstack/react-router";
import { ROLE_LABEL, type Role } from "@/lib/pulse-types";
import { useChooseRole } from "./RoleSwitcher";
import { Btn } from "./Btn";

export function RolePrompt({ role }: { role?: Role }) {
  const choose = useChooseRole();
  return (
    <div className="flex min-h-[55vh] flex-col items-center justify-center text-center">
      <h1 className="font-display text-2xl font-bold text-primary">Choose a demo role</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {role ? `This page is for the ${ROLE_LABEL[role]} role.` : "Pick a demo identity to see this page."}
      </p>
      {role ? (
        <Btn className="mt-5" onClick={() => choose(role)}>Continue as {ROLE_LABEL[role]}</Btn>
      ) : (
        <Link to="/" className="mt-5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:brightness-110">Go to demo access</Link>
      )}
    </div>
  );
}
