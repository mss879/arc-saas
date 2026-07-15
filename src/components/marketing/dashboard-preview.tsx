"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { Bell, Globe, Inbox, Settings, Users, Zap } from "lucide-react";
import { BrandMark } from "./brand-mark";

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, MorphSVGPlugin);

const TABS = ["Home", "Website", "Forms", "Contacts", "Automations"];

const STATS = [
  { label: "Visitors", value: 12480, delta: "+18.2%", icon: Globe },
  { label: "Enquiries", value: 384, delta: "+12.5%", icon: Inbox },
  { label: "Contacts", value: 1192, delta: "+9.4%", icon: Users },
  { label: "Automations run", value: 3408, delta: "+24.1%", icon: Zap },
];

const ENQUIRIES = [
  {
    name: "Amelia Ross",
    tag: "Wedding enquiry",
    time: "2m ago",
    msg: "Hi! We're looking for a photographer for June 14th — are you still available?",
  },
  {
    name: "Daniel Kim",
    tag: "Quote request",
    time: "1h ago",
    msg: "Could you send over a quote for a two-day brand shoot next month?",
  },
];

// Chart geometry — the "live" loop morphs between these two datasets.
const LINE_MAIN =
  "M 20 176 C 50 168, 70 150, 95 150 S 145 168, 170 166 S 220 128, 245 120 S 295 136, 320 132 S 370 90, 395 86 S 445 102, 470 98 S 520 58, 545 56";
const LINE_ALT =
  "M 20 172 C 50 166, 70 158, 95 150 S 145 152, 170 146 S 220 128, 245 114 S 295 120, 320 110 S 370 98, 395 94 S 445 78, 470 84 S 520 52, 545 44";
const AREA_MAIN = `${LINE_MAIN} L 545 210 L 20 210 Z`;
const AREA_ALT = `${LINE_ALT} L 545 210 L 20 210 Z`;
const LINE_VISITORS =
  "M 20 150 C 60 146, 90 156, 120 150 S 200 128, 240 132 S 320 108, 360 112 S 460 84, 520 88 S 580 74, 600 72";

/**
 * The product mockup that anchors the hero — a miniature Ember dashboard that
 * plays a continuous "someone is using it" loop: a notification lands, a new
 * enquiry slides in, the chart refreshes and a cursor replies to it.
 */
