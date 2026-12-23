import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/pulse/AppShell";
import { Btn } from "@/components/pulse/Btn";
import { EmergencyPanel } from "@/components/pulse/EmergencyPanel";
import { Field, inputCls } from "@/components/pulse/Field";
import { RolePrompt } from "@/components/pulse/RolePrompt";
import { RouteError, RouteNotFound } from "@/components/pulse/RouteStates";
import { useMe } from "@/lib/demo-user";
import { pulseQuery, rpc } from "@/lib/pulse-data";
import { suggestCategory } from "@/lib/pulse-logic";
import { BLOCKS, CATEGORIES, type Category, type Priority } from "@/lib/pulse-types";
import { cn } from "@/lib/utils";
import { PageHeading } from "@/components/pulse/PageHeading";

export const Route = createFileRoute("/_authenticated/request/new")({
  head: () => ({
    meta: [
      { title: "New request — PeerPulse" },
      { name: "description", content: "Ask fellow students for campus help." },
      { property: "og:title", content: "New request — PeerPulse" },
      { property: "og:description", content: "Ask fellow students for campus help." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(pulseQuery(context.userId)),
  component: NewRequest,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

const PRIORITIES: { value: Priority; label: string; help: string }[] = [
  { value: "normal", label: "Normal", help: "Assistance needed, not urgent." },
  { value: "high", label: "High", help: "Time-sensitive." },
  { value: "critical", label: "Critical", help: "Potential safety or medical emergency." },
];

function NewRequest() {
  const { me } = useMe();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [category, setCategory] = useState<Category | "">("");
  const [touchedCategory, setTouchedCategory] = useState(false);
  const [priority, setPriority] = useState<Priority>("normal");
  const [description, setDescription] = useState("");
  const [block, setBlock] = useState(me?.block ?? "");
  const [deadline, setDeadline] = useState("");
  const [ack, setAck] = useState(false);
  const suggestion = suggestCategory(description);
  const effectiveCategory = category || (!touchedCategory ? (suggestion ?? "") : "");

  const create = useMutation({
    mutationFn: () =>
      rpc("pp_create_request", {
        p_actor: me?.id,
        p_category: effectiveCategory,
        p_priority: priority,
        p_description: description,
        p_block: block,
        p_deadline: deadline ? new Date(deadline).toISOString() : null,
        p_ack: ack,
      }),
    onSuccess: async (id) => {
      await qc.invalidateQueries({ queryKey: ["pulse"] });
      toast.success("Request submitted. Volunteers can see it now.");
      void navigate({ to: "/requests/$id", params: { id: String(id) } });
    },
    onError: (e) => toast.error(e.message),
  });

  if (!me || me.role !== "requester")
    return (
      <AppShell>
        <RolePrompt role="requester" />
      </AppShell>
    );
  const valid = effectiveCategory && description.trim() && block && ack;

  return (
    <AppShell>
      <PageHeading accent="Ask your campus.">Need a hand?</PageHeading>
      <form
        className="mt-5 space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) create.mutate();
        }}
      >
        <Field
          label="Short description"
          htmlFor="desc"
          hint={
            <div className="flex justify-between gap-2 text-xs">
              <span className="text-teal">
                {suggestion ? `Suggested: ${suggestion}. Change if needed.` : ""}
              </span>
              <span
                className={cn(
                  "shrink-0",
                  description.length > 260 ? "text-highlight" : "text-muted-foreground",
                )}
                aria-live="polite"
              >
                {description.length}/280
              </span>
            </div>
          }
        >
          <textarea
            id="desc"
            required
            rows={3}
            maxLength={280}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Need a spare calculator for my 2 PM lab"
            className={inputCls}
          />
        </Field>
        <Field label="Category" htmlFor="cat">
          <select
            id="cat"
            required
            value={effectiveCategory}
            onChange={(e) => {
              setTouchedCategory(true);
              setCategory(e.target.value as Category);
            }}
            className={inputCls}
          >
            <option value="" disabled>
              Choose a category
            </option>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold">Priority</legend>
          <div className="grid grid-cols-3 gap-2">
            {PRIORITIES.map((p) => (
              <label
                key={p.value}
                className={cn(
                  "cursor-pointer rounded-2xl border px-2 py-2.5 text-center text-sm font-semibold transition-colors",
                  priority === p.value
                    ? p.value === "critical"
                      ? "border-destructive bg-destructive/15"
                      : "border-primary bg-primary/15"
                    : "border-border bg-secondary hover:border-muted-foreground",
                )}
              >
                <input
                  type="radio"
                  name="priority"
                  value={p.value}
                  checked={priority === p.value}
                  onChange={() => setPriority(p.value)}
                  className="sr-only"
                />
                {p.label}
              </label>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            {PRIORITIES.find((p) => p.value === priority)?.help}
          </p>
        </fieldset>
        {priority === "critical" && <EmergencyPanel canEscalate={false} />}
        <Field label="Block" htmlFor="block">
          <select
            id="block"
            required
            value={block}
            onChange={(e) => setBlock(e.target.value)}
            className={inputCls}
          >
            <option value="" disabled>
              Choose a block
            </option>
            {BLOCKS.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </Field>
        <Field label="Deadline (optional)" htmlFor="deadline">
          <input
            id="deadline"
            type="datetime-local"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className={cn(inputCls, "[color-scheme:dark]")}
          />
        </Field>
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            checked={ack}
            onChange={(e) => setAck(e.target.checked)}
            className="mt-0.5 size-5 shrink-0 accent-[var(--primary)]"
          />
          I understand PeerPulse is not an emergency service.
        </label>
        <Btn type="submit" className="w-full py-3.5" disabled={!valid || create.isPending}>
          {create.isPending ? "Submitting…" : "Submit request"}
        </Btn>
      </form>
    </AppShell>
  );
}
