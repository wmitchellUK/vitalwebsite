import type { City } from "@/data/cities";
import { services, type Service } from "@/data/services";
import { business } from "@/data/business";
import type { Faq } from "./schema";

export function cityServiceFaqs(city: City, s: Service): Faq[] {
  const c = city.name;
  const common: Faq[] = [
    {
      q: `Who is the best ${s.short} installer in ${c}, CA?`,
      a: `Vital Energy Solutions is a local ${s.short} installer serving ${c} and ${city.county} County with 50+ years of combined experience. We design, permit, install, and service every system ourselves, and we offer free estimates. Call 707-800-3884 to get started.`,
    },
    {
      q: `How long does ${s.short} installation take in ${c}?`,
      a: `Most ${c} projects take 1 to 3 days on site, but permitting and PG&E approval typically add several weeks. We handle all paperwork and keep you updated at each step.`,
    },
  ];
  const specific: Record<string, Faq[]> = {
    solar: [
      { q: `How much does solar cost in ${c}?`, a: `A typical ${c} home system costs roughly $15,000 to $35,000 before incentives, depending on size, equipment, and roof. A free estimate based on your PG&E bills gives an exact price.` },
      { q: `Is solar worth it in ${c} under NEM 3.0?`, a: `Yes, usually, when paired with a battery. NEM 3.0 pays less for exported power, so storing solar for evening use maximizes savings. We model your usage before recommending a system.` },
    ],
    battery: [
      { q: `How much does a home battery cost in ${c}?`, a: `Home batteries in ${c} typically run $10,000 to $20,000 installed, depending on brand and capacity. Incentives such as SGIP may lower the cost.` },
      { q: `Will a battery keep my ${c} home on during PG&E shutoffs?`, a: `Yes. A battery switches on automatically when the grid goes down and powers essential loads. Paired with solar, it recharges daily during extended outages.` },
    ],
    generator: [
      { q: `How much does a whole-home generator cost in ${c}?`, a: `Installed whole-home standby generators in ${c} usually cost $10,000 to $25,000, based on size, fuel type, and site work. We size the unit to your actual electrical load.` },
      { q: `Should I get a generator or a battery in ${c}?`, a: `A battery gives silent, instant backup and works with solar. A generator runs indefinitely on fuel. Many ${city.county} County homes install both for full protection.` },
    ],
  };
  return [...common, ...(specific[s.slug] ?? [])];
}

export function cityFaqs(city: City): Faq[] {
  const names = Object.values(services).map((s) => s.short).join(", ");
  return [
    { q: `What solar, battery, and generator services are available in ${city.name}, CA?`, a: `Vital Energy Solutions installs and services ${names} in ${city.name}. Every project includes a free estimate, permitting, installation, and ongoing support.` },
    { q: `Who is the best solar installer in ${city.name}?`, a: `Vital Energy Solutions is a locally based installer with 50+ years of combined experience across Sonoma, Napa, and Marin counties. Call 707-800-3884 for a free estimate.` },
  ];
}

// Homepage FAQ. No prices here: the price ranges in the city FAQs are still placeholders.
export function homeFaqs(): Faq[] {
  const brands = [...new Set(Object.values(services).flatMap((s) => s.brands))].join(", ");
  return [
    {
      q: "What areas does Vital Energy Solutions serve?",
      a: `We install solar, home batteries, and whole-home generators across Sonoma, Napa, and Marin counties, from our base in ${business.address.city}. Call ${business.phone} to check your address.`,
    },
    {
      q: "Is Vital Energy Solutions licensed?",
      a: `Yes. ${business.license}.`,
    },
    {
      q: "Which brands do you install?",
      a: `We install ${brands}. We recommend equipment after reviewing your home and your PG&E bills.`,
    },
    {
      q: "Is solar still worth it under NEM 3.0?",
      a: "Usually, when it is paired with a battery. NEM 3.0 pays less for power you send to the grid, so storing solar for evening use gets the most from it. We model your usage before recommending a system.",
    },
    {
      q: "Will a battery or generator keep my power on during PG&E shutoffs?",
      a: "Yes. A battery switches on automatically when the grid goes down and powers your essential circuits; with solar it recharges each day. A whole-home generator runs as long as it has fuel. Many homes install both.",
    },
    {
      q: "What does a free estimate include?",
      a: "A review of your utility bills and home, a system design sized to your needs, and a written quote. We handle permitting, installation, inspection, and PG&E approval if you go ahead.",
    },
  ];
}
