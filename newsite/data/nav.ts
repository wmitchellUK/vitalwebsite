// Which pages appear in the header and footer. Content decision, kept in one place.
export interface NavLink { label: string; href: string }

export const headerNav: NavLink[] = [
  { label: "Residential", href: "/residential" },
  { label: "Service areas", href: "/cities" },
  { label: "Blog", href: "/blog" },
  { label: "About", href: "/about-us" },
  { label: "Contact", href: "/contact-vital" },
];

export const footerNav: { heading: string; links: NavLink[] }[] = [
  {
    heading: "Residential",
    links: [
      { label: "Solar installation", href: "/residential-solar-installations" },
      { label: "Battery storage", href: "/residential-battery-storage" },
      { label: "Generators", href: "/residential-generators" },
      { label: "Solar and battery maintenance", href: "/solar-maintenance" },
      { label: "Generator maintenance", href: "/resi-gen-maintenance" },
    ],
  },
  {
    heading: "Commercial",
    links: [
      { label: "Commercial solar", href: "/commercial-solar-installations" },
      { label: "Commercial battery storage", href: "/commercial-battery-storage" },
      { label: "Commercial generators", href: "/commercial-generators" },
      { label: "Micro grids", href: "/micro-grids" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About us", href: "/about-us" },
      { label: "Blog", href: "/blog" },
      { label: "Incentives and rebates", href: "/incentives-rebates" },
      { label: "Community outreach", href: "/community-outreach" },
      { label: "Careers", href: "/careers" },
      { label: "Contact", href: "/contact-vital" },
    ],
  },
];

export const legalNav: NavLink[] = [
  { label: "Privacy policy", href: "/privacy-policy" },
  { label: "Terms", href: "/terms" },
];
