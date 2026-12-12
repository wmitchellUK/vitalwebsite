import type { Heading } from "@/lib/content";

export function Toc({ headings, sticky }: { headings: Heading[]; sticky: boolean }) {
  return (
    <nav aria-label="On this page" className={`rounded-lg border p-4 text-sm ${sticky ? "lg:sticky lg:top-4" : ""}`}>
      <p className="font-display font-bold">On this page</p>
      <ol className="mt-2 space-y-1">
        {headings.map((h) => (
          <li key={h.id} className={h.level === 3 ? "pl-4" : ""}>
            <a href={`#${h.id}`} className="inline-block py-1 underline">{h.text}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
