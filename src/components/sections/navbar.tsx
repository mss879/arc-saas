"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import type { z } from "zod";
import type { navbarSchema } from "@/lib/site-schema";
import { SiteButton } from "./section-ui";

type Props = z.infer<typeof navbarSchema>["data"];

export function NavbarSection({ data }: { data: Props }) {
  const [open, setOpen] = useState(false);

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="sticky top-0 z-40 border-b backdrop-blur-xl"
      style={{
        background:
          "color-mix(in srgb, var(--s-bg) 75%, transparent)",
        borderColor: "var(--s-border)",
      }}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
        <a
          href="#"
          className="text-lg font-bold tracking-tight"
          style={{ color: "var(--s-fg)" }}
        >
          {data.logoText}
        </a>

        <nav className="hidden items-center gap-7 md:flex">
          {data.links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-sm font-medium transition-colors hover:opacity-100"
              style={{ color: "var(--s-muted)" }}
            >
              {link.label}
            </a>
          ))}
          {data.cta && (
            <SiteButton href={data.cta.href}>{data.cta.label}</SiteButton>
          )}
        </nav>

        <button
          className="md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          style={{ color: "var(--s-fg)" }}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t md:hidden"
            style={{ borderColor: "var(--s-border)" }}
          >
            <div className="flex flex-col gap-1 px-6 py-4">
              {data.links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="py-2 text-sm font-medium"
                  style={{ color: "var(--s-fg)" }}
                >
                  {link.label}
                </a>
              ))}
              {data.cta && (
                <div className="pt-2">
                  <SiteButton href={data.cta.href}>{data.cta.label}</SiteButton>
                </div>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
