"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { checkSlug, createBusiness, type OnboardingState } from "./actions";
import { slugify, SLUG_REGEX } from "@/lib/slug";
import { SITES_DOMAIN } from "@/lib/domains";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowRight, Check, Loader2, X } from "lucide-react";

const INDUSTRIES = [
  "Agency & consulting",
  "Restaurant & food",
  "Health & wellness",
  "Beauty & salon",
  "Retail & e-commerce",
  "Real estate",
  "Construction & trades",
  "Education & coaching",
  "Technology & software",
  "Events & photography",
  "Other",
];

export function OnboardingForm() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [slugStatus, setSlugStatus] = useState<
    "idle" | "checking" | "available" | "taken"
  >("idle");
  const [slugReason, setSlugReason] = useState("");
  const [industry, setIndustry] = useState("");
  const [description, setDescription] = useState("");
  const [, startTransition] = useTransition();

  const [state, formAction, pending] = useActionState<OnboardingState, FormData>(
    createBusiness,
    {}
  );

  // Auto-derive slug from name until manually edited.
  useEffect(() => {
    if (!slugTouched) setSlug(slugify(name));
  }, [name, slugTouched]);

  // Debounced availability check.
  useEffect(() => {
    if (!slug || !SLUG_REGEX.test(slug)) {
      setSlugStatus("idle");
      return;
    }
    setSlugStatus("checking");
    const t = setTimeout(() => {
      startTransition(async () => {
        const result = await checkSlug(slug);
        setSlugStatus(result.available ? "available" : "taken");
        setSlugReason(result.reason ?? "");
      });
    }, 400);
    return () => clearTimeout(t);
  }, [slug]);

  const canContinue =
    name.trim().length > 1 && slugStatus === "available";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <Card className="border-white/70 bg-white/80 shadow-[0_30px_60px_-30px_rgba(30,42,90,0.35)] backdrop-blur-xl">
        <CardHeader>
          <div className="mb-2 flex gap-1.5">
            {[0, 1].map((i) => (
              <div
                key={i}
                className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                  i <= step ? "bg-indigo-400" : "bg-secondary"
                }`}
              />
            ))}
          </div>
          <CardTitle className="text-2xl">
            {step === 0 ? "Name your business" : "Tell us what you do"}
          </CardTitle>
          <CardDescription>
            {step === 0
              ? "This sets up your workspace and your site address."
              : "The AI uses this to generate your website copy and layout."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-4">
            {/* Keep all fields mounted so the final submit includes both steps */}
            <input type="hidden" name="name" value={name} />
            <input type="hidden" name="slug" value={slug} />
            <input type="hidden" name="industry" value={industry} />
            <input type="hidden" name="description" value={description} />

            <AnimatePresence mode="wait" initial={false}>
              {step === 0 ? (
                <motion.div
                  key="step0"
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 24 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-4"
                >
                  <div className="space-y-2">
                    <Label htmlFor="biz-name">Business name</Label>
                    <Input
                      id="biz-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Acme Studio"
                      autoFocus
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="biz-slug">Site address</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        id="biz-slug"
                        value={slug}
                        onChange={(e) => {
                          setSlugTouched(true);
                          setSlug(slugify(e.target.value));
                        }}
                        placeholder="acme-studio"
                        className="font-mono"
                      />
                      <span className="whitespace-nowrap text-sm text-muted-foreground">
                        .{SITES_DOMAIN.replace(/:\d+$/, "")}
                      </span>
                    </div>
                    <div className="flex h-5 items-center gap-1.5 text-xs">
                      {slugStatus === "checking" && (
                        <>
                          <Loader2 className="size-3 animate-spin text-muted-foreground" />
                          <span className="text-muted-foreground">
                            Checking availability…
                          </span>
                        </>
                      )}
                      {slugStatus === "available" && (
                        <>
                          <Check className="size-3 text-emerald-600" />
                          <span className="text-emerald-600">Available</span>
                        </>
                      )}
                      {slugStatus === "taken" && (
                        <>
                          <X className="size-3 text-red-500" />
                          <span className="text-red-500">
                            {slugReason || "Not available"}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <Button
                    type="button"
                    className="w-full"
                    disabled={!canContinue}
                    onClick={() => setStep(1)}
                  >
                    Continue <ArrowRight className="ml-2 size-4" />
                  </Button>
                </motion.div>
              ) : (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-4"
                >
                  <div className="space-y-2">
                    <Label>Industry</Label>
                    <Select
                      value={industry}
                      onValueChange={(v) => setIndustry(v ?? "")}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Pick your industry" />
                      </SelectTrigger>
                      <SelectContent>
                        {INDUSTRIES.map((i) => (
                          <SelectItem key={i} value={i}>
                            {i}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="biz-desc">
                      What does your business do?
                    </Label>
                    <Textarea
                      id="biz-desc"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={5}
                      placeholder="We're a family-run Italian restaurant in Manchester serving wood-fired pizza and homemade pasta. We do dine-in, takeaway and private events…"
                    />
                    <p className="text-xs text-muted-foreground">
                      Mention your services, location and what makes you
                      different — the AI turns this into your website.
                    </p>
                  </div>
                  {state.error && (
                    <p className="text-sm text-red-500">{state.error}</p>
                  )}
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setStep(0)}
                    >
                      Back
                    </Button>
                    <Button
                      type="submit"
                      className="flex-1"
                      disabled={pending || description.trim().length < 10}
                    >
                      {pending && (
                        <Loader2 className="mr-2 size-4 animate-spin" />
                      )}
                      Create my workspace
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
