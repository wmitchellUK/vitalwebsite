import type { Metadata } from "next";
import Link from "next/link";
import { cities } from "@/data/cities";
import { serviceList } from "@/data/services";
import { business } from "@/data/business";
import { CallButton } from "@/components/ui/CallButton";
import { LeadForm } from "@/components/forms/LeadForm";
import { ReviewsStrip } from "@/components/sections/ReviewsStrip";
import { FaqSection } from "@/components/sections/FaqSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqSchema, websiteSchema } from "@/lib/schema";
import { homeFaqs } from "@/lib/faqs";

const title = `Solar, Battery & Generator Installer | ${business.name}`;
const description = `${business.description} Free estimates. Call ${business.phone}.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: business.url },
  twitter: { title, description },
};

export default function Home() {
  const faqs = homeFaqs();
  return (
    <main>
      <JsonLd data={[websiteSchema(), faqSchema(faqs)]} />
      <section className="bg-navy text-white">
        <div className="mx-auto max-w-5xl px-4 py-14">
          <h1 className="text-4xl font-bold">Solar, batteries and generators for Sonoma, Napa and Marin homes</h1>
          <p className="mt-4 max-w-2xl text-lg">
            Vital Energy Solutions is a local, family-run installer with 50+ years of combined experience.
            We design, permit, install, and service every system.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <CallButton />
            <a href="#estimate" className="rounded-md bg-white px-5 py-3 font-semibold text-navy">Get a free estimate</a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-10">
        <h2 className="mb-4 text-2xl font-bold">What we install</h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {serviceList.map((s) => (
            <li key={s.slug} className="rounded-lg border p-4">
              <h3 className="text-lg font-bold text-brand">{s.name}</h3>
              <p className="mt-1 text-sm">{s.intro}</p>
              <p className="mt-2 text-sm text-gray-600">Brands: {s.brands.join(", ")}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-6">
        <h2 className="mb-4 text-2xl font-bold">How it works</h2>
        <ol className="grid list-decimal gap-2 pl-5 md:grid-cols-2">
          <li>Free estimate and utility bill review</li>
          <li>Custom design and permitting</li>
          <li>Professional installation and inspection</li>
          <li>Monitoring and ongoing support</li>
        </ol>
      </section>

      <ReviewsStrip />

      <section className="mx-auto max-w-5xl px-4 py-10">
        <h2 className="mb-4 text-2xl font-bold">Cities we serve</h2>
        <ul className="flex flex-wrap gap-3">
          {cities.map((c) => (
            <li key={c.slug}><Link href={`/cities/${c.slug}`} className="rounded-full border px-4 py-1 hover:bg-gray-50">{c.name}</Link></li>
          ))}
        </ul>
      </section>

      <FaqSection faqs={faqs} title="Common questions" />

      <section id="estimate" className="mx-auto max-w-md px-4 py-10">
        <h2 className="mb-4 text-2xl font-bold">Get your free estimate</h2>
        <p className="mb-4">Prefer to talk? <CallButton className="mt-2 w-full" /></p>
        <LeadForm source="home" />
      </section>
    </main>
  );
}
