import Link from "next/link";
import { business as b } from "@/data/business";
import { cities } from "@/data/cities";
import { footerNav, legalNav } from "@/data/nav";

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
              <li key={c.slug}><Link href={`/cities/${c.slug}`} className="inline-block py-2 underline">{c.name}</Link></li>
            ))}
          </ul>
          <ul className="mt-4 flex gap-4 text-sm">
            {b.sameAs.map((u) => (
              <li key={u}><a href={u} rel="noopener noreferrer me" className="inline-block py-2 underline">{new URL(u).hostname.replace("www.", "").split(".")[0]}</a></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mx-auto grid max-w-5xl gap-8 border-t border-white/20 px-4 py-8 sm:grid-cols-3">
        {footerNav.map((g) => (
          <div key={g.heading}>
            <p className="font-display font-bold">{g.heading}</p>
            <ul className="mt-2 text-sm">
              {g.links.map((l) => (
                <li key={l.href}><Link href={l.href} className="inline-block py-1.5 underline">{l.label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto flex max-w-5xl flex-wrap gap-4 px-4 pb-8 text-sm text-white/80">
        <span>&copy; {b.name}</span>
        <span>{b.license}</span>
        {legalNav.map((l) => <Link key={l.href} href={l.href} className="inline-block py-2 underline">{l.label}</Link>)}
      </div>
    </footer>
  );
}
