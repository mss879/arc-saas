"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TextPlugin } from "gsap/TextPlugin";
import { ArrowRight, Check, Palette, Sparkles, Type } from "lucide-react";

gsap.registerPlugin(ScrollTrigger, TextPlugin);

// ── Steps ───────────────────────────────────────────────────

function StepCard({
  step,
  title,
  desc,
  children,
}: {
  step: number;
  title: string;
  desc: string;
  children: React.ReactNode;
}) {
  return (
    <div
      data-reveal
      className="flex flex-col rounded-3xl border border-[#EFEAE2] bg-white p-3 shadow-[0_24px_50px_-30px_rgba(31,26,20,0.18)]"
    >
      <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-2xl border border-[#F1ECE4] bg-[#FAF7F2]">
        {children}
      </div>
      <div className="px-5 pb-5 pt-5">
        <p className="text-xs font-bold text-[#E05A26]">Step {step}</p>
        <h3 className="mt-1.5 text-lg font-bold tracking-tight text-[#1F1C18]">{title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-[#6F6A62]">{desc}</p>
      </div>
    </div>
  );
}

export function StepsSection() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const typedPrompt = "Wedding photographer in Austin…";
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        // Skip motion but land on the finished states
        const typed = document.querySelector("[data-step-type]");
        if (typed) typed.textContent = typedPrompt;
        gsap.set("[data-step-caret], [data-confetti]", { autoAlpha: 0 });
        gsap.set("[data-step-knob]", { x: 16 });
        gsap.set("[data-step-switch]", { backgroundColor: "#F76B3C" });
        return;
      }

      // Hide pieces that pop in later so they never flash before their trigger
      gsap.set("[data-step-live]", { scale: 0, autoAlpha: 0 });
      gsap.set("[data-confetti]", { autoAlpha: 0 });

      // Step 1 — prompt types itself, button breathes
      gsap.to("[data-step-caret]", {
        opacity: 0,
        repeat: -1,
        yoyo: true,
        duration: 0.45,
        ease: "steps(1)",
      });
      gsap.to("[data-step-type]", {
        text: typedPrompt,
        duration: 1.8,
        ease: "none",
        scrollTrigger: { trigger: "[data-step-type]", start: "top 85%", once: true },
      });
      gsap.to("[data-step-generate]", {
        scale: 1.04,
        duration: 1.1,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      // Step 2 — floating toolbar bobs over the selected section
      gsap.to("[data-step-toolbar]", {
        y: -5,
        duration: 1.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      // Step 3 — switch flips on, badge pops, confetti bursts
      const publish = gsap.timeline({
        scrollTrigger: { trigger: "[data-step-switch]", start: "top 85%", once: true },
        delay: 0.3,
      });
      publish
        .to("[data-step-knob]", { x: 16, duration: 0.35, ease: "power2.inOut" })
        .to(
          "[data-step-switch]",
          { backgroundColor: "#F76B3C", duration: 0.35, ease: "power2.inOut" },
          "<"
        )
        .fromTo(
          "[data-step-live]",
          { scale: 0, autoAlpha: 0 },
          { scale: 1, autoAlpha: 1, duration: 0.45, ease: "back.out(2.5)" }
        )
        .fromTo(
          "[data-confetti]",
          { x: 0, y: 0, autoAlpha: 1, scale: 1 },
          {
            x: (i) => [-34, 30, -20, 38, -42, 24][i],
            y: (i) => [-38, -46, -24, -18, -8, -34][i],
            autoAlpha: 0,
            scale: 0.4,
            duration: 0.9,
            ease: "power2.out",
            stagger: 0.02,
          },
          "-=0.25"
        );
    },
    { scope: root }
  );

  return (
    <section id="how" ref={root} className="relative py-28">
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(55% 65% at 50% 45%, rgba(247,107,60,0.06), transparent 75%)",
        }}
      />
      <div className="relative mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p data-reveal className="text-xs font-bold uppercase tracking-[0.2em] text-[#E05A26]">
            How it works
          </p>
          <h2
            data-reveal
            className="mt-3 text-3xl font-extrabold tracking-tight text-[#1F1C18] md:text-5xl"
          >
            Live in three simple steps
          </h2>
          <p data-reveal className="mt-4 text-lg leading-relaxed text-[#6F6A62]">
            From first sentence to a working website that answers for itself —
            most owners finish before their coffee does.
          </p>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          <StepCard
            step={1}
            title="Describe your business"
            desc="Two sentences is genuinely all the AI needs to design, write and build your site."
          >
            <div className="w-[260px] max-w-[88%]">
              <div className="flex items-center gap-2 rounded-xl border border-[#EFEAE2] bg-white px-3.5 py-3 shadow-md">
                <Sparkles className="size-3.5 shrink-0 text-[#F76B3C]" />
                <span data-step-type className="min-h-4 text-[11px] text-[#6F6A62]" />
                <span data-step-caret className="h-3.5 w-[2px] shrink-0 bg-[#F76B3C]" />
              </div>
              <div className="mt-3 flex justify-end">
                <span
                  data-step-generate
                  className="inline-block rounded-full bg-[linear-gradient(180deg,#FF8B55,#F5672F)] px-4 py-2 text-[11px] font-bold text-white shadow-[0_10px_20px_-8px_rgba(245,103,47,0.6)]"
                >
                  Generate my site
                </span>
              </div>
            </div>
          </StepCard>

          <StepCard
            step={2}
            title="Make it yours"
            desc="Click any section to tweak copy, colours and layout — or ask the AI to rewrite it."
          >
            <div className="relative w-[240px] max-w-[85%]">
              <div
                data-step-toolbar
                className="absolute -top-6 right-2 z-10 flex items-center gap-1 rounded-lg border border-[#EFEAE2] bg-white p-1.5 shadow-lg"
              >
                <span className="flex size-6 items-center justify-center rounded-md bg-[#FAF7F2] text-[#6F6A62]">
                  <Type className="size-3" />
                </span>
                <span className="flex size-6 items-center justify-center rounded-md bg-[#FAF7F2] text-[#6F6A62]">
                  <Palette className="size-3" />
                </span>
                <span className="flex size-6 items-center justify-center rounded-md bg-[#FDEEE4] text-[#E05A26]">
                  <Sparkles className="size-3" />
                </span>
              </div>
              <div className="relative rounded-xl border border-[#EFEAE2] bg-white p-4 shadow-md outline-2 outline-dashed outline-offset-4 outline-[#F76B3C]/50">
                {["-left-1 -top-1", "-right-1 -top-1", "-left-1 -bottom-1", "-right-1 -bottom-1"].map(
                  (pos) => (
                    <span
                      key={pos}
                      className={`absolute ${pos} size-2 rounded-[2px] border border-[#F76B3C] bg-white`}
                      style={{ margin: "-4px" }}
                    />
                  )
                )}
                <div className="h-2 w-24 rounded-full bg-[#E9E3D9]" />
                <div className="mt-2 h-1.5 w-32 rounded-full bg-[#F1ECE4]" />
                <div className="mt-1.5 h-1.5 w-20 rounded-full bg-[#F1ECE4]" />
                <div className="mt-3 h-4 w-14 rounded-full bg-[#FDEEE4]" />
              </div>
            </div>
          </StepCard>

          <StepCard
            step={3}
            title="Publish & let it run"
            desc="Go live in one click. Enquiries flow to your inbox and CRM automatically."
          >
            <div className="relative w-[250px] max-w-[88%]">
              <div className="flex items-center gap-2.5 rounded-xl border border-[#EFEAE2] bg-white px-3.5 py-3 shadow-md">
                <span className="text-[11px] font-semibold text-[#1F1C18]">
                  hearth<span className="text-[#8A847A]">.ember.site</span>
                </span>
                <span
                  data-step-live
                  className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold text-emerald-600"
                >
                  ● Live
                </span>
                <span
                  data-step-switch
                  className="relative ml-auto inline-flex h-5 w-9 shrink-0 items-center rounded-full bg-[#E4DDD1] px-0.5"
                >
                  <span
                    data-step-knob
                    className="block size-4 rounded-full bg-white shadow-sm"
                  />
                </span>
              </div>
              {/* confetti burst origin — centered on the switch */}
              <div className="pointer-events-none absolute right-4 top-1/2">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <span
                    key={i}
                    data-confetti
                    className={`absolute size-1.5 rounded-full ${
                      i % 3 === 0
                        ? "bg-[#F76B3C]"
                        : i % 3 === 1
                          ? "bg-amber-400"
                          : "bg-emerald-400"
                    }`}
                  />
                ))}
              </div>
              <p className="mt-3 text-center text-[10px] font-medium text-[#8A847A]">
                Connect your own domain any time
              </p>
            </div>
          </StepCard>
        </div>
      </div>
    </section>
  );
}

