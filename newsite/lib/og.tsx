import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { business } from "@/data/business";

// Shared Open Graph card for the generated opengraph-image routes (home, city, city x service).
// Twitter falls back to these images, so no twitter-image files are needed.
export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

// Sync read on purpose: with Cache Components an async file read stops build-time prerendering,
// which made every card render on request.
let logo: string | undefined;
const logoDataUrl = () => (logo ??= `data:image/png;base64,${readFileSync(join(process.cwd(), "public/logo.png")).toString("base64")}`);

// League Spartan 700 (the site's heading font), from @fontsource/league-spartan 5.3.1, OFL (lib/fonts/league-spartan-OFL.txt).
// .woff, because ImageResponse (Satori) cannot read .woff2. It is the only font loaded, so all card text renders in it.
let spartan: Buffer | undefined;
const spartanBold = () => (spartan ??= readFileSync(join(process.cwd(), "lib/fonts/league-spartan-latin-700-normal.woff")));
const heading = { fontFamily: "League Spartan", fontWeight: 700 } as const;

export async function ogCard({ eyebrow, title }: { eyebrow: string; title: string }) {
  const src = logoDataUrl();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#ffffff" }}>
        <div style={{ display: "flex", height: 16, background: "#007aab" }} />
        <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "56px 72px 0" }}>
          {/* logo.png is 459x79. ImageResponse (Satori) needs a plain img, not next/image. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} width={459} height={79} alt="" />
          <div style={{ display: "flex", marginTop: 48, fontSize: 30, color: "#bf5500", ...heading, textTransform: "uppercase", letterSpacing: 2 }}>
            {eyebrow}
          </div>
          <div style={{ display: "flex", marginTop: 16, fontSize: title.length > 48 ? 58 : 68, lineHeight: 1.1, color: "#173040", ...heading }}>
            {title}
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#173040", color: "#ffffff", padding: "28px 72px", fontSize: 32 }}>
          <div style={{ display: "flex", ...heading }}>Free estimates · {business.phone}</div>
          <div style={{ display: "flex", color: "#fca633" }}>Sonoma · Napa · Marin</div>
        </div>
      </div>
    ),
    { ...ogSize, fonts: [{ name: "League Spartan", data: spartanBold(), weight: 700, style: "normal" }] },
  );
}
