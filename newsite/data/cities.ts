import type { ServiceSlug } from "./services";

export interface City {
  slug: string; // "napa-ca"
  name: string;
  county: "Sonoma" | "Napa" | "Marin";
  geo: { lat: number; lng: number };
  nearby: string[];
  /** Existing WordPress paths (no slashes) used to build 301 redirects. */
  legacy: { hub: string } & Partial<Record<ServiceSlug, string>>;
}

const L = "solar-energy-battery-generator";

export const cities: City[] = [
  { slug: "santa-rosa-ca", name: "Santa Rosa", county: "Sonoma", geo: { lat: 38.4405, lng: -122.7144 }, nearby: ["fountaingrove-ca", "larkfield-ca", "sebastopol-ca", "kenwood-ca"],
    legacy: { hub: "santa-rosa-ca", solar: "santa-rosa-ca/solar-installation-in-santa-rosa-ca", battery: "santa-rosa-ca/battery-storage-in-santa-rosa-ca", generator: "santa-rosa-ca/standby-generator-in-santa-rosa-ca" } },
  { slug: "napa-ca", name: "Napa", county: "Napa", geo: { lat: 38.2975, lng: -122.2869 }, nearby: ["calistoga-ca", "st-helena-ca", "kenwood-ca"],
    legacy: { hub: "solar-energy-in-napa-ca-battery-generator", solar: "solar-energy-in-napa-ca-battery-generator/best-among-solar-companies-in-napa-ca", battery: "solar-energy-in-napa-ca-battery-generator/battery-storage-in-napa-ca", generator: "solar-energy-in-napa-ca-battery-generator/whole-home-generator-cost-in-napa-ca" } },
  { slug: "sebastopol-ca", name: "Sebastopol", county: "Sonoma", geo: { lat: 38.4021, lng: -122.8239 }, nearby: ["santa-rosa-ca", "bodega-bay-ca", "larkfield-ca"],
    legacy: { hub: "solar-energy-generators-in-sebastopol-ca", solar: "solar-energy-generators-in-sebastopol-ca/solar-installation-in-sebastopol-ca", battery: "solar-energy-generators-in-sebastopol-ca/solar-battery-storage-in-sebastopol-ca", generator: "solar-energy-generators-in-sebastopol-ca/whole-home-generator-in-sebastopol-ca" } },
  { slug: "kenwood-ca", name: "Kenwood", county: "Sonoma", geo: { lat: 38.4146, lng: -122.5469 }, nearby: ["glen-ellen-ca", "santa-rosa-ca", "st-helena-ca"],
    legacy: { hub: `${L}-kenwood-ca`, solar: `${L}-kenwood-ca/solar-installation-company-in-kenwood-ca`, battery: `${L}-kenwood-ca/battery-storage-in-kenwood-ca`, generator: `${L}-kenwood-ca/whole-home-generator-cost-in-kenwood-ca` } },
  { slug: "glen-ellen-ca", name: "Glen Ellen", county: "Sonoma", geo: { lat: 38.3647, lng: -122.5336 }, nearby: ["kenwood-ca", "santa-rosa-ca", "napa-ca"],
    legacy: { hub: `${L}-glen-ellen-ca`, solar: `${L}-glen-ellen-ca/solar-installation-in-glen-ellen-ca`, battery: `${L}-glen-ellen-ca/battery-storage-in-glen-ellen-ca`, generator: `${L}-glen-ellen-ca/home-generator-installation-glen-ellen-ca` } },
  { slug: "calistoga-ca", name: "Calistoga", county: "Napa", geo: { lat: 38.5788, lng: -122.5797 }, nearby: ["st-helena-ca", "napa-ca"],
    legacy: { hub: "solar-energy-battery-generator-in-calistoga", solar: "solar-energy-battery-generator-in-calistoga/solar-installation-company-in-calistoga-ca", battery: "solar-energy-battery-generator-in-calistoga/battery-storage-in-calistoga-ca", generator: "solar-energy-battery-generator-in-calistoga/whole-home-generator-cost-in-calistoga-ca" } },
  { slug: "st-helena-ca", name: "St. Helena", county: "Napa", geo: { lat: 38.5052, lng: -122.4703 }, nearby: ["calistoga-ca", "napa-ca"],
    legacy: { hub: "solar-energy-battery-generator-in-st-helena", solar: "solar-energy-battery-generator-in-st-helena/solar-installation-company-in-st-helena-ca", battery: "solar-energy-battery-generator-in-st-helena/top-solar-battery-storage-in-st-helena-ca", generator: "solar-energy-battery-generator-in-st-helena/whole-home-generator-cost-in-st-helena-ca" } },
  { slug: "san-rafael-ca", name: "San Rafael", county: "Marin", geo: { lat: 37.9735, lng: -122.5311 }, nearby: ["novato-ca"],
    legacy: { hub: "solar-energy-battery-generator-in-san-rafael", solar: "solar-energy-battery-generator-in-san-rafael/best-among-solar-companies-in-san-rafael-ca", battery: "solar-energy-battery-generator-in-san-rafael/battery-storage-in-san-rafael-ca", generator: "solar-energy-battery-generator-in-san-rafael/whole-home-generator-cost-in-san-rafael-ca" } },
  { slug: "novato-ca", name: "Novato", county: "Marin", geo: { lat: 38.1074, lng: -122.5697 }, nearby: ["san-rafael-ca"],
    legacy: { hub: `${L}-novato-ca`, solar: `${L}-novato-ca/solar-installation-company-in-novato-ca`, battery: `${L}-novato-ca/battery-storage-in-novato-ca`, generator: `${L}-novato-ca/whole-home-generator-cost-in-novato-ca` } },
  { slug: "larkfield-ca", name: "Larkfield-Wikiup", county: "Sonoma", geo: { lat: 38.5038, lng: -122.7414 }, nearby: ["santa-rosa-ca", "fountaingrove-ca", "sebastopol-ca"],
    legacy: { hub: `${L}-larkfield-ca`, solar: `${L}-larkfield-ca/solar-installation-company-in-larkfield-ca`, battery: `${L}-larkfield-ca/battery-storage-in-larkfield-ca`, generator: `${L}-larkfield-ca/whole-home-generator-in-larkfield-ca` } },
  { slug: "fountaingrove-ca", name: "Fountaingrove", county: "Sonoma", geo: { lat: 38.4752, lng: -122.7079 }, nearby: ["santa-rosa-ca", "larkfield-ca", "kenwood-ca"],
    legacy: { hub: "solar-energy-generators-in-fountaingrove-ca", solar: "solar-energy-generators-in-fountaingrove-ca/solar-installation-company-in-fountaingrove-ca", battery: "solar-energy-generators-in-fountaingrove-ca/solar-battery-storage-fountaingrove-ca", generator: "solar-energy-generators-in-fountaingrove-ca/whole-home-generator-cost-fountaingrove-ca" } },
  { slug: "bodega-bay-ca", name: "Bodega Bay", county: "Sonoma", geo: { lat: 38.3333, lng: -123.0486 }, nearby: ["sebastopol-ca", "santa-rosa-ca"],
    legacy: { hub: `${L}-bodega-bay-ca`, solar: `${L}-bodega-bay-ca/solar-installation-company-in-bodega-bay-ca`, battery: `${L}-bodega-bay-ca/battery-storage-in-bodega-bay-ca`, generator: `${L}-bodega-bay-ca/whole-home-generator-cost-in-bodega-bay-ca` } },
];

export const getCity = (slug: string) => cities.find((c) => c.slug === slug);
