import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { business } from "@/data/business";
import { getAllContent, getContent, getRelated, loadMdx } from "@/lib/content";
import { ogImage } from "@/lib/images";
import { abs, blogPostingSchema, breadcrumbSchema, faqSchema, webPageSchema } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { FaqSection } from "@/components/sections/FaqSection";
import { PostLayout } from "@/components/content/PostLayout";
import { PageLayout } from "@/components/content/PageLayout";

export const generateStaticParams = () => getAllContent().map((c) => ({ slug: c.slug }));

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const c = getContent((await params).slug);
  if (!c) return {};
  const url = abs(`/${c.slug}`);
  const image = abs(ogImage(c.image, c.slug));
  const og = c.type === "blog"
    ? {
        type: "article" as const,
        ...(c.date && { publishedTime: c.date, modifiedTime: c.updated ?? c.date }),
        authors: [c.author ?? business.name],
      }
    : { type: "website" as const };
  return {
    title: c.title,
    description: c.description,
    alternates: { canonical: url },
    ...(c.noindex && { robots: { index: false, follow: true } }),
    openGraph: { ...og, title: c.title, description: c.description, url, siteName: business.name, images: [image] },
    twitter: { card: "summary_large_image", title: c.title, description: c.description, images: [image] },
  };
}

export default async function ContentPage({ params }: PageProps<"/[slug]">) {
  const c = getContent((await params).slug);
  if (!c) notFound();
  const Body = await loadMdx(c.type, c.slug);
  const path = `/${c.slug}`;
  const faqs = c.faqs?.length ? c.faqs : null;

  if (c.type === "blog") {
    const crumbs = [{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name: c.title, path }];
    const schema: object[] = [breadcrumbSchema(crumbs)];
    if (!c.noindex) schema.unshift(blogPostingSchema(c, ogImage(c.image, c.slug)));
    if (faqs) schema.push(faqSchema(faqs));
    return (
      <>
        <JsonLd data={schema} />
        <PostLayout post={c} related={getRelated(c.slug)} crumbs={crumbs}>
          <Body />
          {faqs && <FaqSection faqs={faqs} title="Frequently asked questions" />}
        </PostLayout>
      </>
    );
  }

  const crumbs = [{ name: "Home", path: "/" }, { name: c.title, path }];
  const schema: object[] = [webPageSchema(c), breadcrumbSchema(crumbs)];
  if (faqs) schema.push(faqSchema(faqs));
  return (
    <>
      <JsonLd data={schema} />
      <PageLayout page={c} crumbs={crumbs}>
        <Body />
        {faqs && <FaqSection faqs={faqs} title="Frequently asked questions" />}
      </PageLayout>
    </>
  );
}
