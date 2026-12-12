import { blogMetadata, blogPage, blogSchema } from "@/lib/blog";
import { JsonLd } from "@/components/seo/JsonLd";
import { BlogIndex } from "@/components/content/BlogIndex";

export const metadata = blogMetadata(1);

export default function BlogPage() {
  const data = blogPage(1)!;
  return (
    <>
      <JsonLd data={blogSchema(1)} />
      <BlogIndex {...data} />
    </>
  );
}
