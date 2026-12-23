import { Flag } from "lucide-react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { usePulseAction } from "@/lib/pulse-data";
import { Btn } from "./Btn";
import { inputCls } from "./Field";

export function ReportDialog({ actorId, requestId }: { actorId: string; requestId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const action = usePulseAction();
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Btn variant="secondary">
          <Flag size={16} /> Report
        </Btn>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Report this request</DialogTitle>
        </DialogHeader>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            action.mutate(
              {
                name: "pp_report",
                args: { p_actor: actorId, p_request: requestId, p_reason: reason },
                success: "Report sent to campus admins.",
              },
              {
                onSuccess: () => {
                  setOpen(false);
                  setReason("");
                },
              },
            );
          }}
        >
          <label htmlFor="reason" className="block text-sm font-semibold">
            Reason
          </label>
          <textarea
            id="reason"
            required
            maxLength={500}
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className={inputCls}
          />
          <Btn type="submit" className="w-full" disabled={!reason.trim() || action.isPending}>
            Send report
          </Btn>
        </form>
      </DialogContent>
    </Dialog>
  );
}
