"use client";

import { useState } from "react";
import {
  Monitor,
  Smartphone,
  Palette,
  Sparkles,
  Rocket,
  ExternalLink,
  Check,
  Loader2,
  CloudUpload,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { siteUrl } from "@/lib/domains";
import type { SiteTheme } from "@/lib/site-schema";
import type { SaveState } from "./builder";
import { ThemePopover } from "./theme-popover";

function SaveIndicator({ state }: { state: SaveState }) {
  const map = {
    saved: { icon: Check, text: "Saved", cls: "text-emerald-400" },
    dirty: { icon: CloudUpload, text: "Unsaved", cls: "text-muted-foreground" },
    saving: { icon: Loader2, text: "Saving…", cls: "text-muted-foreground" },
    error: { icon: AlertTriangle, text: "Save failed", cls: "text-red-400" },
  } as const;
  const { icon: Icon, text, cls } = map[state];
  return (
    <span className={`flex items-center gap-1.5 text-xs ${cls}`}>
      <Icon className={`size-3.5 ${state === "saving" ? "animate-spin" : ""}`} />
      {text}
    </span>
  );
}

export function BuilderToolbar({
  slug,
  saveState,
  device,
  onDeviceChange,
  theme,
  onThemeChange,
  published,
  publishing,
  onPublish,
  generating,
  onRegenerateSite,
}: {
  slug: string;
  saveState: SaveState;
  device: "desktop" | "mobile";
  onDeviceChange: (d: "desktop" | "mobile") => void;
  theme: SiteTheme;
  onThemeChange: (t: SiteTheme) => void;
  published: boolean;
  publishing: boolean;
  onPublish: () => void;
  generating: boolean;
  onRegenerateSite: (instructions?: string) => void;
}) {
  const [aiOpen, setAiOpen] = useState(false);
  const [instructions, setInstructions] = useState("");

  return (
    <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-card/40 px-4">
      <div className="flex items-center gap-4">
        <h1 className="text-sm font-semibold">Website builder</h1>
        <SaveIndicator state={saveState} />
      </div>

      <div className="flex items-center rounded-lg border border-border p-0.5">
        {(
          [
            { key: "desktop", icon: Monitor },
            { key: "mobile", icon: Smartphone },
          ] as const
        ).map(({ key, icon: Icon }) => (
          <button
            key={key}
            onClick={() => onDeviceChange(key)}
            className={`rounded-md px-3 py-1.5 transition-colors ${
              device === key
                ? "bg-white/10 text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
            aria-label={`${key} preview`}
          >
            <Icon className="size-4" />
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <ThemePopover theme={theme} onChange={onThemeChange} />

        <Dialog open={aiOpen} onOpenChange={setAiOpen}>
          <DialogTrigger
            render={<Button variant="outline" size="sm" disabled={generating} />}
          >
            {generating ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Sparkles className="size-4" />
            )}
            Regenerate with AI
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Regenerate your whole website</DialogTitle>
              <DialogDescription>
                The AI builds a fresh site from your business profile. This
                replaces your current draft (your live site stays untouched
                until you publish).
              </DialogDescription>
            </DialogHeader>
            <Textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              rows={4}
              placeholder="Optional: anything specific you want — tone, sections, colors… e.g. “Make it feel premium and minimal, dark theme, include pricing.”"
            />
            <DialogFooter>
              <Button variant="outline" onClick={() => setAiOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setAiOpen(false);
                  onRegenerateSite(instructions || undefined);
                }}
              >
                <Sparkles className="size-4" /> Generate
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {published && (
          <Button
            variant="ghost"
            size="sm"
            render={
              <a href={siteUrl(slug)} target="_blank" rel="noreferrer" />
            }
          >
            <ExternalLink className="size-4" /> View site
          </Button>
        )}

        <Button size="sm" onClick={onPublish} disabled={publishing}>
          {publishing ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Rocket className="size-4" />
          )}
          {published ? "Publish changes" : "Publish"}
        </Button>
      </div>
    </div>
  );
}
