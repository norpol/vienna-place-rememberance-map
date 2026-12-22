"""Find leads in the municipal wiki. Only the reviewed records ship to the site."""
import json
import re
from pathlib import Path
import subprocess
import sys
import time
from urllib.parse import quote, unquote, urlencode

CACHE = Path(".research")
CACHE.mkdir(exist_ok=True)
WIKI = "https://www.geschichtewiki.wien.gv.at/api.php?"
GEO = "https://data.wien.gv.at/daten/geo?service=WFS&request=GetFeature&version=1.1.0&typeName=ogdwien:KULTURWIKIOGD&srsName=EPSG:4326&outputFormat=json"


def fetch(url):
    for attempt in range(3):
        try:
            return json.loads(subprocess.check_output(
                ["curl", "-fsSL", "--max-time", "65", url]))
        except (ValueError, subprocess.CalledProcessError):
            if attempt == 2:
                raise
            time.sleep(2**attempt)


def api(**params):
    return fetch(WIKI + urlencode(dict(params, format="json"), quote_via=quote))


def dump(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1))


def candidates():
    result = {}
    for prop in ["Datum von", "Datum bis", "Name seit"]:
        offset = 0
        while True:
            q = (f"[[{prop}::>1938-01-01]][[{prop}::<1945-12-31]]"
                 "[[Art des Objekts::Verkehrsfläche]]|?Datum von|?Datum bis|"
                 f"?Frühere Bezeichnung|?Spätere Bezeichnung|limit=500|offset={offset}")
            batch = api(action="ask", query=q)
            result.update(batch["query"]["results"])
            if "query-continue-offset" not in batch:
                break
            offset = batch["query-continue-offset"]
    dump(CACHE / "candidates.json", result)
    return list(result)


def pages(titles):
    db = CACHE / "pages.json"
    records = json.loads(db.read_text()) if db.exists() else {}
    names = sorted(set(titles) - set(records))
    for start in range(0, len(names), 30):
        batch = api(action="query", titles="|".join(names[start:start+30]),
                    prop="revisions", rvprop="content", rvslots="main")
        for entry in batch["query"]["pages"].values():
            if "revisions" in entry:
                records[entry["title"]] = entry["revisions"][0]["slots"]["main"]["*"]
        dump(db, records)
        print(len(records), "pages cached", flush=True)
        time.sleep(.4)


def review():
    """Flag changed citations or missing dates for human review, never edit history."""
    records = json.loads(Path("public/places.geojson").read_text())["features"]

    def clean(value):
        return re.sub("[^a-zäöüèé0-9]", "", value.casefold())

    def titles(place):
        return [unquote(s["url"].split("/")[-1]).replace("_", " ")
                for s in place["sources"] if "geschichtewiki.wien.gv.at/" in s["url"]]

    names = {t for f in records for t in titles(f["properties"])}
    pages(names)
    cache = json.loads((CACHE / "pages.json").read_text())
    missing = names - set(cache)
    if missing:
        raise ValueError(f"Missing articles: {sorted(missing)}")
    print(f"Found all {len(names)} linked municipal articles.")
    for f in records:
        place = f["properties"]
        text = clean(" ".join(t + " " + cache[t] for t in titles(place)))
        for h in place["history"]:
            if clean(h["name"]) not in text or (h["year"] and str(h["year"]) not in text):
                print("Check additional sources:", place["id"], h)


if __name__ == "__main__":
    if sys.argv[1:] == ["--reviewed"]:
        review()
    elif sys.argv[1:]:
        pages(sys.argv[1:])
    else:
        if not (CACHE / "geo.json").exists():
            dump(CACHE / "geo.json", fetch(GEO)["features"])
        pages(candidates())
