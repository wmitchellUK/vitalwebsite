import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { imageSize } from "image-size";

const sizes = new Map<string, { width: number; height: number } | null>();

/** Intrinsic size of a file under public/, or null for remote or missing files. */
export function localImageSize(src: string): { width: number; height: number } | null {
  if (!src.startsWith("/")) return null;
  if (sizes.has(src)) return sizes.get(src)!;
  const file = join(process.cwd(), "public", decodeURIComponent(src.split(/[?#]/)[0]));
  let r: { width: number; height: number } | null = null;
  if (existsSync(file)) {
    const d = imageSize(readFileSync(file));
    if (d.width && d.height) r = { width: d.width, height: d.height };
  }
  sizes.set(src, r);
  return r;
}

// Generated 1200x630 card from app/opengraph-image.tsx. logo.png (459x79) is too small for share previews.
export const DEFAULT_OG_IMAGE = "/opengraph-image";

/** Frontmatter image if it exists in public/, else the site default (with a build warning). */
export function ogImage(image: string | undefined, where: string): string {
  if (image && localImageSize(image)) return image;
  if (image) console.warn(`[content] ${where}: image not found in public/: ${image}`);
  return DEFAULT_OG_IMAGE;
}
