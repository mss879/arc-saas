"use client";

import { motion } from "framer-motion";
import type { z } from "zod";
import type { featuresSchema } from "@/lib/site-schema";
import { SectionShell, SectionHeading } from "./section-ui";
import { getIcon } from "./icons";
import { fadeUp, stagger, VIEWPORT } from "./anim";

type Props = z.infer<typeof featuresSchema>["data"];

export function FeaturesSection({ id, data }: { id?: string; data: Props }) {
  return (
    <SectionShell id={id}>
      <SectionHeading title={data.title} subtitle={data.subtitle} />
      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={VIEWPORT}
        className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        {data.items.map((item, i) => {
          const Icon = getIcon(item.icon);
          return (
            <motion.div
              key={i}
              variants={fadeUp}
              whileHover={{ y: -6 }}
              transition={{ type: "spring", stiffness: 300, damping: 22 }}
              className="border p-6"
              style={{
                background: "var(--s-card)",
                borderColor: "var(--s-border)",
                borderRadius: "var(--s-radius-card)",
              }}
            >
              <div
                className="mb-4 flex size-11 items-center justify-center"
                style={{
                  background: "var(--s-primary-soft)",
                  color: "var(--s-primary)",
                  borderRadius: "var(--s-radius-btn)",
                }}
              >
                <Icon className="size-5" />
              </div>
              <h3
                className="mb-2 text-lg font-semibold"
                style={{ color: "var(--s-fg)" }}
              >
                {item.title}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: "var(--s-muted)" }}>
                {item.description}
              </p>
            </motion.div>
          );
        })}
      </motion.div>
    </SectionShell>
  );
}
