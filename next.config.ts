import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import { notesUrl } from "./lib/site";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Temporary so the on-site notes can come back. `permanent: false` is a 307.
  // `/notes/:path*` matches `/notes` and everything under it, including tags.
  redirects() {
    return [
      {
        source: "/notes/:path*",
        destination: notesUrl,
        permanent: false,
      },
      {
        source: "/feed.xml",
        destination: notesUrl,
        permanent: false,
      },
    ];
  },
};

export default nextConfig;

// Local `next dev` can see Wrangler bindings. Skipped outside that dev server.
initOpenNextCloudflareForDev();
