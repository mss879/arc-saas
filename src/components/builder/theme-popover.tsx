"use client";

import { useEffect, useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { SiteTheme } from "@/lib/site-schema";
import { Check, Sun, Moon, Palette } from "lucide-react";

const SWATCHES = [
  "#7c3aed", "#2563eb", "#0891b2", "#059669", "#ca8a04",
  "#ea580c", "#dc2626", "#e11d48", "#c026d3", "#171717",
];

const FONTS: { key: SiteTheme["font"]; label: string; sample: string }[] = [
  { key: "sans", label: "Modern", sample: "font-sans" },
  { key: "serif", label: "Elegant", sample: "font-serif" },
  { key: "grotesk", label: "Bold", sample: "font-mono" },
];

const RADII: { key: SiteTheme["radius"]; label: string }[] = [
  { key: "none", label: "Sharp" },
  { key: "medium", label: "Rounded" },
  { key: "full", label: "Pill" },
];

function HexInput({
  value,
  onCommit,
}: {
  value: string;
  onCommit: (hex: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  // Sync when a swatch changes the color from outside.
  useEffect(() => setDraft(value), [value]);

  return (
    <div className="flex items-center gap-2">
      <div
        className="size-8 shrink-0 rounded-md ring-1 ring-white/10"
        style={{ background: value }}
      />
      <Input
        value={draft}
        onChange={(e) => {
          const v = e.target.value;
          setDraft(v);
          if (/^#[0-9a-fA-F]{6}$/.test(v)) onCommit(v);
        }}
        placeholder="#7c3aed"
        className="h-8 font-mono text-xs"
      />
    </div>
  );
}

export function ThemePopover({
  theme,
  onChange,
}: {
  theme: SiteTheme;
  onChange: (t: SiteTheme) => void;
}) {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" size="sm" />}>
        <Palette className="size-4" /> Theme
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 space-y-5">
        <div className="space-y-2">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">
            Brand color
          </Label>
          <div className="grid grid-cols-5 gap-2">
            {SWATCHES.map((color) => (
              <button
                key={color}
                onClick={() => onChange({ ...theme, primary: color })}
                className="flex aspect-square items-center justify-center rounded-lg ring-1 ring-white/10 transition-transform hover:scale-110"
                style={{ background: color }}
                aria-label={`Use ${color}`}
              >
                {theme.primary === color && (
                  <Check className="size-4 text-white drop-shadow" />
                )}
              </button>
            ))}
          </div>
          <HexInput
            value={theme.primary}
            onCommit={(primary) => onChange({ ...theme, primary })}
          />
        </div>

        <div className="space-y-2">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">
            Mode
          </Label>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { key: "light", label: "Light", icon: Sun },
                { key: "dark", label: "Dark", icon: Moon },
              ] as const
            ).map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => onChange({ ...theme, mode: key })}
                className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${
                  theme.mode === key
                    ? "border-violet-500 bg-violet-500/10 text-foreground"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="size-4" /> {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">
            Typography
          </Label>
          <div className="grid grid-cols-3 gap-2">
            {FONTS.map((font) => (
              <button
                key={font.key}
                onClick={() => onChange({ ...theme, font: font.key })}
                className={`rounded-lg border px-2 py-2 text-center transition-colors ${
                  theme.font === font.key
                    ? "border-violet-500 bg-violet-500/10 text-foreground"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                <span className={`block text-lg leading-none ${font.sample}`}>
                  Ag
                </span>
                <span className="mt-1 block text-[10px]">{font.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">
            Corners
          </Label>
          <div className="grid grid-cols-3 gap-2">
            {RADII.map((radius) => (
              <button
                key={radius.key}
                onClick={() => onChange({ ...theme, radius: radius.key })}
                className={`rounded-lg border px-2 py-2 text-xs transition-colors ${
                  theme.radius === radius.key
                    ? "border-violet-500 bg-violet-500/10 text-foreground"
                    : "border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                <span
                  className="mx-auto mb-1 block size-5 border-2 border-current"
                  style={{
                    borderRadius:
                      radius.key === "none"
                        ? 0
                        : radius.key === "medium"
                          ? 6
                          : 999,
                  }}
                />
                {radius.label}
              </button>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
