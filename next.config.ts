import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standalone output is for `next build`. Leaving it on during `next dev`
  // puts `.next/standalone` in the watch set, and Turbopack full-reloads forever.
  ...(process.env.NODE_ENV === "production" ? { output: "standalone" as const } : {}),
  cacheComponents: true,
  partialPrefetching: true,
  // Dev tools and in-VM browsers open the app at 127.0.0.1, which Next treats
  // as a different origin from localhost and refuses to hydrate.
  allowedDevOrigins: ["127.0.0.1"],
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
