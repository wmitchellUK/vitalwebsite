import Link from "next/link";

export function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mx-auto max-w-3xl px-4 pt-4 text-sm text-gray-600">
      {items.map((it, i) => (
        <span key={it.path}>
          {i > 0 && " / "}
          {i < items.length - 1 ? <Link href={it.path} className="underline">{it.name}</Link> : it.name}
        </span>
      ))}
    </nav>
  );
}
