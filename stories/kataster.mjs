import { readFileSync } from "node:fs";
export default function kataster({ t, folder, archive, project }) {
  const img = (file, alt, caption, link = folder + file) =>
    `<figure><a href="${link}"><img src="${folder}${file}" alt="${alt}" loading="lazy"></a><figcaption>${caption}</figcaption></figure>`;
  const newspaper = (id, date, page) =>
    `https://anno.onb.ac.at/cgi-content/anno?aid=${id}&datum=${date}&seite=${page}`;
  const wiki = "https://www.geschichtewiki.wien.gv.at/";
  const notes = archive.replace("/tree/", "/blob/") + "/kataster.md";
  const article = t("../hinterhainbach/", "../../hinterhainbach/en/");
  const fullPage =
    archive.replace("/tree/", "/blob/") + "/anno/otb19331119.jpg";
  const gst = (n) =>
    `https://kataster.bev.gv.at/at.gv.bev.kataster/api/gst/01204/${n}/`;
  const sections = [
    {
      id: "grund",
      short: t("Die 86 Baugründe", "The 86 plots"),
      title: t("Zwei Namen für 86 Baugründe", "Two names for 86 plots"),
      html:
        t(
          `<p>Am 23. Februar 1930 berichtete der <i>Ostbahn-Bote</i> aus dem Gemeinderat von Hadersdorf-Weidlingau. Zwischen den Namen der Mitglieder der Feuerbeschaukommission und der Wahl eines Bausachverständigen steht ein kurzer Satz über Hainbach. Am 14. Februar hatte der Gemeinderat die Aufteilung der „Perlmutter- und Guttmanngründe“ in <strong>86 Baugründe</strong> unter den üblichen Bedingungen genehmigt.</p>`,
          `<p>On 23 February 1930 the <i>Ostbahn-Bote</i> reported on a meeting of the Hadersdorf-Weidlingau council. Between appointments to the fire inspection committee and the choice of a building expert, one sentence concerns Hainbach. On 14 February the council had approved the division of the “Perlmutter- und Guttmanngründe” into <strong>86 building plots</strong> on the usual conditions.</p>`,
        ) +
        img(
          "bauplaetze.webp",
          t(
            "Zeitungsausschnitt zur Genehmigung der 86 Baugründe",
            "Newspaper passage approving the 86 building plots",
          ),
          "Ostbahn-Bote · 23.2.1930, S. 10 · ÖNB / ANNO",
        ) +
        t(
          `<p>Schon am 21. Februar 1932 meldete die Zeitung, dass eine weitere Unterteilung in der Parzellierung Guttmann-Perlmutter genehmigt worden war. Am 19. November 1933 nannte sie die <a href="${folder}beschluss.webp">Grundparzelle 900</a>. Die Bausektion beantragte, sie in drei Grundparzellen zu teilen. Der <a href="${fullPage}">vollständige Bericht</a> über die Sitzung vom 10. November schließt Punkt 3 mit „Wird zugestimmt.“ 1934 meldete die Zeitung eine pauschale Wertzuwachsabgabe von zwei Prozent für künftige Grundverkäufer in der <a href="${folder}siedlung.webp">Perlmutter-Siedlung</a>.</p>
`,
          `<p>On 21 February 1932 the paper reported approval for further division within the Guttmann-Perlmutter subdivision. On 19 November 1933 it identified <a href="${folder}beschluss.webp">land parcel 900</a>. The building committee had asked to divide it into three. The <a href="${fullPage}">full report</a> of the 10 November council meeting records assent at the end of agenda item 3. A 1934 report mentioned a flat two per cent levy on future sellers of land in the <a href="${folder}siedlung.webp">Perlmutter settlement</a>.</p>
`,
        ),
    },
    {
      id: "parzelle-900",
      short: t("Parzelle 900", "Parcel 900"),
      title: t("Wo lag die Grundparzelle 900?", "Where was land parcel 900?"),
      html:
        t(
          `<p>Am unteren Rand der Siedlung, zwischen der heutigen Roßkopfgasse und der Sofienalpenstraße, liegen drei Grundstücke nebeneinander. Sie tragen die Nummern <strong>900/1, 900/2 und 900/3</strong>. Bei allen drei verzeichnet der <a href="#kataster">Kataster</a> der Katastralgemeinde Hadersdorf (01204) denselben Veränderungshinweis von 1934. Die Zahl der Teile, der Ort und das Jahr nach dem Gemeinderatsbeschluss passen zusammen.</p>
         <p>Auch die Nachbargrundstücke 898 und 899 führen diesen Hinweis (2/1934). Sie verweisen außerdem auf den älteren Akt 2/1933. Er verbindet Grundstücke an allen drei Gassen mit Flächen weiter südwestlich. Die Grundstücke 927 bis 929 liegen bereits außerhalb des heutigen Siedlungsumrisses. Auch Straßen und Wald sind erfasst. Aus dieser Liste lässt sich die Zahl der Baugründe von 1930 nicht zurückrechnen.</p>`,
          `<p>Along the lower edge of the settlement, between present-day Roßkopfgasse and Sofienalpenstraße, three adjoining parcels bear the numbers <strong>900/1, 900/2 and 900/3</strong>. All three share a 1934 change record in the <a href="#kataster">cadastre</a> of Hadersdorf (01204). The place, the number of parts and the year following the council decision fit the newspaper account.</p>
         <p>Neighbours 898 and 899 share that record (2/1934) and also appear under an earlier one, 2/1933. It links land along all three streets to land farther southwest. Parcels 927 to 929 lie beyond the modern settlement outline. It also covers roads and woodland. Counting those entries cannot recover the number of building plots in 1930.</p>`,
        ) +
        img(
          "beschluss.webp",
          t(
            "Punkt 3 mit der Unterteilung von Gp. 900 in drei Teile und der Zustimmung zum Sammelantrag",
            "Item 3, including the division of 900 into three and approval of the combined motion",
          ),
          t(
            "Ostbahn-Bote · 19.11.1933 · S. 9, Spalte 4 · ÖNB / ANNO. Die Pfarrerwiese und das Grundstück 793/3 in Auhof sind eigene Punkte im selben Antrag.",
            "Ostbahn-Bote · 19 November 1933 · p. 9, column 4 · ÖNB / ANNO. The same motion deals separately with Pfarrerwiese and parcel 793/3 in Auhof.",
          ),
          fullPage,
        ) +
        cadastralFigure(t, folder, project) +
        t(
          `<p>Die Wege auf den Luftbildern von 1938 und 1956 folgen in großen Zügen dem heutigen Straßennetz. Am südlichen Abzweig weichen sie sichtbar ab. Die Namen Hainbachgasse, Laskywiesengasse und Roßkopfgasse stammen erst von 1970. Am Südwestrand sind einzelne helle Flächen zu sehen. Ob sie zu den 86 Baugründen gehörten, bleibt offen.</p>
         <p>Für die gelbe Fläche haben wir die drei heutigen Grundstücke und die darin ausgesparte Bauparzelle .1170 zusammengefasst. Die Fläche im Kartenbild beträgt rund 1.850 m². Die Bauparzelle und 900/2 haben einen gemeinsamen Aktenverweis von 1958. Daraus geht kein Baujahr hervor. Die damaligen Grenzen könnten anders verlaufen sein. Für den Nachweis fehlen die Teilungspläne und die historischen Grundbucheinträge.</p>`,
          `<p>Tracks in the 1938 and 1956 aerial photographs broadly follow the streets we know today, with a visible offset at the southern junction. The names Hainbachgasse, Laskywiesengasse and Roßkopfgasse date from 1970. A few light patches appear at the southwestern edge. We cannot tell whether they belonged to the 86 plots.</p>
         <p>The yellow area combines the three present parcels and the separate building parcel .1170 enclosed within them. Their mapped area is about 1,850 m². A 1958 record links .1170 to 900/2 without dating the building. The lines may have run differently at the time. The survey plans and historical title entries are still needed to verify them.</p>`,
        ),
    },
    {
      id: "inserate",
      short: t("Verkaufsanzeigen", "Sale adverts"),
      title: t("Was die Inserate verraten", "What the adverts tell us"),
      html: t(
        `<p>Am <a href="${newspaper("kvz", 19300629, 26)}">29. Juni 1930</a> bot die <i>Kleine Volks-Zeitung</i> Baugründe ab einem Schilling je Quadratmeter an. Zur Besichtigung traf man sich sonntags oder donnerstags im Gasthaus Reinwald in Hainbach. Im <a href="${newspaper("kvz", 19310809, 23)}">August 1931</a> lag der angekündigte Mindestpreis bei 1,50 Schilling. Eine <a href="${newspaper("kvz", 19320619, 25)}">Anzeige von 1932</a> bot Teilzahlung an.</p>
        <p>Die Kontaktadressen stimmen mit Einträgen im <a href="${article}#wien">Wiener Adressbuch</a> überein. Am 16. April 1933 war in zwei fast gleichlautenden Inseraten vom Verkauf durch eine „Eigentümerin“ die Rede. Ihr Vorname fehlt. 1935 erscheinen die „Guttmann-Gründe“ mit dem Hinweis „Kein Bauzwang“. Am <a href="${newspaper("kvz", 19360531, 38)}">31. Mai 1936</a> lautet der Treffpunkt „Hainbach Nr. 6, Guttmann-Gründe“.</p>
        <p>Keines der sieben Inserate nennt Grundstück 900. Auch andere ließen in Hainbach Grundstücke teilen, wie ein <a href="${newspaper("otb", 19310419, 11)}">Sitzungsbericht von 1931</a> zeigt. Ein Treffpunkt ist keine Parzellennummer. Die Preise belegen Angebote, keine abgeschlossenen Verkäufe.</p>`,
        `<p>On <a href="${newspaper("kvz", 19300629, 26)}">29 June 1930</a> the <i>Kleine Volks-Zeitung</i> advertised building plots from one schilling per square metre. Prospective buyers met at the Reinwald inn in Hainbach on Sundays or Thursdays. In <a href="${newspaper("kvz", 19310809, 23)}">August 1931</a> the advertised starting price was 1.50 schillings. A <a href="${newspaper("kvz", 19320619, 25)}">1932 advert</a> offered instalments.</p>
        <p>The contact addresses match entries in the <a href="${article}#wien">Vienna directory</a>. Two near-identical adverts on 16 April 1933 described the seller as an <i lang="de">Eigentümerin</i>, a female owner, without giving her first name. A 1935 advert named the “Guttmann-Gründe” and promised buyers they would have no obligation to build. On <a href="${newspaper("kvz", 19360531, 38)}">31 May 1936</a> the meeting point was “Hainbach Nr. 6, Guttmann-Gründe”.</p>
        <p>None of the seven adverts identifies parcel 900. A <a href="${newspaper("otb", 19310419, 11)}">1931 council report</a> records another subdivision in Hainbach. A meeting point gives no parcel number. Asking prices alone cannot establish completed sales.</p>`,
      ),
    },
    {
      id: "grundbuch",
      short: t("Grundbuch", "Land register"),
      title: t("Was noch fehlt", "What remains open"),
      html: t(
        `<p>Für die 86 Baugründe fehlt der Genehmigungsplan von 1930. Für spätere Teilungen führen die <a href="#kataster">Veränderungshinweise 2/1933 und 2/1934</a> zum Vermessungsamt Wien. Die ursprünglichen Akten konnten wir nicht einsehen.</p>
        <p>Die heutigen Einlagezahlen 1066 und 1129 sind Ausgangspunkte für die Suche im Grundbuch Hadersdorf. Wer damals Eigentum an 900 hatte, können erst die historischen B-Blätter und Urkunden klären. Die fünf Joch Feld aus einem <a href="${article}#josef">Antrag von 1950</a> lassen sich keiner bestimmten Parzelle zuordnen.</p>
        <p><a href="${article}">Zur Ortsgeschichte von Hinterhainbach →</a></p>`,
        `<p>The 1930 approval plan could locate the 86 plots. For later divisions, the <a href="#kataster">change records 2/1933 and 2/1934</a> point to the Vienna surveying office. We have yet to see those original files.</p>
        <p>Today’s folio numbers 1066 and 1129 are starting points for tracing earlier entries in the Hadersdorf land register. Identifying the owner of 900 requires the historical ownership sheets and deeds. The five Joch of fields mentioned in a <a href="${article}#josef">1950 application</a> cannot be assigned to any specific parcel.</p>
        <p><a href="${article}">Read the history of Hinterhainbach →</a></p>`,
      ),
    },
  ];
  const papers = [
    ["otb", 19300223, 10],
    ["kvz", 19300629, 26],
    ["otb", 19310419, 11],
    ["kvz", 19310809, 23],
    ["otb", 19320221, 9],
    ["kvz", 19320619, 25],
    ["dkb", 19330416, 30],
    ["kvz", 19330416, 35],
    ["otb", 19331119, 9],
    ["otb", 19340902, 9],
    ["kvz", 19350414, 30],
    ["kvz", 19360531, 38],
  ];
  const sourceGroups = [
    {
      id: "kataster",
      title: t(
        "Grundstücke und Veränderungshinweise",
        "Parcels and cadastral changes",
      ),
      entries: [
        [
          "Ostbahn-Bote · 19.11.1933 · " +
            t("ganze Seite 9, Spalten 3–4", "full page 9, columns 3–4"),
          fullPage,
        ],
        ...[
          "898",
          "899",
          "900/1",
          "900/2",
          "900/3",
          ".1170",
          "927",
          "928",
          "929",
          "1075",
          "269/1",
        ].map((n) => ["BEV · KG 01204 · " + n + " (JSON)", gst(n)]),
        [
          t(
            "Grundbuch Hadersdorf · Bestandsnachweis",
            "Hadersdorf land register · archival directory",
          ),
          "https://www.nsquellen.at/grundbuch_anzeigen_detail.php?action=B_Read&grundbuch_id=2111",
        ],
        [
          t("Kartenebenen · GeoJSON", "Map layers · GeoJSON"),
          archive.replace("/tree/", "/blob/") + "/kataster.geojson",
        ],
        [
          t("314 Grundstücke · CSV", "314 parcel records · CSV"),
          archive.replace("/tree/", "/blob/") + "/kataster.csv",
        ],
        ["BEV · Katasterservice", "https://kataster.bev.gv.at/"],
        [
          "BEV · Geschäftsfallnummer · § 1.3.1",
          "https://www.bev.gv.at/dam/jcr%3Aa29f8edc-b75c-438e-a100-a10c745ebd14/BEV_S_KA_Geschaeftsfallverzeichnis-KG-csv_V1.0.1.pdf#page=3",
        ],
        [
          "BEV · Katasterarchiv · 201204/1933/01 · 201204/1934/01",
          "https://www.bev.gv.at/Services/Produkte/Kataster-und-Verzeichnisse/Kataster-und-Verzeichnisse.html",
        ],
        ["Roßkopfgasse", wiki + "Rosskopfgasse"],
        [
          t("Methode und Belege", "Method and sources"),
          notes + "#kataster-01204",
        ],
      ],
    },
    {
      id: "zeitungen",
      title: "Österreichische Nationalbibliothek · ANNO",
      entries: papers.map(([id, d, n]) => {
        const date = String(d),
          title = {
            dkb: "Das Kleine Blatt",
            otb: "Ostbahn-Bote",
            kvz: "Kleine Volks-Zeitung",
          }[id];
        return [
          `${title} · ${date.slice(6)}.${date.slice(4, 6)}.${date.slice(0, 4)}, S. ${n}`,
          newspaper(id, d, n),
        ];
      }),
    },
    {
      id: "ort",
      title: t("Ortsgeschichte und Karten", "Local history and maps"),
      entries: [
        ["Hainbachgasse", wiki + "Hainbachgasse"],
        ["Laskywiesengasse", wiki + "Laskywiesengasse"],
        [
          t(
            "Stadt Wien · Luftbilder 1938 und 1956",
            "City of Vienna · 1938 and 1956 aerials",
          ),
          "https://maps.wien.gv.at/wmts/1.0.0/WMTSCapabilities.xml",
        ],
        [
          "OpenStreetMap · 98787750",
          "https://www.openstreetmap.org/way/98787750",
        ],
      ],
    },
  ];
  return {
    headline: t(
      "Hinterhainbach und die 86 Baugründe",
      "Hinterhainbach and the 86 building plots",
    ),
    subtitle: t(
      "1933 genehmigte der Gemeinderat die Teilung der Grundparzelle 900. Drei heutige Grundstücke verraten, wo sie wahrscheinlich lag.",
      "In 1933 the council approved the division of parcel 900. Three present-day parcels point to its likely location.",
    ),
    description: t(
      "Grundparzelle 900 in Hinterhainbach. Luftbilder von 1938 und 1956, Verkaufsanzeigen und der heutige Kataster im Vergleich.",
      "Locating parcel 900 in Hinterhainbach using aerial photographs from 1938 and 1956, sale adverts and modern cadastral records.",
    ),
    sourceGroups,
    sections,
    updated: "2026-12-26",
    map: {
      location: t("14. Bezirk · Penzing", "Penzing · 14th district"),
      caption: t(
        "Heutige Siedlungsfläche. Die historischen Grundstücksgrenzen sind offen.",
        "Present-day residential area. Historical plot boundaries are unknown.",
      ),
      z: 16,
      left: 35718,
      top: 22712,
      view: [315, 247, 540, 435],
    },
  };
}

