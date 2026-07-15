import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createAdminClient } from "@/lib/supabase/admin";
import { siteSchema, type SiteContent } from "@/lib/site-schema";
import { SiteRenderer } from "@/components/sections/site-renderer";

export const dynamic = "force-dynamic";

type Params = Promise<{ site: string; path?: string[] }>;

async function loadSite(slug: string): Promise<{
  businessName: string;
  content: SiteContent;
} | null> {
  const admin = createAdminClient();
  const { data: business } = await admin
    .from("businesses")
    .select("id, name, subscription_status, websites ( published_content )")
    .eq("slug", slug)
    .maybeSingle();

  if (!business || business.subscription_status === "canceled") return null;

  const website = Array.isArray(business.websites)
    ? business.websites[0]
    : business.websites;
  if (!website?.published_content) return null;

  const parsed = siteSchema.safeParse(website.published_content);
  if (!parsed.success) return null;

  return { businessName: business.name, content: parsed.data };
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { site, path } = await params;
  const loaded = await loadSite(site);
  if (!loaded) return { title: "Site not found" };

  const pageSlug = path?.[0] ?? "";
  const page =
    loaded.content.pages.find((p) => p.slug === pageSlug) ??
    loaded.content.pages[0];

  const hero = page.sections.find((s) => s.type === "hero");
  return {
    title: page.title || loaded.businessName,
    description:
      hero && hero.type === "hero" ? hero.data.subheadline : undefined,
  };
}

export default async function TenantSitePage({
  params,
}: {
  params: Params;
}) {
  const { site, path } = await params;
  const loaded = await loadSite(site);
  if (!loaded) notFound();

  const pageSlug = path?.[0] ?? "";
  if (!loaded.content.pages.some((p) => p.slug === pageSlug)) notFound();

  return (
    <SiteRenderer
      content={loaded.content}
      siteSlug={site}
      pageSlug={pageSlug}
    />
  );
}
