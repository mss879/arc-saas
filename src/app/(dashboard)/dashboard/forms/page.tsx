import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SubmissionsList, type Submission } from "./submissions-list";

export const metadata = { title: "Form inbox" };

export default async function FormsPage() {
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

  const { data: submissions } = await supabase
    .from("form_submissions")
    .select("id, page, data, read, created_at")
    .eq("business_id", business.id)
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="mx-auto max-w-4xl px-8 py-8">
      <h1 className="text-2xl font-bold tracking-tight">Form inbox</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Every enquiry submitted through your website lands here — and in your
        email.
      </p>
      <div className="mt-8">
        <SubmissionsList
          submissions={(submissions ?? []) as Submission[]}
        />
      </div>
    </div>
  );
}
