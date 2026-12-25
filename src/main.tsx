import { EditorialNote, StoryLink } from "./Editorial";
import { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowDownWideNarrow,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Database,
  ExternalLink,
  List,
  Landmark,
  Map as MapIcon,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Search,
  Share2,
  X,
} from "lucide-react";
import "@fontsource-variable/source-serif-4";
import "@fontsource-variable/source-sans-3";
import {
  area,
  category,
  cityGeometry,
  mapKey,
  campaigns,
  eventIndex,
  date,
  empty,
  getPlaces,
  matches,
  markerName,
  readURL,
  types,
  writeURL,
  years,
  type Place,
  type State,
  type Source,
  type Person,
  normalize,
} from "./atlas";
import { About, Dialog, PostwarGuide, Share, Sources } from "./Overlays";
import { ResearchNotes, TopicGuide, Badges } from "./Research";
import { FilterPanel } from "./Filters";
import MapView from "./MapView";
import "./style.css";

function Thumbnail({ place: p }: { place: Place }) {
  const [failed, setFailed] = useState(false);
  const [lat, lon] = p.coords;
  const x = Math.floor(((180 + lon) / 360) * 8192);
  const y = Math.floor(
    (1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) * 4096,
  );
  const local = x >= 4464 && x <= 4472 && y >= 2837 && y <= 2843;
  const src = p.photo
    ? "./" + p.id + ".jpg"
    : "./overview/1938/" +
      (local
        ? "13/" + y + "/" + x
        : "12/" + Math.floor(y / 2) + "/" + Math.floor(x / 2)) +
      ".jpeg";
  return (
    <div className="thumb" aria-hidden>
      {failed ? (
        <MapPin />
      ) : (
        <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} />
      )}
    </div>
  );
}
function References({ sources, de }: { sources: Source[]; de: boolean }) {
  return (
    <>
      {sources.map((s) => (
        <a
          className={"ref" + (s.portraitLink ? " portrait-link" : "")}
          key={s.title + s.url}
          href={s.url}
          target="_blank"
          rel="noreferrer"
        >
          {s.portraitLink && !de
            ? "Portrait and biography · Austrian Parliament"
            : s.title}
          <ExternalLink />
        </a>
      ))}
    </>
  );
}

function Profile({
  person,
  de,
  id,
}: {
  person: Person;
  de: boolean;
  id: string;
}) {
  const { portrait, name, years, forName, bio, sources } = person;
  return (
    <section tabIndex={-1} id={id} className="profile" aria-label={name}>
      <div className="identity">
        {portrait && (
          <a
            className="portrait"
            target="_blank"
            rel="noreferrer"
            href={portrait.url}
          >
            <img
              loading="lazy"
              src={"./" + portrait.file}
              alt={(de ? "Porträt von " : "Portrait of ") + name}
            />
          </a>
        )}
        <div>
          <div className="dedication">{forName}</div>
          <h4>{name}</h4>
          <div className="life">{years}</div>
        </div>
      </div>
      <p>{bio[de ? "de" : "en"]}</p>
      <References sources={sources} de={de} />
      {portrait && (
        <div className="portrait-credit">
          <a target="_blank" rel="noreferrer" href={portrait.url}>
            {de ? "Bild" : "Image"} · {portrait.credit}
          </a>
          {" · "}
          {portrait.licenseUrl ? (
            <a target="_blank" rel="noreferrer" href={portrait.licenseUrl}>
              {portrait.license}
            </a>
          ) : de && portrait.license === "Public domain" ? (
            "Gemeinfrei"
          ) : (
            portrait.license
          )}
        </div>
      )}
    </section>
  );
}

