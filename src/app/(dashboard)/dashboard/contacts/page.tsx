import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Contacts" };

const SOURCE_LABELS: Record<string, string> = {
  form: "Website form",
  booking: "Booking",
  whatsapp: "WhatsApp",
  manual: "Manual",
};

export default async function ContactsPage() {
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

  const { data: contacts } = await supabase
    .from("contacts")
    .select("id, name, email, phone, source, created_at")
    .eq("business_id", business.id)
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <div className="mx-auto max-w-4xl px-8 py-8">
      <h1 className="text-2xl font-bold tracking-tight">Contacts</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Everyone who's reached out through your website — captured
        automatically. Notes, tags and pipelines are coming soon.
      </p>

      <div className="mt-8">
        {!contacts?.length ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border py-16 text-center">
            <Users className="size-8 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">
              No contacts yet. Form submissions automatically create contacts
              here.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-card/60 text-left text-xs text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Phone</th>
                  <th className="px-4 py-3 font-medium">Source</th>
                  <th className="px-4 py-3 font-medium">Added</th>
                </tr>
              </thead>
              <tbody>
                {contacts.map((contact) => (
                  <tr
                    key={contact.id}
                    className="border-b border-border/50 transition-colors last:border-0 hover:bg-white/[0.03]"
                  >
                    <td className="px-4 py-3 font-medium">
                      {contact.name ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {contact.email ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {contact.phone ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className="text-xs">
                        {SOURCE_LABELS[contact.source ?? ""] ??
                          contact.source ??
                          "—"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(contact.created_at).toLocaleDateString(
                        undefined,
                        { day: "numeric", month: "short", year: "numeric" }
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
