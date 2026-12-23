import { Siren } from "lucide-react";
import { Btn } from "./Btn";

export function EmergencyPanel({
  onEscalate,
  canEscalate,
  pending,
}: {
  onEscalate?: () => void;
  canEscalate: boolean;
  pending?: boolean;
}) {
  return (
    <section
      aria-label="Emergency notice"
      className="rounded-[20px] border border-destructive/50 bg-destructive/10 p-4"
    >
      <p className="flex gap-2 text-sm font-semibold text-foreground">
        <Siren size={18} className="mt-0.5 shrink-0 text-destructive" />
        PeerPulse is not an emergency service. For a medical or safety emergency, call campus
        emergency services or go to the campus health centre now.
      </p>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        Use the verified emergency contacts provided by your campus. Campus contact numbers have not
        been added here.
      </p>
      {canEscalate && onEscalate && (
        <Btn variant="danger" className="mt-4 w-full" onClick={onEscalate} disabled={pending}>
          Escalate to campus support
        </Btn>
      )}
    </section>
  );
}