// ── Pricing ─────────────────────────────────────────────────

const PLAN_FEATURES = [
  "AI website builder with unlimited edits",
  "Hosted on your Ember address",
  "Contact forms with instant email alerts",
  "Visitor auto-replies via email",
  "Built-in CRM — contacts captured automatically",
  "High-end animations included",
  "Bookings & WhatsApp agent (coming soon)",
  "Custom domain support (coming soon)",
];

export function PricingSection() {
  const [yearly, setYearly] = useState(false);
  const priceRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = priceRef.current;
    if (!el) return;
    const state = { v: Number(el.textContent) || 49 };
    const tween = gsap.to(state, {
      v: yearly ? 41 : 49,
      duration: 0.5,
      ease: "power2.out",
      onUpdate: () => {
        el.textContent = String(Math.round(state.v));
      },
    });
    return () => {
      tween.kill();
    };
  }, [yearly]);

  const toggleBase =
    "rounded-full px-5 py-2 text-sm font-semibold transition-colors duration-200";

  return (
    <section id="pricing" className="mx-auto max-w-6xl px-6 py-28">
      <div className="mx-auto max-w-2xl text-center">
        <p data-reveal className="text-xs font-bold uppercase tracking-[0.2em] text-[#E05A26]">
          Pricing
        </p>
        <h2
          data-reveal
          className="mt-3 text-3xl font-extrabold tracking-tight text-[#1F1C18] md:text-5xl"
        >
          Simple, transparent pricing
        </h2>
        <p data-reveal className="mt-4 text-lg leading-relaxed text-[#6F6A62]">
          One plan, everything included — and it&apos;s free while we&apos;re in
          early access.
        </p>
      </div>

      <div
        data-reveal
        className="mx-auto mt-8 flex w-fit items-center gap-1 rounded-full border border-[#EFEAE2] bg-white p-1 shadow-sm"
      >
        <button
          type="button"
          onClick={() => setYearly(false)}
          className={`${toggleBase} ${
            !yearly
              ? "bg-[linear-gradient(180deg,#FF8B55,#F5672F)] text-white shadow-[0_8px_16px_-6px_rgba(245,103,47,0.5)]"
              : "text-[#8A847A] hover:text-[#1F1C18]"
          }`}
        >
          Monthly
        </button>
        <button
          type="button"
          onClick={() => setYearly(true)}
          className={`${toggleBase} ${
            yearly
              ? "bg-[linear-gradient(180deg,#FF8B55,#F5672F)] text-white shadow-[0_8px_16px_-6px_rgba(245,103,47,0.5)]"
              : "text-[#8A847A] hover:text-[#1F1C18]"
          }`}
        >
          Yearly <span className={yearly ? "text-white/80" : "text-[#E05A26]"}>−15%</span>
        </button>
      </div>

      <div data-reveal className="relative mx-auto mt-10 max-w-4xl">
        <div
          aria-hidden
          className="absolute -inset-6 -z-10 rounded-[3rem] bg-[radial-gradient(50%_60%_at_50%_50%,rgba(247,107,60,0.14),transparent_75%)] blur-md"
        />
        <div className="rounded-[2rem] bg-[linear-gradient(135deg,#FFC9A6,#F76B3C_45%,#FFDDB8)] p-[1.5px] shadow-[0_40px_90px_-40px_rgba(247,107,60,0.45)]">
          <div className="grid gap-10 rounded-[calc(2rem-1.5px)] bg-white p-8 md:grid-cols-[1fr_1.25fr] md:p-12">
            <div>
              <span className="rounded-full bg-[#FDEEE4] px-3.5 py-1.5 text-xs font-bold text-[#E05A26]">
                Early access — free for now
              </span>
              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="text-6xl font-extrabold tracking-tight text-[#1F1C18] tabular-nums">
                  $<span ref={priceRef}>49</span>
                </span>
                <span className="text-[#8A847A]">/ month</span>
              </div>
              <p className="mt-1.5 text-sm text-[#8A847A]">
                {yearly ? "Billed yearly ($490/yr) once we launch." : "Billed monthly once we launch."}{" "}
                Free while we&apos;re in early access — no card required.
              </p>
              <Link
                href="/signup"
                data-magnetic
                className="group mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[linear-gradient(180deg,#FF8B55,#F5672F)] px-7 py-3.5 text-sm font-bold text-white shadow-[0_16px_32px_-12px_rgba(245,103,47,0.6)] transition-transform duration-300 hover:scale-[1.03] active:scale-[0.98]"
              >
                Start free
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>
              <p className="mt-3 text-center text-xs text-[#B0A99D]">
                Cancel anytime. Your site stays yours.
              </p>
            </div>

            <div className="border-t border-[#F1ECE4] pt-8 md:border-l md:border-t-0 md:pl-10 md:pt-0">
              <p className="text-sm font-bold text-[#1F1C18]">Everything included:</p>
              <ul className="mt-5 grid gap-x-6 gap-y-3.5 sm:grid-cols-1">
                {PLAN_FEATURES.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-sm text-[#3D3933]">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#FDEEE4]">
                      <Check className="size-3 text-[#E05A26]" />
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
