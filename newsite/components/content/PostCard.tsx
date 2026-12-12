import Image from "next/image";
import Link from "next/link";
import type { ContentMeta } from "@/lib/content";
import { localImageSize } from "@/lib/images";
import { formatDate } from "@/components/content/dates";

export function PostCard({ post, as: H = "h3", priority = false }: { post: ContentMeta; as?: "h2" | "h3"; priority?: boolean }) {
  const size = post.image ? localImageSize(post.image) : null;
  return (
    <article className="flex flex-col overflow-hidden rounded-lg border">
      {post.image && size && (
        <Image src={post.image} alt={post.imageAlt ?? post.title} width={size.width} height={size.height}
          sizes="(min-width: 768px) 320px, 100vw" preload={priority} fetchPriority={priority ? "high" : undefined} className="aspect-[3/2] w-full object-cover" />
      )}
      <div className="flex flex-1 flex-col p-4">
        <H className="text-lg font-bold leading-snug">
          <Link href={`/${post.slug}`} className="hover:underline">{post.title}</Link>
        </H>
        <p className="mt-2 line-clamp-3 text-sm">{post.description}</p>
        <p className="mt-auto pt-3 text-xs text-gray-600">
          {post.date && <time dateTime={post.date}>{formatDate(post.date)}</time>}
          {post.date && " · "}{post.readingMinutes} min read
        </p>
      </div>
    </article>
  );
}
