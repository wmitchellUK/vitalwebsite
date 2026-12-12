// /llms.txt (llmstxt.org): a Markdown map of the site for AI assistants.
// Built from the same data as the pages. No request data is read, so it is prerendered at build.
import { business } from "@/data/business";
import { cities } from "@/data/cities";
import { serviceList } from "@/data/services";
import { getIndexable } from "@/lib/content";
import { homeFaqs } from "@/lib/faqs";

const u = (path: string) => `${business.url}${path}`;
const link = (title: string, path: string, note?: string) => `- [${title}](${u(path)})${note ? `: ${note}` : ""}`;

export function GET() {
  const a = business.address;
  const counties = [...new Set(cities.map((c) => c.county))];
  const content = getIndexable();
  const lines = [
    `# ${business.name}`,
    "",
    `> ${business.description}`,
    "",
    `- Phone: ${business.phone}`,
    `- Email: ${business.email}`,
    `- Address: ${a.street}, ${a.city}, ${a.region} ${a.postalCode}`,
    `- Service area: ${counties.join(", ")} counties, California`,
    `- License: ${business.license}`,
    `- Free estimates: ${u("/")}`,
    "",
    "## Services",
    "",
    ...serviceList.map((s) => `- ${s.name} (${s.brands.join(", ")}): ${s.intro}`),
    "",
    "## Service areas",
    "",
    ...counties.flatMap((county) => [
      `### ${county} County`,
      "",
      ...cities
        .filter((c) => c.county === county)
        .flatMap((c) => [
          link(`${c.name}, CA`, `/cities/${c.slug}`),
          ...serviceList.map((s) => `  ${link(`${s.name} in ${c.name}`, `/cities/${c.slug}/${s.slug}`)}`),
        ]),
      "",
    ]),
    "## Common questions",
    "",
    ...homeFaqs().flatMap((f) => [`### ${f.q}`, "", f.a, ""]),
    "## Pages",
    "",
    link("Home", "/"),
    link("Blog", "/blog"),
    ...content.filter((c) => c.type === "page").map((c) => link(c.title, `/${c.slug}`, c.description)),
    "",
    "## Optional",
    "",
    ...content.filter((c) => c.type === "blog").map((c) => link(c.title, `/${c.slug}`, c.description)),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
