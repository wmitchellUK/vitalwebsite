import { NextResponse, type NextRequest } from "next/server";
import knownRoutes from "./lib/generated/known-routes.json";

// With Cache Components the prerendered shell is sent before a page can call notFound(),
// so unknown paths would return 200 (soft 404). Check page paths here, before streaming.
// The list is written by scripts/check-links.ts (prebuild / predev).
const known = new Set<string>(knownRoutes);

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname.replace(/(.)\/$/, "$1");
  if (known.has(path)) return;
  return NextResponse.rewrite(new URL("/not-found", request.url), { status: 404 });
}

export const config = {
  // Page-like paths only: skip API, Next internals, metadata routes and files with an extension.
  // Generated Open Graph images (/opengraph-image, /cities/x/opengraph-image) have no extension, so skip them by name.
  matcher: ["/((?!api/|_next/|.*\\.[a-z0-9]+$|(?:.*/)?(?:opengraph|twitter)-image).*)"],
};
