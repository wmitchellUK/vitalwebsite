import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createHash } from "node:crypto";
import * as cheerio from "cheerio";
import type { AnyNode } from "domhandler";
import TurndownService from "turndown";
import { legacyRedirects } from "../lib/redirects";

const ROOT = resolve(__dirname, "..");
const MIRROR = resolve(ROOT, "../site/vitalenergysolar.com");
const MANIFEST = join(ROOT, "scripts/migrate/manifest.json");
const REPORT = join(ROOT, "scripts/migrate/report.md");
const SKIP_TOP = /^(wp-.*|feed|xmlrpc.*)$/;
const TYPES = ["blog", "page", "service-hub", "skip", "unclassified"] as const;
type Type = (typeof TYPES)[number];
// rewritten: the file has been through the SEO rewrite (content-seo-rewrite.spec.md); seo:lint must pass on it.
// edited: the file has hand edits but is not rewritten yet. The script overwrites neither without --force-rewritten.
type Entry = { path: string; type: Type; reason?: string; rewritten?: boolean; edited?: boolean };

const argv = process.argv.slice(2);
const has = (f: string) => argv.includes(f);
const only = argv.includes("--only") ? argv[argv.indexOf("--only") + 1] : undefined;
const dry = has("--dry-run");
const force = has("--force");
const forceRewritten = has("--force-rewritten");

if (!existsSync(MIRROR)) { console.error(`Mirror not found: ${MIRROR}`); process.exit(1); }

const paths: string[] = [];
const walk = (dir: string, rel: string) => {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (!statSync(full).isDirectory()) continue;
    const r = rel ? `${rel}/${name}` : name;
    if (!rel && SKIP_TOP.test(name)) continue;
    if (existsSync(join(full, "index.html"))) paths.push(r);
    walk(full, r);
  }
};
walk(MIRROR, "");
paths.sort();

