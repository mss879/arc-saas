"use client";

import { useState } from "react";
import { z } from "zod";
import {
  Sparkles, Loader2, Plus, Trash2, MousePointerClick,
} from "lucide-react";
import {
  SECTION_LABELS,
  FEATURE_ICONS,
  type Section,
  navbarSchema, heroSchema, featuresSchema, aboutSchema, servicesSchema,
  testimonialsSchema, gallerySchema, pricingSchema, faqSchema, ctaSchema,
  contactFormSchema, footerSchema,
} from "@/lib/site-schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { getIcon } from "@/components/sections/icons";

// ── Generic field primitives ────────────────────────────────

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

function TextField({
  label, value, onChange, placeholder,
}: {
  label: string;
  value: string | undefined;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <Field label={label}>
      <Input
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-8 text-sm"
      />
    </Field>
  );
}

function TextAreaField({
  label, value, onChange, rows = 3,
}: {
  label: string;
  value: string | undefined;
  onChange: (v: string) => void;
  rows?: number;
}) {
  return (
    <Field label={label}>
      <Textarea
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        className="text-sm"
      />
    </Field>
  );
}

function SwitchRow({
  label, checked, onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between py-1">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

type LinkValue = { label: string; href: string };

function LinkFields({
  label, value, onChange,
}: {
  label: string;
  value: LinkValue;
  onChange: (v: LinkValue) => void;
}) {
  return (
    <Field label={label}>
      <div className="grid grid-cols-2 gap-2">
        <Input
          value={value.label}
          onChange={(e) => onChange({ ...value, label: e.target.value })}
          placeholder="Label"
          className="h-8 text-sm"
        />
        <Input
          value={value.href}
          onChange={(e) => onChange({ ...value, href: e.target.value })}
          placeholder="#contact"
          className="h-8 font-mono text-xs"
        />
      </div>
    </Field>
  );
}

function ListEditor<T>({
  label, items, onChange, newItem, max, children,
}: {
  label: string;
  items: T[];
  onChange: (items: T[]) => void;
  newItem: () => T;
  max?: number;
  children: (item: T, update: (item: T) => void, index: number) => React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-xs text-muted-foreground">{label}</Label>
        <Button
          variant="ghost"
          size="icon"
          className="size-6"
          disabled={max !== undefined && items.length >= max}
          onClick={() => onChange([...items, newItem()])}
        >
          <Plus className="size-3.5" />
        </Button>
      </div>
      <div className="space-y-3">
        {items.map((item, i) => (
          <div
            key={i}
            className="space-y-2 rounded-lg border border-border/60 p-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                Item {i + 1}
              </span>
              <button
                onClick={() => onChange(items.filter((_, j) => j !== i))}
                className="rounded p-0.5 text-red-400 hover:bg-red-400/10"
                aria-label="Remove item"
              >
                <Trash2 className="size-3" />
              </button>
            </div>
            {children(
              item,
              (updated) => onChange(items.map((x, j) => (j === i ? updated : x))),
              i
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function IconPicker({
  value, onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const Icon = getIcon(value);
  return (
    <Select value={value} onValueChange={(v) => v && onChange(v)}>
      <SelectTrigger className="h-8 text-sm">
        <span className="flex items-center gap-2">
          <Icon className="size-3.5" />
          <SelectValue />
        </span>
      </SelectTrigger>
      <SelectContent className="max-h-64">
        {FEATURE_ICONS.map((name) => {
          const ItemIcon = getIcon(name);
          return (
            <SelectItem key={name} value={name}>
              <span className="flex items-center gap-2">
                <ItemIcon className="size-3.5" /> {name}
              </span>
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}

// ── Per-section editors ─────────────────────────────────────

type D<S extends z.ZodType> = z.infer<S>;

function NavbarEditor({ data, onChange }: { data: D<typeof navbarSchema>["data"]; onChange: (d: unknown) => void }) {
  const hasCta = Boolean(data.cta);
  return (
    <>
      <TextField label="Logo text" value={data.logoText} onChange={(v) => onChange({ ...data, logoText: v })} />
      <ListEditor
        label="Menu links" items={data.links} max={6}
        onChange={(links) => onChange({ ...data, links })}
        newItem={() => ({ label: "Link", href: "#" })}
      >
        {(item, update) => <LinkFields label="Link" value={item} onChange={update} />}
      </ListEditor>
      <SwitchRow
        label="Show button" checked={hasCta}
        onChange={(v) =>
          onChange({ ...data, cta: v ? { label: "Get in touch", href: "#contact" } : undefined })
        }
      />
      {data.cta && (
        <LinkFields label="Button" value={data.cta} onChange={(cta) => onChange({ ...data, cta })} />
      )}
    </>
  );
}

function HeroEditor({ data, onChange }: { data: D<typeof heroSchema>["data"]; onChange: (d: unknown) => void }) {
  return (
    <>
      <Field label="Layout">
        <Select value={data.variant} onValueChange={(variant) => variant && onChange({ ...data, variant })}>
          <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="centered">Centered</SelectItem>
            <SelectItem value="split">Split with image</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <TextField label="Badge (optional)" value={data.badge} onChange={(v) => onChange({ ...data, badge: v || undefined })} />
      <TextAreaField label="Headline" value={data.headline} rows={2} onChange={(v) => onChange({ ...data, headline: v })} />
      <TextAreaField label="Subheadline" value={data.subheadline} onChange={(v) => onChange({ ...data, subheadline: v })} />
      <LinkFields label="Primary button" value={data.primaryCta} onChange={(primaryCta) => onChange({ ...data, primaryCta })} />
      <SwitchRow
        label="Secondary button" checked={Boolean(data.secondaryCta)}
        onChange={(v) => onChange({ ...data, secondaryCta: v ? { label: "Learn more", href: "#about" } : undefined })}
      />
      {data.secondaryCta && (
        <LinkFields label="Secondary button" value={data.secondaryCta} onChange={(secondaryCta) => onChange({ ...data, secondaryCta })} />
      )}
      {data.variant === "split" && (
        <TextField label="Image URL" value={data.image} onChange={(v) => onChange({ ...data, image: v || undefined })} placeholder="https://…" />
      )}
    </>
  );
}

function FeaturesEditor({ data, onChange }: { data: D<typeof featuresSchema>["data"]; onChange: (d: unknown) => void }) {
  return (
    <>
      <TextField label="Title" value={data.title} onChange={(v) => onChange({ ...data, title: v })} />
      <TextField label="Subtitle (optional)" value={data.subtitle} onChange={(v) => onChange({ ...data, subtitle: v || undefined })} />
      <ListEditor
        label="Features" items={data.items} max={8}
        onChange={(items) => onChange({ ...data, items })}
        newItem={() => ({ icon: "sparkles" as const, title: "New feature", description: "Describe it." })}
      >
        {(item, update) => (
          <>
            <IconPicker value={item.icon} onChange={(icon) => update({ ...item, icon: icon as typeof item.icon })} />
            <Input value={item.title} onChange={(e) => update({ ...item, title: e.target.value })} placeholder="Title" className="h-8 text-sm" />
            <Textarea value={item.description} onChange={(e) => update({ ...item, description: e.target.value })} rows={2} className="text-sm" />
          </>
        )}
      </ListEditor>
    </>
  );
}

function AboutEditor({ data, onChange }: { data: D<typeof aboutSchema>["data"]; onChange: (d: unknown) => void }) {
  return (
    <>
      <TextField label="Title" value={data.title} onChange={(v) => onChange({ ...data, title: v })} />
      <TextAreaField label="Body" value={data.body} rows={6} onChange={(v) => onChange({ ...data, body: v })} />
      <TextField label="Image URL (optional)" value={data.image} onChange={(v) => onChange({ ...data, image: v || undefined })} placeholder="https://…" />
      <ListEditor
        label="Stats" items={data.stats ?? []} max={4}
        onChange={(stats) => onChange({ ...data, stats: stats.length ? stats : undefined })}
        newItem={() => ({ value: "100+", label: "Happy clients" })}
      >
        {(item, update) => (
          <div className="grid grid-cols-2 gap-2">
            <Input value={item.value} onChange={(e) => update({ ...item, value: e.target.value })} placeholder="250+" className="h-8 text-sm" />
            <Input value={item.label} onChange={(e) => update({ ...item, label: e.target.value })} placeholder="Label" className="h-8 text-sm" />
          </div>
        )}
      </ListEditor>
    </>
  );
}

function ServicesEditor({ data, onChange }: { data: D<typeof servicesSchema>["data"]; onChange: (d: unknown) => void }) {
  return (
    <>
      <TextField label="Title" value={data.title} onChange={(v) => onChange({ ...data, title: v })} />
      <TextField label="Subtitle (optional)" value={data.subtitle} onChange={(v) => onChange({ ...data, subtitle: v || undefined })} />
      <ListEditor
        label="Services" items={data.items} max={9}
        onChange={(items) => onChange({ ...data, items })}
        newItem={() => ({ title: "New service", description: "What's included.", price: undefined as string | undefined })}
      >
        {(item, update) => (
          <>
            <Input value={item.title} onChange={(e) => update({ ...item, title: e.target.value })} placeholder="Service" className="h-8 text-sm" />
            <Textarea value={item.description} onChange={(e) => update({ ...item, description: e.target.value })} rows={2} className="text-sm" />
            <Input value={item.price ?? ""} onChange={(e) => update({ ...item, price: e.target.value || undefined })} placeholder="Price (optional), e.g. from $99" className="h-8 text-sm" />
          </>
        )}
      </ListEditor>
    </>
  );
}

function TestimonialsEditor({ data, onChange }: { data: D<typeof testimonialsSchema>["data"]; onChange: (d: unknown) => void }) {
  return (
    <>
      <TextField label="Title" value={data.title} onChange={(v) => onChange({ ...data, title: v })} />
      <ListEditor
        label="Testimonials" items={data.items} max={6}
        onChange={(items) => onChange({ ...data, items })}
        newItem={() => ({ quote: "They did a wonderful job.", author: "Customer name", role: undefined as string | undefined })}
      >
        {(item, update) => (
          <>
            <Textarea value={item.quote} onChange={(e) => update({ ...item, quote: e.target.value })} rows={3} className="text-sm" placeholder="Quote" />
            <Input value={item.author} onChange={(e) => update({ ...item, author: e.target.value })} placeholder="Author" className="h-8 text-sm" />
            <Input value={item.role ?? ""} onChange={(e) => update({ ...item, role: e.target.value || undefined })} placeholder="Role (optional)" className="h-8 text-sm" />
          </>
        )}
      </ListEditor>
    </>
  );
}

function GalleryEditor({ data, onChange }: { data: D<typeof gallerySchema>["data"]; onChange: (d: unknown) => void }) {
  return (
    <>
      <TextField label="Title (optional)" value={data.title} onChange={(v) => onChange({ ...data, title: v || undefined })} />
      <ListEditor
        label="Images" items={data.images} max={12}
        onChange={(images) => onChange({ ...data, images })}
        newItem={() => ({
          src: `https://picsum.photos/seed/${Math.random().toString(36).slice(2, 7)}/1200/800`,
          alt: "Gallery image",
        })}
      >
        {(item, update) => (
          <>
            <Input value={item.src} onChange={(e) => update({ ...item, src: e.target.value })} placeholder="Image URL" className="h-8 font-mono text-xs" />
            <Input value={item.alt} onChange={(e) => update({ ...item, alt: e.target.value })} placeholder="Alt text" className="h-8 text-sm" />
          </>
        )}
      </ListEditor>
      <p className="text-[11px] leading-relaxed text-muted-foreground/70">
        Tip: paste URLs of your own photos (e.g. from your current site or a
        public image host).
      </p>
    </>
  );
}

function PricingEditor({ data, onChange }: { data: D<typeof pricingSchema>["data"]; onChange: (d: unknown) => void }) {
  return (
    <>
      <TextField label="Title" value={data.title} onChange={(v) => onChange({ ...data, title: v })} />
      <TextField label="Subtitle (optional)" value={data.subtitle} onChange={(v) => onChange({ ...data, subtitle: v || undefined })} />
      <ListEditor
        label="Plans" items={data.plans} max={4}
        onChange={(plans) => onChange({ ...data, plans })}
        newItem={() => ({ name: "Plan", price: "$99", period: "per month" as string | undefined, features: ["Feature one"], highlighted: undefined as boolean | undefined })}
      >
        {(item, update) => (
          <>
            <div className="grid grid-cols-2 gap-2">
              <Input value={item.name} onChange={(e) => update({ ...item, name: e.target.value })} placeholder="Name" className="h-8 text-sm" />
              <Input value={item.price} onChange={(e) => update({ ...item, price: e.target.value })} placeholder="$99" className="h-8 text-sm" />
            </div>
            <Input value={item.period ?? ""} onChange={(e) => update({ ...item, period: e.target.value || undefined })} placeholder="per month (optional)" className="h-8 text-sm" />
            <Textarea
              value={item.features.join("\n")}
              onChange={(e) => update({ ...item, features: e.target.value.split("\n").filter(Boolean).slice(0, 8) })}
              rows={4}
              className="text-sm"
              placeholder={"One feature per line"}
            />
            <SwitchRow label="Highlight this plan" checked={Boolean(item.highlighted)} onChange={(v) => update({ ...item, highlighted: v || undefined })} />
          </>
        )}
      </ListEditor>
    </>
  );
}

function FaqEditor({ data, onChange }: { data: D<typeof faqSchema>["data"]; onChange: (d: unknown) => void }) {
  return (
    <>
      <TextField label="Title" value={data.title} onChange={(v) => onChange({ ...data, title: v })} />
      <ListEditor
        label="Questions" items={data.items} max={10}
        onChange={(items) => onChange({ ...data, items })}
        newItem={() => ({ question: "A question?", answer: "The answer." })}
      >
        {(item, update) => (
          <>
            <Input value={item.question} onChange={(e) => update({ ...item, question: e.target.value })} placeholder="Question" className="h-8 text-sm" />
            <Textarea value={item.answer} onChange={(e) => update({ ...item, answer: e.target.value })} rows={3} className="text-sm" placeholder="Answer" />
          </>
        )}
      </ListEditor>
    </>
  );
}

function CtaEditor({ data, onChange }: { data: D<typeof ctaSchema>["data"]; onChange: (d: unknown) => void }) {
  return (
    <>
      <TextAreaField label="Headline" value={data.headline} rows={2} onChange={(v) => onChange({ ...data, headline: v })} />
      <TextAreaField label="Subheadline (optional)" value={data.subheadline} onChange={(v) => onChange({ ...data, subheadline: v || undefined })} />
      <LinkFields label="Button" value={data.button} onChange={(button) => onChange({ ...data, button })} />
    </>
  );
}

function ContactFormEditor({ data, onChange }: { data: D<typeof contactFormSchema>["data"]; onChange: (d: unknown) => void }) {
  return (
    <>
      <TextField label="Title" value={data.title} onChange={(v) => onChange({ ...data, title: v })} />
      <TextAreaField label="Subtitle (optional)" value={data.subtitle} onChange={(v) => onChange({ ...data, subtitle: v || undefined })} />
      <SwitchRow label="Ask for phone number" checked={data.showPhone} onChange={(showPhone) => onChange({ ...data, showPhone })} />
      <TextField label="Button label" value={data.submitLabel} onChange={(v) => onChange({ ...data, submitLabel: v })} />
      <TextAreaField label="Success message" value={data.successMessage} onChange={(v) => onChange({ ...data, successMessage: v })} />
    </>
  );
}

function FooterEditor({ data, onChange }: { data: D<typeof footerSchema>["data"]; onChange: (d: unknown) => void }) {
  return (
    <>
      <TextField label="Text" value={data.text} onChange={(v) => onChange({ ...data, text: v })} />
      <ListEditor
        label="Links" items={data.links ?? []} max={6}
        onChange={(links) => onChange({ ...data, links: links.length ? links : undefined })}
        newItem={() => ({ label: "Link", href: "#" })}
      >
        {(item, update) => <LinkFields label="Link" value={item} onChange={update} />}
      </ListEditor>
    </>
  );
}

// ── Panel shell ─────────────────────────────────────────────

export function PropsPanel({
  section,
  generating,
  onChange,
  onRegenerate,
}: {
  section: Section | null;
  generating: boolean;
  onChange: (data: unknown) => void;
  onRegenerate: (hint?: string) => void;
}) {
  const [hint, setHint] = useState("");

  if (!section) {
    return (
      <div className="flex w-80 shrink-0 flex-col items-center justify-center gap-3 border-l border-border bg-card/30 p-6 text-center">
        <MousePointerClick className="size-8 text-muted-foreground/40" />
        <p className="text-sm text-muted-foreground">
          Click a section in the preview or the list to edit it.
        </p>
      </div>
    );
  }

  return (
    <div className="flex w-80 shrink-0 flex-col border-l border-border bg-card/30">
      <div className="border-b border-border px-4 py-3">
        <h2 className="text-sm font-semibold">
          {SECTION_LABELS[section.type]}
        </h2>
      </div>

      <ScrollArea className="min-h-0 flex-1">
        <div className="space-y-4 p-4">
          {section.type === "navbar" && <NavbarEditor data={section.data} onChange={onChange} />}
          {section.type === "hero" && <HeroEditor data={section.data} onChange={onChange} />}
          {section.type === "features" && <FeaturesEditor data={section.data} onChange={onChange} />}
          {section.type === "about" && <AboutEditor data={section.data} onChange={onChange} />}
          {section.type === "services" && <ServicesEditor data={section.data} onChange={onChange} />}
          {section.type === "testimonials" && <TestimonialsEditor data={section.data} onChange={onChange} />}
          {section.type === "gallery" && <GalleryEditor data={section.data} onChange={onChange} />}
          {section.type === "pricing" && <PricingEditor data={section.data} onChange={onChange} />}
          {section.type === "faq" && <FaqEditor data={section.data} onChange={onChange} />}
          {section.type === "cta" && <CtaEditor data={section.data} onChange={onChange} />}
          {section.type === "contact-form" && <ContactFormEditor data={section.data} onChange={onChange} />}
          {section.type === "footer" && <FooterEditor data={section.data} onChange={onChange} />}
        </div>
      </ScrollArea>

      <div className="space-y-2 border-t border-border p-4">
        <Label className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Sparkles className="size-3.5 text-violet-400" /> Rewrite with AI
        </Label>
        <Textarea
          value={hint}
          onChange={(e) => setHint(e.target.value)}
          rows={2}
          className="text-sm"
          placeholder="Optional: what should change? e.g. “more playful tone”"
        />
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          disabled={generating}
          onClick={() => {
            onRegenerate(hint || undefined);
            setHint("");
          }}
        >
          {generating ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Sparkles className="size-4" />
          )}
          Rewrite this section
        </Button>
      </div>
    </div>
  );
}
