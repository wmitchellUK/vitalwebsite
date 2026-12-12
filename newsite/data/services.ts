export type ServiceSlug = "solar" | "battery" | "generator";

export interface Service {
  slug: ServiceSlug;
  name: string; // "Solar Installation"
  short: string; // "solar"
  brands: string[];
  intro: string;
  benefits: string[];
  process: string[];
}

export const services: Record<ServiceSlug, Service> = {
  solar: {
    slug: "solar",
    name: "Solar Installation",
    short: "solar",
    brands: ["Enphase", "Tesla"],
    intro:
      "Rooftop solar cuts your PG&E bill and locks in energy costs for 25+ years.",
    benefits: [
      "Lower monthly utility bills",
      "Higher home value",
      "Federal and local incentives",
      "25+ year panel warranties",
    ],
    process: [
      "Free estimate and bill review",
      "Custom system design",
      "Permitting and utility paperwork",
      "Installation and inspection",
      "Monitoring and ongoing support",
    ],
  },
  battery: {
    slug: "battery",
    name: "Battery Storage",
    short: "battery storage",
    brands: ["Enphase", "Tesla Powerwall", "Franklin"],
    intro:
      "A home battery keeps lights, fridge, and Wi-Fi on during outages and shifts solar power to expensive evening hours.",
    benefits: [
      "Backup power during PSPS shutoffs",
      "Beat time-of-use rates",
      "Store excess solar",
      "Quiet, no-fuel operation",
    ],
    process: [
      "Review your usage and critical loads",
      "Size the battery system",
      "Permit and install",
      "Commission and app setup",
    ],
  },
  generator: {
    slug: "generator",
    name: "Whole-Home Generator",
    short: "whole-home generator",
    brands: ["Generac"],
    intro:
      "A standby generator starts automatically when the grid fails and runs your whole home on natural gas or propane.",
    benefits: [
      "Automatic start within seconds",
      "Powers the entire home",
      "Pairs with solar and battery",
      "Free 7-year warranty promotion on select Generac units",
    ],
    process: [
      "Site visit and load calculation",
      "Generator and fuel selection",
      "Permit, pad, and gas/electrical work",
      "Install, test, and maintenance plan",
    ],
  },
};

export const serviceList = Object.values(services);
