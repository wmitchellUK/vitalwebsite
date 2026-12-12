import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cities, getCity } from "@/data/cities";
import { serviceList, services, type ServiceSlug } from "@/data/services";
import { business } from "@/data/business";
import { cityServiceFaqs } from "@/lib/faqs";
import { abs, breadcrumbSchema, faqSchema, serviceSchema } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { FaqSection } from "@/components/sections/FaqSection";
import { Breadcrumbs } from "@/components/sections/Breadcrumbs";
import { CallButton } from "@/components/ui/CallButton";
import { ShareButtons } from "@/components/ui/ShareButtons";

type P = { city: string; service: string };


export const generateStaticParams = () =>
  cities.flatMap((c) => serviceList.map((s) => ({ city: c.slug, service: s.slug })));

const resolve = async (params: Promise<P>) => {
  const { city, service } = await params;
  const c = getCity(city);
  const s = services[service as ServiceSlug];
  return c && s ? { c, s } : null;
};

export async function generateMetadata({ params }: { params: Promise<P> }): Promise<Metadata> {
  const r = await resolve(params);
  if (!r) return {};
  const { c, s } = r;
  const title = `${s.name} in ${c.name}, CA | ${business.name}`;
  const description = `${s.name} in ${c.name}, CA from a local ${c.county} County installer. ${s.intro} Call ${business.phone}.`;
  const path = `/cities/${c.slug}/${s.slug}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: abs(path), type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function CityServicePage({ params }: { params: Promise<P> }) {
  const r = await resolve(params);
  if (!r) notFound();
  const { c, s } = r;
  const hub = `/cities/${c.slug}`;
  const path = `${hub}/${s.slug}`;
  const faqs = cityServiceFaqs(c, s);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: c.name, path: hub },
    { name: s.name, path },
  ];
  return (
    <main>
      <JsonLd data={[serviceSchema(c, s, path), faqSchema(faqs), breadcrumbSchema(crumbs)]} />
      <Breadcrumbs items={crumbs} />
      <section className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="text-3xl font-bold">{s.name} in {c.name}, CA</h1>
        <p className="mt-4 text-lg">{s.intro} Vital Energy Solutions serves {c.name} and {c.county} County with free estimates and full permitting.</p>
        <div className="mt-6"><CallButton /></div>
      </section>
      <section className="mx-auto max-w-3xl px-4 py-6">
        <h2 className="mb-3 text-2xl font-bold">Benefits for {c.name} homeowners</h2>
        <ul className="list-disc pl-5">{s.benefits.map((b) => <li key={b}>{b}</li>)}</ul>
        <p className="mt-3 text-sm text-gray-700">Brands we install: {s.brands.join(", ")}.</p>
      </section>
      <section className="mx-auto max-w-3xl px-4 py-6">
        <h2 className="mb-3 text-2xl font-bold">How installation works</h2>
        <ol className="list-decimal pl-5">{s.process.map((p) => <li key={p}>{p}</li>)}</ol>
      </section>
      <FaqSection faqs={faqs} title={`${s.name} FAQ for ${c.name}`} />
      <section className="mx-auto max-w-3xl px-4 pb-6">
        <h2 className="mb-2 text-xl font-bold">Related services in {c.name}</h2>
        <ul className="flex gap-4">
          {serviceList.filter((o) => o.slug !== s.slug).map((o) => (
            <li key={o.slug}><Link className="underline" href={`${hub}/${o.slug}`}>{o.name}</Link></li>
          ))}
        </ul>
      </section>
      <div className="mx-auto max-w-3xl px-4 pb-10"><ShareButtons url={abs(path)} title={`${s.name} in ${c.name}, CA`} /></div>
    </main>
  );
}
