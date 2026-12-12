import type { NextConfig } from "next";
import createMDX from "@next/mdx";
import { legacyRedirects } from "./lib/redirects";
import { business } from "./data/business";

// Only the real domain may be indexed. Every other host (*.vercel.app previews and production URL, localhost)
// gets X-Robots-Tag: noindex, so search engines never index a copy of the site.
const realHost = `(www\\.)?${new URL(business.url).hostname.replace(/^www\./, "").replaceAll(".", "\\.")}`;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return legacyRedirects();
  },
  async headers() {
    return [{ source: "/:path*", missing: [{ type: "host", value: realHost }], headers: [{ key: "X-Robots-Tag", value: "noindex" }] }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// Plugins are given by name so Turbopack can load them.
const withMDX = createMDX({
  options: {
    remarkPlugins: ["remark-frontmatter", "remark-gfm"],
    rehypePlugins: ["rehype-slug", ["rehype-autolink-headings", { behavior: "wrap" }]],
  },
});

export default withMDX(nextConfig);
