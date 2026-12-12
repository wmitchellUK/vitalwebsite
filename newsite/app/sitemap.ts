import type { MetadataRoute } from "next";
import { cities } from "@/data/cities";
import { serviceList } from "@/data/services";
import { business } from "@/data/business";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date("2026-12-12");
  return [
    { url: business.url, lastModified: now },
    { url: `${business.url}/cities`, lastModified: now },
    ...cities.flatMap((c) => [
      { url: `${business.url}/cities/${c.slug}`, lastModified: now },
      ...serviceList.map((s) => ({ url: `${business.url}/cities/${c.slug}/${s.slug}`, lastModified: now })),
    ]),
  ];
}
