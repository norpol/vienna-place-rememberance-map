# Vienna Renamed · Wien umbenannt

[Explore the atlas](https://norpol.github.io/vienna-place-rememberance-map/) · [Deutsch](https://norpol.github.io/vienna-place-rememberance-map/?lang=de) · [GeoJSON](public/places.geojson)

Explore public places renamed during Nazi rule from March 1938 to April 1945. Search for a person, a historic name or a current name. Filter by year and switch between modern streets and the City of Vienna’s 1938 aerial survey. Each name in a place history links to evidence. Press / to search and Escape to leave the current view.

## Which names came back?

Choose **Not restored** above the results to see the [61 places with no recorded return of the previous name](https://norpol.github.io/vienna-place-rememberance-map/?restoration=not-restored). Tick the box below it to narrow the map to [36 existing places that kept the name given under Nazi rule](https://norpol.github.io/vienna-place-rememberance-map/?restoration=retained) with no later change recorded.

The comparison uses the full name immediately before the first change under Nazi rule. A modified name, such as Goldscheidgasse in place of Rudolf-Goldscheid-Gasse, counts as a different name. The broader group also includes former sites and gaps in the historical record. The filter makes no assumption about the motive for a change.

Choose **Restored** for the [117 places where the previous name returned](https://norpol.github.io/vienna-place-rememberance-map/?restoration=restored). These include [13 places renamed again later](https://norpol.github.io/vienna-place-rememberance-map/?restoration=changed-again). For example, Suttnerplatz regained its name in 1945 and became Rilkeplatz in 1957.

**More filters** combines these choices with district, pre-expansion municipality, place type, year, site status and the availability of biographies or portraits. The map and list update together. Copy the page URL to share a filtered view.

## Research and limitations

The atlas documents **178 places** in eight categories with **97 bilingual biographies** and **51 portraits**. The first name in each result is the name immediately before the change. The arrow points to its replacement. A place can have several changes. For example, the [Mahlerstraße timeline](https://norpol.github.io/vienna-place-rememberance-map/?place=mahlerstrasse) goes back to Maximilianstraße in 1861. [Josef-Palme-Platz](https://norpol.github.io/vienna-place-rememberance-map/?place=josef-palme-platz) distinguishes a local postwar name from the official dedication in 1966. Each profile identifies the dedication that connects the person to the place.

The study area follows [Greater Vienna from October 1938](https://www.geschichtewiki.wien.gv.at/Gro%C3%9F-Wien). The municipality filter gives the location before incorporation. Districts use the October 1938 arrangement, including Liesing as district 25. Places still in Vienna dominate the sample. Elisabethstraße in Perchtoldsdorf is the first verified example beyond the modern boundary. Coverage is particularly sparse in the 80 municipalities returned to Lower Austria in 1954.

The unit is a named place. A station and an adjacent bridge have separate histories. Administrative changes count. A new dedication without a documented predecessor, a building changing hands or an organisation moving to another address is insufficient. We identify a motive only when the sources document it. The year filter selects the change itself. Postwar restorations in 1945 appear in place histories. We have yet to verify a 1945 change under Nazi rule.

We compared [Wien Geschichte Wiki](https://www.geschichtewiki.wien.gv.at/Stra%C3%9Fennamen) entries for the original and later names with sources such as the published lists of renamings in [Lehmann 1939](https://www.digital.wienbibliothek.at/wbrobv/periodical/pageview/262801) and [Lehmann 1940](https://www.digital.wienbibliothek.at/wbrobv/periodical/pageview/256406). A contemporary directory records usage. A dated decision can establish when a name became official. We preserve discrepancies in the entries for Tempelgasse, Kaiserin-Elisabeth-Spital and Klinik Favoriten. These places appear in both reported years. The undated change at Kardinal-Piffl-Heim appears under All years.

### Research leads in the outer districts

The following addresses appear in the *Handbuch der Stadt Wien*. We need evidence of the preceding name, the extent of the place and the circumstances of the change before adding points to the map. A municipal council decision or a prewar directory and wartime plan showing the same numbered properties would help establish continuity.

| Source in the Wienbibliothek | Wartime addresses to investigate |
| --- | --- |
| [1944, p. 116](https://www.digital.wienbibliothek.at/wbrobv/periodical/pageview/1493366) | Adolf-Hitler-Platz in Purkersdorf, Langenzersdorf, Fischamend-Markt, Himberg, Mannswörth, Brunn am Gebirge, Guntramsdorf and Stammersdorf |
| [1944, p. 117](https://www.digital.wienbibliothek.at/wbrobv/periodical/pageview/1493367) | Adolf-Hitler-Platz in Mödling, Münchendorf, Wiener Neudorf, Kaltenleutgeben, Perchtoldsdorf, Klosterneuburg and Inzersdorf. Adolf-Hitler-Straße in Kritzendorf and Laxenburg. Adolf-Hitler-Gasse in Gießhübl |
| [1941, p. 1549](https://www.digital.wienbibliothek.at/wbrobv/periodical/pageview/1492524) | Planettagasse and Holzwebergasse in Hinterbrühl. Horst-Wessel-Platz in Himberg |
| [1941, p. 1552](https://www.digital.wienbibliothek.at/wbrobv/periodical/pageview/1492527) | Herbert-Norkus-Platz, Horst-Wessel-Gasse and Otto-Planetta-Gasse in Perchtoldsdorf. The directory also lists Adolf-Hitler-Platz and Marktplatz separately |

The city’s entries on Nazi Party offices locate a wartime address at the [Purkersdorf town hall](https://www.geschichtewiki.wien.gv.at/NSDAP-Ortsgruppe_Purkersdorf) and one on today’s [Klosterneuburg Stadtplatz](https://www.geschichtewiki.wien.gv.at/NSDAP-Ortsgruppe_Klosterneuburg-Nord). The timing and earlier designations still need verification. None of these research leads have been counted as verified changes.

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

Run `python3 scripts/research.py` with Python 3 and curl to collect leads from the City of Vienna. The script combines street records, other articles with a previous name, dated objects in KULTURWIKIOGD, and full-text searches for changes in buildings and institutions. These results include irrelevant dates, including destruction in 1945. Additional article titles can be passed as arguments. Run `python3 scripts/research.py --reviewed` to cache the cited municipal articles for both places and people and flag individual name links for review. The Volksoper and Friedensbrücke station use external sources. The academy for social work uses the inflected form “Städtischen Akademie” in the city entry. Caches stay in `.research` and do not ship with the application.

Edit the reviewed GeoJSON directly. Coordinates use WGS84 longitude then latitude. Use a permanent ID, historic district numbers, pre-expansion municipality, bilingual context and source links. Run `npm run validate` before committing.

- `earlier` holds older names in chronological order. `history[0]` gives the immediately preceding name, whose start year is known at 123 places. `history[1]` gives the first change under Nazi rule. Additional changes under Nazi rule with known dates use `duringRule`. Later entries record restorations and subsequent names. `former` marks historical sites.
- Each name has a `source` URL listed among the place’s `sources`. A null year means the precise start is unspecified. If the first change under Nazi rule lacks a year, explicitly mark `yearUnknown` and explain the evidence. Use `alternateYear` to record conflicting dates. Keep pre-incorporation changes and unresolved incorporation dates distinct.
- `aliases` are additional search terms and spelling variants. Each entry in `people` gives the relevant name in `forName`, life dates, English and German biographies and citations. A portrait needs a local file, source page, credit and licence. Link to the holding institution’s image page where redistribution rights are unclear.

## Map and image credits

- Datenquelle: Stadt Wien – [data.wien.gv.at](https://data.wien.gv.at/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The atlas selects and rounds representative points from KULTURWIKIOGD, uses STRASSENGRAPHOGD for selected street segments and ADRESSENOGD to locate historical addresses, and references the historic [Luftbildplan 1938](https://maps.wien.gv.at/wmts/1.0.0/WMTSCapabilities.xml). Points do not reconstruct historic lines or property boundaries.
- Modern street tiles from [basemap.at](https://basemap.at/) under CC BY 4.0, styled with a warm colour filter. Run `python3 scripts/overview.py` to populate missing overview tiles. Detailed views use the providers’ live services. Aerial coverage is incomplete. White patches in the source material remain visible.
- Elisabethstraße coordinates from [© OpenStreetMap contributors](https://www.openstreetmap.org/way/291296541) under [ODbL](https://www.openstreetmap.org/copyright). Station coordinates and bibliography appear in the linked German Wikipedia entry.
- Six historical views from Wikimedia Commons are public domain or CC0. Their source URLs, dates and credits appear in the GeoJSON and in the bilingual sources panel. The page renders these in monochrome. They illustrate the locations at their respective dates.
- Portraits come from Wikimedia Commons. The individual file pages and credits are in the profiles and the GeoJSON. Fifty are marked public domain. The [Franziska von Wertheimstein](https://norpol.github.io/vienna-place-rememberance-map/?place=wertheimsteinpark) portrait by Emil Orlík is reproduced under [CC BY 3.0 AT](https://creativecommons.org/licenses/by/3.0/at/). Josef Palme’s [parliamentary portrait](https://www.parlament.gv.at/person/1149) is linked externally because its rights status is unresolved.
