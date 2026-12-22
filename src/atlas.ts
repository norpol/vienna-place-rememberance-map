export type Lang = "en" | "de";
export const districts = [
  "",
  "Innere Stadt",
  "Leopoldstadt",
  "Landstraße",
  "Wieden",
  "Margareten",
  "Mariahilf",
  "Neubau",
  "Josefstadt",
  "Alsergrund",
  "Favoriten",
  "Simmering",
  "Meidling",
  "Hietzing",
  "Penzing",
  "Fünfhaus",
  "Ottakring",
  "Hernals",
  "Währing",
  "Döbling",
  "Brigittenau",
  "Floridsdorf",
  "Groß-Enzersdorf",
  "Schwechat",
  "Mödling",
  "Liesing",
  "Klosterneuburg",
];
export const years = Array.from({ length: 8 }, (_, i) => 1938 + i);
export const types = {
  street: ["Street", "Straße"],
  square: ["Square", "Platz"],
  park: ["Park", "Park"],
  building: ["Public building", "Öffentliches Gebäude"],
  bridge: ["Bridge", "Brücke"],
  station: ["Station", "Station"],
  settlement: ["Settlement", "Siedlung"],
  viewpoint: ["Viewpoint", "Aussichtspunkt"],
};
type NameEntry = {
  name: string;
  year: number | null;
  source: string;
  duringRule?: boolean;
};
export type Source = { title: string; url: string; portraitLink?: boolean };
export type Person = {
  name: string;
  years: string;
  forName: string;
  bio: Record<Lang, string>;
  sources: Source[];
  portrait?: {
    file: string;
    credit: string;
    url: string;
    license: string;
    licenseUrl?: string;
  };
};
export type Place = {
  id: string;
  kind: keyof typeof types;
  districts: number[];
  municipality: string;
  earlier?: NameEntry[];
  history: NameEntry[];
  former?: boolean;
  aliases?: string[];
  people?: Person[];
  note: Record<Lang, string>;
  postwar?: Record<Lang, string> & {
    sources: Source[];
    currentNameUnconfirmed?: boolean;
  };
  sources: Source[];
  preIncorporation?: boolean;
  incorporationUnclear?: boolean;
  approximateYear?: boolean;
  yearUnknown?: boolean;
  alternateYear?: number;
  photo?: { credit: string; url: string; license: string };
  coords: [number, number];
  name: string;
  sharedName: boolean;
  outcome: Outcome;
  year: number | null;
  search: string;
};

export const districtName = (n: number) => n + ". " + districts[n];
export const area = (p: Place) =>
  p.municipality === "Wien"
    ? p.districts.map(districtName).join(" / ")
    : p.municipality + " · " + districtName(p.districts[0]);
export const date = (p: Place, de: boolean) =>
  p.year === null
    ? de
      ? "Jahr offen"
      : "Undated"
    : (p.approximateYear ? "ca. " : "") +
      (p.alternateYear
        ? [p.year, p.alternateYear]
            .sort()
            .map((y, i) => (i ? String(y).slice(2) : y))
            .join("/")
        : p.year);

export function normalize(value: string) {
  return value
    .toLowerCase()
    .replace(/ß/g, "ss")
    .replace(/[äöü]/g, (c) => ({ ä: "ae", ö: "oe", ü: "ue" })[c]!)
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]/g, "")
    .replace(/([aou])e/g, "$1");
}

export type Outcome =
  "restored" | "changed-again" | "not-restored" | "retained";

// Compare with the name directly before the first change, even if an older
// name was brought back during Nazi rule. An undated return still counts.
export function outcome(p: Pick<Place, "history" | "former">): Outcome {
  const prior = p.history[0].name;
  const later = p.history.slice(2).filter((h) => !h.duringRule);
  if (later.some((h) => h.name === prior)) {
    return later.at(-1)!.name === prior ? "restored" : "changed-again";
  }
  return !p.former && !later.length ? "retained" : "not-restored";
}

export function markerName(p: Place, de: boolean) {
  return p.sharedName ? p.name + " · " + types[p.kind][de ? 1 : 0] : p.name;
}

