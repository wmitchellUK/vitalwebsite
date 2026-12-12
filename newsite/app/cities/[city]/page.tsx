import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cities, getCity } from "@/data/cities";
import { serviceList } from "@/data/services";
import { business } from "@/data/business";
import { cityFaqs } from "@/lib/faqs";
import { abs, breadcrumbSchema, faqSchema } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { FaqSection } from "@/components/sections/FaqSection";
import { Breadcrumbs } from "@/components/sections/Breadcrumbs";
import { CallButton } from "@/components/ui/CallButton";
import { ShareButtons } from "@/components/ui/ShareButtons";


export const generateStaticParams = () => cities.map((c) => ({ city: c.slug }));

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }): Promise<Metadata> {
  const city = getCity((await params).city);
  if (!city) return {};
  const title = `Solar, Battery & Generator Installer in ${city.name}, CA | ${business.name}`;
  const description = `Solar panels, home batteries, and whole-home generators in ${city.name}, CA. Free estimates from a local ${city.county} County installer. Call ${business.phone}.`;
  const path = `/cities/${city.slug}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: abs(path), type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function CityPage({ params }: { params: Promise<{ city: string }> }) {
  const city = getCity((await params).city);
  if (!city) notFound();
  const path = `/cities/${city.slug}`;
  const faqs = cityFaqs(city);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Cities", path: "/cities" },
    { name: city.name, path },
  ];
  return (
    <main>
      <JsonLd data={[faqSchema(faqs), breadcrumbSchema(crumbs)]} />
      <Breadcrumbs items={crumbs} />
      <section className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="text-3xl font-bold">Solar, Battery &amp; Generator Experts in {city.name}, CA</h1>
        <p className="mt-4 text-lg">
          Vital Energy Solutions is a local installer of solar panels, home batteries, and whole-home
          generators serving {city.name} and {city.county} County. Free estimates, full permitting, and
          50+ years of combined experience.
        </p>
        <div className="mt-6"><CallButton /></div>
      </section>
      <section className="mx-auto max-w-3xl px-4 py-6">
        <h2 className="mb-3 text-2xl font-bold">Our services in {city.name}</h2>
        <ul className="grid gap-4 sm:grid-cols-3">
          {serviceList.map((s) => (
            <li key={s.slug} className="rounded-lg border p-4">
              <Link href={`${path}/${s.slug}`} className="font-semibold underline">{s.name}</Link>
              <p className="mt-1 text-sm text-gray-700">{s.intro}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="mx-auto max-w-3xl px-4 py-6">
        <h2 className="mb-3 text-2xl font-bold">Nearby cities we serve</h2>
        <ul className="flex flex-wrap gap-3">
          {city.nearby.map((slug) => {
            const n = getCity(slug);
            return n ? <li key={slug}><Link className="underline" href={`/cities/${slug}`}>{n.name}</Link></li> : null;
          })}
        </ul>
      </section>
      <FaqSection faqs={faqs} title={`Frequently asked questions in ${city.name}`} />
      <div className="mx-auto max-w-3xl px-4 pb-10"><ShareButtons url={abs(path)} title={`Solar in ${city.name}, CA`} /></div>
    </main>
  );
}
