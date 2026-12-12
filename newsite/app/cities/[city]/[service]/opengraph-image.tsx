import { ogCard, ogContentType, ogSize } from "@/lib/og";
import { cities, getCity } from "@/data/cities";
import { serviceList, services, type ServiceSlug } from "@/data/services";
import { business } from "@/data/business";

export const alt = `${business.name}: local installer`;
export const size = ogSize;
export const contentType = ogContentType;

// Same params as the page, so every card is rendered at build.
export const generateStaticParams = () =>
  cities.flatMap((c) => serviceList.map((s) => ({ city: c.slug, service: s.slug })));

export default async function Image({ params }: { params: Promise<{ city: string; service: string }> }) {
  const p = await params;
  const city = getCity(p.city);
  const s = services[p.service as ServiceSlug];
  return ogCard({
    eyebrow: city ? `${city.name}, CA` : "Sonoma, Napa & Marin",
    title: s ? `${s.name} from a local, licensed installer` : "Solar, batteries and generators",
  });
}
