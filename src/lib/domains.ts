export const APP_DOMAIN =
  process.env.NEXT_PUBLIC_APP_DOMAIN ?? "localhost:3000";
export const SITES_DOMAIN =
  process.env.NEXT_PUBLIC_SITES_DOMAIN ?? "lvh.me:3000";

const isLocal = (host: string) =>
  host.includes("localhost") || host.includes("lvh.me") || host.includes("127.0.0.1");

/** Public URL of a tenant site, e.g. https://acme.sites.example.com */
export function siteUrl(slug: string) {
  const protocol = isLocal(SITES_DOMAIN) ? "http" : "https";
  return `${protocol}://${slug}.${SITES_DOMAIN}`;
}

/** Public URL of the platform app */
export function appUrl(path = "") {
  const protocol = isLocal(APP_DOMAIN) ? "http" : "https";
  return `${protocol}://${APP_DOMAIN}${path}`;
}

export const RESERVED_SLUGS = new Set([
  "www", "app", "api", "admin", "dashboard", "mail", "sites",
  "blog", "docs", "help", "support", "status", "assets", "cdn",
]);
