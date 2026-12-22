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
          key={s.url}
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

function Detail({ p, de, back }: { p: Place; de: boolean; back: () => void }) {
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    ref.current?.scrollTo(0, 0);
    ref.current?.focus({ preventScroll: true });
    setCopied(false);
  }, [p]);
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
        {p.former && (de ? " · Historischer Standort" : " · Former site")}
      </div>
      <h2>{p.name}</h2>
      <p className="muted">
        <MapPin />
        {area(p)}
      </p>
      {p.people && (
        <div className="bio-links">
          {p.people.map((person, i) => (
            <button
              className="text-button"
              key={person.name}
              aria-controls={"bio-" + i}
              onClick={() => {
                const target = document.getElementById("bio-" + i)!;
                target.focus({ preventScroll: true });
                target.scrollIntoView({ block: "start" });
              }}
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
            i === 1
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
              className={i === 1 || item.duringRule ? "rename" : ""}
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
      {p.postwar && (
        <h3>{de ? "Woher der Name stammt" : "Origin of the name"}</h3>
      )}
      <p>{p.note[de ? "de" : "en"]}</p>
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
      <References sources={p.sources} de={de} />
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
    q,
    place,
    aerial,
    sort,
  } = state;
  const de = lang === "de";
  const [expanded, setExpanded] = useState(false);
  const [dialog, setDialog] = useState("");
  const [mobileList, setMobileList] = useState(false);
  const [hover, setHover] = useState("");
  const [playing, setPlaying] = useState(false);
  const results = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const apply = (changes: Partial<State>) =>
    setState((s) => ({ ...s, ...changes }));
  const filter = (changes: Partial<State>) => {
    setPlaying(false);
    setHover("");
    apply({ place: "", ...changes });
  };
  const filters = useMemo(
    () => ({ kind, district, town, site, profile, restoration, year }),
    [kind, district, town, site, profile, restoration, year],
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
                    ? "Orte in Groß-Wien, die unter der NS-Herrschaft zwischen 1938 und 1945 umbenannt wurden."
                    : "Explore public places renamed under Nazi rule in Greater Vienna between 1938 and 1945."}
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
              {restoration === "retained" && !!ordered.length && (
                <PostwarGuide de={de} />
              )}
              {ordered.map((p) => {
                const change =
                  p.history.find((h) => h.duringRule && h.year === year) ??
                  p.history[1];
                const before = p.history[p.history.indexOf(change) - 1].name;
                const current =
                  !p.former && p.name !== before && p.name !== change.name;
                const matched =
                  q &&
                  ![p.name, before, change.name].some((n) =>
                    normalize(n).includes(normalize(q)),
                  ) &&
                  [
                    ...p.history.map((h) => h.name),
                    ...(p.earlier ?? []).map((h) => h.name),
                    ...(p.people ?? []).map((b) => b.name),
                    ...(p.aliases ?? []),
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
                      <strong>{before}</strong>
                      <span
                        className="changed"
                        title={
                          de ? "Name in der NS-Zeit" : "Name during Nazi rule"
                        }
                      >
                        <ArrowRight
                          aria-label={
                            de ? "Name in der NS-Zeit" : "Name during Nazi rule"
                          }
                        />
                        {change.name}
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
                        {area(p)} <i />{" "}
                        {change.duringRule ? change.year : date(p, de)}
                        {p.former && (de ? " · ehem." : " · former")}
                      </span>
                    </span>
                    <ChevronRight className="next" />
                  </button>
                );
              })}
              {!found.length && (
                <div className="empty">
                  <h3>{de ? "Keine Orte gefunden" : "No matching places"}</h3>
                  <p>
                    {de
                      ? "Für diese Auswahl sind keine Umbenennungen erfasst."
                      : "No renamings are documented for this selection."}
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
          {selected && <Detail p={selected} de={de} back={back} />}
        </aside>
        <section
          className="map-region"
          aria-label={de ? "Interaktive Karte" : "Interactive map"}
        >
          <MapView
            places={found}
            year={year}
            selected={selected}
            de={de}
            aerial={aerial}
            filtered={filtered}
            onSelect={select}
            onLayer={(v) => apply({ aerial: v })}
            highlight={hover}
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
