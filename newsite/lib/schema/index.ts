import { business as b } from "@/data/business";
import type { City } from "@/data/cities";
import type { Service } from "@/data/services";
import type { ContentMeta } from "@/lib/content";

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

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${b.url}/#website`,
    name: b.name,
    url: b.url,
    inLanguage: "en-US",
    publisher: { "@id": orgId },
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


const absUrl = (u: string) => (/^https?:/.test(u) ? u : abs(u));

export function blogPostingSchema(post: ContentMeta, image: string) {
  const url = abs(`/${post.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title.slice(0, 110),
    description: post.description,
    image: absUrl(image),
    ...(post.date && { datePublished: post.date, dateModified: post.updated ?? post.date }),
    author: post.author ? { "@type": "Person", name: post.author } : { "@id": orgId },
    publisher: { "@id": orgId, "@type": "Organization", name: b.name, logo: { "@type": "ImageObject", url: b.logo } },
    mainEntityOfPage: url,
    url,
    wordCount: post.wordCount,
  };
}

const PAGE_TYPES: Record<string, string> = { "about-us": "AboutPage", "contact-vital": "ContactPage" };

export function webPageSchema(page: ContentMeta) {
  return {
    "@context": "https://schema.org",
    "@type": PAGE_TYPES[page.slug] ?? "WebPage",
    name: page.title,
    description: page.description,
    url: abs(`/${page.slug}`),
    isPartOf: { "@type": "WebSite", name: b.name, url: b.url },
    publisher: { "@id": orgId },
    ...(page.updated && { dateModified: page.updated }),
  };
}
