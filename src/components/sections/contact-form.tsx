"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, Loader2 } from "lucide-react";
import type { z } from "zod";
import type { contactFormSchema } from "@/lib/site-schema";
import { SectionShell, SectionHeading, SiteButton } from "./section-ui";
import { useSite } from "./site-context";
import { fadeUp, VIEWPORT } from "./anim";

type Props = z.infer<typeof contactFormSchema>["data"];

const inputStyle: React.CSSProperties = {
  background: "var(--s-bg)",
  color: "var(--s-fg)",
  border: "1px solid var(--s-border)",
  borderRadius: "var(--s-radius-btn)",
};

export function ContactFormSection({
  id,
  data,
}: {
  id?: string;
  data: Props;
}) {
  const { slug, page, preview } = useSite();
  const [status, setStatus] = useState<
    "idle" | "sending" | "success" | "error"
  >("idle");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;

    const form = e.currentTarget;
    const formData = new FormData(form);

    // Honeypot: real users never fill this hidden field.
    if (formData.get("company_website")) return;

    if (preview) {
      setStatus("success");
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("/api/forms/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          site: slug,
          page,
          data: {
            name: formData.get("name"),
            email: formData.get("email"),
            phone: formData.get("phone") || undefined,
            message: formData.get("message"),
          },
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      setStatus("success");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <SectionShell id={id ?? "contact"} alt>
      <SectionHeading title={data.title} subtitle={data.subtitle} />
      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="show"
        viewport={VIEWPORT}
        className="mx-auto max-w-xl"
      >
        <AnimatePresence mode="wait">
          {status === "success" ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center border px-8 py-14 text-center"
              style={{
                background: "var(--s-card)",
                borderColor: "var(--s-border)",
                borderRadius: "var(--s-radius-card)",
              }}
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }}
              >
                <CheckCircle
                  className="size-12"
                  style={{ color: "var(--s-primary)" }}
                />
              </motion.div>
              <p
                className="mt-4 text-lg font-semibold"
                style={{ color: "var(--s-fg)" }}
              >
                {data.successMessage}
              </p>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              exit={{ opacity: 0, y: -10 }}
              onSubmit={handleSubmit}
              className="space-y-4 border p-6 md:p-8"
              style={{
                background: "var(--s-card)",
                borderColor: "var(--s-border)",
                borderRadius: "var(--s-radius-card)",
              }}
            >
              {/* Honeypot */}
              <input
                type="text"
                name="company_website"
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                aria-hidden
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  name="name"
                  required
                  placeholder="Your name"
                  className="w-full px-4 py-3 text-sm outline-none transition-shadow focus:ring-2"
                  style={inputStyle}
                />
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="Email address"
                  className="w-full px-4 py-3 text-sm outline-none transition-shadow focus:ring-2"
                  style={inputStyle}
                />
              </div>
              {data.showPhone && (
                <input
                  name="phone"
                  type="tel"
                  placeholder="Phone (optional)"
                  className="w-full px-4 py-3 text-sm outline-none transition-shadow focus:ring-2"
                  style={inputStyle}
                />
              )}
              <textarea
                name="message"
                required
                rows={5}
                placeholder="How can we help?"
                className="w-full resize-none px-4 py-3 text-sm outline-none transition-shadow focus:ring-2"
                style={inputStyle}
              />
              {status === "error" && (
                <p className="text-sm text-red-500">
                  Something went wrong — please try again.
                </p>
              )}
              <SiteButton type="submit" disabled={status === "sending"}>
                {status === "sending" && (
                  <Loader2 className="size-4 animate-spin" />
                )}
                {data.submitLabel}
              </SiteButton>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </SectionShell>
  );
}
