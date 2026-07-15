"use client";

import { motion } from "framer-motion";
import type { z } from "zod";
import type { ctaSchema } from "@/lib/site-schema";
import { SectionShell, SiteButton } from "./section-ui";
import { VIEWPORT, EASE } from "./anim";

type Props = z.infer<typeof ctaSchema>["data"];

export function CtaSection({ id, data }: { id?: string; data: Props }) {
  return (
    <SectionShell id={id}>
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={VIEWPORT}
        transition={{ duration: 0.7, ease: EASE }}
        className="relative overflow-hidden border px-8 py-16 text-center md:py-20"
        style={{
          borderColor: "var(--s-border)",
          borderRadius: "var(--s-radius-card)",
          background: "var(--s-card)",
        }}
      >
        {/* Slow-moving brand gradient */}
        <motion.div
          aria-hidden
          className="absolute inset-0"
          animate={{
            background: [
              "radial-gradient(600px circle at 20% 40%, var(--s-primary-soft), transparent 65%)",
              "radial-gradient(600px circle at 80% 60%, var(--s-primary-soft), transparent 65%)",
              "radial-gradient(600px circle at 20% 40%, var(--s-primary-soft), transparent 65%)",
            ],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="relative">
          <h2
            className="mx-auto max-w-2xl text-3xl font-bold tracking-tight md:text-4xl"
            style={{ color: "var(--s-fg)" }}
          >
            {data.headline}
          </h2>
          {data.subheadline && (
            <p
              className="mx-auto mt-4 max-w-xl text-lg"
              style={{ color: "var(--s-muted)" }}
            >
              {data.subheadline}
            </p>
          )}
          <div className="mt-8">
            <SiteButton href={data.button.href}>{data.button.label}</SiteButton>
          </div>
        </div>
      </motion.div>
    </SectionShell>
  );
}
