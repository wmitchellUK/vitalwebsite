import Link from "next/link";
import { business as b } from "@/data/business";

export function AuthorBox({ author }: { author?: string }) {
  return (
    <aside className="mt-10 rounded-lg border p-5 text-sm">
      <p className="font-display font-bold">{author ? `${author}, ${b.name}` : b.name}</p>
      <p className="mt-1">{b.description}</p>
      <p className="mt-1">{b.license}.</p>
      <p className="mt-2">
        Based in {b.address.city}, {b.address.region}. <Link href="/cities" className="underline">See the areas we serve</Link>.
      </p>
    </aside>
  );
}
