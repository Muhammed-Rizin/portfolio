import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      ["/dashboard", "/"],
      ["/projects", "/#work"],
      ["/repos", "/#activity"],
      ["/logs", "/#journey"],
      ["/certificates", "/#contact"],
      ["/firmware", "/#about"],
      ["/terminal", "/"],
    ].map(([source, destination]) => ({
      source,
      destination,
      permanent: true,
    }));
  },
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