function ShapeInfo({ p, de }: { p: Place; de: boolean }) {
  const f = p.footprint,
    key = category(p);
  const label = !f
    ? de
      ? "Ungefährer Standort"
      : "Approximate location"
    : f.properties.section
      ? de
        ? "Teilstück mit ungefähren Endpunkten"
        : "Section with approximate endpoints"
      : f.geometry.type.endsWith("Polygon")
        ? de
          ? "Heutiger Umriss am Standort"
          : "Present-day site outline"
        : de
          ? "Heutiger Straßenverlauf"
          : "Present-day road layout";
  return (
    <div className="outline-info">
      <span className={"swatch " + key} />
      <b>{mapKey[key][de ? 1 : 0]}</b> · {label}
      {f && (
        <span className="geometry-source">
          {" "}
          ·{" "}
          {f.properties.source === "osm" ? (
            f.properties.objects?.map((id, i) => (
              <a
                key={id}
                href={
                  "https://www.openstreetmap.org/" +
                  (id[0] === "w" ? "way/" : "relation/") +
                  id.slice(1)
                }
                target="_blank"
                rel="noreferrer"
              >
                {i === 0 ? "OpenStreetMap" : " " + (i + 1)}
              </a>
            ))
          ) : (
            <a
              href={cityGeometry(f.properties.source)}
              target="_blank"
              rel="noreferrer"
            >
              {de ? "Stadt Wien" : "City of Vienna"} (GeoJSON)
            </a>
          )}
        </span>
      )}
    </div>
  );
}
function Detail({
  p,
  related,
  aerial,
  de,
  back,
  poi,
  focus,
}: {
  p: Place;
  related: Place[];
  aerial: boolean;
  de: boolean;
  back: () => void;
  poi: string;
  focus: (title: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    ref.current?.scrollTo(0, 0);
    ref.current?.focus({ preventScroll: true });
    setCopied(false);
  }, [p]);
  useEffect(() => {
    if (poi)
      ref.current
        ?.querySelector(".landmark:has([aria-pressed=true])")
        ?.scrollIntoView({ block: "center" });
    setCopied(false);
  }, [poi]);
  const jumpTo = (id: string) => {
    const target = document.getElementById(id)!;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start" });
  };
  return (
    <section
      tabIndex={-1}
      ref={ref}
      className="detail"
      aria-label={markerName(p, de)}
    >
      <div className="row">
        <button onClick={back} className="back">
          <ArrowLeft />
          {de ? "Alle Orte" : "Back to places"}
        </button>
        <button
          className="icon"
          title={de ? "Ortslink kopieren" : "Copy place link"}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(location.href);
              setCopied(true);
            } catch {
              window.prompt(de ? "Link kopieren" : "Copy link", location.href);
            }
          }}
        >
          {copied ? <Check /> : <Copy />}
        </button>
      </div>
      {p.photo && (
        <figure>
          <img alt={p.photo.credit} src={"./" + p.id + ".jpg"} />
          <figcaption>
            <a href={p.photo.url} target="_blank" rel="noreferrer">
              {p.photo.credit} <ExternalLink />
            </a>
          </figcaption>
        </figure>
      )}
      <div className="eyebrow">
        {types[p.kind][de ? 1 : 0]}
        {p.firstNaming && (de ? " · Erstbenennung" : " · First official name")}
        {p.former && (de ? " · Historischer Standort" : " · Former site")}
      </div>
      <h2>{p.name}</h2>
      <p className="muted">
        <MapPin />
        {area(p)}
      </p>
      <ShapeInfo p={p} de={de} />
      <StoryLink p={p} de={de} />
      {(p.people || p.landmarks) && (
        <div className="bio-links">
          {p.landmarks && (
            <button
              className="text-button"
              aria-controls="landmarks"
              onClick={() => jumpTo("landmarks")}
            >
              <Landmark />
              {de ? "Denkmäler und Gebäude" : "Monuments and buildings"}{" "}
              <ArrowDown />
            </button>
          )}
          {p.people?.map((person, i) => (
            <button
              className="text-button"
              key={person.name}
              aria-controls={"bio-" + i}
              onClick={() => jumpTo("bio-" + i)}
            >
              {person.portrait && (
                <img alt="" src={"./" + person.portrait.file} />
              )}
              {de ? "Zur Biografie von " : "About "}
              {person.name} <ArrowDown />
            </button>
          ))}
        </div>
      )}
      <ol aria-label={de ? "Namensgeschichte" : "Name history"}>
        {[...(p.earlier ?? []), ...p.history].map((item, index) => {
          const i = index - (p.earlier?.length ?? 0);
          const label =
            i === eventIndex(p)
              ? date(p, de)
              : (item.year ??
                (i < 0
                  ? de
                    ? "Früher"
                    : "Earlier"
                  : i === 0
                    ? de
                      ? "Zuvor"
                      : "Before"
                    : i === p.history.length - 1 && !p.former
                      ? de
                        ? "Heute"
                        : "Today"
                      : de
                        ? "Später"
                        : "Later"));
          return (
            <li
              key={index}
              className={i === eventIndex(p) || item.duringRule ? "rename" : ""}
            >
              <span>{label}</span>
              <strong>
                <a
                  href={item.source}
                  rel="noreferrer"
                  target="_blank"
                  title={(de ? "Quelle für " : "Source for ") + item.name}
                >
                  {item.name}
                  <ExternalLink />
                </a>
              </strong>
            </li>
          );
        })}
      </ol>
      {p.heritage && (
        <section className="heritage-block">
          <h3>{de ? "Jüdisches Erbe" : "Jewish heritage"}</h3>
          <p>{p.heritage[de ? "de" : "en"]}</p>
          <References sources={p.heritage.sources} de={de} />
        </section>
      )}
      {p.postwar && (
        <h3>{de ? "Woher der Name stammt" : "Origin of the name"}</h3>
      )}
      <p>{p.note[de ? "de" : "en"]}</p>
      {related.map((other) => (
        <a
          key={other.id}
          className="ref"
          href={`?place=${other.id}${de ? "&lang=de" : ""}${aerial ? "&map=1938" : ""}`}
        >
          {de ? "Siehe auch" : "See also"} · {markerName(other, de)} ·{" "}
          {area(other)}
        </a>
      ))}
      {p.campaigns && (
        <div className="campaign-links">
          <h3>{de ? "Kampagnen und Themen" : "Campaigns and themes"}</h3>
          {p.campaigns.some((c) => c.id === "antisemitic-1938") && (
            <p>
              {de
                ? "Die NS-Behörden führten diesen Namen in ihrer antisemitischen Liste. Die Einstufung allein sagt nichts über das Selbstverständnis der Betroffenen aus."
                : "Nazi officials listed this name among their antisemitic removals. Their classification alone tells us nothing about how a person identified."}
            </p>
          )}
          <References
            sources={p.campaigns.map((c) => ({
              title: campaigns[c.id][de ? 1 : 0],
              url: c.source,
            }))}
            de={de}
          />
        </div>
      )}
      {p.aliases && (
        <p className="aliases">
          {de ? "Auch verzeichnet als " : "Also indexed as "}
          {p.aliases.join(" · ")}
        </p>
      )}
      {(p.preIncorporation || p.incorporationUnclear) && (
        <p className="notice">
          {p.preIncorporation
            ? de
              ? "Vor der Eingemeindung am 15. Oktober 1938 umbenannt."
              : "Renamed before incorporation on 15 October 1938."
            : de
              ? "Die Gemeinde kam am 15. Oktober 1938 zu Wien. Der genaue Tag der Umbenennung ist unklar."
              : "The municipality joined Vienna on 15 October 1938. The exact date of the renaming is unclear."}
        </p>
      )}
      {p.postwar && (
        <section className="postwar">
          <h3>{de ? "Nach 1945" : "After 1945"}</h3>
          <p>{p.postwar[de ? "de" : "en"]}</p>
          <References sources={p.postwar.sources} de={de} />
          <PostwarGuide key={p.id} de={de} />
        </section>
      )}
      {p.landmarks && (
        <section tabIndex={-1} id="landmarks" className="landmarks">
          <h3>{de ? "Denkmäler und Gebäude" : "Monuments and buildings"}</h3>
          {p.landmarks.map((l) => (
            <div className="landmark" key={l.title}>
              <div className="eyebrow">
                {l.kind === "building"
                  ? de
                    ? "Denkmalgeschütztes Bauwerk"
                    : "Listed building"
                  : de
                    ? "Gedenkzeichen"
                    : "Memorial"}
              </div>
              <h4>{l.title}</h4>
              <p>{l[de ? "de" : "en"]}</p>
              <button
                type="button"
                className="text-button"
                aria-pressed={poi === l.title}
                onClick={() => focus(poi === l.title ? "" : l.title)}
              >
                <MapPin />
                {poi === l.title
                  ? de
                    ? "Zurück zum Ort"
                    : "Back to place"
                  : de
                    ? "Auf Karte zeigen"
                    : "Show on map"}
              </button>
              <References sources={l.sources} de={de} />
            </div>
          ))}
        </section>
      )}
      {p.people && (
        <>
          <h3>
            {de ? "Menschen hinter den Namen" : "People behind the names"}
          </h3>
          {p.people.map((person, i) => (
            <Profile
              id={"bio-" + i}
              key={person.name}
              person={person}
              de={de}
            />
          ))}
        </>
      )}
      <h3>{de ? "Quellen zum Ort" : "Place sources"}</h3>
      <References
        sources={p.sources.filter(
          (s) => !p.campaigns?.some((c) => c.source === s.url),
        )}
        de={de}
      />
      <EditorialNote de={de} />
    </section>
  );
}

