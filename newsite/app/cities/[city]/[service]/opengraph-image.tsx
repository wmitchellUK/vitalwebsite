import { ogCard, ogContentType, ogSize } from "@/lib/og";
import { getCity } from "@/data/cities";
import { services, type ServiceSlug } from "@/data/services";
import { business } from "@/data/business";

export const alt = `${business.name}: local installer`;
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image({ params }: { params: Promise<{ city: string; service: string }> }) {
  const p = await params;
  const city = getCity(p.city);
  const s = services[p.service as ServiceSlug];
  return ogCard({
    eyebrow: city ? `${city.name}, CA` : "Sonoma, Napa & Marin",
    title: s ? `${s.name} from a local, licensed installer` : "Solar, batteries and generators",
  });
}
