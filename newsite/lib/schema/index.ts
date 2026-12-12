import { business as b } from "@/data/business";
import type { City } from "@/data/cities";
import type { Service } from "@/data/services";

export const orgId = `${b.url}/#organization`;
export const abs = (path: string) => `${b.url}${path}`;

export interface Faq { q: string; a: string }

export function localBusiness() {
  return {
    "@context": "https://schema.org",
    "@type": ["Electrician", "HomeAndConstructionBusiness"],
    "@id": orgId,
    name: b.name,
    url: b.url,
    telephone: b.phoneE164,
    email: b.email,
    description: b.description,
    logo: b.logo,
    image: b.logo,
    priceRange: "$$",
    openingHours: b.hours,
    sameAs: b.sameAs,
    address: {
      "@type": "PostalAddress",
      streetAddress: b.address.street,
      addressLocality: b.address.city,
      addressRegion: b.address.region,
      postalCode: b.address.postalCode,
      addressCountry: b.address.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: b.geo.lat, longitude: b.geo.lng },
  };
}

export function serviceSchema(city: City, s: Service, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `${s.name} in ${city.name}, CA`,
    serviceType: s.name,
    url: abs(path),
    provider: { "@id": orgId },
    areaServed: { "@type": "City", name: `${city.name}, CA` },
  };
}

export function faqSchema(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: abs(it.path),
    })),
  };
}
