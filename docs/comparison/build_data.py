# Builds the comparison rows from Lighthouse JSON (3 mobile runs per site, median by Performance)
# and from each homepage's HTML (structured data, social tags, tap-to-call, forms).
import json, glob, os, re, sys
LH, HT, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
SITES = [  # id, lighthouse prefix, html file, label, role, url
 ("new", "new", "new.html", "Vital Energy (new site)", "New site", "local production build of newsite/"),
 ("orig", "origgz", "orig.html", "Vital Energy (current WordPress)", "Current site", "site/vitalenergysolar.com mirror, served locally with gzip"),
 ("bluwave", "bluwave", "bluwave.html", "Bleuwave Plumbing", "Agency site", "https://plumberphx.com/"),
 ("roofing", "roofing", "roofing.html", "American Roofing & Waterproofing", "Agency site", "https://americanroofingnow.com/"),
 ("dream", "dream", "dream.html", "Dream Energy Solutions", "Agency site", "https://dreamenergysolutions.ca/"),
]
BIZ = {"Electrician","HomeAndConstructionBusiness","LocalBusiness","Plumber","RoofingContractor","ProfessionalService"}
def types(o, acc):
    if isinstance(o, dict):
        t = o.get("@type")
        if t: acc.update(t if isinstance(t, list) else [t])
        for v in o.values(): types(v, acc)
    elif isinstance(o, list):
        for v in o: types(v, acc)
rows = []
for sid, pre, hf, label, role, url in SITES:
    runs = [json.load(open(f)) for f in sorted(glob.glob(f"{LH}/{pre}-[0-9].json"))]
    runs = [r for r in runs if r["categories"]["performance"]["score"] is not None]
    runs.sort(key=lambda r: r["categories"]["performance"]["score"])
    r = runs[len(runs)//2]; a = r["audits"]; c = r["categories"]
    s = open(f"{HT}/{hf}", encoding="utf-8", errors="ignore").read()
    acc = set()
    for b in re.findall(r'<script[^>]*application/ld\+json[^>]*>(.*?)</script>', s, re.S):
        types(json.loads(b), acc)
    rows.append({
        "site": sid, "label": label, "role": role, "measured": url,
        "performance": round(c["performance"]["score"]*100),
        "performance_runs": " / ".join(str(round(x["categories"]["performance"]["score"]*100)) for x in runs),
        "accessibility": round(c["accessibility"]["score"]*100),
        "seo": round(c["seo"]["score"]*100),
        "best_practices": round(c["best-practices"]["score"]*100),
        "first_paint_s": round(a["first-contentful-paint"]["numericValue"]/1000, 1),
        "main_content_s": round(a["largest-contentful-paint"]["numericValue"]/1000, 1),
        "blocking_ms": round(a["total-blocking-time"]["numericValue"]),
        "layout_shift": round(a["cumulative-layout-shift"]["numericValue"], 3),
        "page_weight_kb": round(a["total-byte-weight"]["numericValue"]/1024),
        "requests": len(a["network-requests"]["details"]["items"]),
        "business_schema": "yes" if acc & BIZ else "no",
        "faq_schema": "yes" if "FAQPage" in acc else "no",
        "review_stars_schema": "yes" if "AggregateRating" in acc else "no",
        "schema_types": len(acc),
        "share_image": "yes" if re.search(r'property="og:image"', s) else "no",
        "tap_to_call_links": len(re.findall(r'href="tel:', s)),
        "forms": len(re.findall(r'<form', s)),
    })
code = open(__file__).read()
meta = [
 {"label": "build_data.py", "value": code, "type": "code", "lang": "python"},
 {"label": "Tool", "value": "Lighthouse 12.8.2, mobile preset (simulated slow 4G, mid-range phone), 3 runs per homepage, median run by Performance"},
 {"label": "Measured", "value": "2026-12-12"},
]
json.dump({"rows": rows, "meta": meta}, open(OUT, "w"), indent=1)
for x in rows: print(x)