function App({ all }: { all: Place[] }) {
  const [state, setState] = useState(() => readURL(all));
  const {
    lang,
    year,
    kind,
    district,
    town,
    site,
    profile,
    restoration,
    campaign,
    heritage,
    landmark,
    poi,
    q,
    place,
    aerial,
    sort,
  } = state;
  const de = lang === "de";
  const featured = all.find((place) => place.story);
  const [expanded, setExpanded] = useState(false);
  const [dialog, setDialog] = useState("");
  const [mobileList, setMobileList] = useState(
    () => !!q && !place && window.matchMedia("(max-width:760px)").matches,
  );
  const [hover, setHover] = useState("");
  const [playing, setPlaying] = useState(false);
  const results = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const apply = (changes: Partial<State>) =>
    setState((s) => ({
      ...s,
      ...(changes.place !== undefined && { poi: "" }),
      ...changes,
    }));
  const filter = (changes: Partial<State>) => {
    setPlaying(false);
    setHover("");
    apply({ place: "", ...changes });
  };
  const filters = useMemo(
    () => ({
      kind,
      district,
      town,
      site,
      profile,
      restoration,
      year,
      campaign,
      heritage,
      landmark,
    }),
    [
      kind,
      district,
      town,
      site,
      profile,
      restoration,
      year,
      campaign,
      heritage,
      landmark,
    ],
  );
  const hasFilters = Object.values(filters).some(Boolean);
  const resetLabel = de ? "Filter löschen" : "Reset filters";
  const filtered = hasFilters || !!q;
  const found = useMemo(
    () => all.filter((p) => matches(p, filters, q)),
    [filters, q, all],
  );
  const ordered = useMemo(() => {
    if (!sort) return found;
    return [...found].sort(
      (a, b) =>
        (sort === "year" ? (a.year ?? Infinity) - (b.year ?? Infinity) : 0) ||
        a.history[0].name.localeCompare(b.history[0].name, "de"),
    );
  }, [found, sort]);
  const selected = found.find((p) => p.id === place);
  const fromList = useRef(false);
  const select = (p: Place) => {
    if (!selected) fromList.current = mobileList;
    setHover("");
    setMobileList(false);
    setPlaying(false);
    apply({ place: p.id });
  };
  const back = () => {
    setMobileList(fromList.current);
    apply({ place: "" });
    requestAnimationFrame(() =>
      results.current
        ?.querySelector<HTMLButtonElement>('[data-id="' + place + '"]')
        ?.focus({ preventScroll: true }),
    );
  };
  const clear = () => filter({ ...empty, q: "" });
  useEffect(() => {
    writeURL(state);
  }, [state]);
  useEffect(() => {
    if (dialog) setPlaying(false);
  }, [dialog]);
  useEffect(() => {
    results.current?.scrollTo(0, 0);
  }, [ordered]);
  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => {
      if (year === 1945) {
        setPlaying(false);
        apply({ year: 0 });
      } else apply({ year: year + 1 });
    }, 2000);
    return () => clearTimeout(id);
  }, [year, playing]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (dialog) return;
      if (e.key === "Escape") {
        if (selected) back();
        else if (expanded) setExpanded(false);
        else if (mobileList) setMobileList(false);
        else if (filtered) clear();
      }
      if (e.key === "/" && document.activeElement !== input.current) {
        e.preventDefault();
        apply({ place: "" });
        setMobileList(true);
        requestAnimationFrame(() => input.current?.focus());
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  const titles: Record<string, string> = {
    share: de ? "Karte teilen" : "Share map",
    leads: de ? "Weitere Hinweise" : "Research leads",
    sources: de ? "Quellen und Methode" : "Sources and methodology",
    about: de ? "Über den Atlas" : "About the atlas",
  };
  const count =
    found.length +
    " " +
    (de
      ? found.length === 1
        ? "Ort"
        : "Orte"
      : found.length === 1
        ? "place"
        : "places");
  const togglePlay = () => {
    if (!playing) {
      setHover("");
      apply({ place: "", year: !year || year === 1945 ? 1938 : year });
    }
    setPlaying(!playing);
  };
  return (
    <div
      className={
        "app" +
        (mobileList ? " list-mode" : "") +
        (selected ? " detail-mode" : "")
      }
    >
      <header>
        <a
          href="./"
          className="brand"
          onClick={(e) => {
            e.preventDefault();
            setPlaying(false);
            setMobileList(false);
            setExpanded(false);
            apply({
              ...empty,
              q: "",
              sort: "",
              place: "",
              aerial: false,
            });
          }}
        >
          <img src="./mark.svg" alt="" />
          <h1>{de ? "Wien umbenannt" : "Vienna Renamed"}</h1>
          <span>1938–1945</span>
        </a>
        <nav>
          <button title={titles.about} onClick={() => setDialog("about")}>
            <BookOpen />
            <span>{titles.about}</span>
          </button>
          <button
            title={de ? "Quellen" : "Sources"}
            onClick={() => setDialog("sources")}
          >
            <Database />
            <span>{de ? "Quellen" : "Sources"}</span>
          </button>
          <div className="lang">
            <button
              lang="en"
              aria-pressed={!de}
              onClick={() => apply({ lang: "en" })}
            >
              EN
            </button>
            <button
              lang="de"
              aria-pressed={de}
              onClick={() => apply({ lang: "de" })}
            >
              DE
            </button>
          </div>
          <button
            className="share-btn"
            title={titles.share}
            onClick={() => setDialog("share")}
          >
            <Share2 />
            <span>{de ? "Teilen" : "Share"}</span>
          </button>
        </nav>
      </header>
      <main>
        <aside>
          <div className="directory" hidden={!!selected}>
            <div className={"directory-head" + (expanded ? " expanded" : "")}>
              <div className="intro">
                <h2>{de ? "Umbenannte Orte" : "Renamed places"}</h2>
                <p>
                  {de
                    ? "Welche Orte benannte das NS-Regime in Groß-Wien um? Die Farben zeigen, welche Namen nach 1945 zurückkehrten."
                    : "Explore places renamed under Nazi rule in Greater Vienna. Colors show which names returned after the war."}
                  {featured?.story && (
                    <a
                      className="featured-story"
                      href={`./geschichten/${featured.story.slug}/${de ? "" : "en/"}`}
                    >
                      {de ? "Ortsgeschichte" : "Local history"} ·{" "}
                      {featured.name} →
                    </a>
                  )}
                </p>
              </div>
              <div className="search-bar">
                <div className="search-field">
                  <Search />
                  <input
                    ref={input}
                    value={q}
                    onFocus={() => {
                      if (window.matchMedia("(max-width:760px)").matches)
                        setMobileList(true);
                    }}
                    onChange={(e) => filter({ q: e.target.value })}
                    placeholder={
                      de
                        ? "Orte oder Personen suchen"
                        : "Search places or people"
                    }
                    aria-label={
                      de
                        ? "Orte oder Personen suchen"
                        : "Search places or people"
                    }
                  />
                  {q && (
                    <button
                      title={de ? "Suche löschen" : "Clear search"}
                      onClick={() => filter({ q: "" })}
                    >
                      <X />
                    </button>
                  )}
                </div>
                <button
                  className="show-map"
                  title={de ? "Karte anzeigen" : "Show map"}
                  onClick={() => setMobileList(false)}
                >
                  <MapIcon />
                </button>
                {hasFilters && (
                  <button
                    className="map-reset"
                    title={resetLabel}
                    onClick={() => filter(empty)}
                  >
                    <RotateCcw />
                  </button>
                )}
              </div>
              <FilterPanel
                all={all}
                de={de}
                value={filters}
                open={expanded}
                toggle={() => setExpanded(!expanded)}
                change={filter}
              />
            </div>
            <div className="result-bar row">
              <strong aria-live="polite">{count}</strong>
              {hasFilters && (
                <button className="reset-filters" onClick={() => filter(empty)}>
                  {resetLabel}
                </button>
              )}
              <label className="sort">
                <ArrowDownWideNarrow />
                <select
                  aria-label={de ? "Sortieren" : "Sort places"}
                  value={sort}
                  onChange={(e) => apply({ sort: e.target.value })}
                >
                  <option value="">{de ? "Auswahl" : "Featured"}</option>
                  <option value="az">A–Z</option>
                  <option value="year">{de ? "Jahr" : "Year"}</option>
                </select>
                <ChevronDown />
              </label>
            </div>
            <div ref={results} className="results">
              <TopicGuide filters={filters} de={de} />
              <ResearchNotes de={de} query={q} />
              {restoration === "retained" && !!ordered.length && (
                <PostwarGuide de={de} />
              )}
              {ordered.map((p) => {
                const change =
                  p.history.find((h) => h.duringRule && h.year === year) ??
                  p.history[eventIndex(p)];
                const before = p.firstNaming
                  ? change.name
                  : p.history[p.history.indexOf(change) - 1].name;
                const changeLabel = p.firstNaming
                  ? de
                    ? "Nach 1945"
                    : "After 1945"
                  : de
                    ? "Name in der NS-Zeit"
                    : "Name during Nazi rule";
                const current =
                  !p.firstNaming &&
                  !p.former &&
                  p.name !== before &&
                  p.name !== change.name;
                const matched =
                  q &&
                  ![p.name, before, change.name].some((n) =>
                    normalize(n).includes(normalize(q)),
                  ) &&
                  [
                    ...p.history.map((h) => h.name),
                    ...(p.keywords ?? []),
                    ...(p.earlier ?? []).map((h) => h.name),
                    ...(p.people ?? []).map((b) => b.name),
                    ...(p.aliases ?? []),
                    ...(p.landmarks ?? []).map((l) => l.title),
                  ].find((n) => normalize(n).includes(normalize(q)));
                return (
                  <button
                    key={p.id}
                    data-id={p.id}
                    className="result"
                    onClick={() => select(p)}
                    onMouseEnter={() => setHover(p.id)}
                    onMouseLeave={() => setHover("")}
                    onFocus={() => setHover(p.id)}
                    onBlur={() => setHover("")}
                  >
                    <Thumbnail place={p} />
                    <span className="result-text">
                      {p.sharedName && (
                        <span className="eyebrow result-kind">
                          {types[p.kind][de ? 1 : 0]}
                        </span>
                      )}
                      {p.firstNaming && (
                        <span className="eyebrow result-kind">
                          {de ? "Erstbenennung" : "First official name"}
                        </span>
                      )}
                      <strong>{before}</strong>
                      <span className="changed" title={changeLabel}>
                        <ArrowRight aria-label={changeLabel} />
                        {p.firstNaming
                          ? p.name + " · " + p.history.at(-1)!.year
                          : change.name}
                      </span>
                      {restoration && p.outcome === "retained" && (
                        <span className="outcome-note">
                          {p.postwar?.currentNameUnconfirmed
                            ? de
                              ? "Heutiger Wortlaut ungeklärt"
                              : "Current wording unverified"
                            : de
                              ? "Heute noch in Gebrauch"
                              : "Still in use today"}
                        </span>
                      )}
                      {restoration && p.outcome === "changed-again" && (
                        <span className="outcome-note">
                          {de
                            ? "Rückbenannt, später erneut umbenannt"
                            : "Restored, then renamed again"}
                        </span>
                      )}
                      {current && (
                        <span className="match">
                          {de ? "Heute" : "Today"} · {p.name}
                        </span>
                      )}
                      {matched && <span className="match">{matched}</span>}
                      <span className="meta">
                        <span
                          className={"swatch " + category(p)}
                          title={mapKey[category(p)][de ? 1 : 0]}
                        />
                        {area(p)} <i />{" "}
                        {change.duringRule ? change.year : date(p, de)}
                        {p.former && (de ? " · ehem." : " · former")}
                      </span>
                      <Badges place={p} de={de} />
                    </span>
                    <ChevronRight className="next" />
                  </button>
                );
              })}
              <EditorialNote de={de} />
              {!found.length && (
                <div className="empty">
                  <h3>{de ? "Keine Orte gefunden" : "No matching places"}</h3>
                  <p>
                    {de
                      ? "Für diese Auswahl sind keine Orte erfasst."
                      : "No places match this selection in the atlas."}
                  </p>
                  <button onClick={clear} className="text-button">
                    {de ? "Alle Orte anzeigen" : "Show all places"}
                  </button>
                  <button
                    className="text-button"
                    onClick={() => setDialog("leads")}
                  >
                    {de
                      ? "Hinweise zu Randgemeinden"
                      : "Research in outer districts"}
                  </button>
                </div>
              )}
            </div>
          </div>
          {selected && (
            <Detail
              p={selected}
              related={all.filter((p) =>
                selected.relatedPlaces?.includes(p.id),
              )}
              aerial={aerial}
              de={de}
              back={back}
              poi={poi}
              focus={(title) => apply({ poi: title })}
            />
          )}
        </aside>
        <section
          className="map-region"
          aria-label={de ? "Interaktive Karte" : "Interactive map"}
        >
          <MapView
            places={found}
            year={year}
            selected={selected}
            focus={selected?.landmarks?.find((l) => l.title === poi)}
            de={de}
            aerial={aerial}
            filtered={filtered}
            onSelect={select}
            onLayer={(v) => apply({ aerial: v })}
            highlight={hover}
            activeKey={
              campaign === "first-names"
                ? "first"
                : restoration === "changed-again"
                  ? "restored"
                  : restoration === "retained"
                    ? "not-restored"
                    : restoration
            }
            onKey={(id) =>
              filter({
                campaign:
                  id === "first"
                    ? "first-names"
                    : campaign === "first-names"
                      ? ""
                      : campaign,
                restoration: id === "first" ? "" : id,
              })
            }
          />
          <button
            className="mobile-count floating"
            aria-live="polite"
            onClick={() => {
              setPlaying(false);
              setMobileList(true);
            }}
          >
            <List />
            {count}
          </button>
          <div
            className="timeline floating"
            role="group"
            aria-label={de ? "Jahr der Umbenennung" : "Year of renaming"}
          >
            <button
              title={
                playing
                  ? de
                    ? "Anhalten"
                    : "Pause"
                  : de
                    ? "Zeitleiste abspielen"
                    : "Play timeline"
              }
              className="play"
              onClick={togglePlay}
            >
              {playing ? <Pause /> : <Play />}
            </button>
            <button
              aria-pressed={!year}
              className="all-years"
              onClick={() => filter({ year: 0 })}
            >
              {de ? "Alle Jahre" : "All years"}
            </button>
            <div className="ticks">
              {years.map((y) => (
                <button
                  key={y}
                  aria-pressed={year === y}
                  onClick={() => filter({ year: year === y ? 0 : y })}
                >
                  <span className="dot" />
                  {y}
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>
      {dialog && (
        <Dialog title={titles[dialog]} close={() => setDialog("")}>
          {dialog === "share" ? (
            <Share de={de} />
          ) : dialog === "about" ? (
            <About de={de} sources={() => setDialog("sources")} />
          ) : (
            <Sources all={all} de={de} leadsOnly={dialog === "leads"} />
          )}
        </Dialog>
      )}
    </div>
  );
}
const root = createRoot(document.getElementById("root")!);
getPlaces()
  .then((all) => root.render(<App all={all} />))
  .catch(() => {
    root.render(
      <div className="empty">
        <p>Unable to load the atlas. Der Atlas konnte nicht geladen werden.</p>
        <a href="./">Reload / Neu laden</a>
      </div>,
    );
  });
