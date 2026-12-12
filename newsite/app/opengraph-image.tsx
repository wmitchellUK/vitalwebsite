import { ogCard, ogContentType, ogSize } from "@/lib/og";
import { business } from "@/data/business";

export const alt = `${business.name}: solar, battery and generator installer`;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogCard({ eyebrow: business.name, title: "Solar, batteries and generators for Sonoma, Napa and Marin homes" });
}
