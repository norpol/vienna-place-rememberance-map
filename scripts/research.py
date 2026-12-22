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
    for constraint in ("Art des Objekts::Verkehrsfläche", "Frühere Bezeichnung::+"):
        for prop in ("Datum von", "Datum bis", "Name seit"):
            offset = 0
            while True:
                q = (f"[[{prop}::>1938-01-01]][[{prop}::<1945-12-31]]"
                     f"[[{constraint}]]|?Datum von|?Datum bis|"
                     f"?Frühere Bezeichnung|?Spätere Bezeichnung|limit=500|offset={offset}")
                batch = api(action="ask", query=q)
                result.update(batch["query"]["results"])
                if "query-continue-offset" not in batch:
                    break
                offset = batch["query-continue-offset"]
    dump(CACHE / "candidates.json", result)
    # Settlements and other objects may have no street record at all.
    leads = set(result)
    for feature in json.loads((CACHE / "geo.json").read_text()):
        p = feature["properties"]
        if p.get("FRUEHERE_BEZEICHNUNG") and re.search(
                r"\b(193[89]|194[0-5])\b", p.get("NAME_SEIT") or ""):
            leads.add(p["SEITENNAME"])

    # Building and institution names often appear only in the article text.
    for phrase in ['"umbenannt" "NS-Zeit"', '"9. Dezember 1938"',
                   '"1938-1945" "benannt"', '"1938-1945" "hieß"',
                   *(f'"umbenannt" "{year}"' for year in range(1938, 1946))]:
        more = {}
        while True:
            batch = api(action="query", list="search", srwhat="text",
                        srsearch=phrase, srlimit=500, **more)
            leads.update(row["title"] for row in batch["query"]["search"])
            more = batch.get("continue")
            if not more:
                break
        time.sleep(.4)
    dump(CACHE / "leads.json", sorted(leads))
    return sorted(leads)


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

    names = set()
    for f in records:
        place = f["properties"]
        names.update(titles(place))
        if "postwar" in place:
            names.update(titles(place["postwar"]))
        if "heritage" in place:
            names.update(titles(place["heritage"]))
        for entry in place.get("people", []) + place.get("landmarks", []):
            names.update(titles(entry))
    pages(names)
    cache = json.loads((CACHE / "pages.json").read_text())
    missing = names - set(cache)
    if missing:
        raise ValueError(f"Missing articles: {sorted(missing)}")
    print(f"Found all {len(names)} linked municipal articles.")
    for f in records:
        place = f["properties"]
        for h in place.get("earlier", []) + place["history"]:
            if "geschichtewiki.wien.gv.at/" not in h["source"]:
                print("Check external source:", place["id"], h)
                continue
            title = unquote(h["source"].split("/")[-1]).replace("_", " ")
            text = clean(title + " " + cache[title])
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
