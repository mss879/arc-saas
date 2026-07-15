import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { siteUrl } from "@/lib/domains";
import { SettingsForm } from "./settings-form";
import { Badge } from "@/components/ui/badge";
import { Globe, Link2 } from "lucide-react";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: business } = await supabase
    .from("businesses")
    .select("id, name, slug, industry, description, subscription_status")
    .eq("owner_id", user.id)
    .limit(1)
    .maybeSingle();
  if (!business) redirect("/onboarding");

  return (
    <div className="mx-auto max-w-2xl space-y-8 px-8 py-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your business profile — the AI also uses this when generating your
          website.
        </p>
      </div>

      <SettingsForm
        initial={{
          name: business.name,
          industry: business.industry ?? "",
          description: business.description ?? "",
        }}
      />

      <div className="space-y-4 rounded-xl border border-border bg-card/40 p-6">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <Globe className="size-4 text-violet-400" /> Your site address
        </h2>
        <div className="flex items-center justify-between gap-3">
          <code className="rounded-lg bg-black/30 px-3 py-2 text-sm text-cyan-300">
            {siteUrl(business.slug).replace(/^https?:\/\//, "")}
          </code>
          <Badge
            variant="outline"
            className="border-emerald-500/40 text-emerald-400"
          >
            {business.subscription_status === "active" ? "Active" : business.subscription_status}
          </Badge>
        </div>
        <div className="flex items-start gap-2 rounded-lg border border-dashed border-border px-4 py-3">
          <Link2 className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <p className="text-xs leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">
              Custom domains coming soon
            </span>{" "}
            — you'll be able to connect your own domain (like
            yourbusiness.com) right here.
          </p>
        </div>
      </div>
    </div>
  );
}
