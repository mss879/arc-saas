"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import type { z } from "zod";
import type { faqSchema } from "@/lib/site-schema";
import { SectionShell, SectionHeading } from "./section-ui";
import { fadeUp, stagger, VIEWPORT } from "./anim";

type Props = z.infer<typeof faqSchema>["data"];

export function FaqSection({ id, data }: { id?: string; data: Props }) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <SectionShell id={id}>
      <SectionHeading title={data.title} />
      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={VIEWPORT}
        className="mx-auto max-w-2xl space-y-3"
      >
        {data.items.map((item, i) => {
          const isOpen = open === i;
          return (
            <motion.div
              key={i}
              variants={fadeUp}
              className="border"
              style={{
                background: "var(--s-card)",
                borderColor: isOpen ? "var(--s-primary)" : "var(--s-border)",
                borderRadius: "var(--s-radius-card)",
              }}
            >
              <button
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              >
                <span
                  className="text-sm font-semibold md:text-base"
                  style={{ color: "var(--s-fg)" }}
                >
                  {item.question}
                </span>
                <motion.span
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <ChevronDown
                    className="size-4 shrink-0"
                    style={{ color: "var(--s-muted)" }}
                  />
                </motion.span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <p
                      className="px-5 pb-5 text-sm leading-relaxed"
                      style={{ color: "var(--s-muted)" }}
                    >
                      {item.answer}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </motion.div>
    </SectionShell>
  );
}
