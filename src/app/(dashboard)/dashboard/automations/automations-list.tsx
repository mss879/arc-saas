"use client";

import { useOptimistic, useTransition } from "react";
import { motion } from "framer-motion";
import { Mail, Zap, Plus, CheckCircle2, XCircle } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toggleAutomation, createVisitorAutoReply } from "./actions";

export type Automation = {
  id: string;
  name: string;
  trigger_type: string;
  actions: { type: string; to?: string }[];
  enabled: boolean;
  created_at: string;
};

type Run = {
  id: string;
  automation_id: string;
  status: string;
  error: string | null;
  created_at: string;
};

const TRIGGER_LABELS: Record<string, string> = {
  form_submission: "When someone submits your contact form",
  booking_created: "When someone books an appointment",
  whatsapp_message: "When a WhatsApp message arrives",
};

export function AutomationsList({
  automations,
  runs,
}: {
  automations: Automation[];
  runs: Run[];
}) {
  const [pending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(
    automations,
    (state, { id, enabled }: { id: string; enabled: boolean }) =>
      state.map((a) => (a.id === id ? { ...a, enabled } : a))
  );

  const hasVisitorReply = automations.some((a) =>
    a.actions.some((action) => action.to === "visitor")
  );

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        {optimistic.map((automation, i) => (
          <motion.div
            key={automation.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center gap-4 rounded-xl border border-border bg-card/40 px-5 py-4"
          >
            <div
              className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${
                automation.enabled
                  ? "bg-violet-500/15 text-violet-400"
                  : "bg-white/5 text-muted-foreground"
              }`}
            >
              <Mail className="size-4.5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{automation.name}</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Zap className="size-3" />
                {TRIGGER_LABELS[automation.trigger_type] ??
                  automation.trigger_type}
              </p>
            </div>
            <Switch
              checked={automation.enabled}
              disabled={pending}
              onCheckedChange={(enabled) =>
                startTransition(async () => {
                  setOptimistic({ id: automation.id, enabled });
                  await toggleAutomation(automation.id, enabled);
                })
              }
            />
          </motion.div>
        ))}
      </div>

      {!hasVisitorReply && (
        <div className="flex items-center justify-between gap-4 rounded-xl border border-dashed border-border px-5 py-4">
          <div>
            <p className="text-sm font-medium">Auto-reply to visitors</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Instantly send a thank-you email to anyone who fills in your
              form.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={() => startTransition(() => createVisitorAutoReply())}
          >
            <Plus className="size-4" /> Add
          </Button>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        A visual automation builder (custom triggers, WhatsApp, bookings) is
        coming soon.
      </p>

      {runs.length > 0 && (
        <div>
          <h2 className="mb-3 text-sm font-semibold text-muted-foreground">
            Recent activity
          </h2>
          <div className="space-y-1.5">
            {runs.map((run) => (
              <div
                key={run.id}
                className="flex items-center gap-3 rounded-lg border border-border/50 px-4 py-2.5 text-xs"
              >
                {run.status === "success" ? (
                  <CheckCircle2 className="size-3.5 shrink-0 text-emerald-400" />
                ) : (
                  <XCircle className="size-3.5 shrink-0 text-red-400" />
                )}
                <span className="text-muted-foreground">
                  {run.status === "success"
                    ? "Email sent"
                    : `Failed: ${run.error ?? "unknown error"}`}
                </span>
                <span className="ml-auto shrink-0 text-muted-foreground/60">
                  {new Date(run.created_at).toLocaleString(undefined, {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {automations.length === 0 && (
        <Badge variant="outline">No automations configured yet</Badge>
      )}
    </div>
  );
}
