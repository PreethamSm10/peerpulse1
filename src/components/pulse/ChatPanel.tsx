import { Send } from "lucide-react";
import { useState } from "react";
import { usePulseAction } from "@/lib/pulse-data";
import type { PMessage, PUser } from "@/lib/pulse-types";
import { cn } from "@/lib/utils";
import { inputCls } from "./Field";

export function ChatPanel({
  me,
  requestId,
  messages,
  users,
  readOnly,
}: {
  me: PUser;
  requestId: string;
  messages: PMessage[];
  users: PUser[];
  readOnly: boolean;
}) {
  const [text, setText] = useState("");
  const action = usePulseAction();
  const send = () => {
    const t = text.trim();
    if (!t) return;
    action.mutate(
      { name: "pp_send_message", args: { p_actor: me.id, p_request: requestId, p_text: t } },
      { onSuccess: () => setText("") },
    );
  };
  return (
    <div className="space-y-3">
      <ul className="max-h-72 space-y-2 overflow-y-auto" aria-live="polite">
        {messages.length === 0 && (
          <li className="text-sm text-muted-foreground">No messages yet.</li>
        )}
        {messages.map((m) => {
          const mine = m.sender_id === me.id;
          return (
            <li
              key={m.id}
              className={cn(
                "max-w-[85%] rounded-2xl px-3 py-2 text-sm",
                mine ? "ml-auto bg-primary text-primary-foreground" : "bg-secondary",
              )}
            >
              <p
                className={cn(
                  "text-[11px] font-semibold",
                  mine ? "text-primary-foreground/80" : "text-muted-foreground",
                )}
              >
                {users.find((u) => u.id === m.sender_id)?.name ?? "Student"} ·{" "}
                {new Date(m.sent_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </p>
              <p className="break-words">{m.text}</p>
            </li>
          );
        })}
      </ul>
      {readOnly ? (
        <p className="text-xs text-muted-foreground">Admins can read this chat but not post.</p>
      ) : (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <label htmlFor="chat" className="sr-only">
            Message
          </label>
          <input
            id="chat"
            value={text}
            maxLength={500}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a message"
            className={inputCls}
          />
          <button
            type="submit"
            aria-label="Send message"
            disabled={!text.trim() || action.isPending}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground hover:brightness-110 disabled:opacity-45"
          >
            <Send size={18} />
          </button>
        </form>
      )}
    </div>
  );
}
