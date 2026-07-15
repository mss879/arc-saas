import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import {
  siteSchema,
  newSectionId,
  FEATURE_ICONS,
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
  type SiteContent,
  type Section,
  type SectionType,
} from "./site-schema";

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

function client() {
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
}

export type BusinessInfo = {
  name: string;
  slug: string;
  industry?: string | null;
  description: string;
};

const DATA_SCHEMAS: Record<SectionType, z.ZodTypeAny> = {
  navbar: navbarSchema.shape.data,
  hero: heroSchema.shape.data,
  features: featuresSchema.shape.data,
  about: aboutSchema.shape.data,
  services: servicesSchema.shape.data,
  testimonials: testimonialsSchema.shape.data,
  gallery: gallerySchema.shape.data,
  pricing: pricingSchema.shape.data,
  faq: faqSchema.shape.data,
  cta: ctaSchema.shape.data,
  "contact-form": contactFormSchema.shape.data,
  footer: footerSchema.shape.data,
};

const SCHEMA_DOC = `
The site JSON has this exact TypeScript shape:

{
  "theme": {
    "primary": string,          // brand color as 6-digit hex, e.g. "#e11d48"
    "mode": "light" | "dark",
    "font": "sans" | "serif" | "grotesk",
    "radius": "none" | "medium" | "full"
  },
  "pages": [
    {
      "slug": "",               // "" = home page (generate exactly one page)
      "title": string,          // used for the browser tab
      "sections": Section[]
    }
  ]
}

Section (discriminated by "type"; do NOT include "id" fields):

{ "type": "navbar",  "data": { "logoText": string, "links": {"label": string, "href": string}[] /* max 5, use anchor hrefs like "#about" */, "cta"?: {"label": string, "href": "#contact"} } }
{ "type": "hero",    "data": { "variant": "centered" | "split", "badge"?: string, "headline": string, "subheadline": string, "primaryCta": {"label": string, "href": "#contact"}, "secondaryCta"?: {"label": string, "href": string}, "image"?: string } }
{ "type": "features","data": { "title": string, "subtitle"?: string, "items": {"icon": Icon, "title": string, "description": string}[] /* exactly 3 or 6 */ } }
{ "type": "about",   "data": { "title": string, "body": string /* 2-3 paragraphs separated by \\n\\n */, "image"?: string, "stats"?: {"value": string /* e.g. "250+" */, "label": string}[] /* 3-4 items */ } }
{ "type": "services","data": { "title": string, "subtitle"?: string, "items": {"title": string, "description": string, "price"?: string}[] /* 3-6 */ } }
{ "type": "testimonials", "data": { "title": string, "items": {"quote": string, "author": string, "role"?: string}[] /* exactly 3 */ } }
{ "type": "gallery", "data": { "title"?: string, "images": {"src": string, "alt": string}[] /* 6 */ } }
{ "type": "pricing", "data": { "title": string, "subtitle"?: string, "plans": {"name": string, "price": string, "period"?: string, "features": string[], "highlighted"?: boolean}[] /* 2-3 */ } }
{ "type": "faq",     "data": { "title": string, "items": {"question": string, "answer": string}[] /* 4-6 */ } }
{ "type": "cta",     "data": { "headline": string, "subheadline"?: string, "button": {"label": string, "href": "#contact"} } }
{ "type": "contact-form", "data": { "title": string, "subtitle"?: string, "showPhone": boolean, "submitLabel": string, "successMessage": string } }
{ "type": "footer",  "data": { "text": string /* business name + tagline, no © symbol or year */, "links"?: {"label": string, "href": string}[] } }

Icon must be one of: ${FEATURE_ICONS.join(", ")}

Image URLs: use "https://picsum.photos/seed/<one-word-seed>/1200/900" with a different seed per image. These are placeholders the owner will replace.
`;

