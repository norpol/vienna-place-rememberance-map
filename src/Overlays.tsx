import { EditorialNote, StoryLink } from "./Editorial";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Check,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  X,
} from "lucide-react";
import { ResearchNotes } from "./Research";
import { cityGeometry, type Place } from "./atlas";

export function Dialog({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialog-content">
        <div className="row">
          <h2 id="modal-title">{title}</h2>
          <button
            className="icon"
            aria-label={
              document.documentElement.lang === "de" ? "Schließen" : "Close"
            }
            onClick={close}
          >
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function Share({ de }: { de: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    ref.current?.select();
    try {
      await navigator.clipboard.writeText(location.href);
      setCopied(true);
    } catch {
      setCopied(document.execCommand("copy"));
    }
  };
  return (
    <>
      <p>
        {de
          ? "Der Link enthält die Kartenauswahl, Filter und den geöffneten Ort."
          : "The link includes your map layer, filters and selected place."}
      </p>
      <div className="share">
        <input
          ref={ref}
          aria-label="URL"
          readOnly
          value={location.href}
          onClick={(e) => e.currentTarget.select()}
        />
        <button className="action" onClick={copy}>
          {copied ? <Check /> : <Copy />}
          {copied ? (de ? "Kopiert" : "Copied") : de ? "Kopieren" : "Copy link"}
        </button>
      </div>
    </>
  );
}

function Link({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
      <ExternalLink />
    </a>
  );
}
const bulletin =
  "https://www.digital.wienbibliothek.at/wbrobv/periodical/pageview/";

export function PostwarGuide({ de }: { de: boolean }) {
  return (
    <details className="postwar-guide">
      <summary>
        {de ? "Warum blieben diese Namen?" : "Why did these names stay?"}
        <ChevronDown />
      </summary>
      <p>
        {de
          ? "Für keinen der 36 Orte haben wir eine amtliche Begründung gefunden, warum der Name nach 1945 blieb. Die Stadt nannte jedoch Kriterien für die Auswahl. Die Einträge zeigen, welche davon zum jeweiligen Ort passen könnten."
          : "We found no official statement explaining why any one of these 36 names stayed. The city did describe how it chose which names to restore. The entries compare those criteria with the evidence for each place."}
      </p>
      <p>
        {de
          ? "Am 10. Dezember 1938 veröffentlichte die Stadt eine Liste der aus antisemitischen Gründen ersetzten Namen. Acht der früheren Namen sind dort verzeichnet. Die Liste dokumentiert, wen die Nationalsozialisten als jüdisch einstuften. Wie die Betroffenen sich selbst verstanden, geht daraus nicht hervor."
          : "On 10 December 1938 the city published a list of dedications it had removed on antisemitic grounds. Eight of the earlier names appear on it. The list records whom the Nazi authorities classified as Jewish. It cannot tell us how those people identified themselves."}
      </p>
      <div>
        <Link href={bulletin + "3313750"}>
          Pressestelle der Stadt Wien · 10.12.1938, S. 3–6
        </Link>
      </div>
      <p>
        {de
          ? "Am 17. April 1947 meldete Wien 42 Rückbenennungen. Sie betrafen Namen, die das NS-Regime aus politischen, rassistischen oder religiösen Gründen entfernt hatte. Auf der letzten Seite erklärte sie alle NS-Umbenennungen in den Bezirken 1 bis 21 für aufgehoben. Schon die Jurekgasse und die Hofmoklgasse im 15. Bezirk zeigen, dass dies nicht wörtlich zutraf."
          : "On 17 April 1947 Vienna announced the restoration of 42 names the Nazis had removed on political, racist or religious grounds. The last page claimed all Nazi renamings in districts 1–21 had been reversed. Two surviving names in district 15, Jurekgasse and Hofmoklgasse, contradict that claim."}
      </p>
      <div>
        <Link href={bulletin + "3143538"}>17.4.1947 · Bl. 441</Link>
        {" · "}
        <Link href={bulletin + "3143540"}>Bl. 443</Link>
        {" · "}
        <Link href="https://bm15blog.wordpress.com/2025/03/03/als-aus-dem-henriettenplatz-der-scharnhorstplatz-wurde/">
          Bezirksmuseum 15
        </Link>
      </div>
      <p>
        {de
          ? "Im Oktober 1948 wollte ein Ausschuss der drei Parteien nur noch „unbedingt notwendige“ Änderungen vornehmen. Vorrang hatten österreichische Freiheitskämpfer und politisch verdrängte Wiener Persönlichkeiten. Im Dezember zählte die Stadt 104 Rückbenennungen seit April 1945 und betrachtete die Entnazifizierung mit den noch geplanten Änderungen als abgeschlossen."
          : "In October 1948 a committee representing three parties called for only “absolutely necessary” changes. It prioritised Austrian resistance figures and prominent Viennese people excluded for political reasons. In December the city counted 104 restorations since April 1945 and said the outstanding measures would complete denazification."}
      </p>
      <div>
        <Link href={bulletin + "3182898"}>11.10.1948 · Bl. 1380</Link>
        {" · "}
        <Link href={bulletin + "3148724"}>18.12.1948 · Bl. 1781</Link>
      </div>
      <p>
        {de
          ? "Laut Stadtlexikon blieben manche kulturellen und wissenschaftlichen Widmungen bestehen. Andere Namen gab es schon vor 1938. So erhielt der Kriemhildplatz seinen Namen bereits 1912. Ob die Stadt über einen einzelnen Namen beriet, lässt sich aus seinem Fortbestand allein nicht schließen."
          : "The municipal lexicon says officials kept some cultural and scientific dedications. Other names predated Nazi rule. Kriemhildplatz, for example, dates to 1912. A name’s survival alone cannot tell us whether officials debated it."}
      </p>
      <div>
        <Link href="https://www.geschichtewiki.wien.gv.at/Stra%C3%9Fennamen">
          Wien Geschichte Wiki · Straßennamen
        </Link>
        {" · "}
        <Link href="https://wais.wien.gv.at/archive.xhtml?id=Ser+++++00002637ma8Invent#Ser_____00002637ma8Invent">
          WStLA · M.Abt. 350, A1 (1052/1947) ·{" "}
          {de ? "Serienbeschreibung" : "series catalogue"}
        </Link>
        {" · "}
        <Link href="https://www.wien.gv.at/kultur/abteilung/pdf/strassennamenbericht.pdf#page=39">
          Birgit Nemec · 2013, S. 37–43
        </Link>
      </div>
      <p>
        {de
          ? "Für 36 Orte ist im Atlas keine spätere Umbenennung belegt. Bei 35 Straßen und Plätzen stimmt der Name mit dem heutigen Wiener Straßengraphen überein."
          : "The atlas records 36 places with no later name change. For 35 streets and squares the wording matches Vienna’s current street data."}
      </p>
      <div>
        <Link href="https://data.wien.gv.at/daten/geo?service=WFS&request=GetFeature&version=1.1.0&typeName=ogdwien:STRASSENGRAPHOGD&srsName=EPSG:4326&outputFormat=json">
          Stadt Wien · Straßengraph (GeoJSON, 22 MB)
        </Link>
      </div>
    </details>
  );
}

export function About({ de, sources }: { de: boolean; sources: () => void }) {
  return (
    <article>
      <p className="lead">
        {de
          ? "Wer entscheidet, an wen eine Stadt erinnert?"
          : "Who decides whom a city remembers?"}
      </p>
      <p>
        {de
          ? "Nach dem Einmarsch deutscher Truppen in Österreich im März 1938 veränderte das NS-Regime die Namen auf den Wiener Straßenschildern. Die Stadt tilgte Erinnerungen an Jüdinnen und Juden und an politische Gegner. Neue Namen ehrten unter anderem NS-Funktionäre und Teilnehmer am Juliputsch von 1934."
          : "After German troops entered Austria in March 1938, the Nazi regime changed the names on Vienna’s street signs. The city removed tributes to Jewish people and political opponents. Among those honoured in their place were Nazi officials and participants in the failed coup of July 1934."}
      </p>
      <p>
        {de
          ? "Die Heinestraße etwa trug den Namen des Dichters Heinrich Heine. 1938 ersetzte die Stadt ihn durch den des Antisemiten Georg von Schönerer. Nach der Befreiung Wiens im April 1945 erhielt die Straße ihren Namen zurück. Andernorts dauerte es Jahre, manche Namen kehrten nie zurück."
          : "Heinestraße, for example, was named for the poet Heinrich Heine. In 1938 the city replaced his name with that of the antisemite Georg von Schönerer. The street regained its name in April 1945, after Vienna’s liberation. Elsewhere, restorations took years. Some names never returned."}
      </p>
      <EditorialNote de={de} />
      <h3>{de ? "Die Karte lesen" : "Reading the map"}</h3>
      <p>
        {de
          ? "Die Beschriftung zeigt den Namen vor der Umbenennung oder den ersten amtlichen Namen. Wählen Sie eine Linie oder Fläche, um die Namensfolge zu sehen. Die Konturen entsprechen dem heutigen Stadtbild. Kleine Orte erscheinen zunächst als gefüllte Punkte. Offene Kreise markieren ungefähre Standorte."
          : "Labels show the name before the change or the first official name. Select a street or area to read its name history. Outlines follow today’s map. Small features appear as solid dots until you zoom in. Hollow circles mark approximate locations."}
      </p>
      <p>
        {de
          ? "Die Farben zeigen, ob der frühere Name nach der NS-Zeit zurückkehrte. Dazu zählen auch spätere erneute Umbenennungen. Wählen Sie eine Farbe, um die Karte zu filtern."
          : "The colors show whether the earlier name returned after Nazi rule. A name counts as restored even if it changed again. Select a color to filter the map."}
      </p>
      <h3>
        {de ? "Die Grenzen von Groß-Wien" : "The boundaries of Greater Vienna"}
      </h3>
      <p>
        {de
          ? "Am 15. Oktober 1938 kamen 97 Gemeinden zu Wien. Groß-Wien umfasste 26 Bezirke. 1954 kehrten 80 Gemeinden zu Niederösterreich zurück. Wir zeigen auch Umbenennungen vor der Eingemeindung. Die Bezirksangaben entsprechen der Einteilung ab Oktober 1938."
          : "On 15 October 1938, Vienna absorbed 97 municipalities and grew to 26 districts. In 1954, 80 municipalities returned to Lower Austria. This atlas also includes earlier changes in those areas. District numbers follow the October 1938 boundaries."}
      </p>
      <button className="text-button" onClick={sources}>
        {de ? "Quellen und Methode" : "Sources and methodology"} →
      </button>
    </article>
  );
}
const book =
  "https://www.digital.wienbibliothek.at/wbrobv/periodical/pageview/";
function ResearchLeads({ de }: { de: boolean }) {
  return (
    <>
      <p>
        {de
          ? "Die Wiener Handbücher belegen diese Adressen. Welche Namen sie ablösten und wann, ist noch offen. Bis zur Klärung bleiben sie außerhalb der Karte und der Ortszählung."
          : "Vienna’s municipal handbooks record the following addresses. We still need evidence for the names they replaced and when. These leads are excluded from the map and its count."}
      </p>
      <ul>
        <li>
          <Link href={book + "1493366"}>
            Handbuch der Stadt Wien 1944, S. 116
          </Link>
          {" · "}Adolf-Hitler-Platz in Purkersdorf, Langenzersdorf,
          Fischamend-Markt, Himberg, Mannswörth, Brunn am Gebirge, Guntramsdorf{" "}
          {de ? "und" : "and"} Stammersdorf.
        </li>
        <li>
          <Link href={book + "1493367"}>1944, S. 117</Link>
          {" · "}Adolf-Hitler-Platz in Mödling, Münchendorf, Wiener Neudorf,
          Kaltenleutgeben, Perchtoldsdorf, Klosterneuburg {de ? "und" : "and"}{" "}
          Inzersdorf. Adolf-Hitler-Straße in Kritzendorf {de ? "und" : "and"}{" "}
          Laxenburg. Adolf-Hitler-Gasse in Gießhübl.
        </li>
        <li>
          <Link href={book + "1492524"}>1941, S. 1549</Link>
          {" · "}Planettagasse {de ? "und" : "and"} Holzwebergasse in
          Hinterbrühl. Horst-Wessel-Platz in Himberg.
        </li>
        <li>
          <Link href={book + "1492527"}>1941, S. 1552</Link>
          {" · "}
          {de
            ? "Für Perchtoldsdorf nennt das Verzeichnis Adolf-Hitler-Platz und Marktplatz nebeneinander. Auch Herbert-Norkus-Platz, Horst-Wessel-Gasse und Otto-Planetta-Gasse kommen darin vor."
            : "The Perchtoldsdorf directory lists both Adolf-Hitler-Platz and Marktplatz. It also names Herbert-Norkus-Platz, Horst-Wessel-Gasse and Otto-Planetta-Gasse."}
        </li>
      </ul>
      <p>
        {de
          ? "Weitere Hinweise auf die Lage geben die Adressen der damaligen NSDAP-Ortsgruppen in "
          : "The addresses of local Nazi Party offices provide further clues to locations in "}
        <Link href="https://www.geschichtewiki.wien.gv.at/NSDAP-Ortsgruppe_Klosterneuburg-Nord">
          Klosterneuburg
        </Link>
        ,{" "}
        <Link href="https://www.geschichtewiki.wien.gv.at/NSDAP-Ortsgruppe_Purkersdorf">
          Purkersdorf
        </Link>{" "}
        {de ? "und" : "and"}{" "}
        <Link href="https://www.geschichtewiki.wien.gv.at/NSDAP-Ortsgruppe_Perchtoldsdorf">
          Perchtoldsdorf
        </Link>
        .
      </p>
    </>
  );
}
export function Sources({
  de,
  all,
  leadsOnly,
}: {
  de: boolean;
  all: Place[];
  leadsOnly: boolean;
}) {
  if (leadsOnly)
    return (
      <article>
        <ResearchLeads de={de} />
      </article>
    );
  return (
    <article>
      <p>
        {de
          ? "Diese Sammlung umfasst " +
            all.length +
            " belegte Orte zwischen März 1938 und April 1945. Sie ist unvollständig, besonders für die ehemaligen Randgemeinden. Fehlende Einträge bedeuten nicht, dass es keine Umbenennungen gab."
          : "This collection documents " +
            all.length +
            " places named or renamed between March 1938 and April 1945. Coverage is incomplete, especially in former outer municipalities. A gap on the map does not establish that no renamings took place."}
      </p>
      <EditorialNote de={de} />
      {all.filter((p) => p.story).map((p) => <StoryLink key={p.id} p={p} de={de} />)}
      <details className="leads">
        <summary>
          {de
            ? "Weitere Hinweise zu den Randgemeinden"
            : "Research in the outer districts"}
        </summary>
        <ResearchLeads de={de} />
      </details>
      <h3>{de ? "Namen und Datierung" : "Names and dates"}</h3>
      <p>
        {de
          ? "Bei Umbenennungen führt der Pfeil vom alten Namen zum Namen aus der NS-Zeit. Bei den gesondert markierten Erstbenennungen führt er vom ersten amtlichen Namen zum Nachkriegsnamen. Diese Fälle zählen bei Rückbenennungen nicht mit. Auch Verwaltungsänderungen sind erfasst. Politische Motive nennen wir nur mit Beleg."
          : "For renamings, the arrow leads from the previous name to the Nazi-era name. For first official names, the arrow leads from the Nazi-era dedication to its postwar replacement. We exclude these cases from restoration counts. Administrative changes are included. We give political motives only where documented."}
      </p>
      <p>
        {de
          ? "Im Ortseintrag führt jeder Name zu einem Beleg. Die Jahreszahlen beziehen sich auf die Benennung. Bei abweichenden Angaben zeigen wir beide Jahre im Filter, etwa bei der Tempelgasse und zwei Krankenhäusern. Ohne genaues Jahr erscheint ein Ort nur unter „Alle Jahre“. Historische Standorte zeigen den damaligen Ort, auch wenn Gebäude oder Plätze verschwunden sind."
          : "Open a place and follow any name to its source. Dates refer to the naming of the place. Where sources disagree, both years appear in the filter, as for Tempelgasse and two hospitals. Undated changes appear under All years. Former sites mark the historical location, including buildings and squares that no longer exist."}
      </p>
      <h3>
        {de
          ? "Antisemitische Verfolgung und jüdisches Erbe"
          : "Antisemitic persecution and Jewish heritage"}
      </h3>
      <p>
        {de
          ? "Die erste Liste der Pressestelle vom 10. Dezember 1938 belegt die antisemitische Auswahl der Behörden. Die zweite betrifft weitere politische Umbenennungen. Historische Meldungen können von späteren Beschlüssen abweichen. Die Filter zeigen die zugeordneten Orte. Gruppen nach Widmung oder Thema können sich überschneiden."
          : "The first municipal list of 10 December 1938 documents the authorities’ antisemitic targeting. The second covers other political removals. Announcements can differ from later decisions. Filters show matched places. Groups based on dedications or themes may overlap."}
      </p>
      <p>
        <Link href={bulletin + "3313750"}>
          Pressestelle der Stadt Wien · 10.12.1938, S. 3–7
        </Link>
      </p>
      <p>
        {de
          ? "Für den Filter „Jüdisches Erbe“ prüfen wir den Bezug des früheren Namens zur jüdischen Geschichte unabhängig von der NS-Liste. Familiengeschichte, Religionszugehörigkeit und Gemeindeleben werden im Eintrag unterschieden. Ein Familienname allein reicht nicht aus."
          : "The Jewish heritage filter requires evidence about the earlier name independent of the Nazi list. Entries specify the connection, such as family history, religion or community life. A surname alone is insufficient."}
      </p>
      <p>
        {de
          ? "Einige Zeitungsbelege beruhen auf automatisch erkanntem Text in der ANNO-Suche. Die Links führen zur jeweiligen Zeitungsseite."
          : "Some newspaper references draw on machine-read text in the ANNO search index. Links lead to the relevant newspaper page."}{" "}
        <Link href="https://anno.onb.ac.at/anno-suche/">
          ANNO · Österreichische Nationalbibliothek
        </Link>
      </p>
      <h3>{de ? "Denkmäler und Gebäude" : "Monuments and buildings"}</h3>
      <p>
        {de
          ? "Wir haben Ortsnamen, Personen und Adressen mit den österreichischen Denkmallisten und heutigen Kartenobjekten abgeglichen. Die BDA-Nummer verweist auf das geschützte Objekt. Der blaue Punkt zeigt den heutigen Standort, teils die Mitte eines Gebäudes oder Areals. Ein Denkmal für eine Person erinnert nicht zwangsläufig an die Umbenennung."
          : "We matched people, addresses and places to Austrian monument lists and present-day map features. BDA numbers identify protected objects. The blue marker gives the present location, sometimes the centre of a building or grounds. A memorial to a person may have no connection to the renaming itself."}
      </p>
      <p>
        <Link href="https://de.wikipedia.org/wiki/Wikipedia:Wiki_Loves_Monuments_%C3%96sterreich">
          Wiki Loves Monuments Österreich
        </Link>{" "}
        ·{" "}
        <Link href="https://www.openstreetmap.org/copyright">
          © OpenStreetMap contributors · ODbL
        </Link>
      </p>
      <details className="leads">
        <summary>
          {de
            ? "Offene Fragen zu weiteren Orten"
            : "Other places under investigation"}
        </summary>
        <ResearchNotes de={de} />
      </details>
      <h3>{de ? "Rückbenennungen" : "Restoration of earlier names"}</h3>
      <p>
        {de
          ? "Wir vergleichen den Namen unmittelbar vor der ersten Umbenennung unter NS-Herrschaft mit allen dokumentierten Namen nach der Befreiung. Eine vorübergehende Rückbenennung zählt auch dann, wenn der Ort später einen anderen Namen erhielt. „Nicht rückbenannt“ umfasst auch abgewandelte Namen, frühere Standorte und Lücken in der Überlieferung."
          : "We compare the name just before the first change under Nazi rule with every recorded name after liberation. Even a temporary return counts as a restoration. “Not restored” means the exact earlier name has no recorded return. This includes modified names, former sites and gaps in the record."}
      </p>
      <p>
        {de
          ? "„Keine spätere Umbenennung belegt“ zeigt bestehende Orte ohne weitere dokumentierte Änderung seit der NS-Zeit. Das sagt nichts über das Motiv der Benennung aus."
          : "“No later name change recorded” shows existing sites with no further documented change since Nazi rule. This does not establish a motive for the naming."}
      </p>
      <PostwarGuide de={de} />
      <p>
        {de
          ? "Die Kurzbiografien nennen die jeweilige Widmung. Sie verlinken unter anderem auf das Wien Geschichte Wiki, das Wien Museum und die Wienbibliothek. Bildnachweis und Lizenz stehen direkt beim Porträt."
          : "Each biography identifies the dedication it relates to. Follow its references to collections including Wien Geschichte Wiki, Wien Museum and Wienbibliothek. Portraits have individual credits and reuse terms."}
      </p>
      <ul>
        <li>
          <Link href="https://www.geschichtewiki.wien.gv.at/Stra%C3%9Fennamen">
            Wien Geschichte Wiki · Straßennamen
          </Link>
        </li>
        <li>
          <Link href="https://www.geschichtewiki.wien.gv.at/Gro%C3%9F-Wien">
            Groß-Wien
          </Link>{" "}
          ·{" "}
          <Link href="https://www.geschichtewiki.wien.gv.at/Wien_und_Umgebung_(1938-1946)">
            {de ? "Historische Grenzen" : "Historical boundaries"}
          </Link>
        </li>
        <li>
          <Link href="https://www.digital.wienbibliothek.at/wbrobv/periodical/titleinfo/5311">
            Lehmann, Wiener Adressbücher
          </Link>
        </li>
        <li>
          {de
            ? "Straßenumbenennungen im Lehmann"
            : "Street renamings in Lehmann"}{" "}
          · <Link href={book + "262801"}>1939</Link> ·{" "}
          <Link href={book + "256406"}>1940</Link>
        </li>
      </ul>
      <h3>{de ? "Karten und Bilder" : "Maps and imagery"}</h3>
      <p>
        {de
          ? "Linien und Flächen zeigen heutige Straßen und Umrisse, auch auf dem Luftbild. Die Ausdehnung zur NS-Zeit kann abweichen. Bei einigen Plätzen zeigen wir den zentralen Teil oder die zugehörigen Straßen. Offene Kreise stehen für ungefähre Standorte. Kleine Flächen werden beim Vergrößern sichtbar. Das Luftbild stammt vom Herbst 1938 und bleibt unabhängig vom Jahresfilter gleich. Fehlende Kacheln zeigen die heutige Karte. Weiße Flächen sind Lücken im Bildmaterial. Die ersten sechs Orte zeigen historische Ansichten, die übrigen Vorschaubilder Ausschnitte des Luftbildplans."
          : "Lines and outlines use present-day geography on both maps. The historical extent may have differed. Some squares are represented by their central space or the streets bearing their name. Hollow circles mark approximate sites. Zoom in to see small outlines. The aerial survey shows autumn 1938 for every year filter. Modern streets remain visible where tiles are missing. White patches are gaps in the imagery. The first six featured places use earlier archival views. Other previews show aerial map tiles."}
      </p>
      <ul>
        <li>
          <Link href="https://digitales.wien.gv.at/ogd-nutzungsbedingungen/">
            Datenquelle: Stadt Wien – data.wien.gv.at
          </Link>{" "}
          · Geschichte Wiki, Adressen,{" "}
          <Link href={cityGeometry("street")}>Straßengraph</Link>,{" "}
          <Link href={cityGeometry("square")}>Plätze</Link>, Luftbildplan 1938
        </li>
        <li>
          <Link href="https://basemap.at/">basemap.at</Link> · bmapgrau ·{" "}
          <Link href="https://creativecommons.org/licenses/by/4.0/">
            CC BY 4.0
          </Link>
        </li>
        <li>
          {de ? "Umrisse und Straßen" : "Site outlines and streets"} ·{" "}
          <Link href="https://www.openstreetmap.org/copyright">
            © OpenStreetMap contributors · ODbL
          </Link>
        </li>
        {all
          .filter((p) => p.photo)
          .map((p) => (
            <li key={p.id}>
              <Link href={p.photo!.url}>{p.photo!.credit}</Link> ·{" "}
              {p.photo!.license}
            </li>
          ))}
      </ul>
      <a
        className="action"
        href="./places.geojson"
        download="vienna-renamed.geojson"
      >
        <Download />
        {de ? "Orte · GeoJSON" : "Places · GeoJSON"}
      </a>{" "}
      <a
        className="action"
        href="./footprints.geojson"
        download="vienna-outlines.geojson"
      >
        <Download />
        {de ? "Umrisse · GeoJSON" : "Outlines · GeoJSON"}
      </a>
    </article>
  );
}
