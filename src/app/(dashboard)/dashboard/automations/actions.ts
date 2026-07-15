"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function toggleAutomation(id: string, enabled: boolean) {
  const supabase = await createClient();
  await supabase.from("automations").update({ enabled }).eq("id", id);
  revalidatePath("/dashboard/automations");
}

export async function createVisitorAutoReply() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { data: business } = await supabase
    .from("businesses")
    .select("id, name")
    .eq("owner_id", user.id)
    .limit(1)
    .maybeSingle();
  if (!business) return;

  await supabase.from("automations").insert({
    business_id: business.id,
    name: "Auto-reply to visitors",
    trigger_type: "form_submission",
    enabled: true,
    actions: [
      {
        type: "send_email",
        to: "visitor",
        subject: `Thanks for contacting ${business.name}`,
      },
    ],
  });

  revalidatePath("/dashboard/automations");
}
