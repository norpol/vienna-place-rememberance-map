import { ChevronDown, Landmark } from "lucide-react";
import {
  campaigns,
  normalize,
  type CampaignId,
  type Filters,
  type Place,
} from "./atlas";

export function Badges({ place: p, de }: { place: Place; de: boolean }) {
  const targeted = p.campaigns?.some((c) => c.id === "antisemitic-1938");
  if (!p.heritage && !targeted && !p.landmarks) return null;
  return (
    <span className="badges">
      {p.heritage && (
        <span className="jewish">
          {de ? "Jüdisches Erbe" : "Jewish heritage"}
        </span>
      )}
      {targeted && (
        <span>
          {de ? "Antisemitische Liste 1938" : "Antisemitic list · 1938"}
        </span>
      )}
      {p.landmarks && (
        <span className="monument-tag">
          <Landmark />
          {p.landmarks
            .map((l) =>
              l.kind === "memorial"
                ? de
                  ? "Gedenkzeichen"
                  : "Memorial"
                : de
                  ? "Baudenkmal"
                  : "Listed building",
            )
            .join(" · ")}
        </span>
      )}
    </span>
  );
}

const descriptions: Record<CampaignId, [string, string]> = {
  "antisemitic-1938": [
    "On 10 December 1938 Vienna’s press office announced the removal of 86 names it classified as Jewish. We matched 84 places. The list documents antisemitic targeting. It cannot establish how anyone identified.",
    "Am 10. Dezember 1938 meldete die Wiener Pressestelle die Entfernung von 86 als jüdisch eingestuften Namen. 84 Orte konnten wir zuordnen. Die Liste belegt die antisemitische Verfolgung. Über das Selbstverständnis der Betroffenen gibt sie keine Auskunft.",
  ],
  "second-list": [
    "The press office printed a second list on 10 December 1938. It grouped other names the regime wanted to remove for political reasons.",
    "Eine zweite Liste der Pressestelle vom 10. Dezember 1938 nennt weitere Namen, die das Regime aus politischen Gründen entfernen wollte.",
  ],
  clarifications: [
    "The December 1938 announcement distinguished two people from relatives with similar names by adding first names or titles.",
    "Die Mitteilung vom Dezember 1938 unterschied zwei Personen durch Vornamen oder Titel von gleichnamigen Verwandten.",
  ],
  "german-towns": [
    "In December 1938 Vienna reported an exchange of street names with four German towns. These changes also appear on the antisemitic list.",
    "Im Dezember 1938 berichtete Wien über wechselseitige Straßenbenennungen mit vier deutschen Städten. Diese Änderungen stehen auch auf der antisemitischen Liste.",
  ],
  hitler: [
    "Places that took Adolf Hitler’s name. Some towns made the change before joining Greater Vienna in October 1938.",
    "Orte, die den Namen Adolf Hitlers erhielten. Einige Gemeinden benannten sie bereits vor der Eingemeindung im Oktober 1938 um.",
  ],
  "july-coup": [
    "These names celebrated the failed Nazi coup of July 1934 or honoured participants in it.",
    "Diese Namen verherrlichten den gescheiterten NS-Putsch vom Juli 1934 oder ehrten Beteiligte.",
  ],
  wessel: [
    "Names commemorating Horst Wessel, an SA member celebrated by Nazi propaganda.",
    "Widmungen an Horst Wessel, einen von der NS-Propaganda verherrlichten SA-Mann.",
  ],
  wildlife: [
    "The map shows eight streets and paths in Schwarzlackenau that received animal names in early 1942. A ninth, Igelsteig, appears in the research notes. Its exact route remains unclear.",
    "Die Karte zeigt acht Straßen und Wege in der Schwarzlackenau, die Anfang 1942 Tiernamen erhielten. Ein neunter Weg, der Igelsteig, steht in den Forschungshinweisen. Sein genauer Verlauf ist noch offen.",
  ],
  "may-1942": [
    "The municipal bulletin of 16 May 1942 announced both a change to an existing name and a first official street name.",
    "Die Rathaus-Nachrichten vom 16. Mai 1942 meldeten sowohl eine Umbenennung als auch eine Erstbenennung.",
  ],
  "first-names": [
    "These streets received their first recorded official names under Nazi rule. The year filter uses that first date. The arrow points to the replacement announced on 15 February 1949. The bulletin gives no individual reason for some changes.",
    "Diese Straßen erhielten unter NS-Herrschaft ihren ersten belegten amtlichen Namen. Für den Jahresfilter zählt das Jahr dieser Erstbenennung. Der Pfeil führt zum neuen Namen, den die Stadt am 15. Februar 1949 bekannt gab. Für manche Änderungen nennt die Mitteilung keinen konkreten Grund.",
  ],
  "april-1945": [
    "The mayor ordered these reversals on 27 April 1945. A municipal circular dated 8 June records the decision.",
    "Der Bürgermeister verfügte diese Rückbenennungen am 27. April 1945. Ein Rundschreiben vom 8. Juni hält den Beschluss fest.",
  ],
  "april-1947": [
    "On 17 April 1947 Vienna announced 42 restorations. This selection includes the entries matched to places in the atlas. The wording sometimes changed.",
    "Am 17. April 1947 gab Wien 42 Rückbenennungen bekannt. Hier stehen die im Atlas zugeordneten Orte. Der Wortlaut änderte sich mitunter.",
  ],
  "february-1949": [
    "The bulletin of 15 February 1949 reported on denazification and several other naming decisions. Inclusion in this group means the place appears in that bulletin.",
    "Die Mitteilung vom 15. Februar 1949 berichtete über die Entnazifizierung und weitere Benennungen. Diese Gruppe umfasst darin erwähnte Orte.",
  ],
};
export function TopicGuide({
  de,
  filters: { campaign, heritage, landmark },
}: {
  de: boolean;
  filters: Filters;
}) {
  if (!campaign && !heritage && !landmark) return null;
  return (
    <details className="postwar-guide" key={campaign + heritage + landmark}>
      <summary>
        {campaign
          ? campaigns[campaign][de ? 1 : 0]
          : de
            ? "Was zeigt die Auswahl?"
            : "What does this selection show?"}
        <ChevronDown />
      </summary>
      {campaign && <p>{descriptions[campaign][de ? 1 : 0]}</p>}
      {heritage && (
        <p>
          {de
            ? "Jüdisches Erbe umfasst belegte Bezüge des früheren Namens zu jüdischen Familien, Gemeinden, Personen oder Einrichtungen. Jeder Eintrag enthält dafür einen eigenen Beleg."
            : "Jewish heritage covers documented links between the earlier name and Jewish individuals, families, communities or institutions. Each entry gives independent evidence for that connection."}
        </p>
      )}
      {landmark === "wlm" && (
        <p>
          {de
            ? "Einträge mit BDA-Nummer verlinken direkt auf die Denkmalliste des jeweiligen Bezirks bei Wiki Loves Monuments Österreich."
            : "Entries with a BDA number link to the relevant district inventory used by Wiki Loves Monuments Austria."}
        </p>
      )}
      {landmark && (
        <p>
          {de
            ? "Die Karte zeigt die umbenannten Orte. Öffne einen Ort und wähle beim Denkmal „Auf Karte zeigen“. Gedenkzeichen können der geehrten Person oder dem Ort gelten."
            : "The map shows renamed places. Open one and choose “Show on map” under a monument to locate it. Memorials can commemorate the person or site behind a name."}
        </p>
      )}
      <p>
        {de
          ? "Die Gruppen können sich überschneiden. Belege stehen beim jeweiligen Ort."
          : "Groups can overlap. Open each place for its sources."}
      </p>
    </details>
  );
}

