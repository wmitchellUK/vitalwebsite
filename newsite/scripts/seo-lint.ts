// SEO lint for content MDX (docs/features/content-seo-rewrite.spec.md, "Lint checks").
// Run: npm run seo:lint. Writes content/seo/lint-report.md.
// Exit 1 only when a file marked "rewritten": true in scripts/migrate/manifest.json has errors.
// Files not yet rewritten are reported but do not fail the run.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import * as cheerio from "cheerio";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkMdx from "remark-mdx";
import remarkGfm from "remark-gfm";
import { visit } from "unist-util-visit";
import { toString } from "mdast-util-to-string";
import type { Root } from "mdast";
import { headerNav, footerNav, legalNav } from "../data/nav";
import { serviceList } from "../data/services";

const CWD = process.cwd();
const MIRROR = join(CWD, "../site/vitalenergysolar.com");
const REPORT = join(CWD, "content/seo/lint-report.md");
const YEAR = new Date().getFullYear();
// Service hub pages (spec, Phase 2) plus the city x service template pages.
const SERVICE_HUBS = new Set([
  "/solar", "/residential", "/residential-solar-installations", "/residential-battery-storage", "/residential-generators",
  "/commercial-solar-installations", "/commercial-battery-storage", "/commercial-generators",
  "/micro-grids", "/incentives-rebates", "/solar-maintenance", "/resi-gen-maintenance",
]);
const serviceRe = new RegExp(`^/cities/[^/]+/(${serviceList.map((s) => s.slug).join("|")})$`);
const isServicePage = (p: string) => SERVICE_HUBS.has(p) || serviceRe.test(p);
const isCityPage = (p: string) => /^\/cities\/[^/]+$/.test(p);

type Level = "error" | "warning";
interface Finding { level: Level; rule: string; msg: string }
interface Doc {
  slug: string; type: "blog" | "page"; file: string; fm: Record<string, unknown>; text: string;
  words: number; links: string[]; external: string[]; rewritten: boolean; noindex: boolean; findings: Finding[];
}

const known = new Set<string>(JSON.parse(readFileSync(join(CWD, "lib/generated/known-routes.json"), "utf8")));
const manifest: { path: string; rewritten?: boolean }[] = JSON.parse(readFileSync(join(CWD, "scripts/migrate/manifest.json"), "utf8"));
const rewritten = new Set(manifest.filter((e) => e.rewritten).map((e) => e.path));

