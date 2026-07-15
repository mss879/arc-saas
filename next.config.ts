import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow tenant-site subdomains to load dev assets locally
  // (acme.lvh.me:3000 resolves to 127.0.0.1).
  allowedDevOrigins: ["*.lvh.me", "lvh.me"],
};

export default nextConfig;
