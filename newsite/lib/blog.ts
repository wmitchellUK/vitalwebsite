import type { Metadata } from "next";
import { blogIndex } from "@/data/blog";
import { business } from "@/data/business";
import { getListedPosts } from "@/lib/content";
import { abs, breadcrumbSchema } from "@/lib/schema";
import { DEFAULT_OG_IMAGE } from "@/lib/images";

const pagePath = (n: number) => (n === 1 ? "/blog" : `/blog/page/${n}`);

export function blogPage(n: number) {
  const all = getListedPosts();
  const pages = Math.max(1, Math.ceil(all.length / blogIndex.perPage));
  if (!Number.isInteger(n) || n < 1 || n > pages) return null;
  const posts = all.slice((n - 1) * blogIndex.perPage, n * blogIndex.perPage);
  return { posts, page: n, pages };
}

export const blogPageCount = () => blogPage(1)!.pages;

export function blogMetadata(n: number): Metadata {
  const title = n === 1 ? `${blogIndex.title} | ${business.name}` : `${blogIndex.title}, page ${n} | ${business.name}`;
  const url = abs(pagePath(n));
  const description = n === 1 ? blogIndex.description : `Page ${n}. ${blogIndex.description}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", title, description, url, siteName: business.name, images: [abs(DEFAULT_OG_IMAGE)] },
    twitter: { card: "summary_large_image", title, description },
  };
}

export function blogSchema(n: number) {
  const crumbs = [{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }];
  if (n > 1) crumbs.push({ name: `Page ${n}`, path: pagePath(n) });
  return [
    { "@context": "https://schema.org", "@type": "CollectionPage", name: blogIndex.title, url: abs(pagePath(n)), description: blogIndex.description },
    breadcrumbSchema(crumbs),
  ];
}
