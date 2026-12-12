# Site comparison

These scripts compare the homepage of the new site with the current WordPress site and with the agency portfolio sites. They measure speed with Lighthouse, and read each homepage's HTML for structured data, social tags, tap-to-call links and forms.

The results feed the owner's dashboard: https://claude.ai/artifact/Y2xmBPQmmhBTNgVqz4DG5e

## Files

| File | What it does |
|---|---|
| `run.sh` | Runs the whole comparison: it starts the servers, runs Lighthouse, fetches the HTML and builds the data file. |
| `build_data.py` | Turns the Lighthouse JSON and homepage HTML into one data file (`{rows, meta}`). The script embeds its own source in `meta`, so the dashboard shows how each number was worked out. |
| `gzserve.py` | Static server for the WordPress mirror, with gzip. |
| `site-comparison-2026-12-12.json` | Results of the first run (Dec 12, 2026). This is the file uploaded to the dashboard. |

## What is measured

| Site | Source |
|---|---|
| New site | Production build of `newsite/`, served locally on port 3100 |
| Current site | Mirror in `site/vitalenergysolar.com/`, served by `gzserve.py` on port 8082 |
| Bleuwave | https://plumberphx.com/ (live) |
| American Roofing & Waterproofing | https://americanroofingnow.com/ (live) |
| Dream Energy Solutions | https://dreamenergysolutions.ca/ (live) |

Each site gets 3 Lighthouse 12 runs with the mobile preset (simulated slow 4G and a mid-range phone). The run with the middle Performance score is used. Live sites vary a lot from run to run: Bleuwave scored 62 / 94 / 95.

From Lighthouse, each row gets:
- the Performance, Accessibility, SEO and Best Practices scores
- FCP, LCP, TBT, CLS
- total page weight
- the number of requests

From the homepage HTML, each row gets:
- whether there is business schema (`Electrician`, `LocalBusiness`, `Plumber` and similar)
- whether there is `FAQPage` schema
- whether there is `AggregateRating` schema (review stars)
- whether there is an `og:image`
- the number of schema types
- the number of `tel:` links
- the number of forms

## Running it

1. Build the new site: `cd newsite && npm run build`.
2. Check that ports 3100 and 8082 are free. Something else often runs on port 3000; the script doesn't use it.
3. From the repo root, run `docs/comparison/run.sh /path/to/work-dir`. Use a work dir outside the repo.
4. Wait about 15 minutes. The runs go one at a time on purpose.
5. The output is `<work-dir>/site-comparison.json`. The raw Lighthouse reports are in `<work-dir>/lh/` and the homepage HTML in `<work-dir>/html/`.

The script needs Node (it fetches Lighthouse through `npx`), Python 3 and Google Chrome.

## Updating the dashboard

Replace the file behind the dashboard's "Homepage test results" source with the new `site-comparison.json`. You can do this from the dashboard's Sources panel, or ask Claude to upload it. Keep a dated copy here too (`site-comparison-YYYY-MM-DD.json`).

## Adding a site

1. In `run.sh`, add a line to `SITES` (`id prefix url`), plus a `curl` line that saves its HTML to `$W/html/<id>.html`.
2. In `build_data.py`, add an entry to `SITES`: id, Lighthouse prefix, HTML file name, label, role (`Agency site`) and URL.

The dashboard reads the rows by `role`, so a new agency site appears in its charts and table without any change to the page.

Still to add: San Antonio Protection (sanantonioprotection.com, from an Angi listing, unconfirmed) and any other agency sites the owner names.

## Caveats

- **Run one at a time.** Parallel Lighthouse runs compete for CPU and skew the timings.
- **Gzip matters for the old site.** Plain `python3 -m http.server` sends no compression. Under it, the old site measured 5.4 MB with a 25.6 s LCP; with `gzserve.py` it measured 3.9 MB and 13.0 s. The live WordPress site compresses, so `gzserve.py` is the fair choice.
- **Mirror file names.** WordPress assets were saved with `?ver=` in their file names (`scripts.min.js?ver=4.27.7`). `gzserve.py` finds those files and sets their content type from the extension inside the name. `npx serve` does neither, so it sends them uncompressed.
- **Not the live site.** The project rule is not to fetch the live vitalenergysolar.com. Without the live server's own delay, the mirror figures are probably kinder to the old site than reality.
- **New site is local.** Lighthouse simulates the network, so the figures compare fairly. Re-run against the deployed URL after launch: change the `new` line in `SITES` and its `curl` line.
- **Homepages only.** The new site's city and service pages have `FAQPage` schema that its homepage lacks.
