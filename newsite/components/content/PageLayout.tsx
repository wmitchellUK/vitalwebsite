import type { ReactNode } from "react";
import type { ContentMeta } from "@/lib/content";
import { Breadcrumbs } from "@/components/sections/Breadcrumbs";
import { CtaBand } from "@/components/content/CtaBand";
import { formatDate } from "@/components/content/dates";

interface Props { page: ContentMeta; crumbs: { name: string; path: string }[]; children: ReactNode }

export function PageLayout({ page, crumbs, children }: Props) {
  return (
    <main>
      <Breadcrumbs items={crumbs} />
      <article className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="text-3xl font-bold leading-tight md:text-4xl">{page.title}</h1>
        {page.updated && (
          <p className="mt-3 text-sm text-gray-600">Last updated <time dateTime={page.updated}>{formatDate(page.updated)}</time></p>
        )}
        <div className="prose mt-8">{children}</div>
      </article>
      <CtaBand source={`/${page.slug}`} />
    </main>
  );
}
