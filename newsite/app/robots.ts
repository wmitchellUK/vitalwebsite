import type { MetadataRoute } from "next";
import { business } from "@/data/business";
import { aiCrawlers, allowTraining } from "@/data/ai-crawlers";

export default function robots(): MetadataRoute.Robots {
  const open = { allow: "/", disallow: "/api/" };
  return {
    rules: [
      { userAgent: "*", ...open },
      { userAgent: [...aiCrawlers.search], ...open },
      { userAgent: [...aiCrawlers.training], ...(allowTraining ? open : { disallow: "/" }) },
    ],
    sitemap: `${business.url}/sitemap.xml`,
  };
}
