import type { SiteTheme } from "./site-schema";

function hexToRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function luminance(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  const f = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

/** White or near-black text, whichever reads better on the primary color. */
export function primaryForeground(primary: string) {
  return luminance(primary) > 0.45 ? "#0a0a0a" : "#ffffff";
}

export function rgba(hex: string, alpha: number) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const RADIUS: Record<SiteTheme["radius"], { card: string; button: string }> = {
  none: { card: "0px", button: "0px" },
  medium: { card: "0.75rem", button: "0.5rem" },
  full: { card: "1.25rem", button: "9999px" },
};

const FONTS: Record<SiteTheme["font"], string> = {
  sans: "var(--font-site-sans), ui-sans-serif, system-ui, sans-serif",
  serif: "var(--font-site-serif), ui-serif, Georgia, serif",
  grotesk: "var(--font-site-grotesk), ui-sans-serif, system-ui, sans-serif",
};

/**
 * CSS custom properties consumed by every section component.
 * Applied to the site wrapper so themes stay fully data-driven.
 */
export function themeVars(theme: SiteTheme): React.CSSProperties {
  const dark = theme.mode === "dark";
  return {
    "--s-primary": theme.primary,
    "--s-primary-fg": primaryForeground(theme.primary),
    "--s-primary-soft": rgba(theme.primary, dark ? 0.16 : 0.1),
    "--s-bg": dark ? "#0b0b10" : "#ffffff",
    "--s-bg-alt": dark ? "#111118" : "#f7f7f9",
    "--s-fg": dark ? "#f5f5f7" : "#111114",
    "--s-muted": dark ? "#9b9ba6" : "#5f5f6b",
    "--s-card": dark ? "#15151d" : "#ffffff",
    "--s-border": dark ? "rgba(255,255,255,0.09)" : "rgba(0,0,0,0.08)",
    "--s-radius-card": RADIUS[theme.radius].card,
    "--s-radius-btn": RADIUS[theme.radius].button,
    "--s-font": FONTS[theme.font],
  } as React.CSSProperties;
}
