import { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowDownWideNarrow,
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
  Search,
  Share2,
  SlidersHorizontal,
  X,
} from "lucide-react";
import "@fontsource-variable/source-serif-4";
import "@fontsource-variable/source-sans-3";
import {
  area,
  date,
  districtName,
  empty,
  getPlaces,
  matches,
  readURL,
  types,
  writeURL,
  years,
  type Place,
  type State,
} from "./atlas";
import { About, Dialog, FilterForm, Share, Sources } from "./Overlays";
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
function Detail({ p, de, back }: { p: Place; de: boolean; back: () => void }) {
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    ref.current?.scrollTo(0, 0);
    ref.current?.focus({ preventScroll: true });
    setCopied(false);
  }, [p]);
  return (
    <section tabIndex={-1} ref={ref} className="detail" aria-label={p.name}>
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
      <div className="eyebrow">{types[p.kind][de ? 1 : 0]}</div>
      <h2>{p.name}</h2>
      <p className="muted">
        <MapPin />
        {area(p)}
      </p>
      <ol>
        {p.history.map((item, i) => (
          <li key={i} className={i === 1 ? "rename" : ""}>
            <span>
              {i === 0
                ? de
                  ? "Zuvor"
                  : "Before"
                : i === 1
                  ? date(p)
                  : item.year ||
                    (i === p.history.length - 1
                      ? de
                        ? "Heute"
                        : "Today"
                      : de
                        ? "Später"
                        : "Later")}
            </span>
            <strong>{item.name}</strong>
          </li>
        ))}
      </ol>
      <p>{p.note[de ? "de" : "en"]}</p>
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
      <h3>{de ? "Quellen" : "Sources"}</h3>
      {p.sources.map((s) => (
        <a
          className="ref"
          href={s.url}
          target="_blank"
          rel="noreferrer"
          key={s.url}
        >
          {s.title}
          <ExternalLink />
        </a>
      ))}
    </section>
  );
}

function App({ all }: { all: Place[] }) {
  const [state, setState] = useState(() => readURL(all));
  const { lang, year, kind, district, town, q, place, aerial, sort } = state;
  const de = lang === "de";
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
  const filters = Object.values({ kind, district, town }).filter(
    Boolean,
  ).length;
  const filtered = !!(filters || year || q);
  const found = useMemo(
    () => all.filter((p) => matches(p, { kind, district, town }, q, year)),
    [kind, district, town, q, year, all],
  );
  const ordered = useMemo(() => {
    if (!sort) return found;
    return [...found].sort(
      (a, b) =>
        (sort === "year" ? a.year - b.year : 0) ||
        a.name.localeCompare(b.name, "de"),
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
  const clear = () => filter({ ...empty, q: "", year: 0 });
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
    filters: de ? "Orte filtern" : "Filter places",
    share: de ? "Karte teilen" : "Share map",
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
            apply({
              ...empty,
              q: "",
              sort: "",
              year: 0,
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
                      ? "Heutige oder frühere Namen"
                      : "Search current or former names"
                  }
                  aria-label={de ? "Orte suchen" : "Search places"}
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
                title={titles.filters}
                className={"filter" + (filters ? " active" : "")}
                onClick={() => setDialog("filters")}
              >
                <SlidersHorizontal />
                {filters > 0 && <b>{filters}</b>}
              </button>
              <button
                className="show-map"
                title={de ? "Karte anzeigen" : "Show map"}
                onClick={() => setMobileList(false)}
              >
                <MapIcon />
              </button>
            </div>
            {(filters > 0 || year > 0) && (
              <div className="applied">
                {district && (
                  <button onClick={() => filter({ district: "" })}>
                    {districtName(+district)} <X />
                  </button>
                )}
                {town && (
                  <button onClick={() => filter({ town: "" })}>
                    {town} <X />
                  </button>
                )}
                {kind && (
                  <button onClick={() => filter({ kind: "" })}>
                    {types[kind as Place["kind"]][de ? 1 : 0]} <X />
                  </button>
                )}
                {year > 0 && (
                  <button onClick={() => filter({ year: 0 })}>
                    {year} <X />
                  </button>
                )}
              </div>
            )}
            <div className="result-bar row">
              <strong aria-live="polite">{count}</strong>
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
              {ordered.map((p) => (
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
                    <strong>{p.name}</strong>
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
                      {p.history[1].name}
                    </span>
                    <span className="meta">
                      {area(p)} <i /> {date(p)}
                    </span>
                  </span>
                  <ChevronRight className="next" />
                </button>
              ))}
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
          {dialog === "filters" ? (
            <FilterForm
              de={de}
              all={all}
              filters={{ kind, district, town }}
              apply={(v) => {
                filter(v);
                setDialog("");
              }}
            />
          ) : dialog === "share" ? (
            <Share de={de} />
          ) : dialog === "about" ? (
            <About de={de} sources={() => setDialog("sources")} />
          ) : (
            <Sources all={all} de={de} />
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
