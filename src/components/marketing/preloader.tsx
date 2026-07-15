"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { WebglGradient } from "./webgl-gradient";

gsap.registerPlugin(DrawSVGPlugin);

const LETTERS = ["e", "m", "b", "e", "r"];

/**
 * Full-screen intro: the mark draws itself over the warm WebGL wash, the
 * wordmark rises, a counter runs to 100, then the whole thing wipes upward.
 * Calls `onReveal` just before the wipe so the hero intro plays underneath it.
 */
export function Preloader({ onReveal }: { onReveal: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);
  const revealed = useRef(false);

  useGSAP(
    () => {
      const reveal = () => {
        if (revealed.current) return;
        revealed.current = true;
        document.body.style.overflow = "";
        onReveal();
      };

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setGone(true);
        reveal();
        return;
      }

      document.body.style.overflow = "hidden";

      const counter = root.current?.querySelector<HTMLElement>("[data-pre-count]");
      const count = { v: 0 };

      gsap
        .timeline({
          defaults: { ease: "power3.out" },
          onComplete: () => setGone(true),
        })
        .fromTo(
          "[data-pre-arc]",
          { drawSVG: "0%" },
          { drawSVG: "100%", duration: 1.15, ease: "power2.inOut" }
        )
        .fromTo(
          "[data-pre-spark]",
          { scale: 0, transformOrigin: "center" },
          { scale: 1, duration: 0.45, ease: "back.out(3)" },
          "-=0.15"
        )
        .fromTo(
          "[data-pre-letter]",
          { yPercent: 130 },
          { yPercent: 0, duration: 0.75, stagger: 0.055, ease: "power4.out" },
          "-=0.75"
        )
        .fromTo(
          "[data-pre-tag]",
          { autoAlpha: 0, y: 10 },
          { autoAlpha: 1, y: 0, duration: 0.5 },
          "-=0.4"
        )
        .to(
          count,
          {
            v: 100,
            duration: 1.9,
            ease: "power2.inOut",
            onUpdate: () => {
              if (counter) counter.textContent = String(Math.round(count.v));
            },
          },
          0.15
        )
        .fromTo(
          "[data-pre-bar]",
          { scaleX: 0 },
          { scaleX: 1, duration: 1.9, ease: "power2.inOut" },
          0.15
        )
        .to(
          "[data-pre-center], [data-pre-foot]",
          { autoAlpha: 0, y: -24, duration: 0.45, ease: "power2.in" },
          "+=0.2"
        )
        .call(reveal)
        .to(root.current, {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: 0.95,
          ease: "power4.inOut",
        });

      // Never trap the page behind the overlay, whatever happens
      gsap.delayedCall(8, () => {
        setGone(true);
        reveal();
      });

      return () => {
        document.body.style.overflow = "";
      };
    },
    { scope: root }
  );

  if (gone) return null;

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#16130F]"
      style={{ clipPath: "inset(0% 0% 0% 0%)" }}
    >
      <WebglGradient className="absolute inset-0 h-full w-full opacity-50" />
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0 1px, transparent 1px 96px)",
        }}
      />

      <div data-pre-center className="relative flex flex-col items-center">
        <svg viewBox="0 0 32 32" className="size-20" fill="none" aria-hidden>
          <defs>
            <linearGradient
              id="pre-mark-g"
              x1="4"
              y1="4"
              x2="28"
              y2="28"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#FFB183" />
              <stop offset="1" stopColor="#F5672F" />
            </linearGradient>
          </defs>
          <path
            data-pre-arc
            d="M 17.91 5.17 A 11 11 0 1 0 26.83 14.09"
            stroke="url(#pre-mark-g)"
            strokeWidth="4.4"
            strokeLinecap="round"
          />
          <circle data-pre-spark cx="25.19" cy="6.81" r="2.9" fill="#F5672F" />
        </svg>

        <div className="mt-6 flex overflow-hidden text-5xl font-extrabold lowercase tracking-tight text-white">
          {LETTERS.map((letter, i) => (
            <span key={i} data-pre-letter className="inline-block">
              {letter}
            </span>
          ))}
        </div>
        <p data-pre-tag className="mt-3 text-sm text-white/40">
          your business, running itself
        </p>
      </div>

      <div data-pre-foot className="absolute inset-x-8 bottom-8">
        <div className="flex items-end justify-between text-xs text-white/40">
          <span>Warming up the studio</span>
          <span className="text-2xl font-bold tabular-nums text-white">
            <span data-pre-count>0</span>%
          </span>
        </div>
        <div className="mt-3 h-px w-full bg-white/10">
          <div
            data-pre-bar
            className="h-px w-full origin-left bg-[linear-gradient(90deg,#FFB183,#F5672F)]"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </div>
    </div>
  );
}
