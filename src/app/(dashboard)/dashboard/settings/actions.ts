"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type SettingsState = { error?: string; saved?: boolean };

export async function updateBusiness(
  _prev: SettingsState,
  formData: FormData
): Promise<SettingsState> {
  const name = String(formData.get("name") ?? "").trim();
  const industry = String(formData.get("industry") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  if (!name) return { error: "Business name is required." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated." };

  const { error } = await supabase
    .from("businesses")
    .update({ name, industry: industry || null, description })
    .eq("owner_id", user.id);

  if (error) return { error: error.message };
  revalidatePath("/dashboard", "layout");
  return { saved: true };
}
