"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Loader2, PencilRuler } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function GeneratePanel({
  businessName,
  generating,
  onGenerate,
  onStartBlank,
}: {
  businessName: string;
  generating: boolean;
  onGenerate: (instructions?: string) => void;
  onStartBlank: () => void;
}) {
  const [instructions, setInstructions] = useState("");

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-6">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(700px circle at 30% 20%, oklch(0.45 0.25 290 / 0.2), transparent 60%), radial-gradient(700px circle at 70% 80%, oklch(0.6 0.2 220 / 0.15), transparent 60%)",
        }}
      />
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-xl text-center"
      >
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-400 shadow-lg shadow-violet-500/25"
        >
          <Sparkles className="size-8 text-white" />
        </motion.div>

        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
          Let&apos;s build {businessName}&apos;s website
        </h1>
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">
          The AI designs a complete site from your business profile — copy,
          layout, colors, the lot. You can edit every detail afterwards.
        </p>

        <Textarea
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
          rows={3}
          disabled={generating}
          placeholder="Optional: anything specific you want — “dark and premium”, “include pricing”, “friendly and playful tone”…"
          className="mt-8 bg-card/60 backdrop-blur"
        />

        <div className="mt-5 flex flex-col items-center gap-3">
          <Button
            size="lg"
            className="w-full max-w-xs bg-gradient-to-r from-violet-600 to-cyan-500 text-white hover:opacity-90"
            disabled={generating}
            onClick={() => onGenerate(instructions || undefined)}
          >
            {generating ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Designing your site…
              </>
            ) : (
              <>
                <Sparkles className="size-4" />
                Generate my website
              </>
            )}
          </Button>
          <button
            onClick={onStartBlank}
            disabled={generating}
            className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <PencilRuler className="size-3.5" />
            Start from a blank template instead
          </button>
        </div>

        {generating && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-6 text-sm text-muted-foreground"
          >
            This takes 15–30 seconds — the AI is writing your copy and
            picking your design…
          </motion.p>
        )}
      </motion.div>
    </div>
  );
}
