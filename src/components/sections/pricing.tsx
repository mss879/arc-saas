"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import type { z } from "zod";
import type { pricingSchema } from "@/lib/site-schema";
import { SectionShell, SectionHeading, SiteButton } from "./section-ui";
import { fadeUp, stagger, VIEWPORT } from "./anim";

type Props = z.infer<typeof pricingSchema>["data"];

export function PricingSection({ id, data }: { id?: string; data: Props }) {
  return (
    <SectionShell id={id} alt>
      <SectionHeading title={data.title} subtitle={data.subtitle} />
      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={VIEWPORT}
        className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2 lg:grid-cols-3"
        style={
          data.plans.length < 3
            ? { gridTemplateColumns: `repeat(${data.plans.length}, minmax(0, 1fr))`, maxWidth: `${data.plans.length * 22}rem` }
            : undefined
        }
      >
        {data.plans.map((plan, i) => (
          <motion.div
            key={i}
            variants={fadeUp}
            whileHover={{ y: -6 }}
            transition={{ type: "spring", stiffness: 300, damping: 22 }}
            className="relative flex flex-col border p-7"
            style={{
              background: "var(--s-card)",
              borderColor: plan.highlighted
                ? "var(--s-primary)"
                : "var(--s-border)",
              borderWidth: plan.highlighted ? 2 : 1,
              borderRadius: "var(--s-radius-card)",
              boxShadow: plan.highlighted
                ? "0 20px 50px -20px var(--s-primary-soft)"
                : undefined,
            }}
          >
            {plan.highlighted && (
              <span
                className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap px-3 py-1 text-xs font-bold"
                style={{
                  background: "var(--s-primary)",
                  color: "var(--s-primary-fg)",
                  borderRadius: "9999px",
                }}
              >
                Most popular
              </span>
            )}
            <h3
              className="text-sm font-semibold uppercase tracking-wider"
              style={{ color: "var(--s-muted)" }}
            >
              {plan.name}
            </h3>
            <div className="mt-3 flex items-baseline gap-1.5">
              <span
                className="text-4xl font-bold tracking-tight"
                style={{ color: "var(--s-fg)" }}
              >
                {plan.price}
              </span>
              {plan.period && (
                <span className="text-sm" style={{ color: "var(--s-muted)" }}>
                  {plan.period}
                </span>
              )}
            </div>
            <ul className="mt-6 flex-1 space-y-3">
              {plan.features.map((feature, j) => (
                <li key={j} className="flex items-start gap-2.5 text-sm">
                  <Check
                    className="mt-0.5 size-4 shrink-0"
                    style={{ color: "var(--s-primary)" }}
                  />
                  <span style={{ color: "var(--s-fg)" }}>{feature}</span>
                </li>
              ))}
            </ul>
            <div className="mt-7">
              <SiteButton
                href="#contact"
                variant={plan.highlighted ? "primary" : "ghost"}
              >
                Choose {plan.name}
              </SiteButton>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </SectionShell>
  );
}