const STYLE_RULES = `
Copywriting rules:
- Write specific, confident marketing copy grounded in the business description. Never use lorem ipsum or generic filler like "Welcome to our website".
- Headlines are punchy (4-9 words). Subheadlines expand in one or two sentences.
- Testimonials must read like realistic customer quotes (they are placeholders the owner will replace with real ones).
- FAQ answers should be genuinely useful, based on what this kind of business gets asked.
- Only include a "pricing" section when the description mentions prices, plans or packages. Only include "gallery" for visual businesses (food, photography, design, salons, construction...).

Theme rules:
- Pick a primary color that fits the industry (avoid #7c3aed-style default purple unless it truly fits).
- "serif" font for elegant/hospitality/luxury brands, "grotesk" for modern/tech/creative, "sans" otherwise.
- "dark" mode only when it clearly suits the brand (nightlife, gaming, high-end tech); otherwise "light".

Structure rules:
- Section order: navbar first, then hero, then a sensible mix (features/services/about/testimonials/gallery/faq/pricing), then cta, then contact-form, then footer last.
- Include 8-11 sections total. Always include: navbar, hero, about, contact-form, footer.
- Navbar links must point at anchors of sections that exist: #about, #features, #services, #testimonials, #gallery, #pricing, #faq, #contact.
`;

function stripFences(text: string) {
  return text
    .replace(/^\s*```(?:json)?\s*/i, "")
    .replace(/\s*```\s*$/, "")
    .trim();
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function assignIds(raw: any) {
  if (Array.isArray(raw?.pages)) {
    for (const page of raw.pages) {
      page.id = newSectionId();
      if (page.slug === undefined || page.slug === "/") page.slug = "";
      if (Array.isArray(page.sections)) {
        for (const section of page.sections) {
          section.id = newSectionId();
        }
      }
    }
  }
  return raw;
}
/* eslint-enable @typescript-eslint/no-explicit-any */

async function generateJson(prompt: string): Promise<unknown> {
  const response = await client().models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      temperature: 0.85,
    },
  });
  const text = response.text;
  if (!text) throw new Error("Empty response from Gemini");
  return JSON.parse(stripFences(text));
}

/** Generate a complete site draft from the business profile. */
export async function generateSite(
  business: BusinessInfo,
  extraInstructions?: string
): Promise<SiteContent> {
  const prompt = `You are an elite web designer and copywriter generating a complete one-page website as JSON.

BUSINESS
Name: ${business.name}
Industry: ${business.industry || "not specified"}
Description: ${business.description}
${extraInstructions ? `Owner's extra instructions: ${extraInstructions}` : ""}

${SCHEMA_DOC}
${STYLE_RULES}

Respond with ONLY the site JSON object. No markdown, no commentary.`;

  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const raw = assignIds(await generateJson(prompt));
      return siteSchema.parse(raw);
    } catch (error) {
      lastError = error;
    }
  }
  throw new Error(
    `AI generation failed after 2 attempts: ${
      lastError instanceof Error ? lastError.message : String(lastError)
    }`
  );
}

/** Regenerate a single section's data, keeping the rest of the site. */
export async function regenerateSection(
  business: BusinessInfo,
  sectionType: SectionType,
  currentData: unknown,
  hint?: string
): Promise<Section> {
  const prompt = `You are an elite web designer and copywriter improving one section of a business website.

BUSINESS
Name: ${business.name}
Industry: ${business.industry || "not specified"}
Description: ${business.description}

The section to regenerate has type "${sectionType}".
Current section data (rewrite it — fresh copy, same JSON shape):
${JSON.stringify(currentData, null, 2)}

${hint ? `Owner's request: ${hint}` : "Produce a noticeably better version: sharper copy, more specific to the business."}

${SCHEMA_DOC}
${STYLE_RULES}

Respond with ONLY the JSON for this section's "data" object (not the wrapper, no "type", no "id"). No markdown, no commentary.`;

  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const raw = await generateJson(prompt);
      const data = DATA_SCHEMAS[sectionType].parse(raw);
      return { id: newSectionId(), type: sectionType, data } as Section;
    } catch (error) {
      lastError = error;
    }
  }
  throw new Error(
    `AI section generation failed: ${
      lastError instanceof Error ? lastError.message : String(lastError)
    }`
  );
}
