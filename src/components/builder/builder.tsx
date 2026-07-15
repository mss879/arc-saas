"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  type SiteContent,
  type Section,
  type SectionType,
  type SiteTheme,
  defaultSection,
} from "@/lib/site-schema";
import { saveDraft, publishSite } from "@/app/(dashboard)/dashboard/builder/actions";
import { BuilderToolbar } from "./toolbar";
import { SectionsPanel } from "./sections-panel";
import { PropsPanel } from "./props-panel";
import { BuilderPreview } from "./preview";
import { GeneratePanel } from "./generate-panel";

export type SaveState = "saved" | "dirty" | "saving" | "error";

export function Builder({
  businessName,
  slug,
  initialContent,
  isPublished,
}: {
  businessName: string;
  slug: string;
  initialContent: SiteContent | null;
  isPublished: boolean;
}) {
  const [content, setContent] = useState<SiteContent | null>(initialContent);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [published, setPublished] = useState(isPublished);
  const [publishing, setPublishing] = useState(false);
  const [generating, setGenerating] = useState(false);

  // ── Autosave (debounced) ──────────────────────────────────
  const skipNextSave = useRef(true);
  useEffect(() => {
    if (!content) return;
    if (skipNextSave.current) {
      skipNextSave.current = false;
      return;
    }
    setSaveState("dirty");
    const t = setTimeout(async () => {
      setSaveState("saving");
      const result = await saveDraft(content);
      setSaveState(result.ok ? "saved" : "error");
      if (!result.ok) toast.error(result.error ?? "Autosave failed");
    }, 1200);
    return () => clearTimeout(t);
  }, [content]);

  // ── Content operations (single page = pages[0] for MVP) ──
  const page = content?.pages[0];
  const selected =
    page?.sections.find((s) => s.id === selectedId) ?? null;

  const mutateSections = useCallback(
    (fn: (sections: Section[]) => Section[]) => {
      setContent((prev) => {
        if (!prev) return prev;
        const pages = [...prev.pages];
        pages[0] = { ...pages[0], sections: fn(pages[0].sections) };
        return { ...prev, pages };
      });
    },
    []
  );

  const updateSectionData = useCallback(
    (id: string, data: unknown) => {
      mutateSections((sections) =>
        sections.map((s) =>
          s.id === id ? ({ ...s, data } as Section) : s
        )
      );
    },
    [mutateSections]
  );

  const addSection = useCallback(
    (type: SectionType) => {
      const section = defaultSection(type);
      mutateSections((sections) => {
        const footerIdx = sections.findIndex((s) => s.type === "footer");
        const next = [...sections];
        next.splice(footerIdx === -1 ? next.length : footerIdx, 0, section);
        return next;
      });
      setSelectedId(section.id);
    },
    [mutateSections]
  );

  const removeSection = useCallback(
    (id: string) => {
      mutateSections((sections) => sections.filter((s) => s.id !== id));
      setSelectedId((cur) => (cur === id ? null : cur));
    },
    [mutateSections]
  );

  const moveSection = useCallback(
    (id: string, dir: -1 | 1) => {
      mutateSections((sections) => {
        const idx = sections.findIndex((s) => s.id === id);
        const target = idx + dir;
        if (idx === -1 || target < 0 || target >= sections.length)
          return sections;
        const next = [...sections];
        [next[idx], next[target]] = [next[target], next[idx]];
        return next;
      });
    },
    [mutateSections]
  );

  const updateTheme = useCallback((theme: SiteTheme) => {
    setContent((prev) => (prev ? { ...prev, theme } : prev));
  }, []);

  // ── AI ────────────────────────────────────────────────────
  const generateSite = useCallback(async (instructions?: string) => {
    setGenerating(true);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "site", instructions }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Generation failed");
      skipNextSave.current = true; // API already persisted the draft
      setContent(json.content);
      setSelectedId(null);
      setSaveState("saved");
      toast.success("Your website is ready — click any section to edit it");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Generation failed"
      );
    } finally {
      setGenerating(false);
    }
  }, []);

  const regenerateSection = useCallback(
    async (id: string, hint?: string) => {
      const section = page?.sections.find((s) => s.id === id);
      if (!section) return;
      setGenerating(true);
      try {
        const res = await fetch("/api/ai/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "section",
            sectionType: section.type,
            currentData: section.data,
            hint,
          }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? "Generation failed");
        updateSectionData(id, json.section.data);
        toast.success("Section rewritten");
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Generation failed"
        );
      } finally {
        setGenerating(false);
      }
    },
    [page, updateSectionData]
  );

  // ── Publish ───────────────────────────────────────────────
  const publish = useCallback(async () => {
    setPublishing(true);
    // Flush any pending edits first.
    if (content) await saveDraft(content);
    const result = await publishSite();
    setPublishing(false);
    if (result.ok) {
      setPublished(true);
      setSaveState("saved");
      toast.success("Published! Your site is live.");
    } else {
      toast.error(result.error ?? "Publish failed");
    }
  }, [content]);

  // ── Empty state: no draft yet → AI generation panel ──────
  if (!content) {
    return (
      <GeneratePanel
        businessName={businessName}
        generating={generating}
        onGenerate={generateSite}
        onStartBlank={() => {
          const blank: SiteContent = {
            theme: {
              primary: "#7c3aed",
              mode: "light",
              font: "sans",
              radius: "medium",
            },
            pages: [
              {
                id: "page_home",
                slug: "",
                title: businessName,
                sections: [
                  defaultSection("navbar"),
                  defaultSection("hero"),
                  defaultSection("features"),
                  defaultSection("about"),
                  defaultSection("contact-form"),
                  defaultSection("footer"),
                ],
              },
            ],
          };
          setContent(blank);
        }}
      />
    );
  }

  return (
    <div className="flex h-screen flex-col">
      <BuilderToolbar
        slug={slug}
        saveState={saveState}
        device={device}
        onDeviceChange={setDevice}
        theme={content.theme}
        onThemeChange={updateTheme}
        published={published}
        publishing={publishing}
        onPublish={publish}
        generating={generating}
        onRegenerateSite={generateSite}
      />
      <div className="flex min-h-0 flex-1">
        <SectionsPanel
          sections={page?.sections ?? []}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onAdd={addSection}
          onRemove={removeSection}
          onMove={moveSection}
        />
        <BuilderPreview
          content={content}
          slug={slug}
          device={device}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
        <PropsPanel
          section={selected}
          generating={generating}
          onChange={(data) => selected && updateSectionData(selected.id, data)}
          onRegenerate={(hint) =>
            selected && regenerateSection(selected.id, hint)
          }
        />
      </div>
    </div>
  );
}
