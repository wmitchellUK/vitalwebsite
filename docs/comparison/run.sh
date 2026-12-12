#!/usr/bin/env bash
# Re-run the homepage comparison (Lighthouse 12 mobile, 3 runs per site).
# Usage: docs/comparison/run.sh <work-dir>   (work-dir gets lh/ and html/; keep it outside the repo)
# Needs: newsite built (npm run build), Chrome installed, ports 3100 and 8082 free.
set -euo pipefail
REPO="$(cd "$(dirname "$0")/../.." && pwd)"; HERE="$REPO/docs/comparison"
W="${1:?work dir}"; mkdir -p "$W/lh" "$W/html"
(cd "$REPO/newsite" && npx next start -p 3100 >/dev/null 2>&1) & NEXT=$!
python3 -I "$HERE/gzserve.py" "$REPO/site/vitalenergysolar.com" 8082 & GZ=$!
trap 'kill $NEXT $GZ 2>/dev/null; lsof -ti:3100 | xargs kill 2>/dev/null || true' EXIT
until curl -s -o /dev/null http://localhost:3100/; do sleep 1; done
# id  lighthouse-prefix  url  (add agency sites here; also add them to SITES in build_data.py)
SITES="new new http://localhost:3100/
orig origgz http://127.0.0.1:8082/
bluwave bluwave https://plumberphx.com/
roofing roofing https://americanroofingnow.com/
dream dream https://dreamenergysolutions.ca/"
UA="Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)"
while read -r id pre url; do
  for i in 1 2 3; do  # one at a time: parallel runs skew CPU timings
    npx -y lighthouse@12 "$url" --quiet --chrome-flags="--headless=new" \
      --only-categories=performance,accessibility,seo,best-practices \
      --output=json --output-path="$W/lh/$pre-$i.json" >/dev/null 2>&1 || echo "fail $pre $i"
  done
done <<< "$SITES"
curl -s http://localhost:3100/ -o "$W/html/new.html"
cp "$REPO/site/vitalenergysolar.com/index.html" "$W/html/orig.html"
curl -sL -A "$UA" https://plumberphx.com/ -o "$W/html/bluwave.html"
curl -sL -A "$UA" https://americanroofingnow.com/ -o "$W/html/roofing.html"
curl -sL -A "$UA" https://dreamenergysolutions.ca/ -o "$W/html/dream.html"
python3 -I "$HERE/build_data.py" "$W/lh" "$W/html" "$W/site-comparison.json"
echo "Wrote $W/site-comparison.json"
