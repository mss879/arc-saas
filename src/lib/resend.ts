import { Resend } from "resend";

const FROM = process.env.RESEND_FROM_EMAIL ?? "Ember <onboarding@resend.dev>";

function client() {
  return new Resend(process.env.RESEND_API_KEY!);
}

export async function sendEmail({
  to,
  subject,
  html,
  replyTo,
}: {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}) {
  const { error } = await client().emails.send({
    from: FROM,
    to,
    subject,
    html,
    replyTo,
  });
  if (error) throw new Error(error.message);
}

const shell = (body: string) => `
<div style="background:#f4f4f7;padding:32px 16px;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e5ec">
    <div style="padding:28px 32px">${body}</div>
    <div style="padding:16px 32px;background:#fafafc;border-top:1px solid #eeeef2;font-size:12px;color:#8a8a96">
      Sent automatically by Ember — your business, automated.
    </div>
  </div>
</div>`;

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function ownerNotificationHtml({
  businessName,
  data,
  page,
}: {
  businessName: string;
  data: Record<string, unknown>;
  page?: string | null;
}) {
  const rows = Object.entries(data)
    .filter(([, v]) => v != null && v !== "")
    .map(
      ([key, value]) => `
      <tr>
        <td style="padding:8px 12px;background:#fafafc;border:1px solid #eeeef2;font-size:13px;color:#5f5f6b;text-transform:capitalize;width:110px">${esc(key)}</td>
        <td style="padding:8px 12px;border:1px solid #eeeef2;font-size:13px;color:#111114;white-space:pre-wrap">${esc(String(value))}</td>
      </tr>`
    )
    .join("");

  return shell(`
    <h2 style="margin:0 0 4px;font-size:18px;color:#111114">New enquiry for ${esc(businessName)}</h2>
    <p style="margin:0 0 20px;font-size:14px;color:#5f5f6b">
      Someone just submitted the contact form${page ? ` on <b>/${esc(page)}</b>` : ""} of your website.
    </p>
    <table style="border-collapse:collapse;width:100%">${rows}</table>
    <p style="margin:20px 0 0;font-size:13px;color:#5f5f6b">
      Reply directly to this email to answer them.
    </p>
  `);
}

export function visitorAutoReplyHtml({
  businessName,
  visitorName,
  message,
}: {
  businessName: string;
  visitorName?: string;
  message?: string;
}) {
  return shell(`
    <h2 style="margin:0 0 4px;font-size:18px;color:#111114">Thanks for reaching out${visitorName ? `, ${esc(visitorName)}` : ""}!</h2>
    <p style="margin:0 0 12px;font-size:14px;color:#5f5f6b;line-height:1.6">
      ${message ? esc(message) : `We've received your message and the team at ${esc(businessName)} will get back to you as soon as possible.`}
    </p>
    <p style="margin:0;font-size:14px;color:#111114"><b>— ${esc(businessName)}</b></p>
  `);
}
