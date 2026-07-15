"use client";

import { motion } from "framer-motion";
import type { SiteContent } from "@/lib/site-schema";
import { RenderSection } from "@/components/sections/site-renderer";
import { SiteProvider } from "@/components/sections/site-context";
import { themeVars } from "@/lib/site-theme";

export function BuilderPreview({
  content,
  slug,
  device,
  selectedId,
  onSelect,
}: {
  content: SiteContent;
  slug: string;
  device: "desktop" | "mobile";
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const page = content.pages[0];

  return (
    <div className="min-w-0 flex-1 overflow-auto bg-black/30 p-6">
      <motion.div
        layout
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="mx-auto overflow-hidden rounded-xl border border-border shadow-2xl"
        style={{ maxWidth: device === "mobile" ? 390 : 1400 }}
      >
        <SiteProvider value={{ slug, page: page?.slug ?? "", preview: true }}>
          <div
            style={{
              ...themeVars(content.theme),
              fontFamily: "var(--s-font)",
              background: "var(--s-bg)",
              color: "var(--s-fg)",
            }}
            className="antialiased"
            // Keep anchor links from hijacking scroll while editing.
            onClickCapture={(e) => {
              const anchor = (e.target as HTMLElement).closest("a");
              if (anchor) e.preventDefault();
            }}
          >
            {page?.sections.map((section) => (
              <div
                key={section.id}
                onClick={() => onSelect(section.id)}
                className={`relative cursor-pointer transition-shadow ${
                  selectedId === section.id
                    ? "ring-2 ring-inset ring-violet-500"
                    : "hover:ring-2 hover:ring-inset hover:ring-violet-500/40"
                }`}
              >
                <RenderSection section={section} />
              </div>
            ))}
          </div>
        </SiteProvider>
      </motion.div>
    </div>
  );
}
