import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep Next.js from writing AGENTS.md (it would collide with a private working file on
  // case-insensitive file systems).
  agentRules: false,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
