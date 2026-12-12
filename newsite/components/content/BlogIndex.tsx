import Link from "next/link";
import { blogIndex } from "@/data/blog";
import type { ContentMeta } from "@/lib/content";
import { Breadcrumbs } from "@/components/sections/Breadcrumbs";
import { PostCard } from "@/components/content/PostCard";

const pagePath = (n: number) => (n === 1 ? "/blog" : `/blog/page/${n}`);

export function BlogIndex({ posts, page, pages }: { posts: ContentMeta[]; page: number; pages: number }) {
  const crumbs = [{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }];
  if (page > 1) crumbs.push({ name: `Page ${page}`, path: pagePath(page) });
  return (
    <main>
      <Breadcrumbs items={crumbs} />
      <section className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="text-3xl font-bold md:text-4xl">
          {blogIndex.title}{page > 1 && ` (page ${page})`}
        </h1>
        <p className="mt-3 max-w-3xl text-lg">{blogIndex.description}</p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 md:grid-cols-3">
          {posts.map((p, i) => <PostCard key={p.slug} post={p} as="h2" priority={i === 0} />)}
        </div>
        <nav aria-label="Blog pages" className="mt-10 flex flex-wrap items-center gap-2">
          {page > 1 && <Link rel="prev" href={pagePath(page - 1)} className="rounded-md border px-4 py-3">Newer</Link>}
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) =>
            n === page
              ? <span key={n} aria-current="page" className="rounded-md bg-navy px-4 py-3 text-white">{n}</span>
              : <Link key={n} href={pagePath(n)} className="rounded-md border px-4 py-3">{n}</Link>)}
          {page < pages && <Link rel="next" href={pagePath(page + 1)} className="rounded-md border px-4 py-3">Older</Link>}
        </nav>
      </section>
    </main>
  );
}