const notes = [
  {
    title: "Holzknechtgasse · Puschmanngasse",
    terms: [
      "Holzknechtgasse",
      "Holzknechtstraße",
      "Holzknechtstrasse",
      "Puschmanngasse",
    ],
    en: "The municipal bulletin of 10 December 1938 announced Puschmanngasse in place of Holzknechtgasse. The 1941 city handbook (p. 1462) lists Holzknechtgasse in the 10th district with a note dating Puschmanngasse to 1938. Yet Lehmann’s 1942 address book lists the houses under Holzknechtstraße (p. 385). These contemporary sources conflict; they do not establish which name was actually in use or whether a sign was installed. The later Puschmanngasse in Floridsdorf is a different street.",
    de: "Die Rathaus-Nachrichten vom 10. Dezember 1938 kündigten Puschmanngasse anstelle der Holzknechtgasse an. Das Handbuch der Stadt Wien 1941 (S. 1462) führt die Holzknechtgasse im 10. Bezirk mit einem Hinweis auf Puschmanngasse seit 1938. Lehmanns Adressbuch 1942 verzeichnet die Häuser jedoch unter Holzknechtstraße (S. 385). Die zeitgenössischen Quellen widersprechen einander. Welcher Name tatsächlich in Gebrauch war und ob ein Schild angebracht wurde, bleibt offen. Die spätere Puschmanngasse in Floridsdorf ist eine andere Gasse.",
    links: [
      [
        "Rathaus-Nachrichten · 10.12.1938",
        "https://www.digital.wienbibliothek.at/wbrobv/periodical/pageview/3313750",
      ],
      [
        "Handbuch der Stadt Wien 1941, S. 1462",
        "https://www.digital.wienbibliothek.at/wbrobv/periodical/pageview/1492437",
      ],
      [
        "Lehmann 1942 · Häuserverzeichnis, S. 385",
        "https://www.digital.wienbibliothek.at/periodical/pageview/267153",
      ],
      [
        "Lehmann 1942 · Straßenregister, S. VI",
        "https://www.digital.wienbibliothek.at/periodical/pageview/266760",
      ],
    ],
  },
  {
    title: "Heinrich-Heine-Gasse · Matthias-Claudius-Gasse",
    terms: [
      "Heinrich-Heine-Gasse",
      "Heinrich Heine Gasse",
      "Matthias-Claudius-Gasse",
      "Matthias Claudius Gasse",
      "Dr.-Julius-Angerer-Gasse",
      "Julius Angerer",
      "Brammergasse",
    ],
    en: "The municipal bulletin of 10 December 1938 announced Matthias-Claudius-Gasse in place of Heinrich-Heine-Gasse in Mauer. The 1941 city handbook (p. 1551) instead lists Dr.-Julius-Angerer-Gasse in Mauer. The 1942 Greater Vienna street directory also records that name; the 1950 directory locates it between Waldmüllergasse and Berta-Suttner-Platz (today Aschergasse and Weinbergerplatz), on the street now called Brammergasse. No contemporary use of Matthias-Claudius-Gasse has been established. The 1941 handbook warns that coverage of newly annexed areas is incomplete; absence from its list is not proof that the announced name was never used.",
    de: "Die Rathaus-Nachrichten vom 10. Dezember 1938 kündigten Matthias-Claudius-Gasse anstelle der Heinrich-Heine-Gasse in Mauer an. Das Handbuch der Stadt Wien 1941 (S. 1551) führt dort stattdessen die Dr.-Julius-Angerer-Gasse. Auch das Groß-Wiener Straßenverzeichnis 1942 verzeichnet diesen Namen; das Verzeichnis von 1950 lokalisiert die Gasse zwischen Waldmüllergasse und Berta-Suttner-Platz (heute Aschergasse und Weinbergerplatz), also an der heutigen Brammergasse. Ein zeitgenössischer Gebrauch des Namens Matthias-Claudius-Gasse ist bislang nicht belegt. Das Handbuch 1941 weist auf Lücken bei den eingemeindeten Gebieten hin; das Fehlen eines Eintrags beweist nicht, dass der angekündigte Name nie verwendet wurde.",
    links: [
      [
        "Rathaus-Nachrichten · 10.12.1938",
        "https://www.digital.wienbibliothek.at/wbrobv/periodical/pageview/3313750",
      ],
      [
        "Handbuch der Stadt Wien 1941, S. 1551",
        "https://www.digital.wienbibliothek.at/wbrobv/periodical/pageview/1492526",
      ],
      [
        "Straßenverzeichnis Groß-Wien 1942 · Findbuch",
        "https://www.findbuch.at/files/content/adressbuecher/1942_dr_om_ksk/22__Wien_Strassen%2C_Gassen_und_Plaetze_Gross-Wiens_A-L.pdf#page=19",
      ],
      [
        "Straßenverzeichnis Wien 1950 · Findbuch",
        "https://www.findbuch.at/files/content/adressbuecher/1950_repoe_ksk/12__Strassen%2C_Gassen_und_Plaetze_von_Wien.pdf#page=19",
      ],
      [
        "Historische Gassennamen Mauer, S. 2",
        "https://mauer.at/images/2023/Gassennamen-Mauer-bis%201938.pdf#page=2",
      ],
      [
        "Hietzing · Brammergasse",
        "https://hietzing.at/kunst-kultur/page-geschichte.php?id=195",
      ],
    ],
  },
  {
    title: "Schweizer Haus Hadersdorf",
    terms: [
      "Schweizerhaus",
      "Schweizer Haus Hadersdorf",
      "Mauerbachstraße 34",
      "Gerngross",
    ],
    en: "The city dates the building at Mauerbachstraße 34 to 1888. In 1932 the SS attacked the Gerngross family’s department store on Mariahilfer Straße in an antisemitic campaign. The institution in Hadersdorf records the family’s flight and deportation and the Luftwaffe’s use of their villa as a command centre until 1945. In February 1947 the Swiss aid organisation HEKS opened a home for 45 malnourished children here. A 1973 report names Schweizerhaus Hadersdorf as the venue for a meeting on Christian–Jewish cooperation. The date of the naming remains open. We found no evidence of a Nazi naming decision.",
    de: "Die Stadt datiert das Gebäude in der Mauerbachstraße 34 auf 1888. 1932 verübte die SS einen antisemitischen Anschlag auf das Kaufhaus der Familie Gerngross in der Mariahilfer Straße. Die Einrichtung in Hadersdorf berichtet über Flucht und Deportation der Familie und die Nutzung ihrer Villa als Kommandozentrale der Luftwaffe bis 1945. Im Februar 1947 eröffnete das Schweizer Hilfswerk HEKS hier ein Heim für 45 unterernährte Kinder. Ein Bericht von 1973 nennt das Schweizerhaus Hadersdorf als Ort eines Treffens zur christlich-jüdischen Zusammenarbeit. Wann der Name entstand, bleibt offen. Eine Benennung durch das NS-Regime ist nicht belegt.",
    links: [
      [
        "Schweizer Haus Hadersdorf · Geschichte",
        "https://shh.at/ueber-uns/geschichte/",
      ],
      [
        "Wien Geschichte Wiki · Mauerbachstraße",
        "https://www.geschichtewiki.wien.gv.at/Mauerbachstra%C3%9Fe",
      ],
      [
        "Wien Geschichte Wiki · Anschlag auf das Kaufhaus Gerngroß",
        "https://www.geschichtewiki.wien.gv.at/Anschlag_auf_das_Kaufhaus_Gerngro%C3%9F",
      ],
      [
        "ANNO · Der Neue Mahnruf 6/1973, S. 4",
        "https://anno.onb.ac.at/cgi-content/anno-plus?aid=dnm&datum=19730106&seite=4",
      ],
      [
        "ANNO · Österreichische Bibliographie 19/1975, S. 4",
        "https://anno.onb.ac.at/cgi-content/anno-plus?aid=obi&datum=19750119&seite=4",
      ],
      [
        "OpenStreetMap · Mauerbachstraße 34",
        "https://www.openstreetmap.org/way/26263310",
      ],
    ],
  },
  {
    title: "Josef-Meise-Straße · Friedstraße",
    terms: [
      "Josef-Meise-Straße",
      "Meisestraße",
      "Friedstraße",
      "Bruckhaufen",
      "Donaulandstraße",
    ],
    en: "In July 1938 the regime honoured SS-Hauptscharführer Josef Meise with a street name and a plaque in Bruckhaufen. On 15 February 1949 the city renamed the street for peace activist Alfred Hermann Fried. The municipal lexicon also connects Donaulandstraße to this street. Its earlier extent and the status of the 1938 dedication remain unclear.",
    de: "Im Juli 1938 ehrte das Regime SS-Hauptscharführer Josef Meise mit einem Straßennamen und einer Gedenktafel am Bruckhaufen. Am 15. Februar 1949 benannte die Stadt die Straße nach dem Friedensaktivisten Alfred Hermann Fried. Das Stadtlexikon nennt auch die Donaulandstraße als Vorläuferin. Der frühere Verlauf und die Einordnung als Erst- oder Umbenennung 1938 bleiben offen.",
    links: [
      [
        "Wien Geschichte Wiki · Josef Meise",
        "https://www.geschichtewiki.wien.gv.at/Josef_Meise",
      ],
      ["Friedstraße", "https://www.geschichtewiki.wien.gv.at/Friedstra%C3%9Fe"],
      [
        "Donaulandstraße",
        "https://www.geschichtewiki.wien.gv.at/Donaulandstra%C3%9Fe_(21)",
      ],
      [
        "Rathaus-Korrespondenz · 15.2.1949",
        "https://www.digital.wienbibliothek.at/wbrobv/periodical/pageview/3153433",
      ],
    ],
  },
  {
    title: "Adolf-Hitler-Platz · Inzersdorf Kirchenplatz",
    terms: [
      "Inzersdorf Kirchenplatz",
      "Adolf-Hitler-Platz",
      "Inzersdorf Adolf-Hitler-Platz",
      "Adolf-Hitler-Platz Inzersdorf",
      "St. Nikolaus",
    ],
    en: "Inzersdorf belonged to district 25 of Greater Vienna. The municipal lexicon dates Adolf-Hitler-Platz to 1938. One entry gives Kirchenplatz from 1945. Another dates the committee decision to 6 May 1947. On 14 May the city announced the change to Inzersdorf-Kirchenplatz. The name before 1938 remains unknown.",
    de: "Inzersdorf gehörte zum 25. Bezirk von Groß-Wien. Das Stadtlexikon datiert den Namen Adolf-Hitler-Platz auf 1938. Ein Eintrag nennt ab 1945 den Namen Kirchenplatz. Ein anderer datiert den Ausschussbeschluss auf den 6. Mai 1947. Am 14. Mai meldete die Stadt die Umbenennung in Inzersdorf-Kirchenplatz. Wie der Platz vor 1938 hieß, bleibt offen.",
    links: [
      [
        "Wien Geschichte Wiki · Adolf-Hitler-Platz (Inzersdorf)",
        "https://www.geschichtewiki.wien.gv.at/Adolf-Hitler-Platz_(23,_Inzersdorf)",
      ],
      [
        "Wien Geschichte Wiki · Inzersdorf Kirchenplatz",
        "https://www.geschichtewiki.wien.gv.at/Inzersdorf_Kirchenplatz",
      ],
      [
        "Handbuch der Stadt Wien 1944, S. 117",
        "https://www.digital.wienbibliothek.at/wbrobv/periodical/pageview/1493367",
      ],
      [
        "Stadt Wien · Rathaus-Korrespondenz · 14.5.1947",
        "https://presse.wien.gv.at/historische-rk/1947/-/asset_publisher/wlyuW1CMwd9x/content/mai-1947?inheritRedirect=true&redirect=%2Fweb%2Fpresse%2Fhistorische-rk%2F1947",
      ],
    ],
  },
  {
    title: "Lindenheimweg · Igelsteig",
    terms: ["Lindenheimweg", "Igelsteig", "Schwarzlackenau", "Jedlesee"],
    en: "On 2 February 1942 Vienna renamed Lindenheimweg in Schwarzlackenau after the hedgehog. The 1950 street directory still lists Igelsteig between Hubertusdamm and Adolf-Uthmann-Gasse. Several paths ran between those streets. We have yet to establish which one was Igelsteig or what became of it.",
    de: "Am 2. Februar 1942 benannte die Stadt den Lindenheimweg in der Schwarzlackenau nach dem Igel. Das Straßenverzeichnis von 1950 führt den Igelsteig noch zwischen Hubertusdamm und Adolf-Uthmann-Gasse. Dort verliefen mehrere Wege. Welcher davon der Igelsteig war und was aus ihm wurde, bleibt offen.",
    links: [
      [
        "Wien Geschichte Wiki · Lindenheimweg",
        "https://www.geschichtewiki.wien.gv.at/Lindenheimweg_(21)",
      ],
      [
        "Wien Geschichte Wiki · Igelsteig",
        "https://www.geschichtewiki.wien.gv.at/Igelsteig_(21)",
      ],
      [
        "Straßen, Gassen und Plätze von Wien 1950 · Findbuch",
        "https://www.findbuch.at/files/content/adressbuecher/1950_repoe_ksk/12__Strassen%2C_Gassen_und_Plaetze_von_Wien.pdf#page=18",
      ],
    ],
  },
  {
    title: "Maria-Theresien-Kaserne · Am Fasangarten 2",
    terms: [
      "Adolf-Hitler-Kaserne",
      "Kaserne Wien-Schönbrunn",
      "Schönbrunn-Kaserne",
      "Schönbrunn Barracks",
      "Fasangartenkaserne",
      "Maria-Theresien-Kaserne",
      "Am Fasangarten 2",
    ],
    en: "The SS built barracks in Hietzing on the site of a planned leadership school for the Fatherland Front. Vienna’s municipal lexicon calls them Adolf-Hitler-Kaserne. The Austrian military’s site history lists this variant and identifies Kaserne Wien-Schönbrunn as the official name. It records Schönbrunn Barracks from 1945, Fasangarten-Kaserne from 1955 and the present name from 13 May 1967. We lack a wartime document establishing the status of the Hitler name.",
    de: "Die SS errichtete in Hietzing eine Kaserne auf dem Gelände einer geplanten Führerschule der Vaterländischen Front. Das Stadtlexikon nennt sie Adolf-Hitler-Kaserne. Die Militärhistorische Denkmalkommission führt diese Variante an und nennt Kaserne Wien-Schönbrunn als amtliche Bezeichnung. Sie verzeichnet ab 1945 Schönbrunn Barracks, ab 1955 Fasangarten-Kaserne und ab 13. Mai 1967 den heutigen Namen. Ein zeitgenössischer Beleg für den Status der Benennung nach Hitler fehlt.",
    links: [
      [
        "Wien Geschichte Wiki · Maria-Theresien-Kaserne",
        "https://www.geschichtewiki.wien.gv.at/Maria-Theresien-Kaserne",
      ],
      [
        "Denkmal Heer · Maria-Theresien-Kaserne",
        "https://www.denkmal-heer.at/wissenswertes/maria-theresien-kaserne",
      ],
      [
        "Wikipedia · Maria-Theresien-Kaserne",
        "https://de.wikipedia.org/wiki/Maria-Theresien-Kaserne",
      ],
    ],
  },
];
export function ResearchNotes({ de, query }: { de: boolean; query?: string }) {
  const term = normalize(query ?? "");
  const matches =
    query === undefined
      ? notes
      : notes.filter(
          (n) =>
            term.length >= 5 &&
            n.terms.some((t) => normalize(t).includes(term)),
        );
  return (
    <>
      {matches.map((n) => (
        <section className="research-note" key={n.title}>
          <small>
            {de
              ? "Forschungshinweis · nicht mitgezählt"
              : "Research lead · outside the count"}
          </small>
          <h3>{n.title}</h3>
          <p>{de ? n.de : n.en}</p>
          {n.links.map(([title, url]) => (
            <a
              className="ref"
              target="_blank"
              rel="noreferrer"
              key={url}
              href={url}
            >
              {title} ↗
            </a>
          ))}
        </section>
      ))}
    </>
  );
}
