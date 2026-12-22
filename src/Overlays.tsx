import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Copy, Download, ExternalLink, X } from "lucide-react";
import {
  districtName,
  empty,
  municipalities,
  types,
  type Place,
  type Filters,
} from "./atlas";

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

export function FilterForm({
  de,
  all,
  filters,
  apply,
}: {
  de: boolean;
  all: Place[];
  filters: Filters;
  apply: (f: Filters) => void;
}) {
  const [value, setValue] = useState<Filters>(filters);
  const districts = [...new Set(all.flatMap((p) => p.districts))].sort(
    (a, b) => a - b,
  );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        apply(value);
      }}
    >
      <label>
        {de ? "Bezirk in Groß-Wien" : "Greater Vienna district"}
        <select
          value={value.district}
          onChange={(e) => setValue({ ...value, district: e.target.value })}
        >
          <option value="">{de ? "Alle Bezirke" : "All districts"}</option>
          {districts.map((d) => (
            <option key={d} value={d}>
              {districtName(d)}
            </option>
          ))}
        </select>
      </label>
      <label>
        {de ? "Gemeinde vor Oktober 1938" : "Municipality before October 1938"}
        <select
          value={value.town}
          onChange={(e) => setValue({ ...value, town: e.target.value })}
        >
          <option value="">
            {de ? "Alle Gemeinden" : "All municipalities"}
          </option>
          {municipalities(all).map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <label>
        {de ? "Art des Ortes" : "Place type"}
        <select
          value={value.kind}
          onChange={(e) => setValue({ ...value, kind: e.target.value })}
        >
          <option value="">{de ? "Alle Arten" : "All types"}</option>
          {Object.entries(types).map(([v, n]) => (
            <option key={v} value={v}>
              {n[de ? 1 : 0]}
            </option>
          ))}
        </select>
      </label>
      <div className="row">
        <button
          type="button"
          className="text-button"
          onClick={() => setValue(empty)}
        >
          {de ? "Zurücksetzen" : "Reset filters"}
        </button>
        <button className="action" type="submit">
          {de ? "Filter anwenden" : "Apply filters"}
        </button>
      </div>
    </form>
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
            " places renamed between March 1938 and April 1945. Coverage is incomplete, especially in former outer municipalities. A gap on the map does not establish that no renamings took place."}
      </p>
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
          ? "Die Liste zeigt den Namen vor der Umbenennung und nach dem Pfeil den neuen Namen aus der NS-Zeit. Auch Verwaltungsänderungen sind erfasst. Für jeden Ort ist eine frühere Bezeichnung belegt. Ein politisches Motiv wird nur bei ausdrücklichem Beleg angegeben."
          : "The list shows the previous name followed by the name introduced under Nazi rule. Each mapped place has a documented earlier name. Administrative changes are included. Political motives are identified only where documented."}
      </p>
      <p>
        {de
          ? "Im Ortseintrag führt jeder Name zu einem Beleg. Die Jahreszahlen beziehen sich auf die Benennung. Bei abweichenden Angaben zeigen wir beide Jahre im Filter, etwa bei der Tempelgasse und zwei Krankenhäusern. Ohne genaues Jahr erscheint ein Ort nur unter „Alle Jahre“. Historische Standorte zeigen den damaligen Ort, auch wenn Gebäude oder Plätze verschwunden sind."
          : "Open a place and follow any name to its source. Dates refer to the naming of the place. Where sources disagree, both years appear in the filter, as for Tempelgasse and two hospitals. Undated changes appear under All years. Former sites mark the historical location, including buildings and squares that no longer exist."}
      </p>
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
          ? "Die Punkte zeigen ungefähre Standorte, keine historischen Straßenverläufe. Das Luftbild stammt vom Herbst 1938 und bleibt unabhängig vom Jahresfilter gleich. Fehlende Kacheln zeigen die heutige Karte. Weiße Flächen sind Lücken im Bildmaterial. Die ersten sechs Orte zeigen historische Ansichten, die übrigen Vorschaubilder Ausschnitte des Luftbildplans."
          : "Points represent approximate locations, including on streets that later changed extent. The aerial survey shows autumn 1938 for every year filter. Modern streets remain visible where tiles are missing. White patches are gaps in the imagery. The first six featured places use earlier archival views. Other previews show aerial map tiles."}
      </p>
      <ul>
        <li>
          <Link href="https://digitales.wien.gv.at/ogd-nutzungsbedingungen/">
            Datenquelle: Stadt Wien – data.wien.gv.at
          </Link>{" "}
          · Geschichte Wiki, Adressen, Straßengraph, Luftbildplan 1938
        </li>
        <li>
          <Link href="https://basemap.at/">basemap.at</Link> · bmapgrau ·{" "}
          <Link href="https://creativecommons.org/licenses/by/4.0/">
            CC BY 4.0
          </Link>
        </li>
        <li>
          Elisabethstraße ·{" "}
          <Link href="https://www.openstreetmap.org/copyright">
            © OpenStreetMap contributors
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
        {de ? "GeoJSON herunterladen" : "Download GeoJSON"}
      </a>
    </article>
  );
}
