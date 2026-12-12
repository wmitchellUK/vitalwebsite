import Image from "next/image";
import type { ReactNode } from "react";
import type { ContentMeta } from "@/lib/content";
import { business } from "@/data/business";
import { abs } from "@/lib/schema";
import { localImageSize } from "@/lib/images";
import { Breadcrumbs } from "@/components/sections/Breadcrumbs";
import { ShareButtons } from "@/components/ui/ShareButtons";
import { Toc } from "@/components/content/Toc";
import { AuthorBox } from "@/components/content/AuthorBox";
import { CtaBand } from "@/components/content/CtaBand";
import { RelatedPosts } from "@/components/content/RelatedPosts";
import { formatDate, showUpdated } from "@/components/content/dates";

interface Props {
  post: ContentMeta; related: ContentMeta[];
  crumbs: { name: string; path: string }[]; children: ReactNode;
}

export function PostLayout({ post, related, crumbs, children }: Props) {
  const size = post.image ? localImageSize(post.image) : null;
  const toc = post.headings.filter((h) => h.level === 2).length >= 3;
  return (
    <main>
      <Breadcrumbs items={crumbs} />
      <article className="mx-auto max-w-3xl px-4 py-8">
        <header>
          <h1 className="text-3xl font-bold leading-tight md:text-4xl">{post.title}</h1>
          <p className="mt-3 text-sm text-gray-600">
            By {post.author ?? business.name}
            {post.date && <> · <time dateTime={post.date}>{formatDate(post.date)}</time></>}
            {showUpdated(post.date, post.updated) && <> · Updated <time dateTime={post.updated}>{formatDate(post.updated!)}</time></>}
            {" · "}{post.readingMinutes} min read
          </p>
        </header>
        {post.image && size && (
          <Image src={post.image} alt={post.imageAlt ?? post.title} width={size.width} height={size.height}
            preload fetchPriority="high" sizes="(min-width: 768px) 720px, 100vw" className="mt-6 h-auto w-full rounded-lg" />
        )}
        {toc && <div className="mt-8"><Toc headings={post.headings} sticky={post.wordCount > 2500} /></div>}
        <div className="prose mt-8">{children}</div>
        <div className="mt-8"><ShareButtons url={abs(`/${post.slug}`)} title={post.title} /></div>
        <AuthorBox author={post.author} />
      </article>
      <CtaBand source={`/${post.slug}`} />
      <RelatedPosts posts={related} />
    </main>
  );
}
