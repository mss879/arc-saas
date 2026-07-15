"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ArrowRight, Play, Sparkles, Star } from "lucide-react";
import { BrandMark } from "./brand-mark";
import { WebglGradient } from "./webgl-gradient";
import { DashboardPreview } from "./dashboard-preview";
import { FeatureBento } from "./feature-bento";
import { PricingSection, StepsSection } from "./steps-pricing";
import { Preloader } from "./preloader";

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, useGSAP);

// Expose for debugging/tooling (GSDevTools-style); harmless in production.
if (typeof window !== "undefined") {
  const w = window as unknown as { gsap: typeof gsap; ScrollTrigger: typeof ScrollTrigger };
  w.gsap = gsap;
  w.ScrollTrigger = ScrollTrigger;
}

// ── Nav ─────────────────────────────────────────────────────

function Nav() {
  return (
    <header
      data-nav
      className="fixed inset-x-0 top-0 z-50 border-b border-[#EFEAE2]/70 bg-[#FAF8F5]/80 backdrop-blur-xl"
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2">
          <BrandMark />
          <span className="text-lg font-extrabold lowercase tracking-tight text-[#1F1C18]">
            ember
          </span>
        </Link>
        <nav className="hidden items-center gap-9 text-sm font-medium text-[#6F6A62] md:flex">
          <a href="#features" className="transition-colors hover:text-[#1F1C18]">
            Features
          </a>
          <a href="#how" className="transition-colors hover:text-[#1F1C18]">
            How it works
          </a>
          <a href="#pricing" className="transition-colors hover:text-[#1F1C18]">
            Pricing
          </a>
        </nav>
        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="text-sm font-semibold text-[#6F6A62] transition-colors hover:text-[#1F1C18]"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            data-magnetic
            className="group inline-flex items-center gap-1.5 rounded-full bg-[linear-gradient(180deg,#FF8B55,#F5672F)] px-5 py-2.5 text-sm font-bold text-white shadow-[0_12px_24px_-10px_rgba(245,103,47,0.6)] transition-transform duration-300 hover:scale-[1.05] active:scale-[0.97]"
          >
            Sign up
            <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}

// ── Hero ────────────────────────────────────────────────────

const AVATARS = [
  { initials: "JM", tint: "from-[#FFB183] to-[#F76B3C]" },
  { initials: "SK", tint: "from-amber-300 to-orange-400" },
  { initials: "RD", tint: "from-rose-300 to-[#F5672F]" },
  { initials: "AP", tint: "from-orange-200 to-amber-500" },
];

function Hero() {
  return (
    <section data-hero className="relative overflow-hidden pt-16">
      {/* Hairline grid, fading toward the mockup */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, rgba(31,26,20,0.035) 0 1px, transparent 1px 96px), repeating-linear-gradient(0deg, rgba(31,26,20,0.022) 0 1px, transparent 1px 96px)",
          maskImage: "linear-gradient(to bottom, black 0%, black 42%, transparent 72%)",
        }}
      />
      {/* Soft warm glow behind the headline */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-[480px]"
        style={{
          background:
            "radial-gradient(50% 65% at 50% 20%, rgba(247,107,60,0.07), transparent 75%)",
        }}
      />

      <div className="relative mx-auto w-full max-w-6xl px-6 pt-16 text-center md:pt-24">
        <div
          data-hero-badge
          className="mx-auto flex w-fit items-center gap-2 rounded-full border border-[#EFEAE2] bg-white px-4 py-1.5 shadow-sm"
        >
          <span className="flex size-4.5 items-center justify-center rounded-full bg-[#FDEEE4]">
            <Sparkles className="size-2.5 text-[#E05A26]" />
          </span>
          <span className="text-xs font-semibold text-[#3D3933]">
            Now in early access — free to start
          </span>
        </div>

        <h1
          data-hero-title
          className="mx-auto mt-7 max-w-4xl text-5xl font-extrabold leading-[1.06] tracking-tight text-[#1F1C18] md:text-7xl"
        >
          Your business online, running itself
        </h1>
        <svg
          data-swoosh
          viewBox="0 0 220 14"
          fill="none"
          aria-hidden
          className="mx-auto mt-1 h-3.5 w-[190px] md:w-[250px]"
        >
          <path
            d="M4 10 C 60 2, 150 2, 216 8"
            stroke="#F76B3C"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>

        <p
          data-hero-sub
          className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-[#6F6A62] md:text-lg"
        >
          Ember designs your website with AI, then handles what comes next —
          enquiries answered, contacts captured, follow-ups sent. One dashboard,
          one flat price.
        </p>

        <div data-hero-cta className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/signup"
            data-magnetic
            className="group inline-flex items-center gap-2 rounded-full bg-[linear-gradient(180deg,#FF8B55,#F5672F)] px-8 py-4 text-sm font-bold text-white shadow-[0_18px_36px_-12px_rgba(245,103,47,0.65)] transition-transform duration-300 hover:scale-[1.04] active:scale-[0.98]"
          >
            Build my website
            <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
          <a
            href="#how"
            data-magnetic
            className="inline-flex items-center gap-2 rounded-full border border-[#E7E1D7] bg-white px-7 py-4 text-sm font-bold text-[#1F1C18] shadow-sm transition-all duration-300 hover:border-[#DAD2C5] hover:shadow-md"
          >
            <span className="flex size-5 items-center justify-center rounded-full bg-[#FDEEE4]">
              <Play className="ml-px size-2.5 fill-[#E05A26] text-[#E05A26]" />
            </span>
            See how it works
          </a>
        </div>

        <div data-hero-social className="mt-9 flex items-center justify-center gap-3">
          <div className="flex -space-x-2.5">
            {AVATARS.map((avatar) => (
              <span
                key={avatar.initials}
                className={`flex size-8 items-center justify-center rounded-full bg-gradient-to-br ${avatar.tint} text-[10px] font-bold text-white ring-2 ring-[#FAF8F5]`}
              >
                {avatar.initials}
              </span>
            ))}
          </div>
          <p className="flex items-center gap-1.5 text-sm font-medium text-[#6F6A62]">
            Loved by early founders
            <span className="flex items-center gap-0.5 font-bold text-[#1F1C18]">
              <Star className="size-3.5 fill-amber-400 text-amber-400" /> 4.9
            </span>
          </p>
        </div>
      </div>

      {/* Dashboard mockup over the warm WebGL wash */}
      <div className="relative mt-14 pb-10 md:mt-16">
        <WebglGradient className="absolute inset-x-0 bottom-0 h-[115%] w-full" />
        <div data-dash-par className="relative mx-auto w-full max-w-5xl px-6">
          <div data-dash-wrap>
            <DashboardPreview />
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Trusted-by marquee ──────────────────────────────────────

const BRANDS = [
  <span key="northwind" className="text-xl font-extrabold lowercase tracking-tight">
    northwind<span className="text-[#F76B3C]">.</span>
  </span>,
  <span key="hearth" className="font-serif text-xl font-semibold italic tracking-tight">
    Hearth &amp; Co
  </span>,
  <span key="atlas" className="text-lg font-black uppercase tracking-[0.22em]">
    Atlasfit
  </span>,
  <span key="bloomtail" className="text-xl font-bold lowercase tracking-tight">
    bloomtail
  </span>,
  <span key="fernway" className="font-serif text-xl font-medium tracking-wide">
    FERNWAY
  </span>,
  <span key="studio9" className="text-xl font-extrabold tracking-tight">
    studio<span className="font-light">/nine</span>
  </span>,
  <span key="marlow" className="font-serif text-xl font-semibold tracking-tight">
    Marlow&amp;Vale
  </span>,
  <span key="kobalt" className="text-lg font-black uppercase tracking-[0.14em]">
    Kobalt
  </span>,
];

function Marquee() {
  return (
    <section className="border-y border-[#EFEAE2] bg-white/60 py-10">
      <p className="text-center text-[11px] font-bold uppercase tracking-[0.24em] text-[#B0A99D]">
        Trusted by owners who&apos;d rather be running their business
      </p>
      <div
        className="mt-7 overflow-hidden"
        style={{
          maskImage:
            "linear-gradient(to right, transparent, black 12%, black 88%, transparent)",
        }}
      >
        <div data-marquee-track className="flex w-max items-center gap-16 pr-16">
          {[...BRANDS, ...BRANDS].map((brand, i) => (
            <span
              key={i}
              className="text-[#A8A199] transition-colors duration-300 hover:text-[#1F1C18]"
            >
              {brand}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Final CTA ───────────────────────────────────────────────

function FinalCta() {
  return (
    <section className="mx-auto max-w-6xl px-6 pb-28">
      <div
        data-reveal
        className="relative overflow-hidden rounded-[2.5rem] bg-[#1D1A16] px-8 py-20 text-center shadow-[0_50px_100px_-40px_rgba(29,26,22,0.8)] md:py-24"
      >
        <div
          data-glow
          aria-hidden
          className="absolute -left-24 -top-24 size-[420px] rounded-full bg-[#F76B3C]/25 blur-[110px]"
        />
        <div
          data-glow
          aria-hidden
          className="absolute -bottom-32 -right-16 size-[380px] rounded-full bg-amber-500/20 blur-[110px]"
        />
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 96px)",
          }}
        />
        <div className="relative">
          <h2 className="mx-auto max-w-2xl text-3xl font-extrabold tracking-tight text-white md:text-6xl">
            Your website could be live{" "}
            <span className="text-[#FF9A6B]">tonight.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-md text-white/60 md:text-lg">
            Join early access and let Ember do the heavy lifting — free while we
            build together.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/signup"
              data-magnetic
              className="group inline-flex items-center gap-2 rounded-full bg-[linear-gradient(180deg,#FF8B55,#F5672F)] px-8 py-4 text-sm font-bold text-white shadow-[0_18px_40px_-12px_rgba(245,103,47,0.7)] transition-transform duration-300 hover:scale-[1.04] active:scale-[0.98]"
            >
              Start free
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-7 py-4 text-sm font-bold text-white transition-colors duration-300 hover:bg-white/10"
            >
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Footer ──────────────────────────────────────────────────

function Footer() {
  return (
    <footer className="border-t border-[#EFEAE2] bg-white/50">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <BrandMark />
            <span className="text-lg font-extrabold lowercase tracking-tight text-[#1F1C18]">
              ember
            </span>
          </div>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#6F6A62]">
            The AI platform that builds your website, answers your enquiries and
            grows your customer list — while you run the business.
          </p>
        </div>
        <div>
          <p className="text-sm font-bold text-[#1F1C18]">Product</p>
          <ul className="mt-4 space-y-3 text-sm text-[#6F6A62]">
            <li>
              <a href="#features" className="transition-colors hover:text-[#1F1C18]">
                Features
              </a>
            </li>
            <li>
              <a href="#how" className="transition-colors hover:text-[#1F1C18]">
                How it works
              </a>
            </li>
            <li>
              <a href="#pricing" className="transition-colors hover:text-[#1F1C18]">
                Pricing
              </a>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-bold text-[#1F1C18]">Account</p>
          <ul className="mt-4 space-y-3 text-sm text-[#6F6A62]">
            <li>
              <Link href="/login" className="transition-colors hover:text-[#1F1C18]">
                Sign in
              </Link>
            </li>
            <li>
              <Link href="/signup" className="transition-colors hover:text-[#1F1C18]">
                Sign up
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-[#EFEAE2]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-6 text-xs text-[#B0A99D] sm:flex-row">
          <span>© {new Date().getFullYear()} Ember — your business, automated.</span>
          <span>Built with Ember, naturally.</span>
        </div>
      </div>
    </footer>
  );
}

// ── Page ────────────────────────────────────────────────────

export function LandingPage() {
  const root = useRef<HTMLDivElement>(null);
  const introTl = useRef<gsap.core.Timeline | null>(null);
  const introReady = useRef(false);

  // The preloader calls this just before it wipes away; the hero intro plays
  // underneath the wipe so the reveal feels continuous.
  const handleReveal = () => {
    introReady.current = true;
    introTl.current?.play();
  };

  useGSAP(
    (_, contextSafe) => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // Nav: hide on scroll down, return on scroll up
      if (!reduced) {
        ScrollTrigger.create({
          start: "top top",
          onUpdate: (self) => {
            const hide = self.direction === 1 && self.scroll() > 120;
            gsap.to("[data-nav]", {
              yPercent: hide ? -110 : 0,
              duration: 0.35,
              ease: "power2.out",
              overwrite: "auto",
            });
          },
        });
      }

      if (reduced) return;

      // Initial states (set synchronously so nothing flashes before the intro)
      gsap.set("[data-nav]", { y: -24, autoAlpha: 0 });
      gsap.set("[data-hero-badge], [data-hero-sub], [data-hero-cta], [data-hero-social]", {
        y: 26,
        autoAlpha: 0,
      });
      gsap.set("[data-hero-title]", { autoAlpha: 0 });
      gsap.set("[data-swoosh] path", { drawSVG: "0%" });
      gsap.set("[data-dash-wrap]", {
        y: 90,
        autoAlpha: 0,
        rotateX: 10,
        transformPerspective: 1200,
        transformOrigin: "center top",
      });

      // Hero intro — waits for fonts so SplitText measures real glyphs,
      // and for the preloader before playing
      document.fonts.ready.then(
        contextSafe!(() => {
          const split = new SplitText("[data-hero-title]", {
            type: "lines,words",
            mask: "lines",
          });
          gsap.set("[data-hero-title]", { autoAlpha: 1 });

          const tl = gsap
            .timeline({ paused: true, defaults: { ease: "power3.out" } })
            .to("[data-nav]", { y: 0, autoAlpha: 1, duration: 0.7 })
            .to("[data-hero-badge]", { y: 0, autoAlpha: 1, duration: 0.6 }, "-=0.35")
            .from(
              split.words,
              { yPercent: 120, duration: 0.9, stagger: 0.05, ease: "power4.out" },
              "-=0.3"
            )
            .to(
              "[data-swoosh] path",
              { drawSVG: "100%", duration: 0.6, ease: "power2.inOut" },
              "-=0.35"
            )
            .to(
              "[data-hero-sub], [data-hero-cta], [data-hero-social]",
              { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.12 },
              "-=0.6"
            )
            .to(
              "[data-dash-wrap]",
              { y: 0, autoAlpha: 1, rotateX: 0, duration: 1.2, ease: "power3.out" },
              "-=0.55"
            );

          introTl.current = tl;
          if (introReady.current) tl.play();
          ScrollTrigger.refresh();
        })
      );

      // Gentle parallax on the mockup as the hero scrolls away
      gsap.to("[data-dash-par]", {
        y: -44,
        ease: "none",
        scrollTrigger: {
          trigger: "[data-hero]",
          start: "center center",
          end: "bottom top",
          scrub: 0.6,
        },
      });

      // Scroll reveals for everything tagged data-reveal
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 44,
          autoAlpha: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 86%", once: true },
        });
      });

      // Logo marquee — endless drift, pauses on hover
      const track = root.current?.querySelector<HTMLElement>("[data-marquee-track]");
      if (track) {
        const drift = gsap.to(track, { xPercent: -50, ease: "none", duration: 30, repeat: -1 });
        track.addEventListener("mouseenter", () => drift.timeScale(0.25));
        track.addEventListener("mouseleave", () => drift.timeScale(1));
      }

      // Magnetic pull on primary buttons
      gsap.utils.toArray<HTMLElement>("[data-magnetic]").forEach((btn) => {
        const xTo = gsap.quickTo(btn, "x", { duration: 0.4, ease: "power3" });
        const yTo = gsap.quickTo(btn, "y", { duration: 0.4, ease: "power3" });
        btn.addEventListener("mousemove", (e) => {
          const rect = btn.getBoundingClientRect();
          xTo((e.clientX - rect.left - rect.width / 2) * 0.18);
          yTo((e.clientY - rect.top - rect.height / 2) * 0.3);
        });
        btn.addEventListener("mouseleave", () => {
          xTo(0);
          yTo(0);
        });
      });

      // Final CTA glows drift slowly
      gsap.utils.toArray<HTMLElement>("[data-glow]").forEach((glow, i) => {
        gsap.to(glow, {
          x: i % 2 ? -50 : 60,
          y: i % 2 ? -40 : 50,
          duration: 7 + i * 2,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });
    },
    { scope: root }
  );

  return (
    <div
      ref={root}
      className="min-h-screen overflow-x-clip bg-[#FAF8F5] text-[#1F1C18] selection:bg-[#F76B3C]/20"
    >
      <Preloader onReveal={handleReveal} />
      <Nav />
      <Hero />
      <Marquee />
      <FeatureBento />
      <StepsSection />
      <PricingSection />
      <FinalCta />
      <Footer />
    </div>
  );
}
