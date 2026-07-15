import { Inter, Playfair_Display, Space_Grotesk } from "next/font/google";

export const siteSans = Inter({
  subsets: ["latin"],
  variable: "--font-site-sans",
  display: "swap",
});

export const siteSerif = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-site-serif",
  display: "swap",
});

export const siteGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-site-grotesk",
  display: "swap",
});

export const siteFontVariables = `${siteSans.variable} ${siteSerif.variable} ${siteGrotesk.variable}`;
