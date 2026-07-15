"use client";

import type { Section, SiteContent } from "@/lib/site-schema";
import { themeVars } from "@/lib/site-theme";
import { SiteProvider } from "./site-context";
import { NavbarSection } from "./navbar";
import { HeroSection } from "./hero";
import { FeaturesSection } from "./features";
import { AboutSection } from "./about";
import { ServicesSection } from "./services";
import { TestimonialsSection } from "./testimonials";
import { GallerySection } from "./gallery";
import { PricingSection } from "./pricing";
import { FaqSection } from "./faq";
import { CtaSection } from "./cta";
import { ContactFormSection } from "./contact-form";
import { FooterSection } from "./footer";

/** DOM anchor per section type so navbar "#about"-style links work. */
const ANCHORS: Partial<Record<Section["type"], string>> = {
  about: "about",
  features: "features",
  services: "services",
  testimonials: "testimonials",
  gallery: "gallery",
  pricing: "pricing",
  faq: "faq",
  "contact-form": "contact",
};

export function RenderSection({ section }: { section: Section }) {
  const id = ANCHORS[section.type];
  switch (section.type) {
    case "navbar":
      return <NavbarSection data={section.data} />;
    case "hero":
      return <HeroSection data={section.data} />;
    case "features":
      return <FeaturesSection id={id} data={section.data} />;
    case "about":
      return <AboutSection id={id} data={section.data} />;
    case "services":
      return <ServicesSection id={id} data={section.data} />;
    case "testimonials":
      return <TestimonialsSection id={id} data={section.data} />;
    case "gallery":
      return <GallerySection id={id} data={section.data} />;
    case "pricing":
      return <PricingSection id={id} data={section.data} />;
    case "faq":
      return <FaqSection id={id} data={section.data} />;
    case "cta":
      return <CtaSection id={id} data={section.data} />;
    case "contact-form":
      return <ContactFormSection id={id} data={section.data} />;
    case "footer":
      return <FooterSection data={section.data} />;
    default:
      return null;
  }
}

export function SiteRenderer({
  content,
  pageSlug = "",
  siteSlug,
  preview = false,
}: {
  content: SiteContent;
  /** Which page to render ("" = home). */
  pageSlug?: string;
  /** Business slug (used by the contact form submit). */
  siteSlug: string;
  preview?: boolean;
}) {
  const page =
    content.pages.find((p) => p.slug === pageSlug) ?? content.pages[0];
  if (!page) return null;

  return (
    <SiteProvider value={{ slug: siteSlug, page: page.slug, preview }}>
      <div
        style={{
          ...themeVars(content.theme),
          fontFamily: "var(--s-font)",
          background: "var(--s-bg)",
          color: "var(--s-fg)",
        }}
        className="min-h-screen antialiased"
      >
        {page.sections.map((section) => (
          <RenderSection key={section.id} section={section} />
        ))}
      </div>
    </SiteProvider>
  );
}