// Fixed XYZ mosaic shared by the inset and both historical comparisons.
function cadastralFigure(t, folder, project) {
  const view = [352, 287, 405, 420];
  const point = project({ z: 16, left: 35718, top: 22712, view });
  const { features } = JSON.parse(
    readFileSync("archiv/hinterhainbach/kataster.geojson", "utf8"),
  );
  const byId = new Map(features.map((f) => [f.properties.id, f]));
  const path = ({ geometry: g }) => {
    const rings =
      g.type === "MultiPolygon" ? g.coordinates.flat() : g.coordinates;
    return rings
      .map((r) => "M" + r.slice(0, -1).map(point).join(" ") + "Z")
      .join("");
  };
  const linked = features.filter(({ properties: p }) => p.case33 || p.case34);
  const current = ["898", "899", "900/1", "900/2", "900/3", ".1170"];
  const layers = [
    ["1938", "1938", 0, 1024],
    ["1956", "1956", 256, 512],
    ["heute", t("Heute", "Today"), 0, 1024],
  ];
  return `<figure id="rekonstruktion">
  <fieldset>
    <legend>${t("Luftbilder und Kataster vergleichen", "Compare aerials and cadastral records")}</legend>
    ${layers.map(([id, label], i) => `<input type="radio" name="survey" id="survey-${id}" ${i === 0 ? "checked" : ""}><label for="survey-${id}">${label}</label>`).join("")}
    <input type="checkbox" id="case-layer"><label for="case-layer">${t("Aktenbezug", "File links")} · ${linked.length}</label>
    <input type="checkbox" id="detail-900"><label for="detail-900">Zoom · 900</label>
    <svg viewBox="${view.join(" ")}" role="img" aria-label="${t("Untersuchungsgebiet mit der vermuteten Lage von Grundparzelle 900 im Süden", "Study area with the probable site of parcel 900 in the south")}">
    <g class="survey-view">
    ${layers.map(([id, , offset, size]) => `<image class="layer-${id}" href="${folder}${id}.webp" x="${offset}" y="${offset}" width="${size}" height="${size}"/>`).join("")}
    <path class="linked" fill="#27cabe" fill-rule="evenodd" fill-opacity=".52" d="${linked.map(path).join("")}"/>
    <path d="${path(byId.get("wider"))}" stroke="#fff9ee" fill="none" stroke-width="1.8" vector-effect="non-scaling-stroke" stroke-dasharray="6 4"/>
    <path d="${path(byId.get("gp900"))}" stroke="#ffda71" fill="#ffca55" fill-opacity=".57" stroke-width="2.4" vector-effect="non-scaling-stroke"/>
    <g class="close-up" fill="none" stroke="#fff" stroke-width=".34" stroke-linejoin="round">
      ${current.map((n) => `<path d="${path(byId.get(n))}"/>`).join("")}
    </g>
    </g>
    <g fill="#fff9ee" stroke="#162a26" stroke-width="3" paint-order="stroke" font-family="sans-serif" font-size="14" font-weight="600">
    ${layers.map(([id, label]) => `<text class="layer-${id}" x="367" y="314">${label}</text>`).join("")}
    <text x="715" y="314">N ↑</text>
    <g class="overview">
     <text x="591" y="626">Gp. 900 ?</text><text x="630" y="683">100 m</text>
     <path d="M555,590 L588,621 M678,680 h62.8" stroke="#ffda71" stroke-width="2"/>
    </g>
    <g class="close-up">
     <text x="367" y="340">${t("Heutige Nummern", "Present numbers")}</text>
     <text x="622" y="683">25 m</text><path d="M662,679 h78.5" stroke="#ffda71" stroke-width="2"/>
     <g text-anchor="middle" font-size="14">
      <text x="440" y="562">898</text><text x="508" y="542">899</text>
      <text x="569" y="516">900/1</text><text x="607" y="453">.1170</text>
      <text x="621" y="485">900/2</text><text x="644" y="529">900/3</text>
     </g>
    </g>
    </g></svg>
  </fieldset>
  <figcaption>${t("Die gestrichelte Linie markiert das Untersuchungsgebiet einschließlich der Wege (rund 12,6 ha), Gelb die vermutete Lage der Grundparzelle 900. „Aktenbezug“ färbt innerhalb der Linie heutige Grundstücke mit Hinweis auf 2/1933 oder 2/1934 türkis. Der Zoom zeigt heutige Grenzen. Die Grenzen der 86 Baugründe bleiben offen.", "Dashes outline the study area including roads (about 12.6 ha). Yellow marks the likely site of parcel 900. “File links” highlights present parcels inside the study area with a 2/1933 or 2/1934 record in turquoise. Zoom shows modern boundaries. The edges of the 86 original plots remain unknown.")}
  <br><a href="#kataster">© BEV 2026</a> · Stadt Wien 1938 / 1956 · <a href="https://basemap.at/">basemap.at</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></figcaption>
  </figure>`;
}
