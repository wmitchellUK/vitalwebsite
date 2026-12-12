// Checks every root-relative link in content MDX and data/nav.ts against known routes.
// Fails (exit 1) in CI, warns locally. Run: npm run check:links (also runs before build and dev).
// Also writes lib/generated/known-routes.json for proxy.ts.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { cities } from "../data/cities";
import { serviceList } from "../data/services";
import { headerNav, footerNav, legalNav } from "../data/nav";
import { legacyRedirects } from "../lib/redirects";
import { getAllContent, getListedPosts } from "../lib/content";
import { blogIndex } from "../data/blog";

const routes = new Set<string>(["/", "/cities", "/blog"]);
for (const c of cities) {
  routes.add(`/cities/${c.slug}`);
  for (const s of serviceList) routes.add(`/cities/${c.slug}/${s.slug}`);
}
for (const c of getAllContent()) routes.add(`/${c.slug}`);
const pages = Math.ceil(getListedPosts().length / blogIndex.perPage);
for (let n = 2; n <= pages; n++) routes.add(`/blog/page/${n}`);
for (const r of legacyRedirects()) routes.add(r.source);

// proxy.ts reads this list to send a real 404 status for unknown paths (see proxy.ts).
mkdirSync(join(process.cwd(), "lib/generated"), { recursive: true });
writeFileSync(join(process.cwd(), "lib/generated/known-routes.json"), JSON.stringify([...routes].sort(), null, 1) + "\n");

// Known gaps the owner has deferred (HANDOFF.md, "OUTSTANDING"): the place pages are not built or redirected yet.
// Links to these warn but do not fail CI. Remove each entry once the page is built or redirected; empty this before cutover.
const DEFERRED = new Set(["/anderson-valley", "/small-vine", "/franklin", "/gold-country"]);

const bad: string[] = [];
const deferred: string[] = [];
const check = (where: string, href: string) => {
  if (!href.startsWith("/") || href.startsWith("//")) return;
  const path = href.split(/[?#]/)[0].replace(/(.)\/$/, "$1");
  if (/\.(png|jpe?g|webp|gif|svg|pdf)$/i.test(path)) return; // assets
  if (!routes.has(path)) (DEFERRED.has(path) ? deferred : bad).push(`${where}: ${href}`);
};

for (const dir of ["blog", "pages"]) {
  const base = join(process.cwd(), "content", dir);
  for (const f of readdirSync(base).filter((f) => f.endsWith(".mdx"))) {
    const text = readFileSync(join(base, f), "utf8");
    for (const m of text.matchAll(/\]\((\/[^)\s"]*)/g)) check(`content/${dir}/${f}`, m[1]);
    for (const m of text.matchAll(/href="(\/[^"]*)"/g)) check(`content/${dir}/${f}`, m[1]);
  }
}
for (const l of [...headerNav, ...footerNav.flatMap((g) => g.links), ...legalNav]) check("data/nav.ts", l.href);

if (deferred.length) console.warn(`check:links: ${deferred.length} link(s) to deferred place pages (fix before cutover):\n  ${deferred.join("\n  ")}`);
if (!bad.length) {
  console.log(`check:links: ${routes.size} routes known, 0 unresolved links`);
} else {
  const ci = !!process.env.CI;
  console[ci ? "error" : "warn"](`check:links: ${bad.length} unresolved link(s):\n  ${bad.join("\n  ")}`);
  if (ci) process.exit(1);
}
