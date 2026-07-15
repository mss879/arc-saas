"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import type { z } from "zod";
import type { aboutSchema } from "@/lib/site-schema";
import { SectionShell } from "./section-ui";
import { fadeUp, stagger, VIEWPORT, EASE } from "./anim";

type Props = z.infer<typeof aboutSchema>["data"];

/** Animates the numeric part of values like "250+", "98%", "4.9". */
function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!inView) return;
    const match = value.match(/^(\D*)([\d.,]+)(.*)$/);
    if (!match) return;
    const [, prefix, numStr, suffix] = match;
    const target = parseFloat(numStr.replace(/,/g, ""));
    if (isNaN(target)) return;
    const decimals = numStr.includes(".") ? 1 : 0;
    const duration = 1200;
    const start = performance.now();
    let raf: number;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(`${prefix}${(target * eased).toFixed(decimals)}${suffix}`);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);

  return <span ref={ref}>{display}</span>;
}

export function AboutSection({ id, data }: { id?: string; data: Props }) {
  return (
    <SectionShell id={id} alt>
      <div
        className={`grid items-center gap-12 ${
          data.image ? "md:grid-cols-2" : ""
        }`}
      >
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={VIEWPORT}
        >
          <motion.h2
            variants={fadeUp}
            className="text-3xl font-bold tracking-tight md:text-4xl"
            style={{ color: "var(--s-fg)" }}
          >
            {data.title}
          </motion.h2>
          <motion.p
            variants={fadeUp}
            className="mt-5 whitespace-pre-line text-base leading-relaxed md:text-lg"
            style={{ color: "var(--s-muted)" }}
          >
            {data.body}
          </motion.p>

          {data.stats && data.stats.length > 0 && (
            <motion.div
              variants={fadeUp}
              className="mt-9 grid grid-cols-2 gap-6 sm:grid-cols-4"
              style={
                data.stats.length < 4
                  ? { gridTemplateColumns: `repeat(${data.stats.length}, 1fr)` }
                  : undefined
              }
            >
              {data.stats.map((stat, i) => (
                <div key={i}>
                  <div
                    className="text-3xl font-bold"
                    style={{ color: "var(--s-primary)" }}
                  >
                    <CountUp value={stat.value} />
                  </div>
                  <div
                    className="mt-1 text-sm"
                    style={{ color: "var(--s-muted)" }}
                  >
                    {stat.label}
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </motion.div>

        {data.image && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.7, ease: EASE }}
            className="overflow-hidden border shadow-xl"
            style={{
              borderColor: "var(--s-border)",
              borderRadius: "var(--s-radius-card)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={data.image}
              alt={data.title}
              className="aspect-[4/3] w-full object-cover"
            />
          </motion.div>
        )}
      </div>
    </SectionShell>
  );
}