export async function getPlaces(): Promise<Place[]> {
  const res = await fetch("./places.geojson");
  if (!res.ok) throw new Error("Missing GeoJSON");
  const data = await res.json();
  const names = new Set<string>();
  const repeated = new Set<string>();
  const places: Place[] = data.features.map(
    ({
      properties: p,
      geometry: g,
    }: {
      properties: Place;
      geometry: { coordinates: [number, number] };
    }) => {
      const [lon, lat] = g.coordinates;
      const name = p.former ? p.history[0].name : p.history.at(-1)!.name;
      if (names.has(name)) repeated.add(name);
      names.add(name);
      return {
        ...p,
        coords: [lat, lon],
        name,
        outcome: outcome(p),
        year: p.history[1].year,
        search: [
          ...p.history.map((h) => h.name),
          ...(p.earlier ?? []).map((h) => h.name),
          ...(p.people ?? []).map((b) => b.name),
          ...(p.aliases ?? []),
          area(p),
          p.municipality,
        ]
          .map(normalize)
          .join(" "),
      };
    },
  );
  for (const p of places) p.sharedName = repeated.has(p.name);
  return places;
}
export type Filters = {
  district: string;
  kind: string;
  town: string;
  site: "" | "current" | "former";
  profile: "" | "bio" | "portrait";
  restoration: "" | Outcome;
  year: number;
};
export const empty: Filters = {
  district: "",
  kind: "",
  town: "",
  site: "",
  profile: "",
  restoration: "",
  year: 0,
};
export const municipalities = (list: Place[]) =>
  [...new Set(list.map((p) => p.municipality))].sort((a, b) =>
    a.localeCompare(b, "de"),
  );
export function matches(p: Place, f: Filters, q: string) {
  const { year, restoration, profile, site } = f;
  return (
    (!year ||
      p.year === year ||
      p.alternateYear === year ||
      p.history.some((h) => h.duringRule && h.year === year)) &&
    (!f.district || p.districts.includes(+f.district)) &&
    (!f.town || p.municipality === f.town) &&
    (!f.kind || f.kind === p.kind) &&
    (!site || (site === "former") === !!p.former) &&
    (!profile ||
      (profile === "portrait"
        ? p.people?.some((b) => b.portrait)
        : !!p.people?.length)) &&
    (!restoration ||
      p.outcome === restoration ||
      (restoration === "restored" && p.outcome === "changed-again") ||
      (restoration === "not-restored" && p.outcome === "retained")) &&
    p.search.includes(normalize(q))
  );
}
export type State = Filters & {
  lang: Lang;
  place: string;
  q: string;
  aerial: boolean;
  sort: string;
};
export function readURL(list: Place[]): State {
  const args = new URLSearchParams(location.search);
  const get = (key: string) => args.get(key) || "";
  const option = <T extends string>(
    key: string,
    values: readonly T[],
  ): T | "" => values.find((value) => value === get(key)) ?? "";
  const state: State = {
    restoration: option("restoration", [
      "restored",
      "not-restored",
      "retained",
      "changed-again",
    ]),
    profile: option("profile", ["bio", "portrait"]),
    site: option("site", ["current", "former"]),
    lang: get("lang") === "de" ? "de" : "en",
    aerial: get("map") === "1938",
    place: get("place"),
    q: get("q"),
    sort: ["az", "year"].includes(get("sort")) ? get("sort") : "",
    year: years.includes(+get("year")) ? +get("year") : 0,
    district: districts[+get("district")] ? get("district") : "",
    town: municipalities(list).includes(get("town")) ? get("town") : "",
    kind: Object.hasOwn(types, get("kind")) ? get("kind") : "",
  };
  if (!list.some((p) => p.id === state.place && matches(p, state, state.q)))
    state.place = "";
  return state;
}
export function writeURL(state: State) {
  const u = new URL(location.href);
  u.search = "";
  const { aerial, lang, ...rest } = state;
  if (lang === "de") u.searchParams.set("lang", lang);
  if (aerial) u.searchParams.set("map", "1938");
  for (const [key, value] of Object.entries(rest))
    if (value) u.searchParams.set(key, String(value));
  history.replaceState(null, "", u);
  document.documentElement.lang = lang;
  document.title =
    (lang === "de" ? "Wien umbenannt" : "Vienna Renamed") + " · 1938–1945";
}
