import type { ContentMeta } from "@/lib/content";
import { PostCard } from "@/components/content/PostCard";

export function RelatedPosts({ posts }: { posts: ContentMeta[] }) {
  if (!posts.length) return null;
  return (
    <section aria-labelledby="related-heading" className="mx-auto mt-12 max-w-5xl px-4">
      <h2 id="related-heading" className="text-2xl font-bold">Related guides</h2>
      <div className="mt-4 grid gap-6 md:grid-cols-3">
        {posts.map((p) => <PostCard key={p.slug} post={p} />)}
      </div>
    </section>
  );
}
