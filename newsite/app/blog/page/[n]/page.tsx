import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { blogMetadata, blogPage, blogPageCount, blogSchema } from "@/lib/blog";
import { JsonLd } from "@/components/seo/JsonLd";
import { BlogIndex } from "@/components/content/BlogIndex";

// Page 1 lives at /blog, so only 2..N are generated here.
export const generateStaticParams = () =>
  Array.from({ length: blogPageCount() - 1 }, (_, i) => ({ n: String(i + 2) }));

export async function generateMetadata({ params }: PageProps<"/blog/page/[n]">): Promise<Metadata> {
  const n = Number((await params).n);
  return blogPage(n) && n > 1 ? blogMetadata(n) : {};
}

export default async function BlogPagedPage({ params }: PageProps<"/blog/page/[n]">) {
  const n = Number((await params).n);
  const data = n > 1 ? blogPage(n) : null;
  if (!data) notFound();
  return (
    <>
      <JsonLd data={blogSchema(n)} />
      <BlogIndex {...data} />
    </>
  );
}
