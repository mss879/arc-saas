"use client";

import { motion } from "framer-motion";
import type { z } from "zod";
import type { servicesSchema } from "@/lib/site-schema";
import { SectionShell, SectionHeading } from "./section-ui";
import { fadeUp, stagger, VIEWPORT } from "./anim";

type Props = z.infer<typeof servicesSchema>["data"];

export function ServicesSection({ id, data }: { id?: string; data: Props }) {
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
        {data.items.map((item, i) => (
          <motion.div
            key={i}
            variants={fadeUp}
            whileHover={{ y: -5 }}
            transition={{ type: "spring", stiffness: 300, damping: 22 }}
            className="group flex flex-col border p-6 transition-colors duration-300"
            style={{
              background: "var(--s-card)",
              borderColor: "var(--s-border)",
              borderRadius: "var(--s-radius-card)",
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <h3
                className="text-lg font-semibold"
                style={{ color: "var(--s-fg)" }}
              >
                {item.title}
              </h3>
              {item.price && (
                <span
                  className="whitespace-nowrap px-3 py-1 text-xs font-bold"
                  style={{
                    background: "var(--s-primary-soft)",
                    color: "var(--s-primary)",
                    borderRadius: "9999px",
                  }}
                >
                  {item.price}
                </span>
              )}
            </div>
            <p
              className="mt-3 flex-1 text-sm leading-relaxed"
              style={{ color: "var(--s-muted)" }}
            >
              {item.description}
            </p>
            <div
              className="mt-5 h-0.5 w-8 transition-all duration-300 group-hover:w-16"
              style={{ background: "var(--s-primary)" }}
            />
          </motion.div>
        ))}
      </motion.div>
    </SectionShell>
  );
}
