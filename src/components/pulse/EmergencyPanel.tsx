import { Phone, Siren } from "lucide-react";
import { Btn } from "./Btn";

export function EmergencyPanel({ onEscalate, canEscalate, pending }: { onEscalate?: () => void; canEscalate: boolean; pending?: boolean }) {
  return (
    <section aria-label="Emergency notice" className="rounded-[20px] border border-destructive/50 bg-destructive/10 p-4">
      <p className="flex gap-2 text-sm font-semibold text-foreground">
        <Siren size={18} className="mt-0.5 shrink-0 text-destructive" />
        PeerPulse is not an emergency service. For a medical or safety emergency, call campus emergency services or go to the campus health centre now.
      </p>
      <ul className="mt-3 space-y-1.5 text-sm text-foreground">
        {[["Campus security", "000-000-1001"], ["Campus health centre", "000-000-1002"]].map(([n, num]) => (
          <li key={n} className="flex items-center gap-2">
            <Phone size={14} className="text-destructive" /> {n}: <span className="font-semibold">{num}</span>
            <span className="text-xs text-muted-foreground">(demo)</span>
          </li>
        ))}
      </ul>
      {canEscalate && onEscalate && (
        <Btn variant="danger" className="mt-4 w-full" onClick={onEscalate} disabled={pending}>
          Escalate to campus support
        </Btn>
      )}
    </section>
  );
}
