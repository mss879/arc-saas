"use client";

import { useState, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Inbox, Mail, Phone, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { markSubmissionRead, deleteSubmission } from "./actions";

export type Submission = {
  id: string;
  page: string | null;
  data: { name?: string; email?: string; phone?: string; message?: string };
  read: boolean;
  created_at: string;
};

export function SubmissionsList({
  submissions: initial,
}: {
  submissions: Submission[];
}) {
  const [submissions, setSubmissions] = useState(initial);
  const [openId, setOpenId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  if (submissions.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border py-16 text-center">
        <Inbox className="size-8 text-muted-foreground/40" />
        <p className="text-sm text-muted-foreground">
          No submissions yet. Once your site is live, enquiries from your
          contact form appear here.
        </p>
      </div>
    );
  }

  const toggle = (submission: Submission) => {
    const opening = openId !== submission.id;
    setOpenId(opening ? submission.id : null);
    if (opening && !submission.read) {
      setSubmissions((subs) =>
        subs.map((s) => (s.id === submission.id ? { ...s, read: true } : s))
      );
      startTransition(() => markSubmissionRead(submission.id));
    }
  };

  const remove = (id: string) => {
    setSubmissions((subs) => subs.filter((s) => s.id !== id));
    if (openId === id) setOpenId(null);
    startTransition(() => deleteSubmission(id));
  };

  return (
    <div className="space-y-2">
      {submissions.map((submission) => {
        const isOpen = openId === submission.id;
        return (
          <motion.div
            key={submission.id}
            layout
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-xl border transition-colors ${
              isOpen ? "border-violet-500/50 bg-card" : "border-border bg-card/40"
            }`}
          >
            <button
              onClick={() => toggle(submission)}
              className="flex w-full items-center gap-3 px-4 py-3.5 text-left"
            >
              {!submission.read && (
                <span className="size-2 shrink-0 rounded-full bg-violet-400" />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-semibold">
                    {submission.data.name ?? "Unknown"}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {submission.data.email}
                  </span>
                </div>
                {!isOpen && (
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {submission.data.message}
                  </p>
                )}
              </div>
              <span className="shrink-0 text-xs text-muted-foreground">
                {new Date(submission.created_at).toLocaleDateString(undefined, {
                  day: "numeric",
                  month: "short",
                })}
              </span>
              <motion.span animate={{ rotate: isOpen ? 180 : 0 }}>
                <ChevronDown className="size-4 text-muted-foreground" />
              </motion.span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <div className="space-y-3 border-t border-border px-4 py-4">
                    <p className="whitespace-pre-wrap text-sm leading-relaxed">
                      {submission.data.message}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {submission.data.email && (
                        <a
                          href={`mailto:${submission.data.email}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-white/5"
                        >
                          <Mail className="size-3.5" /> Reply by email
                        </a>
                      )}
                      {submission.data.phone && (
                        <a
                          href={`tel:${submission.data.phone}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-white/5"
                        >
                          <Phone className="size-3.5" /> {submission.data.phone}
                        </a>
                      )}
                      {submission.page && (
                        <Badge variant="outline" className="text-xs">
                          from /{submission.page}
                        </Badge>
                      )}
                      <button
                        onClick={() => remove(submission.id)}
                        className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-400/10"
                      >
                        <Trash2 className="size-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}
