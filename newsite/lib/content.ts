import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import GithubSlugger from "github-slugger";
import type { ComponentType } from "react";

export type ContentType = "blog" | "page";
export interface Heading { id: string; text: string; level: 2 | 3 }
export interface ContentMeta {
  slug: string; type: ContentType; title: string; description: string;
  date?: string; updated?: string; image?: string; imageAlt?: string;
  primaryKeyword?: string; author?: string; reviewed?: string;
  noindex?: boolean; draft?: boolean; related?: string[]; faqs?: { q: string; a: string }[];
  readingMinutes: number; wordCount: number; headings: Heading[];
}

// Top-level routes that a content slug must not shadow.
export const RESERVED_SLUGS = ["cities", "api", "blog", "sitemap.xml", "robots.txt", "llms.txt", "icon.png", "apple-icon.png"];
const ROOT = join(process.cwd(), "content");
const FOLDER: Record<ContentType, string> = { blog: "blog", page: "pages" };

const str = (v: unknown) => (v instanceof Date ? v.toISOString().slice(0, 10) : typeof v === "string" ? v : undefined);

let cache: ContentMeta[] | null = null;

function load(): ContentMeta[] {
  const out = new Map<string, ContentMeta>();
  for (const type of ["blog", "page"] as const) {
    const dir = join(ROOT, FOLDER[type]);
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir).filter((f) => f.endsWith(".mdx")).sort()) {
      const where = `content/${FOLDER[type]}/${file}`;
      const { data: fm, content } = matter(readFileSync(join(dir, file), "utf8"));
      const slug = file.replace(/\.mdx$/, "");
      for (const k of ["title", "description", "slug"]) {
        if (typeof fm[k] !== "string" || !fm[k].trim()) throw new Error(`${where}: frontmatter "${k}" missing`);
      }
      if (fm.slug !== slug) throw new Error(`${where}: frontmatter slug "${fm.slug}" differs from filename`);
      if (RESERVED_SLUGS.includes(slug)) throw new Error(`${where}: slug "${slug}" collides with a reserved route`);
      if (out.has(slug)) throw new Error(`${where}: duplicate slug, also ${out.get(slug)!.type}`);
      const slugger = new GithubSlugger();
      const headings: Heading[] = [];
      for (const m of content.matchAll(/^(#{2,3}) +(.+?) *#*$/gm)) {
        const text = m[2].replace(/[*_`]|\[([^\]]*)\]\([^)]*\)/g, "$1").trim();
        headings.push({ id: slugger.slug(text), text, level: m[1].length as 2 | 3 });
      }
      const wordCount = content.replace(/!?\[[^\]]*\]\([^)]*\)/g, " ").split(/\s+/).filter(Boolean).length;
      const draft = fm.draft === true;
      if (draft && process.env.NODE_ENV === "production") continue;
      out.set(slug, {
        slug, type, title: fm.title, description: fm.description,
        date: str(fm.date), updated: str(fm.updated), image: str(fm.image), imageAlt: str(fm.imageAlt),
        primaryKeyword: str(fm.primaryKeyword), author: str(fm.author), reviewed: str(fm.reviewed),
        noindex: fm.noindex === true, draft, related: Array.isArray(fm.related) ? fm.related : undefined,
        faqs: Array.isArray(fm.faqs) ? fm.faqs : undefined,
        readingMinutes: Math.max(1, Math.ceil(wordCount / 220)), wordCount, headings,
      });
    }
  }
  // Dated first (newest), undated after, then slug.
  return [...out.values()].sort((a, b) =>
    (b.date ?? "").localeCompare(a.date ?? "") || a.slug.localeCompare(b.slug));
}

export const getAllContent = (): ContentMeta[] => (cache ??= load());
export const getContent = (slug: string) => getAllContent().find((c) => c.slug === slug) ?? null;
export const getPosts = () => getAllContent().filter((c) => c.type === "blog");
export const getIndexable = () => getAllContent().filter((c) => !c.noindex);
/** Posts shown on /blog: blog type, indexable. */
export const getListedPosts = () => getPosts().filter((p) => !p.noindex);

const words = (s: string) => new Set(s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3));

export function getRelated(slug: string, n = 3): ContentMeta[] {
  const self = getContent(slug);
  if (!self) return [];
  const pool = getListedPosts().filter((p) => p.slug !== slug);
  const chosen = (self.related ?? []).map((s) => pool.find((p) => p.slug === s)).filter((p): p is ContentMeta => !!p);
  const mine = words(`${self.primaryKeyword ?? ""} ${self.title}`);
  const scored = pool
    .filter((p) => !chosen.includes(p))
    .map((p) => ({ p, score: [...words(`${p.primaryKeyword ?? ""} ${p.title}`)].filter((w) => mine.has(w)).length }))
    .sort((a, b) => b.score - a.score || a.p.slug.localeCompare(b.p.slug));
  return [...chosen, ...scored.map((s) => s.p)].slice(0, n);
}

export async function loadMdx(type: ContentType, slug: string): Promise<ComponentType> {
  const mod = type === "blog"
    ? await import(`@/content/blog/${slug}.mdx`)
    : await import(`@/content/pages/${slug}.mdx`);
  return mod.default;
}
