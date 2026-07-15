"use client";

import { useId } from "react";

/**
 * Ember brand mark — an open ring with a spark at the gap, like an ember
 * trail: the fire that keeps itself going.
 */
export function BrandMark({ className = "size-7" }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden fill="none">
      <defs>
        <linearGradient
          id={id}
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
        d="M 17.91 5.17 A 11 11 0 1 0 26.83 14.09"
        stroke={`url(#${id})`}
        strokeWidth="4.4"
        strokeLinecap="round"
      />
      <circle cx="25.19" cy="6.81" r="2.9" fill="#F5672F" />
    </svg>
  );
}
