"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { TextPlugin } from "gsap/TextPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import {
  Calendar,
  Check,
  Lock,
  Mail,
  MessageCircle,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { BrandMark } from "./brand-mark";

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, TextPlugin, MotionPathPlugin);

// ── Card shell ──────────────────────────────────────────────

function BentoCard({
  title,
  desc,
  soon,
  children,
  className = "",
}: {
  title: string;
  desc: string;
  soon?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      data-reveal
      className={`group flex flex-col rounded-3xl border border-[#EFEAE2] bg-white p-3 shadow-[0_24px_50px_-30px_rgba(31,26,20,0.18)] transition-shadow duration-300 hover:shadow-[0_34px_70px_-30px_rgba(31,26,20,0.28)] ${className}`}
    >
      <div className="relative flex h-56 items-center justify-center overflow-hidden rounded-2xl border border-[#F1ECE4] bg-[#FAF7F2]">
        {children}
      </div>
      <div className="px-5 pb-5 pt-5">
        <div className="flex items-center gap-2.5">
          <h3 className="text-lg font-bold tracking-tight text-[#1F1C18]">{title}</h3>
          {soon && (
            <span className="rounded-full bg-[#FDEEE4] px-2.5 py-0.5 text-[10px] font-bold text-[#E05A26]">
              Coming soon
            </span>
          )}
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-[#6F6A62]">{desc}</p>
      </div>
    </div>
  );
}

// ── Mini visuals ────────────────────────────────────────────

/** Prompt bar types itself, then wireframe blocks pop in. */
function BuilderVisual() {
  return (
    <div data-builder className="w-[400px] max-w-[92%] scale-95 sm:scale-100">
      <div className="flex items-center gap-2 rounded-xl border border-[#EFEAE2] bg-white px-3.5 py-2.5 shadow-sm">
        <Sparkles className="size-3.5 shrink-0 text-[#F76B3C]" />
        <span data-builder-type className="min-h-4 text-[11px] text-[#6F6A62]" />
        <span data-builder-caret className="h-3.5 w-[2px] shrink-0 bg-[#F76B3C]" />
        <span className="ml-auto shrink-0 rounded-lg bg-[linear-gradient(180deg,#FF8B55,#F5672F)] px-3 py-1.5 text-[10px] font-bold text-white">
          Generate
        </span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <div
          data-builder-block
          className="col-span-3 rounded-lg border border-[#EFEAE2] bg-white p-3 shadow-sm"
        >
          <div className="h-1.5 w-16 rounded-full bg-[#FDEEE4]" />
          <div className="mt-2 h-2.5 w-36 rounded-full bg-[#E9E3D9]" />
          <div className="mt-1.5 h-1.5 w-24 rounded-full bg-[#F1ECE4]" />
          <div className="mt-2.5 h-4 w-14 rounded-full bg-[linear-gradient(180deg,#FF8B55,#F5672F)]" />
        </div>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            data-builder-block
            className="rounded-lg border border-[#EFEAE2] bg-white p-2.5 shadow-sm"
          >
            <div className="size-4 rounded-md bg-[#FDEEE4]" />
            <div className="mt-2 h-1.5 w-10 rounded-full bg-[#E9E3D9]" />
            <div className="mt-1 h-1.5 w-7 rounded-full bg-[#F1ECE4]" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Two stacked analytics cards with a self-drawing sparkline. */
function AnalyticsVisual() {
  return (
    <div className="relative h-[200px] w-[400px] max-w-[92%] scale-95 sm:scale-100">
      <div className="absolute left-4 top-10 h-[130px] w-[220px] -rotate-3 rounded-xl border border-[#EFEAE2] bg-white/80 shadow-sm" />
      <div className="absolute right-4 top-3 w-[250px] rounded-xl border border-[#EFEAE2] bg-white p-3.5 shadow-lg">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-bold text-[#1F1C18]">Enquiries</p>
          <span className="rounded-full border border-[#EFEAE2] px-2 py-0.5 text-[9px] font-medium text-[#8A847A]">
            This month
          </span>
        </div>
        <svg viewBox="0 0 220 78" className="mt-2 w-full" aria-hidden>
          {[18, 42, 66].map((y) => (
            <line key={y} x1="4" x2="216" y1={y} y2={y} stroke="#F1ECE4" strokeWidth="1" />
          ))}
          <path
            data-spark
            d="M 6 62 C 30 58, 44 44, 66 46 S 108 58, 128 48 S 168 20, 192 18 S 210 14, 214 12"
            fill="none"
            stroke="#F76B3C"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="214" cy="12" r="3" fill="#F76B3C" stroke="#fff" strokeWidth="1.5" />
        </svg>
      </div>
      <div
        data-spark-chip
        className="absolute bottom-4 left-8 flex items-center gap-1.5 rounded-full border border-[#EFEAE2] bg-white px-3 py-1.5 shadow-md"
      >
        <span className="flex size-3.5 items-center justify-center rounded-full bg-emerald-100">
          <Check className="size-2 text-emerald-600" />
        </span>
        <span className="text-[10px] font-bold text-[#1F1C18]">+32% this month</span>
      </div>
    </div>
  );
}

/** Form → Ember → actions pipeline with marching dashes and pulse dots. */
function AutomationVisual() {
  const chip =
    "absolute flex items-center gap-1.5 rounded-lg border border-[#EFEAE2] bg-white px-2.5 py-1.5 text-[10px] font-semibold text-[#1F1C18] shadow-sm";
  return (
    <div className="relative h-[210px] w-[380px] max-w-full scale-90 sm:scale-100">
      <svg viewBox="0 0 380 210" className="absolute inset-0 h-full w-full" aria-hidden>
        <path
          id="flow-p0"
          data-flow-path
          d="M 128 105 H 166"
          fill="none"
          stroke="#E4DDD1"
          strokeWidth="2"
          strokeDasharray="5 6"
        />
        <path
          id="flow-p1"
          data-flow-path
          d="M 214 105 C 236 105, 232 42, 254 42"
          fill="none"
          stroke="#E4DDD1"
          strokeWidth="2"
          strokeDasharray="5 6"
        />
        <path
          id="flow-p2"
          data-flow-path
          d="M 214 105 H 254"
          fill="none"
          stroke="#E4DDD1"
          strokeWidth="2"
          strokeDasharray="5 6"
        />
        <path
          id="flow-p3"
          data-flow-path
          d="M 214 105 C 236 105, 232 168, 254 168"
          fill="none"
          stroke="#E4DDD1"
          strokeWidth="2"
          strokeDasharray="5 6"
        />
      </svg>

      {/* pulse dots travelling the paths */}
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          data-flow-dot={`#flow-p${i}`}
          className="absolute left-0 top-0 size-1.5 rounded-full bg-[#F76B3C]"
        />
      ))}

      <span className={chip} style={{ left: 8, top: 89 }}>
        <Zap className="size-3 text-[#F76B3C]" />
        Form submitted
      </span>

      <span
        className="absolute flex size-12 items-center justify-center rounded-xl bg-[#1F1C18] shadow-[0_14px_28px_-10px_rgba(31,26,20,0.5)]"
        style={{ left: 166, top: 81 }}
      >
        <BrandMark className="size-6" />
      </span>

      <span className={chip} style={{ left: 254, top: 26 }}>
        <Mail className="size-3 text-sky-500" />
        Email alert sent
      </span>
      <span className={chip} style={{ left: 254, top: 89 }}>
        <Users className="size-3 text-violet-500" />
        Contact added
      </span>
      <span className={chip} style={{ left: 254, top: 152 }}>
        <MessageCircle className="size-3 text-emerald-500" />
        Auto-reply delivered
      </span>
    </div>
  );
}

/** Contact rows sliding into a self-filling CRM. */
function CrmVisual() {
  const rows = [
    { initials: "AR", name: "Amelia Ross", tag: "New lead", tint: "bg-[#FDEEE4] text-[#E05A26]" },
    { initials: "DK", name: "Daniel Kim", tag: "Replied", tint: "bg-emerald-50 text-emerald-600" },
    { initials: "PO", name: "Priya Odell", tag: "Booked", tint: "bg-violet-50 text-violet-600" },
  ];
  return (
    <div className="relative w-[280px] max-w-[88%]">
      <div className="absolute -top-9 right-0 rounded-full border border-[#EFEAE2] bg-white px-2.5 py-1 text-[10px] font-bold text-[#1F1C18] shadow-sm">
        +24 this week
      </div>
      <div className="space-y-2">
        {rows.map((row) => (
          <div
            key={row.name}
            data-crm-row
            className="flex items-center gap-2.5 rounded-xl border border-[#EFEAE2] bg-white px-3 py-2.5 shadow-sm"
          >
            <span className="flex size-7 items-center justify-center rounded-full bg-gradient-to-br from-[#FFB183] to-[#F76B3C] text-[9px] font-bold text-white">
              {row.initials}
            </span>
            <div>
              <p className="text-[11px] font-bold text-[#1F1C18]">{row.name}</p>
              <p className="text-[9px] text-[#8A847A]">via contact form</p>
            </div>
            <span
              className={`ml-auto rounded-full px-2 py-0.5 text-[9px] font-bold ${row.tint}`}
            >
              {row.tag}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Custom domain pill + what's next chips. */
function DomainVisual() {
  return (
    <div className="w-[280px] max-w-[88%] space-y-3">
      <div className="flex items-center gap-2 rounded-xl border border-[#EFEAE2] bg-white px-3.5 py-3 shadow-md">
        <Lock className="size-3.5 text-[#8A847A]" />
        <span className="text-xs font-semibold text-[#1F1C18]">hearthbakery.com</span>
        <span className="ml-auto flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold text-emerald-600">
          <span data-live-dot className="size-1.5 rounded-full bg-emerald-500" />
          Live
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="flex items-center gap-1.5 rounded-full border border-dashed border-[#DED7CA] bg-white/60 px-3 py-1.5 text-[10px] font-semibold text-[#8A847A]">
          <Calendar className="size-3" /> Bookings
        </span>
        <span className="flex items-center gap-1.5 rounded-full border border-dashed border-[#DED7CA] bg-white/60 px-3 py-1.5 text-[10px] font-semibold text-[#8A847A]">
          <MessageCircle className="size-3" /> WhatsApp agent
        </span>
      </div>
    </div>
  );
}

// ── Section ─────────────────────────────────────────────────

export function FeatureBento() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const typedPrompt = "A cosy bakery in Leeds with weekend workshops…";
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        // Skip motion but land on the finished states
        const typed = document.querySelector("[data-builder-type]");
        if (typed) typed.textContent = typedPrompt;
        gsap.set("[data-flow-dot], [data-builder-caret]", { autoAlpha: 0 });
        return;
      }

      // Hide pieces that pop in later so they never flash before their trigger
      gsap.set("[data-builder-block]", { y: 18, autoAlpha: 0, scale: 0.95 });
      gsap.set("[data-spark-chip]", { y: 10, autoAlpha: 0, scale: 0.9 });

      // Builder: caret blink + typed prompt + blocks popping in
      gsap.to("[data-builder-caret]", {
        opacity: 0,
        repeat: -1,
        yoyo: true,
        duration: 0.45,
        ease: "steps(1)",
      });
      gsap
        .timeline({
          scrollTrigger: { trigger: "[data-builder]", start: "top 80%", once: true },
        })
        .to("[data-builder-type]", {
          text: typedPrompt,
          duration: 2,
          ease: "none",
        })
        .to("[data-builder-block]", {
          y: 0,
          autoAlpha: 1,
          scale: 1,
          duration: 0.55,
          stagger: 0.12,
          ease: "back.out(1.6)",
        });

      // Analytics sparkline draw + chip pop
      gsap
        .timeline({
          scrollTrigger: { trigger: "[data-spark]", start: "top 85%", once: true },
        })
        .fromTo(
          "[data-spark]",
          { drawSVG: "0%" },
          { drawSVG: "100%", duration: 1.4, ease: "power2.inOut" }
        )
        .to(
          "[data-spark-chip]",
          { y: 0, autoAlpha: 1, scale: 1, duration: 0.5, ease: "back.out(2)" },
          "-=0.4"
        );

      // Automations: marching dashes + dots along each connector
      gsap.to("[data-flow-path]", {
        strokeDashoffset: -22,
        duration: 1.1,
        ease: "none",
        repeat: -1,
      });
      gsap.utils.toArray<HTMLElement>("[data-flow-dot]").forEach((dot, i) => {
        gsap.to(dot, {
          motionPath: {
            path: dot.dataset.flowDot!,
            align: dot.dataset.flowDot!,
            alignOrigin: [0.5, 0.5],
          },
          duration: 1.5,
          repeat: -1,
          repeatDelay: 0.6,
          ease: "power1.inOut",
          delay: i * 0.4,
        });
      });

      // CRM rows slide in
      gsap.from("[data-crm-row]", {
        x: 42,
        autoAlpha: 0,
        duration: 0.7,
        stagger: 0.16,
        ease: "power3.out",
        scrollTrigger: { trigger: "[data-crm-row]", start: "top 88%", once: true },
      });

      // Live dot pulse
      gsap.to("[data-live-dot]", {
        scale: 1.7,
        opacity: 0.5,
        duration: 0.9,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    },
    { scope: root }
  );

  return (
    <section id="features" ref={root} className="mx-auto max-w-6xl px-6 py-28">
      <div className="mx-auto max-w-2xl text-center">
        <p data-reveal className="text-xs font-bold uppercase tracking-[0.2em] text-[#E05A26]">
          Features
        </p>
        <h2
          data-reveal
          className="mt-3 text-3xl font-extrabold tracking-tight text-[#1F1C18] md:text-5xl"
        >
          Everything you need to run online
        </h2>
        <p data-reveal className="mt-4 text-lg leading-relaxed text-[#6F6A62]">
          Website, enquiries, contacts and follow-ups — designed as one system,
          not six subscriptions.
        </p>
      </div>

      <div className="mt-14 grid gap-5 md:grid-cols-2">
        <BentoCard
          title="AI builds your website"
          desc="Describe your business once. Ember writes the copy, designs the sections and ships a site you can edit by clicking."
        >
          <BuilderVisual />
        </BentoCard>
        <BentoCard
          title="See what's working"
          desc="Visitors, enquiries and conversions in one live view — no analytics degree required."
        >
          <AnalyticsVisual />
        </BentoCard>
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-3">
        <BentoCard
          title="Automations that just run"
          desc="Every form submission triggers alerts, auto-replies and CRM updates the moment it lands."
        >
          <AutomationVisual />
        </BentoCard>
        <BentoCard
          title="A CRM that fills itself"
          desc="Every enquiry becomes a contact with history attached. Your list grows while you sleep."
        >
          <CrmVisual />
        </BentoCard>
        <BentoCard
          title="Your name on the door"
          desc="Launch free on an Ember address, connect your own domain when you're ready."
          soon
        >
          <DomainVisual />
        </BentoCard>
      </div>
    </section>
  );
}
