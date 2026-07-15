"use server";

import { createClient } from "@/lib/supabase/server";
import { siteSchema } from "@/lib/site-schema";

async function getOwnedBusiness() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data: business } = await supabase
    .from("businesses")
    .select("id, slug")
    .eq("owner_id", user.id)
    .limit(1)
    .maybeSingle();
  if (!business) throw new Error("No business found");

  return { supabase, business };
}

export async function saveDraft(
  content: unknown
): Promise<{ ok: boolean; error?: string }> {
  const parsed = siteSchema.safeParse(content);
  if (!parsed.success) {
    return { ok: false, error: "Invalid site content" };
  }

  try {
    const { supabase, business } = await getOwnedBusiness();
    const { error } = await supabase
      .from("websites")
      .update({ draft_content: parsed.data })
      .eq("business_id", business.id);
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Save failed",
    };
  }
}

export async function publishSite(): Promise<{
  ok: boolean;
  error?: string;
}> {
  try {
    const { supabase, business } = await getOwnedBusiness();

    const { data: website } = await supabase
      .from("websites")
      .select("id, draft_content")
      .eq("business_id", business.id)
      .maybeSingle();

    if (!website?.draft_content) {
      return { ok: false, error: "Nothing to publish yet" };
    }

    const parsed = siteSchema.safeParse(website.draft_content);
    if (!parsed.success) {
      return { ok: false, error: "Draft content is invalid" };
    }

    const { error } = await supabase
      .from("websites")
      .update({
        published_content: parsed.data,
        published_at: new Date().toISOString(),
      })
      .eq("id", website.id);
    if (error) return { ok: false, error: error.message };

    // Version snapshot for rollback; keep the 10 most recent.
    await supabase.from("website_versions").insert({
      website_id: website.id,
      business_id: business.id,
      content: parsed.data,
    });

    const { data: versions } = await supabase
      .from("website_versions")
      .select("id")
      .eq("website_id", website.id)
      .order("created_at", { ascending: false });

    if (versions && versions.length > 10) {
      await supabase
        .from("website_versions")
        .delete()
        .in(
          "id",
          versions.slice(10).map((v) => v.id)
        );
    }

    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Publish failed",
    };
  }
}
