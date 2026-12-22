# Vienna Renamed · Wien umbenannt

[Explore the atlas](https://norpol.github.io/vienna-place-rememberance-map/) · [Deutsch](https://norpol.github.io/vienna-place-rememberance-map/?lang=de) · [GeoJSON](public/places.geojson)

Explore public places renamed during Nazi rule from March 1938 to April 1945. Search using historic or current names, filter by the year of the change, and switch between modern streets and the City of Vienna’s 1938 aerial survey. Each place links to its evidence. Press / to search and Escape to leave the current view.

## Research and limitations

The first edition contains 158 places. The study area follows [Greater Vienna from October 1938](https://www.geschichtewiki.wien.gv.at/Gro%C3%9F-Wien). The municipality filter gives the location before incorporation. Districts use the October 1938 arrangement, including Liesing as district 25. Places still in Vienna dominate the sample. Elisabethstraße in Perchtoldsdorf is the first verified example beyond the modern boundary. The data are a starting point for further archival work, particularly in the 80 municipalities returned to Lower Austria in 1954.

The unit is a named place. A station and an adjacent bridge have separate histories. We included administrative changes, limited the collection to documented replacements of existing names, and excluded new dedications without evidence of a predecessor. The record distinguishes earlier names, changes under Nazi rule and later names. A year filter selects the change itself. Restorations in 1945 appear in place histories. There are no verified 1945 changes under Nazi rule in this edition.

The main research source is the [Wien Geschichte Wiki](https://www.geschichtewiki.wien.gv.at/Stra%C3%9Fennamen). We compared date fields, historical entries and later entries, preferring specifically dated decisions over general date ranges. The Volksoper and Friedensbrücke station have additional references in their records. Year discrepancies include Tempelgasse (1938 or 1939) and the official versus common use of Siebensterngasse. The [Lehmann directories](https://www.digital.wienbibliothek.at/wbrobv/periodical/titleinfo/5311) are useful for further cross-checking. A contemporary directory can demonstrate usage but cannot by itself establish motive.

## Running and testing

Use Node.js 24 and npm. The site is a static React and Leaflet application. No API key or database is required.

```sh
npm ci
npm run dev
npm run build
npm test
```

The build validates the collection and runs TypeScript. Browser tests use Playwright and the system Chromium at /usr/bin/chromium if present. Otherwise install Chromium with `npx playwright install chromium`. The test command starts a preview of the production build. Set `ATLAS_URL` to test an existing deployment.

To publish a reviewed version, run `npm run deploy` from the checkout. The command builds and sends the static output to the gh-pages branch. GitHub Pages serves the root of that branch. The Vite base path is relative for project URLs.

## Reviewing the data

Run `python3 scripts/research.py` with Python 3 and curl to retrieve municipal geographic data and street entries whose start, end or name date falls in 1938–1945. These are leads, including irrelevant administrative dates. Additional article titles can be passed as arguments. Run `python3 scripts/research.py --reviewed` to cache the cited municipal articles and flag dates or names requiring additional evidence. The expected additional checks are the Volksoper and the railway station. Research caches stay in .research and do not ship with the application.

Edit the reviewed GeoJSON directly. Coordinates use WGS84 longitude then latitude. Use a permanent ID, historic district numbers, pre-expansion municipality, ordered name history, bilingual context and source links. The first history item gives the immediately preceding name, the second the Nazi-era change and the last the present name. A null year means the precise start is not specified. Record unresolved incorporation dates and uncertainty explicitly. Run `npm run validate` before committing.

## Map and image credits

- Datenquelle: Stadt Wien – [data.wien.gv.at](https://data.wien.gv.at/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The atlas selects and rounds representative points from KULTURWIKIOGD, uses STRASSENGRAPHOGD for selected street segments, and references the historic [Luftbildplan 1938](https://maps.wien.gv.at/wmts/1.0.0/WMTSCapabilities.xml). Points do not reconstruct historic lines or property boundaries.
- Modern street tiles from [basemap.at](https://basemap.at/) under CC BY 4.0, styled with a warm colour filter. Run `python3 scripts/overview.py` to populate missing overview tiles. Detailed views use the providers’ live services. Aerial coverage is incomplete. White patches in the source material remain visible.
- Elisabethstraße coordinates from [© OpenStreetMap contributors](https://www.openstreetmap.org/way/291296541) under [ODbL](https://www.openstreetmap.org/copyright). Station coordinates and bibliography appear in the linked German Wikipedia entry.
- Six historical views from Wikimedia Commons are public domain or CC0. Their source URLs, dates and credits appear in the GeoJSON and in the bilingual sources panel. The page renders these in monochrome. They illustrate the locations at their respective dates.
