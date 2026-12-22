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
export function Sources({ de, all }: { de: boolean; all: Place[] }) {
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
      <h3>{de ? "Namen und Datierung" : "Names and dates"}</h3>
      <p>
        {de
          ? "Grundlage sind frühere und spätere Bezeichnungen und die Artikeltexte im Wien Geschichte Wiki. Neu angelegte Straßen ohne Vorgängernamen sind ausgeschlossen. Die Liste zeigt den heutigen Namen und darunter die Bezeichnung aus der NS-Zeit. Auch administrative Änderungen sind erfasst. Ein politisches Motiv wird nur bei ausdrücklichem Beleg angegeben."
          : "We compared former and later names with the individual histories in Wien Geschichte Wiki. Newly named places without an earlier name are excluded. The list shows today’s name above the name used under Nazi rule. Administrative changes are included. Political motives are identified only where documented."}
      </p>
      <p>
        {de
          ? "Die Zeitleiste filtert nach dem Jahr der Umbenennung. Bei abweichenden Jahresangaben bevorzugen wir datierte Beschlüsse. Die Tempelgasse erscheint in beiden belegten Jahren. Jede Ortsansicht verlinkt ihre Quellen."
          : "The timeline filters by the year a name changed. When dates differ, dated decisions take priority. Tempelgasse appears under both reported years. Open a place to see its references."}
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
            {de ? "Zum Nachschlagen" : "Further reading"} · Lehmann, Wiener
            Adressbücher
          </Link>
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
          · Geschichte Wiki, Straßengraph, Luftbildplan 1938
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
