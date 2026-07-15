import { z } from "zod";

/**
 * The site JSON schema — single source of truth shared by:
 *  - the Gemini generator (AI output is validated against it)
 *  - the visual builder (edits operate on it)
 *  - the tenant renderer (published sites render from it)
 */

// ── Theme ───────────────────────────────────────────────────

export const themeSchema = z.object({
  /** Brand color as hex, e.g. "#7c3aed" */
  primary: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  mode: z.enum(["light", "dark"]),
  font: z.enum(["sans", "serif", "grotesk"]),
  radius: z.enum(["none", "medium", "full"]),
});
export type SiteTheme = z.infer<typeof themeSchema>;

// ── Shared primitives ───────────────────────────────────────

const linkSchema = z.object({
  label: z.string(),
  href: z.string(),
});
export type SiteLink = z.infer<typeof linkSchema>;

/** Whitelisted lucide icon names the AI may pick for feature items. */
export const FEATURE_ICONS = [
  "sparkles", "zap", "shield", "heart", "star", "rocket", "clock",
  "users", "globe", "phone", "mail", "map-pin", "wrench", "utensils",
  "scissors", "camera", "calendar", "trending-up", "award", "leaf",
  "dumbbell", "home", "car", "briefcase", "palette", "code",
  "message-circle", "check-circle", "coffee", "truck",
] as const;

const iconSchema = z.enum(FEATURE_ICONS);

// ── Sections ────────────────────────────────────────────────

const base = { id: z.string() };

export const navbarSchema = z.object({
  ...base,
  type: z.literal("navbar"),
  data: z.object({
    logoText: z.string(),
    links: z.array(linkSchema).max(6),
    cta: linkSchema.optional(),
  }),
});

export const heroSchema = z.object({
  ...base,
  type: z.literal("hero"),
  data: z.object({
    variant: z.enum(["centered", "split"]).default("centered"),
    badge: z.string().optional(),
    headline: z.string(),
    subheadline: z.string(),
    primaryCta: linkSchema,
    secondaryCta: linkSchema.optional(),
    image: z.string().optional(),
  }),
});

export const featuresSchema = z.object({
  ...base,
  type: z.literal("features"),
  data: z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    items: z
      .array(
        z.object({
          icon: iconSchema.catch("sparkles"),
          title: z.string(),
          description: z.string(),
        })
      )
      .min(2)
      .max(8),
  }),
});

export const aboutSchema = z.object({
  ...base,
  type: z.literal("about"),
  data: z.object({
    title: z.string(),
    body: z.string(),
    image: z.string().optional(),
    stats: z
      .array(z.object({ value: z.string(), label: z.string() }))
      .max(4)
      .optional(),
  }),
});

export const servicesSchema = z.object({
  ...base,
  type: z.literal("services"),
  data: z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    items: z
      .array(
        z.object({
          title: z.string(),
          description: z.string(),
          price: z.string().optional(),
        })
      )
      .min(1)
      .max(9),
  }),
});

export const testimonialsSchema = z.object({
  ...base,
  type: z.literal("testimonials"),
  data: z.object({
    title: z.string(),
    items: z
      .array(
        z.object({
          quote: z.string(),
          author: z.string(),
          role: z.string().optional(),
        })
      )
      .min(1)
      .max(6),
  }),
});

export const gallerySchema = z.object({
  ...base,
  type: z.literal("gallery"),
  data: z.object({
    title: z.string().optional(),
    images: z
      .array(z.object({ src: z.string(), alt: z.string() }))
      .min(3)
      .max(12),
  }),
});

export const pricingSchema = z.object({
  ...base,
  type: z.literal("pricing"),
  data: z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    plans: z
      .array(
        z.object({
          name: z.string(),
          price: z.string(),
          period: z.string().optional(),
          features: z.array(z.string()).max(8),
          highlighted: z.boolean().optional(),
        })
      )
      .min(1)
      .max(4),
  }),
});

export const faqSchema = z.object({
  ...base,
  type: z.literal("faq"),
  data: z.object({
    title: z.string(),
    items: z
      .array(z.object({ question: z.string(), answer: z.string() }))
      .min(2)
      .max(10),
  }),
});

export const ctaSchema = z.object({
  ...base,
  type: z.literal("cta"),
  data: z.object({
    headline: z.string(),
    subheadline: z.string().optional(),
    button: linkSchema,
  }),
});

export const contactFormSchema = z.object({
  ...base,
  type: z.literal("contact-form"),
  data: z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    showPhone: z.boolean().default(false),
    submitLabel: z.string().default("Send message"),
    successMessage: z.string().default("Thanks — we'll get back to you soon."),
  }),
});

