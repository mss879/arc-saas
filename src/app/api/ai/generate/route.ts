import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateSite, regenerateSection } from "@/lib/gemini";
import { z } from "zod";

export const maxDuration = 60;

const requestSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("site"),
    instructions: z.string().max(2000).optional(),
  }),
  z.object({
    mode: z.literal("section"),
    sectionType: z.enum([
      "navbar", "hero", "features", "about", "services", "testimonials",
      "gallery", "pricing", "faq", "cta", "contact-form", "footer",
    ]),
    currentData: z.unknown(),
    hint: z.string().max(1000).optional(),
  }),
]);

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // RLS scopes this to the caller's own business.
  const { data: business } = await supabase
    .from("businesses")
    .select("id, name, slug, industry, description")
    .eq("owner_id", user.id)
    .limit(1)
    .maybeSingle();

  if (!business) {
    return NextResponse.json({ error: "No business found" }, { status: 404 });
  }

  try {
    if (parsed.data.mode === "site") {
      const content = await generateSite(
        {
          name: business.name,
          slug: business.slug,
          industry: business.industry,
          description: business.description ?? "",
        },
        parsed.data.instructions
      );

      const { error } = await supabase
        .from("websites")
        .update({ draft_content: content })
        .eq("business_id", business.id);
      if (error) throw new Error(error.message);

      return NextResponse.json({ content });
    }

    const section = await regenerateSection(
      {
        name: business.name,
        slug: business.slug,
        industry: business.industry,
        description: business.description ?? "",
      },
      parsed.data.sectionType,
      parsed.data.currentData,
      parsed.data.hint
    );
    return NextResponse.json({ section });
  } catch (error) {
    console.error("AI generation error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Generation failed" },
      { status: 500 }
    );
  }
}
