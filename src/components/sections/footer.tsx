"use client";

import type { z } from "zod";
import type { footerSchema } from "@/lib/site-schema";

type Props = z.infer<typeof footerSchema>["data"];

export function FooterSection({ data }: { data: Props }) {
  return (
    <footer
      className="border-t"
      style={{ background: "var(--s-bg)", borderColor: "var(--s-border)" }}
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-6 py-10 text-center sm:flex-row sm:text-left">
        <p className="text-sm" style={{ color: "var(--s-muted)" }}>
          © {new Date().getFullYear()} {data.text}
        </p>
        {data.links && data.links.length > 0 && (
          <nav className="flex flex-wrap items-center justify-center gap-5">
            {data.links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-sm transition-opacity hover:opacity-80"
                style={{ color: "var(--s-muted)" }}
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}
      </div>
    </footer>
  );
}
