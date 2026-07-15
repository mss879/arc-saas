"use client";

import { motion } from "framer-motion";
import { Quote } from "lucide-react";
import type { z } from "zod";
import type { testimonialsSchema } from "@/lib/site-schema";
import { SectionShell, SectionHeading } from "./section-ui";
import { fadeUp, stagger, VIEWPORT } from "./anim";

type Props = z.infer<typeof testimonialsSchema>["data"];

export function TestimonialsSection({
  id,
  data,
}: {
  id?: string;
  data: Props;
}) {
  return (
    <SectionShell id={id} alt>
      <SectionHeading title={data.title} />
      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={VIEWPORT}
        className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
      >
        {data.items.map((item, i) => (
          <motion.figure
            key={i}
            variants={fadeUp}
            whileHover={{ y: -5 }}
            transition={{ type: "spring", stiffness: 300, damping: 22 }}
            className="flex flex-col border p-6"
            style={{
              background: "var(--s-card)",
              borderColor: "var(--s-border)",
              borderRadius: "var(--s-radius-card)",
            }}
          >
            <Quote
              className="mb-4 size-7"
              style={{ color: "var(--s-primary)" }}
            />
            <blockquote
              className="flex-1 text-sm leading-relaxed md:text-base"
              style={{ color: "var(--s-fg)" }}
            >
              “{item.quote}”
            </blockquote>
            <figcaption className="mt-5">
              <div
                className="text-sm font-semibold"
                style={{ color: "var(--s-fg)" }}
              >
                {item.author}
              </div>
              {item.role && (
                <div className="text-xs" style={{ color: "var(--s-muted)" }}>
                  {item.role}
                </div>
              )}
            </figcaption>
          </motion.figure>
        ))}
      </motion.div>
    </SectionShell>
  );
}
