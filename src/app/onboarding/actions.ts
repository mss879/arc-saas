"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SLUG_REGEX } from "@/lib/slug";
import { RESERVED_SLUGS } from "@/lib/domains";

export async function checkSlug(slug: string): Promise<{
  available: boolean;
  reason?: string;
}> {
  if (!SLUG_REGEX.test(slug))
    return {
      available: false,
      reason: "Use 3–40 lowercase letters, numbers and hyphens.",
    };
  if (RESERVED_SLUGS.has(slug))
    return { available: false, reason: "That name is reserved." };

  const supabase = await createClient();
  const { count } = await supabase
    .from("businesses")
    .select("id", { count: "exact", head: true })
    .eq("slug", slug);

  return count && count > 0
    ? { available: false, reason: "That address is already taken." }
    : { available: true };
}

export type OnboardingState = { error?: string };

export async function createBusiness(
  _prev: OnboardingState,
  formData: FormData
): Promise<OnboardingState> {
  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim();
  const industry = String(formData.get("industry") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  if (!name) return { error: "Business name is required." };
  if (!SLUG_REGEX.test(slug) || RESERVED_SLUGS.has(slug))
    return { error: "Please pick a valid site address." };
  if (!description)
    return { error: "A short description helps the AI build your site." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: business, error } = await supabase
    .from("businesses")
    .insert({
      owner_id: user.id,
      name,
      slug,
      industry: industry || null,
      description,
    })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505")
      return { error: "That site address was just taken — pick another." };
    return { error: error.message };
  }

  // Empty website shell — the builder fills draft_content (AI or manual).
  const { error: websiteError } = await supabase
    .from("websites")
    .insert({ business_id: business.id });
  if (websiteError) return { error: websiteError.message };

  // Default automation: notify the owner about every form submission.
  await supabase.from("automations").insert({
    business_id: business.id,
    name: "Email me on new form submissions",
    trigger_type: "form_submission",
    enabled: true,
    actions: [
      {
        type: "send_email",
        to: "owner",
        subject: "New enquiry via your website",
      },
    ],
  });

  redirect("/dashboard/builder?welcome=1");
}
