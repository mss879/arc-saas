import type { SupabaseClient } from "@supabase/supabase-js";
import {
  sendEmail,
  ownerNotificationHtml,
  visitorAutoReplyHtml,
} from "./resend";

type EmailAction = {
  type: "send_email";
  to: "owner" | "visitor";
  subject?: string;
  message?: string;
};

function isEmailAction(action: unknown): action is EmailAction {
  return (
    typeof action === "object" &&
    action !== null &&
    (action as EmailAction).type === "send_email"
  );
}

/** Replace {{field}} tokens with submission values, e.g. "New enquiry from {{name}}". */
function template(text: string, data: Record<string, unknown>) {
  return text.replace(/\{\{(\w+)\}\}/g, (_, key) =>
    data[key] != null ? String(data[key]) : ""
  );
}

/**
 * Run all enabled form_submission automations for a business.
 * Uses the service-role client (called from the public submit route).
 * Never throws — failures are logged to automation_runs.
 */
export async function runFormSubmissionAutomations(
  admin: SupabaseClient,
  business: { id: string; name: string; owner_id: string },
  submission: {
    id: string;
    page?: string | null;
    data: Record<string, unknown>;
  }
) {
  const { data: automations } = await admin
    .from("automations")
    .select("id, actions")
    .eq("business_id", business.id)
    .eq("trigger_type", "form_submission")
    .eq("enabled", true);

  if (!automations?.length) return;

  // Owner's login email is the notification target.
  let ownerEmail: string | null = null;
  const { data: ownerUser } = await admin.auth.admin.getUserById(
    business.owner_id
  );
  ownerEmail = ownerUser?.user?.email ?? null;

  const visitorEmail =
    typeof submission.data.email === "string" ? submission.data.email : null;
  const visitorName =
    typeof submission.data.name === "string" ? submission.data.name : undefined;

  for (const automation of automations) {
    const actions: unknown[] = Array.isArray(automation.actions)
      ? automation.actions
      : [];

    let status: "success" | "failed" = "success";
    let errorMessage: string | null = null;

    for (const action of actions) {
      if (!isEmailAction(action)) continue;
      try {
        if (action.to === "owner") {
          if (!ownerEmail) throw new Error("Owner email not found");
          await sendEmail({
            to: ownerEmail,
            subject: template(
              action.subject ?? "New enquiry via your website",
              submission.data
            ),
            html: ownerNotificationHtml({
              businessName: business.name,
              data: submission.data,
              page: submission.page,
            }),
            replyTo: visitorEmail ?? undefined,
          });
        } else if (action.to === "visitor") {
          if (!visitorEmail) throw new Error("Visitor email missing");
          await sendEmail({
            to: visitorEmail,
            subject: template(
              action.subject ?? `Thanks for contacting ${business.name}`,
              submission.data
            ),
            html: visitorAutoReplyHtml({
              businessName: business.name,
              visitorName,
              message: action.message,
            }),
          });
        }
      } catch (error) {
        status = "failed";
        errorMessage =
          error instanceof Error ? error.message : "Unknown error";
      }
    }

    await admin.from("automation_runs").insert({
      automation_id: automation.id,
      business_id: business.id,
      status,
      error: errorMessage,
      context: { submission_id: submission.id },
    });
  }
}
