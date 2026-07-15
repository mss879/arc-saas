"use client";

import {
  Plus,
  ChevronUp,
  ChevronDown,
  Trash2,
  Menu as MenuIcon,
  Layout,
  Grid3x3,
  Info,
  Wrench,
  Quote,
  Image as ImageIcon,
  DollarSign,
  HelpCircle,
  Megaphone,
  Mail,
  PanelBottom,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  SECTION_LABELS,
  type Section,
  type SectionType,
} from "@/lib/site-schema";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

const TYPE_ICONS: Record<SectionType, LucideIcon> = {
  navbar: MenuIcon,
  hero: Layout,
  features: Grid3x3,
  about: Info,
  services: Wrench,
  testimonials: Quote,
  gallery: ImageIcon,
  pricing: DollarSign,
  faq: HelpCircle,
  cta: Megaphone,
  "contact-form": Mail,
  footer: PanelBottom,
};

const ADDABLE: SectionType[] = [
  "navbar", "hero", "features", "about", "services", "testimonials",
  "gallery", "pricing", "faq", "cta", "contact-form", "footer",
];

export function SectionsPanel({
  sections,
  selectedId,
  onSelect,
  onAdd,
  onRemove,
  onMove,
}: {
  sections: Section[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAdd: (type: SectionType) => void;
  onRemove: (id: string) => void;
  onMove: (id: string, dir: -1 | 1) => void;
}) {
  return (
    <div className="flex w-60 shrink-0 flex-col border-r border-border bg-card/30">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Sections
        </h2>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="ghost" size="icon" className="size-7" />}
          >
            <Plus className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="max-h-80 overflow-y-auto">
            {ADDABLE.map((type) => {
              const Icon = TYPE_ICONS[type];
              return (
                <DropdownMenuItem key={type} onClick={() => onAdd(type)}>
                  <Icon className="size-4" />
                  {SECTION_LABELS[type]}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <ScrollArea className="flex-1">
        <div className="space-y-1 p-2">
          {sections.length === 0 && (
            <p className="px-2 py-6 text-center text-xs text-muted-foreground">
              No sections yet — add one with the + button.
            </p>
          )}
          {sections.map((section, i) => {
            const Icon = TYPE_ICONS[section.type];
            const active = section.id === selectedId;
            return (
              <div
                key={section.id}
                onClick={() => onSelect(section.id)}
                className={`group flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                  active
                    ? "bg-white/10 text-foreground ring-1 ring-white/15"
                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                }`}
              >
                <Icon className="size-4 shrink-0" />
                <span className="flex-1 truncate">
                  {SECTION_LABELS[section.type]}
                </span>
                <span className="hidden items-center gap-0.5 group-hover:flex">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onMove(section.id, -1);
                    }}
                    disabled={i === 0}
                    className="rounded p-0.5 hover:bg-white/10 disabled:opacity-30"
                    aria-label="Move up"
                  >
                    <ChevronUp className="size-3.5" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onMove(section.id, 1);
                    }}
                    disabled={i === sections.length - 1}
                    className="rounded p-0.5 hover:bg-white/10 disabled:opacity-30"
                    aria-label="Move down"
                  >
                    <ChevronDown className="size-3.5" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemove(section.id);
                    }}
                    className="rounded p-0.5 text-red-400 hover:bg-red-400/10"
                    aria-label="Delete section"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </span>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
