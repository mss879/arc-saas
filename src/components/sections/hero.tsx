"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import type { z } from "zod";
import type { heroSchema } from "@/lib/site-schema";
import { SiteButton } from "./section-ui";
import { EASE } from "./anim";

type Props = z.infer<typeof heroSchema>["data"];

export function HeroSection({ data }: { data: Props }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const glowY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);

  const split = data.variant === "split" && data.image;

  return (
    <div
      ref={ref}
      className="relative overflow-hidden"
      style={{ background: "var(--s-bg)" }}
    >
      {/* Animated brand glow */}
      <motion.div
        aria-hidden
        style={{
          y: glowY,
          background:
            "radial-gradient(900px circle at 50% -10%, var(--s-primary-soft), transparent 65%)",
        }}
        className="absolute inset-0"
      />
      {/* Subtle grid texture */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "linear-gradient(var(--s-border) 1px, transparent 1px), linear-gradient(90deg, var(--s-border) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage:
            "radial-gradient(ellipse 80% 60% at 50% 0%, black 40%, transparent 80%)",
        }}
      />

      <motion.div
        style={{ y: contentY }}
        className={`relative mx-auto w-full max-w-6xl px-6 ${
          split
            ? "grid items-center gap-12 py-24 md:grid-cols-2 md:py-32"
            : "py-28 text-center md:py-40"
        }`}
      >
        <div className={split ? "" : "mx-auto max-w-3xl"}>
          {data.badge && (
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="mb-6 inline-flex items-center gap-2 border px-4 py-1.5 text-xs font-semibold uppercase tracking-wider"
              style={{
                color: "var(--s-primary)",
                borderColor: "var(--s-border)",
                borderRadius: "9999px",
                background: "var(--s-primary-soft)",
              }}
            >
              {data.badge}
            </motion.span>
          )}
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.08 }}
            className="text-4xl font-bold leading-[1.08] tracking-tight md:text-6xl"
            style={{ color: "var(--s-fg)" }}
          >
            {data.headline}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.18 }}
            className={`mt-6 text-lg md:text-xl ${split ? "" : "mx-auto"} max-w-xl`}
            style={{ color: "var(--s-muted)" }}
          >
            {data.subheadline}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.28 }}
            className={`mt-9 flex flex-wrap items-center gap-3 ${
              split ? "" : "justify-center"
            }`}
          >
            <SiteButton href={data.primaryCta.href}>
              {data.primaryCta.label}
            </SiteButton>
            {data.secondaryCta && (
              <SiteButton href={data.secondaryCta.href} variant="ghost">
                {data.secondaryCta.label}
              </SiteButton>
            )}
          </motion.div>
        </div>

        {split && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, x: 32 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}
            className="relative"
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="overflow-hidden border shadow-2xl"
              style={{
                borderColor: "var(--s-border)",
                borderRadius: "var(--s-radius-card)",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={data.image}
                alt=""
                className="aspect-[4/3] w-full object-cover"
              />
            </motion.div>
            <div
              aria-hidden
              className="absolute -inset-6 -z-10 blur-3xl"
              style={{ background: "var(--s-primary-soft)" }}
            />
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
