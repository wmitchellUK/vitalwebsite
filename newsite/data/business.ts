// Single source of truth for NAP. Never hardcode these elsewhere.
export const business = {
  name: "Vital Energy Solutions",
  url: "https://vitalenergysolar.com",
  phone: "707-800-3884",
  phoneE164: "+17078003884",
  email: "power@vitalenergysolar.com",
  address: {
    street: "7064 Corline Ct B5",
    city: "Sebastopol",
    region: "CA",
    postalCode: "95472",
    country: "US",
  },
  geo: { lat: 38.3900758, lng: -122.8169216 },
  hours: "Mo-Su 00:00-23:59",
  // From the old site footer.
  license: "Licensed & insured electrical & plumbing contractor since 1971, C10 & C36 Lic# 1114654",
  description:
    "Solar panel installation, battery storage, and generator systems in Sonoma, Napa, and Marin counties, with 50+ years of combined experience.",
  // Served from public/. 512x512 (Google wants a logo at least 112x112). Made from public/logo.png;
  // the old WordPress logo (Lotus-Logo-Local-Power.jpg) is not in the mirror. Replace with an original square file if the owner has one.
  logo: "https://vitalenergysolar.com/logo-square.png",
  sameAs: [
    "https://www.facebook.com/vitalenergysolar",
    "https://twitter.com/vitalenergy6",
    "https://www.instagram.com/vitalenergysolutions/",
    "https://www.linkedin.com/company/vital-energy-solar",
    "https://www.youtube.com/@vitalenergysolutions8333",
  ],
} as const;
