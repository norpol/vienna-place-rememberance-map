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
    "Eight streets and paths in Schwarzlackenau received animal names in early 1942. This group describes the theme of the new names.",
    "Acht Straßen und Wege in der Schwarzlackenau erhielten Anfang 1942 Tiernamen. Die Gruppe beschreibt das gemeinsame Thema der Benennungen.",
  ],
  "may-1942": [
    "The municipal bulletin of 16 May 1942 announced both a change to an existing name and a first official street name.",
    "Die Rathaus-Nachrichten vom 16. Mai 1942 meldeten sowohl eine Umbenennung als auch eine Erstbenennung.",
  ],
  "first-names": [
    "These streets received their first official names under Nazi rule. The year filter uses that first date. The arrow points to the replacement announced on 15 February 1949. The city described its broader review as denazification.",
    "Diese Straßen erhielten unter NS-Herrschaft ihren ersten amtlichen Namen. Für den Jahresfilter zählt das Jahr dieser Erstbenennung. Der Pfeil führt zum neuen Namen, den die Stadt am 15. Februar 1949 bekannt gab. Die Stadt bezeichnete die Überprüfung der Straßennamen als Entnazifizierung.",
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
