import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Photos are served as saved, which keeps the site inside Vercel's free image limits.
  images: { unoptimized: true },
  // Only `npm run dev` uses wrangler (for the local copy of the data); keep it out of the build.
  serverExternalPackages: ["wrangler"],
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
