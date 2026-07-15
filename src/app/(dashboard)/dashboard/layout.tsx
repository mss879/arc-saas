import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DashboardSidebar } from "@/components/dashboard/sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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

  const { data: website } = await supabase
    .from("websites")
    .select("published_at")
    .eq("business_id", business.id)
    .maybeSingle();

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar
        businessName={business.name}
        slug={business.slug}
        isPublished={Boolean(website?.published_at)}
      />
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
