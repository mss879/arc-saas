"use client";

import { motion } from "framer-motion";
import { fadeUp, VIEWPORT } from "./anim";

/** Consistent max-width + vertical rhythm for every section. */
export function SectionShell({
  id,
  alt,
  children,
  className = "",
}: {
  id?: string;
  /** Alternate background band for visual rhythm. */
  alt?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      style={{ background: alt ? "var(--s-bg-alt)" : "var(--s-bg)" }}
      className={className}
    >
      <div className="mx-auto w-full max-w-6xl px-6 py-20 md:py-28">
        {children}
      </div>
    </section>
  );
}

export function SectionHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
      className="mx-auto mb-12 max-w-2xl text-center md:mb-16"
    >
      <h2
        className="text-3xl font-bold tracking-tight md:text-4xl"
        style={{ color: "var(--s-fg)" }}
      >
        {title}
      </h2>
      {subtitle && (
        <p className="mt-4 text-lg" style={{ color: "var(--s-muted)" }}>
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}

/** Theme-aware button used by hero / cta / forms. */
export function SiteButton({
  href,
  onClick,
  children,
  variant = "primary",
  type,
  disabled,
}: {
  href?: string;
  onClick?: () => void;
  children: React.ReactNode;
  variant?: "primary" | "ghost";
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  const style: React.CSSProperties =
    variant === "primary"
      ? {
          background: "var(--s-primary)",
          color: "var(--s-primary-fg)",
          borderRadius: "var(--s-radius-btn)",
        }
      : {
          background: "transparent",
          color: "var(--s-fg)",
          border: "1px solid var(--s-border)",
          borderRadius: "var(--s-radius-btn)",
        };

  const className =
    "inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98] disabled:opacity-60 disabled:hover:scale-100";

  if (href !== undefined) {
    return (
      <a href={href} className={className} style={style}>
        {children}
      </a>
    );
  }
  return (
    <button
      type={type ?? "button"}
      onClick={onClick}
      disabled={disabled}
      className={className}
      style={style}
    >
      {children}
    </button>
  );
}
