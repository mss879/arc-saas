import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { siteSchema, type SiteContent } from "@/lib/site-schema";
import { Builder } from "@/components/builder/builder";

export const metadata = { title: "Website builder" };

export default async function BuilderPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: business } = await supabase
    .from("businesses")
    .select("id, name, slug, websites ( draft_content, published_at )")
    .eq("owner_id", user.id)
    .limit(1)
    .maybeSingle();

  if (!business) redirect("/onboarding");

  const website = Array.isArray(business.websites)
    ? business.websites[0]
    : business.websites;

  let draft: SiteContent | null = null;
  if (website?.draft_content) {
    const parsed = siteSchema.safeParse(website.draft_content);
    if (parsed.success) draft = parsed.data;
  }

  return (
    <Builder
      businessName={business.name}
      slug={business.slug}
      initialContent={draft}
      isPublished={Boolean(website?.published_at)}
    />
  );
}
