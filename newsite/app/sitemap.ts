import type { MetadataRoute } from "next";
import { cities } from "@/data/cities";
import { serviceList } from "@/data/services";
import { business } from "@/data/business";
import { getIndexable } from "@/lib/content";
import { blogPageCount } from "@/lib/blog";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date("2026-12-12");
  const content = getIndexable();
  const newestPost = content.find((c) => c.type === "blog" && c.date);
  const blogMod = newestPost ? new Date(newestPost.updated ?? newestPost.date!) : now;
  return [
    { url: business.url, lastModified: now },
    { url: `${business.url}/cities`, lastModified: now },
    ...cities.flatMap((c) => [
      { url: `${business.url}/cities/${c.slug}`, lastModified: now },
      ...serviceList.map((s) => ({ url: `${business.url}/cities/${c.slug}/${s.slug}`, lastModified: now })),
    ]),
    { url: `${business.url}/blog`, lastModified: blogMod },
    ...Array.from({ length: blogPageCount() - 1 }, (_, i) => ({ url: `${business.url}/blog/page/${i + 2}` })),
    // lastmod only when the file has a real date. Never invent one.
    ...content.map((c) => {
      const d = c.updated ?? c.date;
      return { url: `${business.url}/${c.slug}`, ...(d && { lastModified: new Date(d) }) };
    }),
  ];
}
