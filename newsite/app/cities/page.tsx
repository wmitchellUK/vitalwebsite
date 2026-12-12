import type { Metadata } from "next";
import Link from "next/link";
import { cities } from "@/data/cities";
import { serviceList } from "@/data/services";

export const metadata: Metadata = {
  title: "Cities We Serve | Vital Energy Solutions",
  description: "Solar, battery and generator installation across Sonoma, Napa and Marin counties.",
  alternates: { canonical: "/cities" },
};

export default function Cities() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-bold">Cities we serve</h1>
      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {cities.map((c) => (
          <li key={c.slug} className="rounded-lg border p-4">
            <Link href={`/cities/${c.slug}`} className="font-bold text-brand underline">{c.name}, CA</Link>
            <p className="text-sm text-gray-600">{c.county} County</p>
            <ul className="mt-2 text-sm">
              {serviceList.map((s) => (
                <li key={s.slug}><Link className="underline" href={`/cities/${c.slug}/${s.slug}`}>{s.name}</Link></li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </main>
  );
}