export const footerSchema = z.object({
  ...base,
  type: z.literal("footer"),
  data: z.object({
    text: z.string(),
    links: z.array(linkSchema).max(6).optional(),
  }),
});

export const sectionSchema = z.discriminatedUnion("type", [
  navbarSchema,
  heroSchema,
  featuresSchema,
  aboutSchema,
  servicesSchema,
  testimonialsSchema,
  gallerySchema,
  pricingSchema,
  faqSchema,
  ctaSchema,
  contactFormSchema,
  footerSchema,
]);
export type Section = z.infer<typeof sectionSchema>;
export type SectionType = Section["type"];

// ── Pages & site ────────────────────────────────────────────

export const pageSchema = z.object({
  id: z.string(),
  /** "" = home page; otherwise URL path segment like "menu" */
  slug: z.string().regex(/^$|^[a-z0-9-]+$/),
  title: z.string(),
  sections: z.array(sectionSchema),
});
export type SitePage = z.infer<typeof pageSchema>;

export const siteSchema = z.object({
  theme: themeSchema,
  pages: z.array(pageSchema).min(1),
});
export type SiteContent = z.infer<typeof siteSchema>;

// ── Editor helpers ──────────────────────────────────────────

export const SECTION_LABELS: Record<SectionType, string> = {
  navbar: "Navigation bar",
  hero: "Hero",
  features: "Features",
  about: "About",
  services: "Services",
  testimonials: "Testimonials",
  gallery: "Gallery",
  pricing: "Pricing",
  faq: "FAQ",
  cta: "Call to action",
  "contact-form": "Contact form",
  footer: "Footer",
};

export function newSectionId() {
  return `sec_${Math.random().toString(36).slice(2, 10)}`;
}

/** Blank-but-sensible data used when adding a section in the editor. */
export function defaultSection(type: SectionType): Section {
  const id = newSectionId();
  switch (type) {
    case "navbar":
      return {
        id, type,
        data: {
          logoText: "Your Business",
          links: [
            { label: "About", href: "#about" },
            { label: "Contact", href: "#contact" },
          ],
          cta: { label: "Get in touch", href: "#contact" },
        },
      };
    case "hero":
      return {
        id, type,
        data: {
          variant: "centered",
          headline: "A headline that sells your business",
          subheadline: "One or two sentences on what you do and why it matters.",
          primaryCta: { label: "Get started", href: "#contact" },
        },
      };
    case "features":
      return {
        id, type,
        data: {
          title: "Why choose us",
          items: [
            { icon: "sparkles", title: "Quality first", description: "Describe a key strength of your business." },
            { icon: "zap", title: "Fast turnaround", description: "Describe another key strength." },
            { icon: "shield", title: "Trusted service", description: "Describe a third key strength." },
          ],
        },
      };
    case "about":
      return {
        id, type,
        data: {
          title: "About us",
          body: "Tell your story — who you are, how you started, and what drives you.",
        },
      };
    case "services":
      return {
        id, type,
        data: {
          title: "Our services",
          items: [
            { title: "Service one", description: "What's included and who it's for." },
            { title: "Service two", description: "What's included and who it's for." },
          ],
        },
      };
    case "testimonials":
      return {
        id, type,
        data: {
          title: "What clients say",
          items: [
            { quote: "Add a real customer quote here.", author: "Happy Customer" },
          ],
        },
      };
    case "gallery":
      return {
        id, type,
        data: {
          images: [
            { src: "https://picsum.photos/seed/arc1/1200/800", alt: "Gallery image" },
            { src: "https://picsum.photos/seed/arc2/1200/800", alt: "Gallery image" },
            { src: "https://picsum.photos/seed/arc3/1200/800", alt: "Gallery image" },
          ],
        },
      };
    case "pricing":
      return {
        id, type,
        data: {
          title: "Pricing",
          plans: [
            { name: "Standard", price: "$99", period: "per month", features: ["Feature one", "Feature two"], highlighted: true },
          ],
        },
      };
    case "faq":
      return {
        id, type,
        data: {
          title: "Frequently asked questions",
          items: [
            { question: "A common question?", answer: "A clear, helpful answer." },
            { question: "Another question?", answer: "Another helpful answer." },
          ],
        },
      };
    case "cta":
      return {
        id, type,
        data: {
          headline: "Ready to get started?",
          button: { label: "Contact us", href: "#contact" },
        },
      };
    case "contact-form":
      return {
        id, type,
        data: {
          title: "Get in touch",
          subtitle: "Send us a message and we'll reply within one business day.",
          showPhone: false,
          submitLabel: "Send message",
          successMessage: "Thanks — we'll get back to you soon.",
        },
      };
    case "footer":
      return {
        id, type,
        data: { text: "Your Business. All rights reserved." },
      };
  }
}
