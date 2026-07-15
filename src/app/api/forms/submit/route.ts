import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { runFormSubmissionAutomations } from "@/lib/automations";

// Best-effort per-IP rate limit (per serverless instance).
const hits = new Map<string, number[]>();
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 5;

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 10_000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

const submissionSchema = z.object({
  site: z.string().min(1).max(64),
  page: z.string().max(128).optional(),
  data: z.object({
    name: z.string().min(1).max(200),
    email: z.string().email().max(320),
    phone: z.string().max(50).optional(),
    message: z.string().min(1).max(5000),
  }),
});

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const parsed = submissionSchema.safeParse(
    await request.json().catch(() => null)
  );
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid submission" }, { status: 400 });
  }
  const { site, page, data } = parsed.data;

  const admin = createAdminClient();

  const { data: business } = await admin
    .from("businesses")
    .select("id, name, owner_id, subscription_status, websites ( id )")
    .eq("slug", site)
    .maybeSingle();

  if (!business || business.subscription_status === "canceled") {
    return NextResponse.json({ error: "Site not found" }, { status: 404 });
  }

  const website = Array.isArray(business.websites)
    ? business.websites[0]
    : business.websites;

  const { data: submission, error } = await admin
    .from("form_submissions")
    .insert({
      business_id: business.id,
      website_id: website?.id ?? null,
      page: page || null,
      data,
    })
    .select("id")
    .single();

  if (error) {
    console.error("Form submission insert failed:", error);
    return NextResponse.json({ error: "Could not save" }, { status: 500 });
  }

  // CRM groundwork: every enquiry becomes/updates a contact.
  await admin
    .from("contacts")
    .upsert(
      {
        business_id: business.id,
        email: data.email,
        name: data.name,
        phone: data.phone ?? null,
        source: "form",
      },
      { onConflict: "business_id,email" }
    );

  await runFormSubmissionAutomations(
    admin,
    { id: business.id, name: business.name, owner_id: business.owner_id },
    { id: submission.id, page, data }
  );

  return NextResponse.json({ ok: true });
}
