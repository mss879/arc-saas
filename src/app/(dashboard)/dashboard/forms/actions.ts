"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function markSubmissionRead(id: string) {
  const supabase = await createClient();
  await supabase.from("form_submissions").update({ read: true }).eq("id", id);
}

export async function deleteSubmission(id: string) {
  const supabase = await createClient();
  await supabase.from("form_submissions").delete().eq("id", id);
  revalidatePath("/dashboard/forms");
}
