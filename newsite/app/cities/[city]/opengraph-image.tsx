import { ogCard, ogContentType, ogSize } from "@/lib/og";
import { getCity } from "@/data/cities";
import { business } from "@/data/business";

export const alt = `${business.name}: local solar, battery and generator installer`;
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image({ params }: { params: Promise<{ city: string }> }) {
  const city = getCity((await params).city);
  return ogCard({
    eyebrow: city ? `${city.name}, CA` : "Sonoma, Napa & Marin",
    title: "Solar, batteries and generators, installed by a local team",
  });
}
