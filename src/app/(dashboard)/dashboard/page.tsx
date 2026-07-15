import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { OverviewClient } from "./overview-client";

export const metadata = { title: "Overview" };

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: business } = await supabase
    .from("businesses")
    .select("id, name, slug")
    .eq("owner_id", user.id)
    .limit(1)
    .maybeSingle();
  if (!business) redirect("/onboarding");

  const [
    { data: website },
    { count: unreadCount },
    { count: contactCount },
    { count: automationCount },
    { data: recent },
  ] = await Promise.all([
    supabase
      .from("websites")
      .select("published_at, draft_content")
      .eq("business_id", business.id)
      .maybeSingle(),
    supabase
      .from("form_submissions")
      .select("id", { count: "exact", head: true })
      .eq("business_id", business.id)
      .eq("read", false),
    supabase
      .from("contacts")
      .select("id", { count: "exact", head: true })
      .eq("business_id", business.id),
    supabase
      .from("automations")
      .select("id", { count: "exact", head: true })
      .eq("business_id", business.id)
      .eq("enabled", true),
    supabase
      .from("form_submissions")
      .select("id, data, read, created_at")
      .eq("business_id", business.id)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  return (
    <OverviewClient
      businessName={business.name}
      slug={business.slug}
      hasDraft={Boolean(website?.draft_content)}
      isPublished={Boolean(website?.published_at)}
      unreadCount={unreadCount ?? 0}
      contactCount={contactCount ?? 0}
      automationCount={automationCount ?? 0}
      recent={(recent ?? []).map((r) => ({
        id: r.id,
        name:
          (r.data as { name?: string })?.name ?? "Unknown",
        message: (r.data as { message?: string })?.message ?? "",
        read: r.read,
        created_at: r.created_at,
      }))}
    />
  );
}
