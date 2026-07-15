"use client";

import { createContext, useContext } from "react";

type SiteContextValue = {
  /** Business slug — identifies the tenant for form submissions. */
  slug: string;
  /** Current page slug ("" for home). */
  page: string;
  /** True inside the builder preview: forms don't actually submit. */
  preview: boolean;
};

const SiteContext = createContext<SiteContextValue>({
  slug: "",
  page: "",
  preview: false,
});

export function SiteProvider({
  value,
  children,
}: {
  value: SiteContextValue;
  children: React.ReactNode;
}) {
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export const useSite = () => useContext(SiteContext);
