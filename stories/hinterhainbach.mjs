export default function hinterhainbach({ t, folder, archive }) {
  const img = (file, alt, caption, link = folder + file) =>
    `<figure><a href="${link}"><img src="${folder}${file}" alt="${alt}" loading="lazy"></a><figcaption>${caption}</figcaption></figure>`;
  const newspaper = (id, date, page) =>
    `https://anno.onb.ac.at/cgi-content/anno?aid=${id}&datum=${date}&seite=${page}`;
  const nik = (id) => `https://www.nli.org.il/he/archives/NNL_CAHJP${id}/NLI`;
  const iro = (id, num = 1) =>
    `https://collections-server.arolsen-archives.org/H/SIMS5/03020103/0074/${id}/00${num}.jpg`;
  const leh = (id) =>
    "https://www.digital.wienbibliothek.at/wbrobv/periodical/pageview/" + id;
  const wiki = "https://www.geschichtewiki.wien.gv.at/";
  const museum = "https://www.bezirksmuseum.at/museum/penzing/";
  const pm =
    "https://www.bezirksmuseum.at/publikation/publikationsliste-bezirksmuseum-penzing/";
  const sections = [
    {
      id: "grund",
      short: t("Die 86 Baugründe", "The 86 plots"),
      title: t("Zwei Namen für 86 Baugründe", "Two names for 86 plots"),
      html:
        t(
          `<p>Am 23. Februar 1930 berichtete der <i>Ostbahn-Bote</i> aus dem Gemeinderat von Hadersdorf-Weidlingau. Zwischen den Namen der Mitglieder der Feuerbeschaukommission und der Wahl eines Bausachverständigen steht ein kurzer Satz über Hainbach. Der Gemeinderat hatte die Aufteilung der „Perlmutter- und Guttmanngründe“ in <strong>86 Baugründe</strong> genehmigt.</p>`,
          `<p>On 23 February 1930 the <i>Ostbahn-Bote</i> reported on a meeting of the Hadersdorf-Weidlingau council. Between appointments to the fire inspection committee and the choice of a building expert, one sentence concerns Hainbach. The council had approved the division of the “Perlmutter- und Guttmanngründe” into <strong>86 building plots</strong>.</p>`,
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
          `<p>Die Namen blieben im Ort. 1932 und 1933 schrieb die Zeitung von der Parzellierung Guttmann-Perlmutter. Am 19. November 1933 nannte sie sogar die <a href="${folder}parzelle.webp">Grundparzelle 900</a>. Die Bausektion hatte vorgeschlagen, sie in drei Teile zu teilen. 1934 ging es um eine Abgabe für Grundverkäufer in der <a href="${folder}siedlung.webp">Perlmutter-Siedlung</a>.</p>
 <p>Am 14. Jänner 1944 entschied die Wiener Kulturamtsleitung, die Siedlung nach dem Ort zu benennen. Die <i>Kleine Volks-Zeitung</i> bezeichnete den bisherigen Namen im März als im Volksmund gebräuchlich. Warum die Familiennamen verschwanden, lässt sich aus dieser <a href="#zeitungen">Bekanntmachung</a> nicht ablesen. 1948 schrieb die <i>Wiener Zeitung</i> von der Siedlung Hinterhainbach.</p>`,
          `<p>The names endured locally. In 1932 and 1933 the paper referred to the Guttmann-Perlmutter subdivision. On 19 November 1933 it even identified <a href="${folder}parzelle.webp">plot 900</a>. The building committee had proposed dividing it into three. A 1934 item concerned a levy on land sales in the <a href="${folder}siedlung.webp">Perlmutter settlement</a>.</p>
 <p>On 14 January 1944 Vienna’s cultural office decided to name the settlement after the locality. In March the <i>Kleine Volks-Zeitung</i> described the previous name as one used by local people. The <a href="#zeitungen">announcement</a> gives no reason for dropping the family names. In 1948 the <i>Wiener Zeitung</i> referred to the settlement of Hinterhainbach.</p>`,
        ),
    },
    {
      id: "regine",
      short: t("Regine aus Lemberg", "Regine from Lemberg"),
      title: t(
        "Regine Perlmutter, verheiratete Guttmann",
        "Regine Perlmutter, married name Guttmann",
      ),
      html:
        t(
          `<p>Die Verbindung zwischen den zwei Namen findet sich schon 1928. Ein Wiener Gericht teilte mit, dass Regine Perlmutter inzwischen Guttmann hieß und in Hinterhainbach bei Wien wohnte. Damit wusste das Gericht wieder, wo es sie erreichen konnte. Es enthob den Kurator, den es im Dezember 1926 wegen ihres unbekannten Aufenthalts bestellt hatte, seines Amtes.</p>`,
          `<p>A Vienna court had linked both names as early as 1928. It announced that Regine Perlmutter, now married under the name Guttmann, lived in Hinterhainbach near Vienna. The court could reach her again. It discharged the representative it had appointed in December 1926 when her whereabouts were unknown.</p>`,
        ) +
        img(
          "gericht.webp",
          t(
            "Gerichtskundmachung zu Regine Perlmutter mit dem Wohnort Hinterhainbach",
            "Court notice identifying Regine Perlmutter as a resident of Hinterhainbach",
          ),
          "Wiener Zeitung · 12.5.1928, S. 11 · 10 E 2123/26 · ÖNB / ANNO",
        ) +
        t(
          `<p>Die Sparkasse Stockerau betrieb eine Forderung über 65.000 Schilling gegen sechs Personen. Die <a href="#zeitungen">frühere Kundmachung</a> im selben Verfahren nennt Liegenschaften in der Grüntorgasse in Wien. Aus dem Verfahren lässt sich also kein Eigentum an den Baugründen in Hinterhainbach ableiten.</p>
 <p>Wer war diese Frau? Im <a href="#matriken">jüdischen Geburtsbuch von Lemberg</a>, heute Lviv in der Ukraine, steht sie als Regina. Sie kam am 24. März 1901 in der Krakowska 6 zur Welt. Ihr Vater Dawid Perlmutter war Uhrmacher, wie sein Vater Izak. Ihre Mutter Scheindel, auch Charlotte genannt, stammte aus Sambor. Die Eltern hatten am 14. Oktober 1897 geheiratet.</p>`,
          `<p>The Stockerau savings bank was pursuing a claim for 65,000 schillings against six people. The <a href="#zeitungen">earlier notice</a> in the same case identifies properties in Grüntorgasse in Vienna. The proceedings therefore tell us nothing conclusive about ownership of the plots in Hinterhainbach.</p>
 <p>Who was she? The <a href="#matriken">Jewish birth register of Lemberg</a>, now Lviv in Ukraine, records her as Regina, born on 24 March 1901 at Krakowska 6. Her father Dawid Perlmutter and his father Izak were watchmakers. Her mother Scheindel, also known as Charlotte, came from Sambor. Her parents married on 14 October 1897.</p>`,
        ) +
        img(
          "lemberg.webp",
          t(
            "Geburtsbuch mit Reginas Eintrag in der ersten Zeile",
            "Regina appears on the first line of the register",
          ),
          "Lwów · 1901 · AGAD, 1/300/2133, Bl. 108, Nr. 387",
        ) +
        t(
          `<p>Ihr Bruder Karol, in Wien Karl genannt, wurde 1904 geboren. Sein Geburtseintrag verweist auf die Trauung der Eltern. Einen weiteren Bruder, Moses, nannte Regine in ihrem Auswanderungsantrag als Kontakt in Paris. Karl und Moses stehen auch in der Kundmachung von 1928. Der gemeinsame Familienkreis und Josefs spätere Angaben zu Hainbach machen die Zuordnung sehr wahrscheinlich. Das Gericht nannte 1928 kein Geburtsdatum.</p>`,
          `<p>Her brother Karol, known as Karl in Vienna, was born in 1904. His entry refers to their parents’ marriage. Regine named another brother, Moses, as a contact in Paris in her emigration application. Karl and Moses also appear in the 1928 notice. The family connections and Josef’s later account of Hainbach make the identification highly probable. The 1928 notice gives no date of birth.</p>`,
        ),
    },
    {
      id: "kinder",
      short: t("Leon und Charli", "Leon and Charli"),
      title: t(
        "Zwei Anträge für Regine und ihre Söhne",
        "Two applications for Regine and her sons",
      ),
      html:
        t(
          `<p>Im Wiener Adressbuch <i>Lehmann</i> findet sich 1930 ein Landwirt namens Hersch Guttmann in der Franzensbrückenstraße 6. 1933 ist er an der Brigittenauer Lände 18 verzeichnet. Der Eintrag im Häuserverzeichnis lautet „Guttmann J., Landw.“. Spätere Akten nennen ihn mit beiden Vornamen, Josef Hersch.</p>`,
          `<p>The 1930 <i>Lehmann</i> directory lists a farmer called Hersch Guttmann at Franzensbrückenstraße 6. In 1933 he appears at Brigittenauer Lände 18. The street index lists “Guttmann J., Landw.” Later records give both first names, Josef Hersch.</p>`,
        ) +
        `<div class="pair">${img("1938.png", "Hersch Guttmann, 1938", "Lehmann · 1938, S. 380", leh(268280))}${img("1939.png", "Regina Guttmann, 1939", "Lehmann · 1939, S. 375", leh(261666))}</div>` +
        t(
          `<p>1939 steht an seiner Stelle Regina Guttmann. Zwei <a href="#ikg">Auswanderungsanträge</a> aus den Jahren 1938 und 1939 zeigen, wie sie versuchte, mit ihren Söhnen der NS-Verfolgung zu entkommen. Im Katalog der Nationalbibliothek Israels findet man sie 1938 unter Regine Gutman und 1939 unter Regina Guttmann. Bei den Geburtsdaten der Söhne weichen die Einträge zu den Anträgen bei der Israelitischen Kultusgemeinde Wien von den späteren Gerichtskundmachungen ab.</p>`,
          `<p>In 1939 Regina Guttmann appears in his place. Two <a href="#ikg">emigration applications</a> from 1938 and 1939 record her efforts to escape Nazi persecution with her sons. The National Library of Israel catalogues the applications to Vienna’s Jewish community under Regine Gutman in 1938 and Regina Guttmann in 1939. The dates of birth given for her sons differ from those in the later court notices.</p>`,
        ) +
        `<table><thead><tr><th>${t("Sohn", "Son")}</th><th>IKG Wien</th><th>${t("Gericht und DÖW", "Court and DÖW")}</th></tr></thead><tbody>
 <tr><th>Leon (Leo)<small>Załoźce</small></th><td>28.05.1925</td><td>29.05.1925</td></tr>
 <tr><th>Charli (Scharli, Scharly)<small>${t("Wien", "Vienna")}</small></th><td>26.11.1933</td><td>28.11.1934</td></tr></tbody></table>` +
        t(
          `<p><strong>Regine, Leon und Charli wurden in der Shoah ermordet.</strong> Das Dokumentationsarchiv des österreichischen Widerstandes (DÖW) führt alle drei an der Brigittenauer Lände 18. Ein weiterer Eintrag für Leon mit dem Geburtsjahr 1929 dürfte eine Dublette sein. Beide Anträge nennen zwei Söhne.</p>
 <p>Wann und wo die drei starben, bleibt unklar. Die gerichtlichen Aufrufe nennen für Februar 1939 Auschwitz. Das <a href="https://www.auschwitz.org/en/history/">Konzentrationslager entstand erst 1940</a>. Der Ortsname könnte sich auf die Stadt Oświęcim beziehen. Für die Zeit danach steht bei Regine und Leon „Belsec“, bei Charli „Belsen“.</p>`,
          `<p><strong>Regine, Leon and Charli were murdered in the Holocaust.</strong> The Documentation Centre of Austrian Resistance (DÖW) lists all three at Brigittenauer Lände 18. A second record for Leon giving 1929 as his birth year appears to be a duplicate. Both applications name two sons.</p>
 <p>Their dates and places of death remain unknown. The notices mention Auschwitz in February 1939. The <a href="https://www.auschwitz.org/en/history/">concentration camp was established in 1940</a>. The name might refer to the town of Oświęcim. The notices later mention “Belsec” for Regine and Leon and “Belsen” for Charli.</p>`,
        ),
    },
    {
      id: "josef",
      short: t("Josefs Rückkehr", "Josef’s return"),
      title: t("Josefs Rückkehr nach Wien", "Josef’s return to Vienna"),
      html:
        t(
          `<p>Josef Hersch Guttmann überlebte. Nach seinem Bericht musste er 1938 Österreich verlassen. Er ging nach Lemberg und war ab 1940 in mehreren Lagern inhaftiert. Am 25. August 1945 kehrte er über Krakau nach Wien zurück. Die Wiener Liste jüdischer Überlebender nennt seine Adresse mit der Türnummer 11. Als Geburtsdatum steht dort der 24. Juli 1892, in der späteren Flüchtlingsakte der 24. Juni 1892. Die Akte enthält auch <a href="${iro(162010376)}">ein Foto von Josef</a>.</p>
 <p>1946 beantragte er die Todeserklärung seiner Frau und seiner Söhne. Drei Kundmachungen nennen ihn ausdrücklich als Regines Ehemann und als Vater von Leon und Charli. In der späteren Dokumentenliste steht als Datum der Todeserklärung der 3. April 1947.</p>`,
          `<p>Josef Hersch Guttmann survived. In his account he said he was forced to leave Austria in 1938. He went to Lemberg and was imprisoned in several camps from 1940. He returned via Kraków on 25 August 1945. A register of Jewish survivors in Vienna gives his address, including flat 11. His birth date there is 24 July 1892. His later refugee file gives 24 June 1892 and includes <a href="${iro(162010376)}">a photograph of Josef</a>.</p>
 <p>In 1946 he applied for declarations of death for his wife and sons. Three court notices explicitly identify him as Regine’s husband and the father of Leon and Charli. A later inventory of documents dates the declaration of death to 3 April 1947.</p>`,
        ) +
        `<div class="trio">${["Regine", "Leon", "Charli"].map((name, i) => img(name.toLowerCase() + ".webp", name + " Guttmann · " + t("Gerichtskundmachung", "Court notice"), name + " · " + (i === 2 ? "2.10.1946" : "25.9.1946"))).join("")}</div>` +
        t(
          `<p>Im März 1950 bat Josef die Internationale Flüchtlingsorganisation (IRO) um Hilfe bei der Auswanderung nach Kanada. In <a href="#iro">Feld 14</a> des Antrags gab er fünf Joch Feld in Hainbach bei Weidlingau als Besitz an. Er hatte die kleine Landwirtschaft verpachtet. In Feld 24 berichtete er vom Tod seiner Frau und seiner Kinder und von der Hoffnung, bei Verwandten in Kanada neu anfangen zu können.</p>
 <blockquote lang="de">„Ich bin hier ganz allein und kann hier nicht weiter leben.“<cite>Josef Guttmann · Wien, März 1950 · IRO, CM/1, Feld 24</cite></blockquote>
 <p>Die Zusage für ein Visum nach Toronto datiert vom 5. Jänner 1950. Im Februar 1951 bestätigte das Wiener Meldeamt eine weitere Adresse in der Pension Anna in der Berggasse 17. Im Juli vermerkte die IRO, dass Josef die österreichische Staatsbürgerschaft erworben hatte.</p>
 <p>Ist Josef nach Kanada ausgewandert? In den <a href="${archive}#toronto">Adressbüchern von Toronto</a> finden sich zwei Männer mit ähnlichen Namen, ein Buchhalter und ein Pelzhändler. Beide stehen schon in der Ausgabe von 1949. Ob Josef später nach Kanada kam oder weitere Kinder hatte, bleibt offen. Für Leon und Charli gibt es keine Hinweise auf eigene Kinder. Heute lebende direkte Nachkommen konnten wir bisher nicht belegen.</p>`,
          `<p>In March 1950 Josef asked the International Refugee Organization (IRO) for help emigrating to Canada. Under <a href="#iro">item 14</a> he recorded five Joch of fields in Hainbach near Weidlingau as his property. He had leased out his small farm. Under item 24 he described the loss of his wife and children and his hope of starting again with relatives in Canada.</p>
 <blockquote>“I am all alone here and cannot go on living here.”<cite>Josef Guttmann · Vienna, March 1950 · IRO, CM/1, item 24 · translated from German</cite></blockquote>
 <p>His visa assurance for Toronto was dated 5 January 1950. In February 1951 the Vienna registration office confirmed a second address at Pension Anna, Berggasse 17. In July the IRO recorded his acquisition of Austrian citizenship.</p>
 <p>Did Josef emigrate to Canada? Two men with similar names, an accountant and a fur merchant, appear in the <a href="${archive}#toronto">Toronto directories</a> as early as 1949. We do not know if Josef later reached Canada or had more children. There is no evidence that Leon or Charli had children of their own. We have found no confirmation of living direct descendants.</p>`,
        ),
    },
    {
      id: "spuren",
      short: t("Weitere Spuren", "Further leads"),
      title: t("Was sich noch klären lässt", "What remains to be traced"),
      html: t(
        `<p>Eine Spur führt zu Feige (Fanny) Messing, geborene Guttmann. Ein <a href="${folder}messing.webp">Aufruf von 1949</a> nennt Josef Hersch Guttmann als ihren Bruder. Auch Feige stammte aus Załoźce. Ihre am 22. April 1922 in Wien geborene Tochter Rosa war daher vermutlich Josefs Nichte. Was aus ihr wurde, ist offen.</p>
 <p>Für die Geschichte der Siedlung fehlt vor allem ein Parzellierungsplan. Er könnte zeigen, wo die 86 Baugründe lagen. Die Urkundensammlung zum Grundbuch der Katastralgemeinde Hadersdorf könnte helfen, die Eigentümer zu ermitteln. Die fünf Joch aus Josefs Antrag lassen sich bisher keiner bestimmten Parzelle zuordnen.</p>
 <h3>Im Bezirksmuseum Penzing</h3><p>Das <a href="${museum}">Bezirksmuseum in der Penzinger Straße 59</a> widmet Hadersdorf-Weidlingau einen eigenen Raum. In Heft 14 der <a href="${pm}">Penzinger Museumsblätter</a> findet sich der Beitrag „Stimmen der Vergangenheit: Hadersdorf“. Einen eigenen Beitrag über Hinterhainbach oder einen Plan der Parzellierung konnten wir im veröffentlichten Verzeichnis bisher nicht finden.</p>`,
        `<p>One lead concerns Feige (Fanny) Messing, née Guttmann. A <a href="${folder}messing.webp">1949 notice</a> names Josef Hersch Guttmann as her brother. Feige also came from Załoźce. Her daughter Rosa, born in Vienna on 22 April 1922, was probably Josef’s niece. What became of her remains unknown.</p>
 <p>A subdivision plan could show where the 86 building plots lay. The deeds for the cadastral district of Hadersdorf could identify the owners. We cannot yet match Josef’s five Joch to individual plots.</p>
 <h3>At Penzing District Museum</h3><p>The <a href="${museum}">district museum at Penzinger Straße 59</a> has a room devoted to Hadersdorf-Weidlingau. Issue 14 of the <a href="${pm}">Penzinger Museumsblätter</a> includes “Stimmen der Vergangenheit: Hadersdorf”. We have yet to find a dedicated article about Hinterhainbach or a subdivision plan in the published index.</p>`,
      ),
    },
  ];

  const papers = [
    ["wrz", 19261229, 14],
    ["wrz", 19280512, 11],
    ["otb", 19300223, 10],
    ["otb", 19320221, 9],
    ["otb", 19331119, 9],
    ["otb", 19340902, 9],
    ["kvz", 19440303, 5],
    ["wrz", 19460925, 5],
    ["wrz", 19461002, 7],
    ["wrz", 19480831, 4],
    ["wrz", 19490605, 9],
  ];
  const sourceGroups = [
    {
      id: "zeitungen",
      title: "Österreichische Nationalbibliothek · ANNO",
      entries: papers.map(([id, d, n]) => {
        const date = String(d),
          title = {
            wrz: "Wiener Zeitung",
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
      id: "matriken",
      title: "Archiwum Główne Akt Dawnych · Lwów",
      entries: [
        ["Dawid und Scheindel · 1897 · 1/300/1806 · 167", 1806, "0084"],
        ["Regina · 1901 · 1/300/2133 · 387", 2133, "0108"],
        ["Regina · 1901 · 1/300/2136 · 387", 2136, "0108"],
        ["Karol · 1904 · 1/300/2422 · 701", 2422, "0240"],
      ].map(([label, vol, n]) => [
        label,
        archive.replace("/tree/", "/blob/") + `/agad/PL_1_300_${vol}_${n}.jpg`,
      ]),
    },
    {
      id: "ikg",
      title: t(
        "IKG Wien · Katalog der Nationalbibliothek Israels",
        "Jewish Community of Vienna · National Library of Israel catalogue",
      ),
      entries: [
        ["Regine Gutman · 1938 · QU34620", nik("997011249961705171")],
        [
          "Regina Guttmann · 11.1.1939 · QU21636, QU47870",
          nik("990047870860205171"),
        ],
        ["Karl Perlmutter · 31.5.1904", nik("997011251062005171")],
        [
          "Fanny Messing · 30.5.1938 · QU25772, QU7265",
          nik("990048886610205171"),
        ],
      ],
    },
    {
      id: "wien",
      title: t(
        "Wienbibliothek im Rathaus · Adressbücher",
        "Vienna City Library · Directories",
      ),
      entries: [
        ["Lehmann 1930 · S. 439", leh(196490)],
        ["1933 · S. 483", leh(207463)],
        ["1938 · S. 380", leh(268280)],
        ["1939 · S. 375", leh(261666)],
        ["1930–1940 · 15 " + t("Seiten", "pages"), archive + "/lehmann"],
      ],
    },
    {
      id: "opfer",
      title: t("DÖW · Opfer der Shoah", "DÖW · Victims of the Holocaust"),
      entries: [
        ["Regine", 372525],
        ["Leo Leon", 76832],
        ["Charli", 88012],
        ["Leon · 1929", 88011],
      ].map(([n, id]) => [
        n + " Guttmann · " + id,
        "https://www.doew.at/result?id=" + id + "&lang=de",
      ]),
    },
    {
      id: "iro",
      title: "Arolsen Archives · Josef Guttmann",
      entries: [
        [
          "3.1.1.3 / 78805428 · Wien 1945/46",
          "https://collections-server.arolsen-archives.org/H/CM1/Post_War/03010103/0034/159467094/001.jpg",
        ],
        ["3.2.1.3 / 80643342 · T/D 340900", iro(162010379)],
        ...[
          t("Person und Wohnorte", "Personal details"),
          t("Felder 14 und 17", "Items 14 and 17"),
          t("Unterschrift", "Signature"),
          t("Bericht, Feld 24", "Account, item 24"),
        ].map((n, i) => ["3.2.1.3 / 80643343 · " + n, iro(162010367, i + 1)]),
        ["3.2.1.3 / 80643344 · " + t("Foto", "Photograph"), iro(162010376)],
        [
          "3.2.1.3 / 80643345 · " + t("Meldeauskunft", "Registration"),
          iro(162010364),
        ],
        [
          "3.1.1.1 / 67289669 · IRO",
          "https://collections-server.arolsen-archives.org/G/ITS_DATA_EXPORT_DP/03010101/0914/5769598/001.jpg",
        ],
      ],
    },
    {
      id: "ort",
      title: t("Ortsgeschichte und Karten", "Local history and maps"),
      entries: [
        ["Wien Geschichte Wiki · 14.1.1944", wiki + "Anlage_hinter_Hainbach"],
        ["Hainbachgasse", wiki + "Hainbachgasse"],
        ["Laskywiesengasse", wiki + "Laskywiesengasse"],
        [
          "NS-Quellen · KG Hadersdorf",
          "https://www.nsquellen.at/grundbuch_anzeigen_detail.php?action=B_Read&grundbuch_id=2111",
        ],
        ["Bezirksmuseum Penzing", museum],
        ["Penzinger Museumsblätter · 14", pm],
        [
          "Stadt Wien · Luftbild 1938",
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
      "Hinterhainbach und die Familie Guttmann",
      "Hinterhainbach and the Guttmann family",
    ),
    subtitle: t(
      "Im Wienerwald trug eine Siedlung die Namen Perlmutter und Guttmann. Wer waren die Menschen, an die dieser Name erinnerte?",
      "A settlement in the Vienna Woods once bore the names Perlmutter and Guttmann. Who were the people behind those names?",
    ),
    description: t(
      "Die Guttmann-Perlmutter-Siedlung in Wien-Penzing. Luftbild von 1938, Zeitungen und Akten zu Regine Perlmutter, Josef Hersch Guttmann, Leon und Charli.",
      "The Guttmann-Perlmutter settlement in Vienna’s 14th district. Aerial comparison, newspapers and records of Regine Perlmutter, Josef Hersch Guttmann and their sons.",
    ),
    sourceGroups,
    sections,
    updated: "2026-12-25",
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
