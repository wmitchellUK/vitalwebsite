import { notFound } from "next/navigation";

// Target of the proxy.ts rewrite for unknown paths. Renders the app's 404 UI at build time.
export default function NotFoundRoute() {
  notFound();
}
