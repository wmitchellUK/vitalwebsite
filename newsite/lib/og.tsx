import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { business } from "@/data/business";

// Shared Open Graph card for the generated opengraph-image routes (home, city, city x service).
// Twitter falls back to these images, so no twitter-image files are needed.
export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

let logo: Promise<string> | undefined;
const logoDataUrl = () =>
  (logo ??= readFile(join(process.cwd(), "public/logo.png")).then((b) => `data:image/png;base64,${b.toString("base64")}`));

export async function ogCard({ eyebrow, title }: { eyebrow: string; title: string }) {
  const src = await logoDataUrl();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#ffffff" }}>
        <div style={{ display: "flex", height: 16, background: "#007aab" }} />
        <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "56px 72px 0" }}>
          {/* logo.png is 459x79. ImageResponse (Satori) needs a plain img, not next/image. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} width={459} height={79} alt="" />
          <div style={{ display: "flex", marginTop: 48, fontSize: 30, color: "#bf5500", fontWeight: 700, textTransform: "uppercase", letterSpacing: 2 }}>
            {eyebrow}
          </div>
          <div style={{ display: "flex", marginTop: 16, fontSize: title.length > 48 ? 58 : 68, lineHeight: 1.1, color: "#173040", fontWeight: 700 }}>
            {title}
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#173040", color: "#ffffff", padding: "28px 72px", fontSize: 32 }}>
          <div style={{ display: "flex", fontWeight: 700 }}>Free estimates · {business.phone}</div>
          <div style={{ display: "flex", color: "#fca633" }}>Sonoma · Napa · Marin</div>
        </div>
      </div>
    ),
    ogSize,
  );
}
