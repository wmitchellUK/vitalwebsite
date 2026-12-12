import Link from "next/link";
import { business as b } from "@/data/business";
import { cities } from "@/data/cities";

export function Footer() {
  return (
    <footer className="mt-12 bg-navy text-white">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 md:grid-cols-3">
        <address className="not-italic">
          <p className="font-display text-lg font-bold">{b.name}</p>
          <p>{b.address.street}</p>
          <p>{b.address.city}, {b.address.region} {b.address.postalCode}</p>
          <p className="mt-2"><a href={`tel:${b.phoneE164}`} className="underline">{b.phone}</a></p>
          <p><a href={`mailto:${b.email}`} className="underline">{b.email}</a></p>
        </address>
        <div className="md:col-span-2">
          <p className="font-display font-bold">Areas we serve</p>
          <ul className="mt-2 grid grid-cols-2 gap-1 text-sm sm:grid-cols-3">
            {cities.map((c) => (
              <li key={c.slug}><Link href={`/cities/${c.slug}`} className="underline">{c.name}</Link></li>
            ))}
          </ul>
          <ul className="mt-4 flex gap-4 text-sm">
            {b.sameAs.map((u) => (
              <li key={u}><a href={u} rel="noopener noreferrer me" className="underline">{new URL(u).hostname.replace("www.", "").split(".")[0]}</a></li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