const redirectSources = new Set(legacyRedirects().map((r) => r.source.replace(/^\//, "")));
const PLACE_LIKE = new Set(["anderson-valley", "franklin", "small-vine", "gold-country"]);
const load = (p: string) => cheerio.load(readFileSync(join(MIRROR, p, "index.html"), "utf8"));

const classify = (p: string): Entry => {
  if (/^(category|comments|feed)(\/|$)/.test(p) || /\/(feed|comments)$/.test(p)) return { path: p, type: "skip", reason: "feed/category/comments" };
  if (redirectSources.has(p)) return { path: p, type: "skip", reason: "built from template" };
  if (PLACE_LIKE.has(p)) return { path: p, type: "unclassified", reason: "looks like a place, not a city: human decision" };
  const $ = load(p);
  const isPost = !!$('meta[property="article:published_time"]').attr("content") && $("div.et_pb_post_content").length > 0;
  if (isPost) return { path: p, type: "blog" };
  if ($(".et_pb_text_inner").length) return { path: p, type: "page" };
  return { path: p, type: "unclassified", reason: "no known content selector" };
};

// Manifest: keep human edits, add new paths, drop vanished ones.
const prior: Entry[] = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : [];
const priorMap = new Map(prior.map((e) => [e.path, e]));
const manifest = paths.map((p) => priorMap.get(p) ?? classify(p));
const manifestJson = JSON.stringify(manifest, null, 2) + "\n";
const counts = (es: Entry[]) => Object.fromEntries(TYPES.map((t) => [t, es.filter((e) => e.type === t).length]));

if (!prior.length) {
  if (!dry) { mkdirSync(dirname(MANIFEST), { recursive: true }); writeFileSync(MANIFEST, manifestJson); }
  console.log(`${dry ? "[dry] " : ""}Draft manifest ${prior.length ? "updated" : "written"}: ${paths.length} paths`, counts(manifest));
  console.log("Review scripts/migrate/manifest.json, then re-run to migrate.");
  process.exit(0);
}
if (has("--manifest-only")) {
  if (!dry) writeFileSync(MANIFEST, manifestJson);
  console.log("Manifest updated", counts(manifest));
  process.exit(0);
}

// ---- Conversion ----
const td = new TurndownService({ headingStyle: "atx", bulletListMarker: "-", codeBlockStyle: "fenced" });
td.remove(["script", "style", "noscript", "form", "iframe"]);

const warnings: Record<string, string[]> = {};
const warn = (p: string, m: string) => (warnings[p] ??= []).push(m);
const missingImages = new Set<string>();
const copied = new Set<string>();
const newSlugs = new Set(manifest.filter((e) => e.type === "blog" || e.type === "page" || e.type === "service-hub").map((e) => e.path));
const redirectMap = new Map(legacyRedirects().map((r) => [r.source.replace(/^\//, ""), r.destination]));

const yamlStr = (s: string) => JSON.stringify(s);
const stripHost = (u: string) => u.replace(/^https?:\/\/(www\.)?vitalenergysolar\.com/i, "");

const copyImage = (p: string, src: string, outDir: string): string => {
  const rel = stripHost(src).split(/[?#]/)[0].replace(/^(\.\.?\/)+/, "/");
  if (/^https?:\/\//i.test(rel)) { warn(p, `external image kept: ${src}`); return src; }
  const file = join(MIRROR, decodeURIComponent(rel.replace(/^\//, "")));
  if (!existsSync(file) || !statSync(file).isFile()) { missingImages.add(src); warn(p, `image not in mirror: ${src}`); return /^\//.test(rel) ? `https://www.vitalenergysolar.com${rel}` : src; }
  const name = rel.split("/").pop()!;
  const dest = join(ROOT, "public", outDir, name);
  if (!dry) { mkdirSync(dirname(dest), { recursive: true }); copyFileSync(file, dest); }
  copied.add(`/${outDir}/${name}`);
  return `/${outDir}/${name}`;
};

// WordPress shortlinks (`?p=ID`) were mirrored as `index.html?p=ID.html`. Map ID -> pretty path via og:url.
const shortlinks = new Map<string, string>();
for (const f of readdirSync(MIRROR)) {
  const m = f.match(/^index\.html\?p=(\d+)\.html$/);
  if (!m) continue;
  const og = cheerio.load(readFileSync(join(MIRROR, f), "utf8"))('meta[property="og:url"]').attr("content");
  if (og) shortlinks.set(m[1], stripHost(og).replace(/^\/|\/$/g, ""));
}

const rewriteLink = (p: string, href: string): string => {
  const sl = href.match(/index\.html(?:%3F|\?)p=(\d+)\.html(#.*)?$/);
  if (sl) {
    const target = shortlinks.get(sl[1]);
    if (!target) { warn(p, `shortlink has no mirror page: ${href}`); return href; }
    href = `/${target}${sl[2] ?? ""}`;
  }
  if (/^(\.\.?\/)*index\.html(#.*)?$/.test(href)) return "/" + (href.match(/#.*$/)?.[0] ?? "");
  const h = stripHost(href);
  if (!h.startsWith("/") || h.startsWith("//")) return href;
  const [pathPart, tail = ""] = h.split(/([?#].*)/);
  const key = pathPart.replace(/^\/|\/$/g, "");
  if (key === "") return "/" + tail;
  if (redirectMap.has(key)) return redirectMap.get(key)! + tail;
  if (newSlugs.has(key)) return `/${key}` + tail;
  if (key.startsWith("wp-content/")) return href;
  if (key.startsWith("cities/")) return h;
  warn(p, `internal link has no new route yet: ${h}`);
  return h;
};

const extractBody = ($: cheerio.CheerioAPI, type: Type): cheerio.Cheerio<AnyNode> | null => {
  if (type === "blog") { const b = $("div.et_pb_post_content").first(); return b.length ? b : null; }
  const blocks = $(".et_pb_text_inner");
  if (!blocks.length) return null;
  const wrap = $("<div></div>");
  // Skip nested blocks and the Divi theme-builder header/footer (shared site chrome, not page content).
  blocks.each((_, el) => {
    if ($(el).parents(".et_pb_text_inner, .et-l--header, .et-l--footer").length === 0) wrap.append($(el).clone());
  });
  return wrap;
};

const fm = (o: Record<string, string | boolean | undefined>) =>
  "---\n" + Object.entries(o).filter(([, v]) => v !== undefined && v !== "").map(([k, v]) => `${k}: ${typeof v === "string" ? yamlStr(v) : v}`).join("\n") + "\n---\n\n";

const written: string[] = [];
const unchanged: string[] = [];
const bodyMissing: string[] = [];
const todo = manifest.filter((e) => ["blog", "page", "service-hub"].includes(e.type) && (!only || e.path === only));

const keptRewritten: string[] = [];
for (const e of todo) {
  // Rewritten and edited files are changed by hand. --force alone must not erase them.
  if ((e.rewritten || e.edited) && !forceRewritten) { keptRewritten.push(e.path); continue; }
  const $ = load(e.path);
  const body = extractBody($, e.type);
  if (!body) { bodyMissing.push(e.path); warn(e.path, "body not found"); continue; }

  const outDir = e.type === "blog" ? "blog" : "pages";
  // Termageddon legal-policy embed: the text loads at runtime and is not in the mirror. Keep it as a component.
  body.find("#policy[data-policy-key]").each((_, el) => {
    const $p = $(el);
    $p.replaceWith(`<p>@@TERMAGEDDON ${$p.attr("data-policy-key")} ${$p.attr("data-extra") ?? ""}@@</p>`);
  });
  body.find("script,style,noscript,form,iframe,.et_pb_code,.sharedaddy").remove();
  body.find("[class*=et_pb_]").each((_, el) => { const $e = $(el); if (!$e.text().trim() && !$e.find("img").length) $e.remove(); });
  body.find("img").each((_, el) => {
    const $i = $(el);
    const src = $i.attr("data-src") || $i.attr("src") || "";
    if (src.startsWith("data:")) { $i.remove(); return; }
    $i.attr("src", copyImage(e.path, src, outDir));
    ["srcset", "sizes", "class", "style", "width", "height", "data-src"].forEach((a) => $i.removeAttr(a));
  });
  body.find("a[href]").each((_, el) => { const $a = $(el); $a.attr("href", rewriteLink(e.path, $a.attr("href")!)); });
  body.find("*").each((_, el) => { ["class", "style", "id"].forEach((a) => $(el).removeAttr(a)); });

  let md = td.turndown(body.html() ?? "").replace(/\n{3,}/g, "\n\n").trim() + "\n";
  md = md.replace(/\[\/?et_[^\]]*\]/g, "");
  md = md.replace(/@@TERMAGEDDON (\S+) ?(\S*)@@/g, (_, key, extra) => `<TermageddonPolicy policyKey="${key}" extra="${extra}" />`);
  if (!md.replace(/\s/g, "")) { bodyMissing.push(e.path); warn(e.path, "body empty after conversion"); continue; }

  const meta = (n: string) => $(`meta[property="${n}"]`).attr("content") || $(`meta[name="${n}"]`).attr("content");
  const title = (meta("og:title") || $("title").text()).trim();
  let description = (meta("og:description") || meta("description") || "").trim();
  let descriptionGenerated: boolean | undefined;
  if (!description) {
    description = md.replace(/!\[[^\]]*\]\([^)]*\)|[#>*_`\[\]()-]/g, "").replace(/\s+/g, " ").trim().slice(0, 155);
    descriptionGenerated = true; warn(e.path, "description generated from body");
  }
  const iso = (s?: string) => (s ? s.slice(0, 10) : undefined);
  const ogImage = meta("og:image");
  const image = ogImage ? copyImage(e.path, ogImage, outDir) : undefined;

  const out = fm({
    title, description, descriptionGenerated, slug: e.path,
    date: iso(meta("article:published_time")), updated: iso(meta("article:modified_time")),
    image, imageAlt: meta("og:image:alt"), legacyPath: e.path,
  }) + md;

  const file = join(ROOT, "content", outDir, `${e.path.replace(/\//g, "__")}.mdx`);
  const hash = createHash("sha1").update(out).digest("hex");
  const existing = existsSync(file) ? readFileSync(file, "utf8") : null;
  if (existing === out) { unchanged.push(e.path); continue; }
  if (existing !== null && !force) {
    // Existing differs: only overwrite if source changed. Track source hash in a sidecar.
    const side = file + ".src";
    const srcHash = createHash("sha1").update(readFileSync(join(MIRROR, e.path, "index.html"))).digest("hex");
    if (existsSync(side) && readFileSync(side, "utf8") === srcHash) { unchanged.push(e.path); warn(e.path, "hand-edited: left alone (use --force)"); continue; }
  }
  if (!dry) {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, out);
    writeFileSync(file + ".src", createHash("sha1").update(readFileSync(join(MIRROR, e.path, "index.html"))).digest("hex"));
  }
  void hash;
  written.push(e.path);
}

// ---- Report ----
const c = counts(manifest);
const rep = [
  "# Migration report", "",
  `Mode: ${dry ? "dry-run" : "write"}${force ? " (force)" : ""}`, "",
  "## Counts by type", ...TYPES.map((t) => `- ${t}: ${c[t]}`), "",
  `## Result`, `- written: ${written.length}`, `- unchanged: ${unchanged.length}`, `- rewritten or edited, kept: ${keptRewritten.length}`, `- body missing: ${bodyMissing.length}`, `- images copied: ${copied.size}`, `- images not found: ${missingImages.size}`, "",
  ...(bodyMissing.length ? ["## Body not found", ...bodyMissing.map((p) => `- ${p}`), ""] : []),
  ...(missingImages.size ? ["## Images not found", ...[...missingImages].map((p) => `- ${p}`), ""] : []),
  "## Warnings", ...(Object.keys(warnings).length ? Object.entries(warnings).flatMap(([p, ms]) => [`### ${p}`, ...ms.map((m) => `- ${m}`)]) : ["none"]), "",
].join("\n");
if (!dry) writeFileSync(REPORT, rep);
console.log(rep.split("\n").slice(0, 16).join("\n"));
