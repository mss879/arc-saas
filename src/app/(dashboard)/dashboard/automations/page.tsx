import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AutomationsList, type Automation } from "./automations-list";

export const metadata = { title: "Automations" };

export default async function AutomationsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("owner_id", user.id)
    .limit(1)
    .maybeSingle();
  if (!business) redirect("/onboarding");

  const [{ data: automations }, { data: runs }] = await Promise.all([
    supabase
      .from("automations")
      .select("id, name, trigger_type, actions, enabled, created_at")
      .eq("business_id", business.id)
      .order("created_at", { ascending: true }),
    supabase
      .from("automation_runs")
      .select("id, automation_id, status, error, created_at")
      .eq("business_id", business.id)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-8 py-8">
      <h1 className="text-2xl font-bold tracking-tight">Automations</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Things that happen automatically when visitors interact with your
        website.
      </p>
      <div className="mt-8">
        <AutomationsList
          automations={(automations ?? []) as Automation[]}
          runs={runs ?? []}
        />
      </div>
    </div>
  );
}
