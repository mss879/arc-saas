"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Deterministic pseudo-random (SSR-safe — no hydration mismatch). */
function hash(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const PALETTES = [
  "linear-gradient(135deg, rgba(147,178,253,0.75), rgba(96,141,251,0.55))",
  "linear-gradient(135deg, rgba(183,166,252,0.7), rgba(147,130,250,0.5))",
  "linear-gradient(135deg, rgba(249,168,222,0.65), rgba(240,128,199,0.45))",
  "linear-gradient(135deg, rgba(255,255,255,0.85), rgba(224,232,252,0.6))",
  "linear-gradient(135deg, rgba(140,196,252,0.7), rgba(99,166,250,0.5))",
  "linear-gradient(135deg, rgba(214,204,253,0.6), rgba(178,163,250,0.42))",
];

function Sparkle() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="absolute right-2 top-2 size-3 text-white/90"
      fill="currentColor"
      aria-hidden
    >
      <path d="M12 0c.6 6.5 5.5 11.4 12 12-6.5.6-11.4 5.5-12 12-.6-6.5-5.5-11.4-12-12C6.5 11.4 11.4 6.5 12 0Z" />
    </svg>
  );
}

/**
 * Frosted glass tile mosaic (the Synthio-style skyline). Tiles rise in
 * with a random GSAP stagger, then float gently forever.
 */
export function GlassTiles({
  cols = 12,
  rows = 4,
  className = "",
}: {
  cols?: number;
  rows?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const tiles = gsap.utils.toArray<HTMLElement>(".gt-tile");
      gsap.from(tiles, {
        y: 56,
        opacity: 0,
        scale: 0.85,
        duration: 0.9,
        ease: "power3.out",
        stagger: { each: 0.025, from: "random" },
        scrollTrigger: { trigger: ref.current, start: "top 90%" },
      });
      // Gentle perpetual float, desynchronised per tile.
      tiles.forEach((tile, i) => {
        gsap.to(tile, {
          y: `+=${6 + hash(i * 3.7) * 8}`,
          duration: 2.6 + hash(i * 1.3) * 2.4,
          delay: hash(i * 9.1) * 2,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
        });
      });
      // Subtle parallax of the whole band while scrolling past.
      gsap.to(ref.current, {
        yPercent: -8,
        ease: "none",
        scrollTrigger: {
          trigger: ref.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 1.2,
        },
      });
    },
    { scope: ref }
  );

  // Skyline: each column gets a deterministic height (1..rows tiles).
  const cells: { col: number; row: number; palette: number; sparkle: boolean }[] = [];
  for (let col = 0; col < cols; col++) {
    const height = 1 + Math.floor(hash(col * 13.37) * rows);
    for (let row = 0; row < height; row++) {
      const seed = col * 31 + row * 7;
      cells.push({
        col,
        row,
        palette: Math.floor(hash(seed) * PALETTES.length),
        sparkle: hash(seed * 2.1) > 0.78,
      });
    }
  }

  return (
    <div
      ref={ref}
      aria-hidden
      className={`grid gap-2.5 md:gap-3 ${className}`}
      style={{
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
        alignItems: "end",
      }}
    >
      {cells.map((cell, i) => (
        <div
          key={i}
          className="gt-tile relative aspect-square rounded-2xl border border-white/60 shadow-[0_8px_30px_-12px_rgba(99,197,250,0.35)] backdrop-blur-md"
          style={{
            gridColumn: cell.col + 1,
            gridRow: rows - cell.row,
            background: PALETTES[cell.palette],
          }}
        >
          {cell.sparkle && <Sparkle />}
        </div>
      ))}
    </div>
  );
}