export function DashboardPreview() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const counters = gsap.utils.toArray<HTMLElement>("[data-count]");
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        // Skip motion but land on the real values
        counters.forEach((el) => {
          el.textContent = Number(el.dataset.count || 0).toLocaleString("en-US");
        });
        return;
      }

      const rootEl = root.current!;
      const q = gsap.utils.selector(rootEl);

      // Hide pieces that pop in later so they never flash before their trigger
      gsap.set("[data-chart-tip]", { y: 8, autoAlpha: 0, scale: 0.9 });

      // Stat counters tick up when the mockup scrolls into view
      counters.forEach((el) => {
        const target = Number(el.dataset.count || 0);
        const state = { v: 0 };
        gsap.to(state, {
          v: target,
          duration: 1.8,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
          onUpdate: () => {
            el.textContent = Math.round(state.v).toLocaleString("en-US");
          },
        });
      });

      // Chart lines draw themselves, then the area + tooltip fade in
      const chart = gsap.timeline({
        scrollTrigger: { trigger: "[data-chart]", start: "top 90%", once: true },
      });
      chart
        .fromTo(
          "[data-chart-line]",
          { drawSVG: "0%" },
          { drawSVG: "100%", duration: 1.6, ease: "power2.inOut", stagger: 0.2 }
        )
        .from("[data-chart-area]", { opacity: 0, duration: 0.8 }, "-=0.9")
        .to(
          "[data-chart-tip]",
          { y: 0, autoAlpha: 1, scale: 1, duration: 0.5, ease: "back.out(2)" },
          "-=0.4"
        );

      // Soft pulse on the live data point
      gsap.to("[data-chart-dot]", {
        scale: 1.5,
        opacity: 0.4,
        duration: 1.1,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        transformOrigin: "center",
      });

      // ── The "someone is using it" loop ──────────────────────
      const badge = q("[data-enq-badge]")[0];
      const tipText = q("[data-tip-text]")[0];
      const tipMonth = q("[data-tip-month]")[0];
      const cursor = q("[data-cursor]")[0];
      const newCard = q("[data-new-enquiry]")[0];

      const bump = (el: HTMLElement | undefined) => {
        if (!el) return;
        const next = Number((el.textContent || "0").replace(/,/g, "")) + 1;
        el.textContent = next.toLocaleString("en-US");
        gsap.fromTo(el, { color: "#E05A26" }, { color: "#1F1C18", duration: 0.9 });
      };

      // Center of an element in the mockup's local coordinate space
      const pos = (el: Element) => {
        const rb = rootEl.getBoundingClientRect();
        const eb = el.getBoundingClientRect();
        return {
          x: eb.left - rb.left + eb.width / 2,
          y: eb.top - rb.top + eb.height / 2,
        };
      };

      const loop = gsap.timeline({
        paused: true,
        repeat: -1,
        repeatDelay: 1.8,
        repeatRefresh: true, // re-resolve function-based positions each cycle
        defaults: { ease: "power2.inOut" },
      });

      loop
        // 1 — a notification lands
        .fromTo(
          "[data-bell-dot]",
          { scale: 0, autoAlpha: 0 },
          { scale: 1, autoAlpha: 1, duration: 0.3, ease: "back.out(2.5)" }
        )
        .to("[data-bell]", {
          rotate: -13,
          duration: 0.09,
          repeat: 5,
          yoyo: true,
          ease: "power1.inOut",
        }, "<")
        .set("[data-bell]", { rotate: 0 })
        // 2 — a new enquiry slides into the list
        .to(newCard, {
          height: "auto",
          marginBottom: 0,
          autoAlpha: 1,
          duration: 0.6,
          ease: "power3.out",
        }, "+=0.25")
        .call(() => {
          if (badge) badge.textContent = "3 new";
        })
        .fromTo(badge, { scale: 1 }, { scale: 1.3, duration: 0.16, yoyo: true, repeat: 1 })
        .call(() => {
          bump(counters[1]); // Enquiries
          bump(counters[2]); // Contacts
        })
        // 3 — chart refreshes with the new data
        .to("[data-chart-line-main]", { morphSVG: LINE_ALT, duration: 1 }, "+=0.2")
        .to("[data-chart-area]", { morphSVG: AREA_ALT, duration: 1 }, "<")
        .to("[data-chart-dot], [data-chart-dot-core]", {
          attr: { cx: 470, cy: 84 },
          duration: 1,
        }, "<")
        .to("[data-chart-tip]", { left: "63%", top: "13%", duration: 1 }, "<")
        .call(() => {
          if (tipText) tipText.textContent = "412 enquiries";
          if (tipMonth) tipMonth.textContent = "· Jul";
        })
        // 4 — the cursor comes over and replies
        .call(() => {
          const chartEl = q("[data-chart]")[0];
          if (chartEl) {
            const start = pos(chartEl);
            gsap.set(cursor, { x: start.x + 70, y: start.y + 40 });
          }
        })
        .to(cursor, { autoAlpha: 1, duration: 0.25 })
        .to(cursor, {
          x: () => {
            const el = q("[data-reply-target]")[0];
            return el ? pos(el).x : 0;
          },
          y: () => {
            const el = q("[data-reply-target]")[0];
            return el ? pos(el).y : 0;
          },
          duration: 0.9,
        })
        .to("[data-reply-target]", {
          scale: 0.88,
          duration: 0.12,
          yoyo: true,
          repeat: 1,
          transformOrigin: "center",
        })
        .fromTo(
          "[data-new-auto]",
          { autoAlpha: 0, scale: 0.8 },
          { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }
        )
        .to(cursor, { autoAlpha: 0, duration: 0.3 }, "+=0.9")
        // 5 — settle back so the next cycle starts clean
        .to(newCard, {
          height: 0,
          marginBottom: -10,
          autoAlpha: 0,
          duration: 0.55,
          ease: "power3.in",
        }, "+=0.8")
        .call(() => {
          if (badge) badge.textContent = "2 new";
          if (tipText) tipText.textContent = "384 enquiries";
          if (tipMonth) tipMonth.textContent = "· Jun";
        })
        .set("[data-new-auto]", { autoAlpha: 0 })
        .to("[data-chart-line-main]", { morphSVG: LINE_MAIN, duration: 0.9 }, "<")
        .to("[data-chart-area]", { morphSVG: AREA_MAIN, duration: 0.9 }, "<")
        .to("[data-chart-dot], [data-chart-dot-core]", {
          attr: { cx: 395, cy: 86 },
          duration: 0.9,
        }, "<")
        .to("[data-chart-tip]", { left: "56%", top: "16%", duration: 0.9 }, "<")
        .to("[data-bell-dot]", { scale: 0, autoAlpha: 0, duration: 0.3 }, "<");

      // Start looping once the intro chart draw has finished; pause offscreen
      let armed = false;
      chart.eventCallback("onComplete", () => {
        armed = true;
        loop.play();
      });
      ScrollTrigger.create({
        trigger: rootEl,
        start: "top bottom",
        end: "bottom top",
        onLeave: () => loop.pause(),
        onLeaveBack: () => loop.pause(),
        onEnter: () => armed && loop.play(),
        onEnterBack: () => armed && loop.play(),
      });
    },
    { scope: root }
  );

  return (
    <div
      ref={root}
      className="relative overflow-hidden rounded-[1.5rem] border border-[#EFEAE2] bg-white shadow-[0_50px_100px_-40px_rgba(31,26,20,0.35)] ring-1 ring-black/[0.03]"
    >
      {/* Fake cursor for the live-use loop */}
      <div
        data-cursor
        className="pointer-events-none absolute left-0 top-0 z-20 opacity-0"
        aria-hidden
      >
        <svg width="18" height="18" viewBox="0 0 24 24">
          <path
            d="M4 2 L20 12 L12.5 13.5 L9 21 Z"
            fill="#1F1C18"
            stroke="#fff"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* App chrome */}
      <div className="flex items-center justify-between border-b border-[#F1ECE4] px-5 py-3">
        <div className="flex items-center gap-2">
          <BrandMark className="size-5" />
          <span className="text-sm font-extrabold lowercase tracking-tight text-[#1F1C18]">
            ember
          </span>
        </div>
        <nav className="hidden items-center gap-1 md:flex">
          {TABS.map((tab, i) => (
            <span
              key={tab}
              className={
                i === 0
                  ? "rounded-full bg-[#FDEEE4] px-3.5 py-1.5 text-xs font-semibold text-[#E05A26]"
                  : "px-3.5 py-1.5 text-xs font-medium text-[#8A847A]"
              }
            >
              {tab}
            </span>
          ))}
        </nav>
        <div className="flex items-center gap-2.5 text-[#8A847A]">
          <span className="relative inline-flex">
            <Bell data-bell className="size-4" />
            <span
              data-bell-dot
              className="absolute -right-0.5 -top-0.5 size-2 rounded-full border border-white bg-[#F76B3C] opacity-0"
            />
          </span>
          <Settings className="size-4" />
          <span className="ml-1 flex size-7 items-center justify-center rounded-full bg-gradient-to-br from-[#FFB183] to-[#F76B3C] text-[10px] font-bold text-white">
            SA
          </span>
        </div>
      </div>

      <div className="p-5 md:p-6">
        {/* Heading row */}
        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="text-sm font-bold text-[#1F1C18]">Your dashboard</p>
            <p className="mt-0.5 text-xs text-[#8A847A]">
              Everything your business did while you weren&apos;t looking
            </p>
          </div>
          <div className="hidden items-center gap-1 rounded-full border border-[#EFEAE2] bg-[#FAF8F5] p-1 text-[11px] font-medium text-[#8A847A] sm:flex">
            <span className="px-2.5 py-1">Today</span>
            <span className="px-2.5 py-1">This week</span>
            <span className="rounded-full bg-white px-2.5 py-1 font-semibold text-[#1F1C18] shadow-sm">
              This month
            </span>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-[#F1ECE4] bg-[#FDFCFA] p-3.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-[#8A847A]">{stat.label}</span>
                <span className="flex size-6 items-center justify-center rounded-md bg-white text-[#B0A99D] shadow-sm ring-1 ring-black/[0.04]">
                  <stat.icon className="size-3" />
                </span>
              </div>
              <p
                data-count={stat.value}
                className="mt-2 text-xl font-bold tracking-tight text-[#1F1C18] tabular-nums md:text-2xl"
              >
                0
              </p>
              <p className="mt-1.5 text-[10px] text-[#8A847A]">
                <span className="font-semibold text-emerald-600">{stat.delta}</span> vs last
                period
              </p>
            </div>
          ))}
        </div>

        {/* Chart + enquiries */}
        <div className="mt-3 grid gap-3 lg:grid-cols-[1.6fr_1fr]">
          {/* Enquiries overview chart */}
          <div data-chart className="rounded-xl border border-[#F1ECE4] bg-[#FDFCFA] p-4">
            <div className="mb-2 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-[#1F1C18]">Enquiries overview</p>
                <p className="mt-0.5 text-[10px] text-[#8A847A]">
                  Visitors and enquiries over time
                </p>
              </div>
              <span className="rounded-full border border-[#EFEAE2] bg-white px-2.5 py-1 text-[10px] font-medium text-[#8A847A]">
                Last 6 months
              </span>
            </div>

            <div className="relative">
              <svg viewBox="0 0 620 240" className="w-full" aria-hidden>
                <defs>
                  <linearGradient id="arc-area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F76B3C" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#F76B3C" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* gridlines */}
                {[56, 108, 160, 210].map((y) => (
                  <line
                    key={y}
                    x1="20"
                    x2="600"
                    y1={y}
                    y2={y}
                    stroke="#EEE8DF"
                    strokeWidth="1"
                  />
                ))}

                {/* area fill under the enquiries line */}
                <path data-chart-area d={AREA_MAIN} fill="url(#arc-area)" />

                {/* visitors — muted dashed */}
                <path
                  data-chart-line
                  d={LINE_VISITORS}
                  fill="none"
                  stroke="#D9D2C6"
                  strokeWidth="2"
                  strokeDasharray="5 6"
                  strokeLinecap="round"
                />

                {/* enquiries — brand coral */}
                <path
                  data-chart-line
                  data-chart-line-main
                  d={LINE_MAIN}
                  fill="none"
                  stroke="#F76B3C"
                  strokeWidth="3"
                  strokeLinecap="round"
                />

                {/* live data point */}
                <circle data-chart-dot cx="395" cy="86" r="7" fill="#F76B3C" opacity="0.25" />
                <circle
                  data-chart-dot-core
                  cx="395"
                  cy="86"
                  r="3.5"
                  fill="#F76B3C"
                  stroke="#fff"
                  strokeWidth="2"
                />

                {/* month labels */}
                {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"].map((m, i) => (
                  <text
                    key={m}
                    x={20 + i * 87.5}
                    y="232"
                    fontSize="11"
                    fill="#B0A99D"
                    textAnchor="middle"
                  >
                    {m}
                  </text>
                ))}
              </svg>

              {/* floating tooltip */}
              <div
                data-chart-tip
                className="absolute left-[56%] top-[16%] flex items-center gap-1.5 rounded-lg border border-[#EFEAE2] bg-white px-2.5 py-1.5 shadow-lg"
              >
                <span className="size-1.5 rounded-full bg-[#F76B3C]" />
                <span data-tip-text className="text-[10px] font-bold text-[#1F1C18]">
                  384 enquiries
                </span>
                <span data-tip-month className="text-[10px] text-[#8A847A]">
                  · Jun
                </span>
              </div>
            </div>
          </div>

          {/* Recent enquiries — a fixed-size window that clips its list, so the
              live-use loop never changes the mockup's outer dimensions */}
          <div className="relative">
            <div className="flex flex-col rounded-xl border border-[#F1ECE4] bg-[#FDFCFA] p-4 lg:absolute lg:inset-0">
              <div className="mb-3 flex shrink-0 items-center justify-between">
                <p className="text-xs font-bold text-[#1F1C18]">Recent enquiries</p>
                <span
                  data-enq-badge
                  className="inline-block rounded-full bg-[#FDEEE4] px-2 py-0.5 text-[10px] font-bold text-[#E05A26]"
                >
                  2 new
                </span>
              </div>
              <div
                className="h-[236px] overflow-hidden lg:h-auto lg:min-h-0 lg:flex-1"
                style={{
                  maskImage: "linear-gradient(to bottom, black 86%, transparent 100%)",
                  WebkitMaskImage:
                    "linear-gradient(to bottom, black 86%, transparent 100%)",
                }}
              >
                <div className="flex flex-col gap-2.5">
              {/* The enquiry that "arrives" during the live-use loop */}
              <div data-new-enquiry className="-mb-2.5 h-0 overflow-hidden opacity-0">
                <div className="rounded-lg border border-[#F8CBB2] bg-[#FFF9F4] p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-bold text-[#1F1C18]">Maya Chen</p>
                    <span className="text-[9px] text-[#B0A99D]">just now</span>
                  </div>
                  <p className="mt-0.5 text-[9px] font-semibold text-[#E05A26]">
                    Booking request
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-[10px] leading-relaxed text-[#8A847A]">
                    Do you have availability for a family shoot at the end of the month?
                  </p>
                  <div className="mt-2.5 flex items-center gap-2">
                    <span
                      data-reply-target
                      className="inline-block rounded-md bg-[linear-gradient(180deg,#FF8B55,#F5672F)] px-3 py-1 text-[9px] font-bold text-white"
                    >
                      Reply
                    </span>
                    <span className="rounded-md border border-[#EFEAE2] px-3 py-1 text-[9px] font-semibold text-[#8A847A]">
                      Later
                    </span>
                    <span
                      data-new-auto
                      className="ml-auto flex items-center gap-1 text-[9px] font-medium text-emerald-600 opacity-0"
                    >
                      <span className="size-1 rounded-full bg-emerald-500" />
                      Auto-reply sent
                    </span>
                  </div>
                </div>
              </div>

              {ENQUIRIES.map((enquiry) => (
                <div
                  key={enquiry.name}
                  className="rounded-lg border border-[#F1ECE4] bg-white p-3"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-bold text-[#1F1C18]">{enquiry.name}</p>
                    <span className="text-[9px] text-[#B0A99D]">{enquiry.time}</span>
                  </div>
                  <p className="mt-0.5 text-[9px] font-semibold text-[#E05A26]">
                    {enquiry.tag}
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-[10px] leading-relaxed text-[#8A847A]">
                    {enquiry.msg}
                  </p>
                  <div className="mt-2.5 flex items-center gap-2">
                    <span className="rounded-md bg-[linear-gradient(180deg,#FF8B55,#F5672F)] px-3 py-1 text-[9px] font-bold text-white">
                      Reply
                    </span>
                    <span className="rounded-md border border-[#EFEAE2] px-3 py-1 text-[9px] font-semibold text-[#8A847A]">
                      Later
                    </span>
                    <span className="ml-auto flex items-center gap-1 text-[9px] font-medium text-emerald-600">
                      <span className="size-1 rounded-full bg-emerald-500" />
                      Auto-reply sent
                    </span>
                  </div>
                </div>
              ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