const parser = unified().use(remarkParse).use(remarkMdx).use(remarkGfm);
const wordsOf = (s: string) => s.split(/\s+/).filter(Boolean);
const norm = (href: string) => href.split(/[?#]/)[0].replace(/(.)\/$/, "$1");

const docs: Doc[] = [];
for (const [dir, type] of [["blog", "blog"], ["pages", "page"]] as const) {
  const base = join(CWD, "content", dir);
  for (const f of readdirSync(base).filter((f) => f.endsWith(".mdx")).sort()) {
    const file = `content/${dir}/${f}`;
    const { data: fm, content } = matter(readFileSync(join(base, f), "utf8"));
    const slug = f.replace(/\.mdx$/, "");
    const d: Doc = {
      slug, type, file, fm, text: "", words: 0, links: [], external: [],
      rewritten: rewritten.has(String(fm.legacyPath ?? slug)), noindex: fm.noindex === true, findings: [],
    };
    const add = (level: Level, rule: string, msg: string) => d.findings.push({ level, rule, msg });
    docs.push(d);

    let tree: Root;
    try {
      tree = parser.parse(content) as Root;
    } catch (e) {
      add("error", "mdx-parse", `MDX does not parse: ${(e as Error).message}`);
      continue;
    }
    d.text = toString(tree);
    d.words = wordsOf(d.text).length;

    // Headings: the page template renders the H1, so the body starts at H2 and never skips a level.
    let prev = 1;
    let h2 = 0;
    visit(tree, "heading", (h) => {
      if (h.depth === 1) add("error", "body-h1", `body has an H1: "${toString(h)}"`);
      else if (h.depth > prev + 1) add("error", "heading-skip", `H${prev} then H${h.depth}: "${toString(h)}"`);
      if (h.depth === 2) h2++;
      prev = h.depth;
    });

    // Images: markdown and JSX <img>.
    visit(tree, "image", (i) => { if (!i.alt?.trim()) add("error", "img-alt", `image without alt: ${i.url}`); });
    visit(tree, ["mdxJsxFlowElement", "mdxJsxTextElement"], (n) => {
      const el = n as unknown as { name: string | null; attributes: { name?: string; value?: unknown }[] };
      if (el.name === "img" && !el.attributes.some((a) => a.name === "alt" && String(a.value ?? "").trim())) {
        add("error", "img-alt", "<img> without alt");
      }
    });

    // Links.
    visit(tree, "link", (l) => {
      if (l.url.startsWith("/") && !l.url.startsWith("//")) d.links.push(norm(l.url));
      else if (/^https?:/i.test(l.url) && !/^https?:\/\/(www\.)?vitalenergysolar\.com/i.test(l.url)) d.external.push(l.url);
    });

    // Paragraph length.
    visit(tree, "paragraph", (p) => {
      const n = wordsOf(toString(p)).length;
      if (n > 120) add("warning", "long-paragraph", `paragraph of ${n} words: "${toString(p).slice(0, 60)}..."`);
    });
    if (d.words > 400 && h2 === 0) add("warning", "no-h2", `${d.words} words and no H2`);
  }
}

// ---- Per-file rules ----
const inbound = new Map<string, number>();
for (const l of [...headerNav, ...footerNav.flatMap((g) => g.links), ...legalNav]) inbound.set(norm(l.href), 1);
for (const d of docs) for (const l of new Set(d.links)) if (l !== `/${d.slug}`) inbound.set(l, (inbound.get(l) ?? 0) + 1);

const count = (key: (d: Doc) => string) => {
  const m = new Map<string, number>();
  for (const d of docs) { const k = key(d).trim().toLowerCase(); if (k) m.set(k, (m.get(k) ?? 0) + 1); }
  return m;
};
const titles = count((d) => String(d.fm.title ?? ""));
const descs = count((d) => String(d.fm.description ?? ""));

for (const d of docs) {
  const add = (level: Level, rule: string, msg: string) => d.findings.push({ level, rule, msg });
  const title = typeof d.fm.title === "string" ? d.fm.title.trim() : "";
  const desc = typeof d.fm.description === "string" ? d.fm.description.trim() : "";

  if (!title) add("error", "title", "title missing");
  else if (title.length > 60 || title.length < 30) add("error", "title", `title is ${title.length} characters (30-60)`);
  else if ((titles.get(title.toLowerCase()) ?? 0) > 1) add("error", "duplicate-title", "title used by another file");
  if (!desc) add("error", "description", "description missing");
  else if (desc.length > 160 || desc.length < 110) add("error", "description", `description is ${desc.length} characters (110-160)`);
  else if ((descs.get(desc.toLowerCase()) ?? 0) > 1) add("error", "duplicate-description", "description used by another file");

  const kw = typeof d.fm.primaryKeyword === "string" ? d.fm.primaryKeyword.trim().toLowerCase() : "";
  if (!kw) add("error", "primary-keyword", "no primaryKeyword");
  else {
    const first100 = wordsOf(d.text).slice(0, 100).join(" ").toLowerCase();
    if (!title.toLowerCase().includes(kw) || !first100.includes(kw)) add("error", "primary-keyword", `"${kw}" not in both title and first 100 words`);
  }

  for (const l of new Set(d.links)) if (!known.has(l)) add("error", "broken-link", `internal link to unknown route: ${l}`);
  if (!d.noindex && !inbound.get(`/${d.slug}`)) add("error", "orphan", "no inbound link from another content file or the nav");
  if (d.type === "blog" && !d.links.some((l) => isServicePage(l) || isCityPage(l))) add("error", "no-money-link", "no link to a service or city page");

  if (!d.noindex && d.words < 300) add("warning", "thin", `${d.words} words (under 300)`);
  if (d.words > 2500) add("warning", "long", `${d.words} words (over 2,500)`);
  if (/\b20\d\d\b/.test(title)) add("warning", "year-in-title", "year in title");
  const stale = [...d.text.matchAll(/\b(?:in|for|by|of) (20\d\d)\b/gi)].filter((m) => Number(m[1]) <= YEAR).map((m) => m[0]);
  if (stale.length) add("warning", "stale-year", `year phrases: ${[...new Set(stale)].join(", ")}`);
  const insecure = d.external.filter((u) => u.toLowerCase().startsWith("http:"));
  if (insecure.length) add("warning", "http-link", `non-HTTPS external link: ${insecure.join(", ")}`);
  if (d.external.length > 5) add("warning", "external-links", `${d.external.length} external links (over 5)`);
  if (d.rewritten && d.text.includes("NEEDS-FACT-CHECK")) add("warning", "fact-check", "NEEDS-FACT-CHECK marker left in a rewritten file");
}

// ---- Near duplicates: Jaccard similarity of 5-word shingles ----
const shingles = new Map<string, Set<string>>();
for (const d of docs) {
  const w = wordsOf(d.text.toLowerCase().replace(/[^a-z0-9\s]/g, " "));
  const s = new Set<string>();
  for (let i = 0; i + 5 <= w.length; i++) s.add(w.slice(i, i + 5).join(" "));
  shingles.set(d.slug, s);
}
const dupes: string[] = [];
for (let i = 0; i < docs.length; i++) {
  for (let j = i + 1; j < docs.length; j++) {
    const a = shingles.get(docs[i].slug)!, b = shingles.get(docs[j].slug)!;
    if (a.size < 20 || b.size < 20) continue;
    let inter = 0;
    for (const x of a) if (b.has(x)) inter++;
    const sim = inter / (a.size + b.size - inter);
    if (sim >= 0.6) {
      const pct = Math.round(sim * 100);
      dupes.push(`${docs[i].slug} / ${docs[j].slug}: ${pct}%`);
      for (const [x, y] of [[docs[i], docs[j]], [docs[j], docs[i]]]) x.findings.push({ level: "warning", rule: "near-duplicate", msg: `${pct}% similar to ${y.slug}` });
    }
  }
}

// ---- Extraction gaps: MDX word count against the mirror page text ----
const gaps: string[] = [];
if (existsSync(MIRROR)) {
  for (const d of docs) {
    const html = join(MIRROR, String(d.fm.legacyPath ?? d.slug), "index.html");
    if (!existsSync(html)) continue;
    const $ = cheerio.load(readFileSync(html, "utf8"));
    $("script,style,noscript").remove();
    const text = d.type === "blog"
      ? $("div.et_pb_post_content").first().text()
      : $(".et_pb_text_inner").filter((_, el) => $(el).parents(".et_pb_text_inner, .et-l--header, .et-l--footer").length === 0).text();
    const mirrorWords = wordsOf(text).length;
    if (mirrorWords - d.words > 50 && d.words < mirrorWords * 0.8) gaps.push(`${d.slug}: ${d.words} words in MDX, ${mirrorWords} in the mirror`);
  }
}

// ---- Report ----
const all = docs.flatMap((d) => d.findings.map((f) => ({ ...f, d })));
const byRule = new Map<string, { level: Level; files: number }>();
for (const f of all) {
  const k = `${f.level}:${f.rule}`;
  const files = new Set(all.filter((g) => `${g.level}:${g.rule}` === k).map((g) => g.d.slug)).size;
  byRule.set(k, { level: f.level, files });
}
const errors = all.filter((f) => f.level === "error").length;
const warnings = all.length - errors;
const blocking = docs.filter((d) => d.rewritten && d.findings.some((f) => f.level === "error"));
const clean = docs.filter((d) => !d.findings.some((f) => f.level === "error")).length;

const lines = [
  "# SEO lint report",
  "",
  `Generated by \`npm run seo:lint\` (scripts/seo-lint.ts). Rules: docs/features/content-seo-rewrite.spec.md.`,
  "",
  "## Summary",
  "",
  `- Files: ${docs.length} (${docs.filter((d) => d.type === "blog").length} blog, ${docs.filter((d) => d.type === "page").length} pages), ${docs.filter((d) => d.rewritten).length} marked rewritten`,
  `- Files with no errors: ${clean}`,
  `- Errors: ${errors}. Warnings: ${warnings}.`,
  `- Rewritten files with errors (these fail the run): ${blocking.length}`,
  `- Average words: ${Math.round(docs.reduce((n, d) => n + d.words, 0) / docs.length)}`,
  "",
  "| Level | Rule | Files |",
  "|---|---|---|",
  ...[...byRule.entries()].sort((a, b) => (a[1].level === b[1].level ? b[1].files - a[1].files : a[1].level === "error" ? -1 : 1))
    .map(([k, v]) => `| ${v.level} | ${k.split(":")[1]} | ${v.files} |`),
  "",
  "## Near duplicates",
  "",
  ...(dupes.length ? dupes.map((s) => `- ${s}`) : ["none"]),
  "",
  "## Extraction gaps (MDX far shorter than the mirror)",
  "",
  ...(existsSync(MIRROR) ? (gaps.length ? gaps.map((s) => `- ${s}`) : ["none"]) : ["mirror not found, not checked"]),
  "",
  "## Files",
  "",
  ...docs.filter((d) => d.findings.length).flatMap((d) => [
    `### ${d.slug} (${d.type}, ${d.words} words${d.rewritten ? ", rewritten" : ""})`,
    "",
    ...d.findings.sort((a, b) => (a.level === b.level ? 0 : a.level === "error" ? -1 : 1)).map((f) => `- ${f.level === "error" ? "ERROR" : "warn"} ${f.rule}: ${f.msg}`),
    "",
  ]),
];
mkdirSync(join(CWD, "content/seo"), { recursive: true });
writeFileSync(REPORT, lines.join("\n"));

console.log(`seo:lint: ${docs.length} files, ${clean} without errors, ${errors} errors, ${warnings} warnings. Report: content/seo/lint-report.md`);
if (blocking.length) {
  console.error(`seo:lint: ${blocking.length} rewritten file(s) have errors:\n  ${blocking.map((d) => d.file).join("\n  ")}`);
  process.exit(1);
}
