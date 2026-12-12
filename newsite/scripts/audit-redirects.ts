import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { cities } from "../data/cities";
import { serviceList } from "../data/services";
import { legacyRedirects } from "../lib/redirects";

const MIRROR = resolve(__dirname, "../../site/vitalenergysolar.com");
const SKIP_TOP = /^(wp-.*|feed|xmlrpc.*)$/;
const args = new Set(process.argv.slice(2));
const json = args.has("--json");
const strict = args.has("--strict");

if (!existsSync(MIRROR)) {
  console.error(`Mirror not found: ${MIRROR}`);
  process.exit(1);
}

// Mirror paths: every directory holding index.html. Root = "".
const mirror = new Set<string>();
const skipped = new Set<string>();
const walk = (dir: string, rel: string) => {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (!statSync(full).isDirectory()) continue;
    const r = rel ? `${rel}/${name}` : name;
    if (!rel && SKIP_TOP.test(name)) { skipped.add(name); continue; }
    if (existsSync(join(full, "index.html"))) mirror.add(r);
    walk(full, r);
  }
};
if (existsSync(join(MIRROR, "index.html"))) mirror.add("");
walk(MIRROR, "");
if (mirror.size === 0) {
  console.error("Mirror has no pages.");
  process.exit(1);
}

const readJson = <T,>(p: string, d: T): T => {
  const f = resolve(__dirname, p);
  return existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as T) : d;
};
const extra = readJson<{ routes: string[] }>("audit/new-routes.json", { routes: [] }).routes;
const ignore = readJson<{ ignore: { pattern: string; reason: string }[] }>("audit/ignore.json", { ignore: [] }).ignore;

const newRoutes = new Set<string>([
  "/", "/cities",
  ...cities.flatMap((c) => [`/cities/${c.slug}`, ...serviceList.map((s) => `/cities/${c.slug}/${s.slug}`)]),
  ...extra,
]);

const redirects = legacyRedirects();
const sources = redirects.map((r) => r.source);
const sourceSet = new Set(sources);

const toRe = (p: string) =>
  new RegExp("^" + p.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$");
const ignoreRes = ignore.map((i) => ({ ...i, re: toRe(i.pattern), hits: 0 }));
const isIgnored = (p: string) => {
  let hit = false;
  for (const i of ignoreRes) if (i.re.test(p)) { i.hits++; hit = true; }
  return hit;
};

const mirrorUrls = [...mirror].map((p) => `/${p}`);
const mirrorSet = new Set(mirrorUrls);

const badSource = redirects.filter((r) => !mirrorSet.has(r.source)).map((r) => r.source);
const unmapped = mirrorUrls.filter((u) => u !== "/" && !sourceSet.has(u) && !newRoutes.has(u) && !isIgnored(u.slice(1)));
const badDest = redirects.filter((r) => !newRoutes.has(r.destination)).map((r) => `${r.source} -> ${r.destination}`);
const seen = new Set<string>();
const dupes = [...new Set(sources.filter((s) => (seen.has(s) ? true : (seen.add(s), false))))];
const chains = redirects.filter((r) => sourceSet.has(r.destination)).map((r) => `${r.source} -> ${r.destination}`);

const norm = (s: string) => s.toLowerCase().replace(/\/+$/, "");
const mirrorNorm = new Map(mirrorUrls.map((u) => [norm(u), u]));
const variants = badSource
  .filter((s) => mirrorNorm.has(norm(s)))
  .map((s) => `${s} ~ ${mirrorNorm.get(norm(s))}`);
const unusedIgnore = ignoreRes.filter((i) => i.hits === 0).map((i) => i.pattern);

const errors = badSource.length + unmapped.length + badDest.length + dupes.length + chains.length;
const warnings = variants.length + unusedIgnore.length;
const fail = errors > 0 || (strict && warnings > 0);

const report = {
  mirrorUrls: mirrorUrls.length,
  redirects: redirects.length,
  skippedTopLevel: [...skipped],
  badSource, unmapped, badDest, duplicateSources: dupes, chains,
  variants, unusedIgnore,
  pass: !fail,
};

if (json) {
  console.log(JSON.stringify(report, null, 2));
} else {
  const sec = (t: string, a: string[]) => {
    if (a.length) console.log(`\n${t} (${a.length})\n${a.map((x) => `  ${x}`).join("\n")}`);
  };
  if (skipped.size) console.log(`Skipped top-level: ${[...skipped].join(", ")}`);
  sec("ERROR bad source: no mirror page", badSource);
  sec("ERROR unmapped mirror URL", unmapped);
  sec("ERROR bad destination", badDest);
  sec("ERROR duplicate source", dupes);
  sec("ERROR chain or loop", chains);
  sec("WARN case/slash variant", variants);
  sec("WARN unused ignore entry", unusedIgnore);
  console.log(
    `\n${mirrorUrls.length} mirror URLs | ${redirects.length} redirects | ${badSource.length} bad source | ${unmapped.length} unmapped | ${badDest.length} bad dest | ${fail ? "FAIL" : "PASS"}`,
  );
}
process.exit(fail ? 1 : 0);
