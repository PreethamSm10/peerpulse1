import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check } from "lucide-react";
import { Btn } from "./Btn";
import completeArt from "@/assets/help-complete.png";
import type { Role } from "@/lib/pulse-types";
import { ROLE_HOME } from "@/lib/pulse-types";

export function CompletionView({ confirmed, role }: { confirmed: boolean; role: Role }) {
  const navigate = useNavigate();
  return (
    <section className="completion-view text-center" aria-label="Request completion">
      <img
        src={completeArt}
        width={1024}
        height={1024}
        alt="Hands holding a star medal"
        className="mx-auto aspect-square w-64 max-w-full object-contain"
      />
      <p className="mx-auto mt-2 inline-flex items-center gap-1.5 rounded-full bg-success/15 px-3 py-1 text-xs font-semibold text-success">
        <Check size={14} />
        {confirmed ? "Help confirmed" : "Help delivered"}
      </p>
      <h2 className="mt-4 font-display text-3xl font-bold">
        {confirmed ? "One pulse." : "Well done!"}
        <br />
        <span className="text-primary">
          {confirmed ? "A real difference." : "A little help goes far."}
        </span>
      </h2>
      <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
        {confirmed
          ? "Thank you for showing up for your campus. This contribution is now confirmed."
          : "The requester still needs to confirm the help before this contribution counts."}
      </p>
      <Btn
        variant="secondary"
        className="mt-5"
        onClick={() => void navigate({ to: ROLE_HOME[role] })}
      >
        <ArrowLeft size={16} />
        Back to {role === "volunteer" ? "feed" : "home"}
      </Btn>
    </section>
  );
}
