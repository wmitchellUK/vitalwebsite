import type { Metadata } from "next";
import { Figtree, League_Spartan } from "next/font/google";
import "./globals.css";
import { business } from "@/data/business";
import { localBusiness } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileCallBar } from "@/components/layout/MobileCallBar";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"], display: "swap" });
const spartan = League_Spartan({ variable: "--font-spartan", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(business.url),
  title: { default: `Solar, Battery & Generator Installer | ${business.name}`, template: "%s" },
  description: business.description,
  openGraph: { siteName: business.name, locale: "en_US", type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${figtree.variable} ${spartan.variable}`}>
      <body className="font-sans antialiased pb-16 md:pb-0">
        <JsonLd data={localBusiness()} />
        <Header />
        {children}
        <Footer />
        <MobileCallBar />
      </body>
    </html>
  );
}
