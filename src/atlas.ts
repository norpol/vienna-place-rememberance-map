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
export const campaigns = {
  "antisemitic-1938": [
    "Antisemitic list · Dec 1938",
    "Antisemitische Liste · Dez. 1938",
  ],
  "second-list": [
    "Other political changes · Dec 1938",
    "Weitere politische Änderungen · Dez. 1938",
  ],
  clarifications: [
    "Clarified dedications · Dec 1938",
    "Klarstellungen · Dez. 1938",
  ],
  "german-towns": ["German towns · Dec 1938", "Deutsche Städte · Dez. 1938"],
  hitler: ["Adolf Hitler", "Adolf Hitler"],
  "july-coup": ["Nazi coup of July 1934", "NS-Juliputsch 1934"],
  wessel: ["Horst Wessel", "Horst Wessel"],
  wildlife: ["Schwarzlackenau · Animals", "Schwarzlackenau · Tiernamen"],
  "may-1942": [
    "Municipal bulletin · May 1942",
    "Rathaus-Nachrichten · Mai 1942",
  ],
  "first-names": ["First official names", "Erstbenennungen"],
  "april-1945": ["Restorations · April 1945", "Rückbenennungen · April 1945"],
  "april-1947": ["Restorations · April 1947", "Rückbenennungen · April 1947"],
  "february-1949": [
    "Denazification · Feb 1949",
    "Entnazifizierung · Feb. 1949",
  ],
};
export type CampaignId = keyof typeof campaigns;
type Evidence = Record<Lang, string> & { sources: Source[] };
export type Landmark = Evidence & {
  title: string;
  kind: "memorial" | "building";
  bda?: number;
  coordinates: [number, number];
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
export type Footprint = GeoJSON.Feature<
  | GeoJSON.Polygon
  | GeoJSON.MultiPolygon
  | GeoJSON.LineString
  | GeoJSON.MultiLineString,
  {
    id: string;
    source: "street" | "square" | "osm";
    objects?: string[];
    section?: boolean;
  }
>;
export type Place = {
  footprint?: Footprint;
  id: string;
  kind: keyof typeof types;
  districts: number[];
  municipality: string;
  earlier?: NameEntry[];
  history: NameEntry[];
  former?: boolean;
  aliases?: string[];
  keywords?: string[];
  story?: Record<Lang, string> & { slug: string };
  relatedPlaces?: string[];
  people?: Person[];
  note: Record<Lang, string>;
  campaigns?: { id: CampaignId; source: string }[];
  heritage?: Evidence;
  landmarks?: Landmark[];
  firstNaming?: boolean;
  postwar?: Evidence & {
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
  outcome: Outcome | "first";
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

export const eventIndex = (p: Pick<Place, "firstNaming">) =>
  p.firstNaming ? 0 : 1;

// Compare with the name directly before the first change, even if an older
// name was brought back during Nazi rule. An undated return still counts.
export function outcome(
  p: Pick<Place, "history" | "former" | "firstNaming">,
): Place["outcome"] {
  if (p.firstNaming) return "first";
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
  const [data, shapes] = await Promise.all(
    ["places", "footprints"].map(async (file) => {
      const res = await fetch("./" + file + ".geojson");
      if (!res.ok) throw new Error("Missing " + file);
      return res.json();
    }),
  );
  const footprints = new Map<string, Footprint>(
    shapes.features.map((f: Footprint) => [f.properties.id, f]),
  );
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
        footprint: footprints.get(p.id),
        name,
        outcome: outcome(p),
        year: p.history[eventIndex(p)].year,
        search: [
          name,
          ...(p.keywords ?? []),
          ...p.history.map((h) => h.name),
          ...(p.earlier ?? []).map((h) => h.name),
          ...(p.people ?? []).map((b) => b.name),
          ...(p.aliases ?? []),
          ...(p.landmarks ?? []).map((l) => l.title),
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
  campaign: "" | CampaignId;
  heritage: "" | "jewish";
  landmark: "" | "any" | "wlm" | Landmark["kind"];
  restoration: "" | Outcome;
  year: number;
};
export const empty: Filters = {
  district: "",
  kind: "",
  town: "",
  site: "",
  profile: "",
  campaign: "",
  heritage: "",
  landmark: "",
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
    (!f.campaign || p.campaigns?.some((c) => c.id === f.campaign)) &&
    (!f.heritage || !!p.heritage) &&
    (!f.landmark ||
      p.landmarks?.some(
        (l) =>
          f.landmark === "any" ||
          l.kind === f.landmark ||
          (f.landmark === "wlm" && !!l.bda),
      )) &&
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
  poi: string;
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
    campaign: option("campaign", Object.keys(campaigns) as CampaignId[]),
    heritage: option("heritage", ["jewish"]),
    landmark: option("landmark", ["any", "memorial", "building", "wlm"]),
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
    poi: get("poi"),
    q: get("q"),
    sort: ["az", "year"].includes(get("sort")) ? get("sort") : "",
    year: years.includes(+get("year")) ? +get("year") : 0,
    district: districts[+get("district")] ? get("district") : "",
    town: municipalities(list).includes(get("town")) ? get("town") : "",
    kind: Object.hasOwn(types, get("kind")) ? get("kind") : "",
  };
  if (state.campaign === "first-names") state.restoration = "";
  if (!list.some((p) => p.id === state.place && matches(p, state, state.q)))
    state.place = "";
  if (
    !list
      .find((p) => p.id === state.place)
      ?.landmarks?.some((l) => l.title === state.poi)
  )
    state.poi = "";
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

export const mapKey = {
  restored: ["Restored", "Rückbenannt"],
  "not-restored": ["Not restored", "Nicht rückbenannt"],
  first: ["First named", "Erstbenannt"],
} as const;
export type MapKey = keyof typeof mapKey;
export function category(p: Place): MapKey {
  if (p.firstNaming) return "first";
  return p.outcome === "restored" || p.outcome === "changed-again"
    ? "restored"
    : "not-restored";
}
export const cityGeometry = (kind: "street" | "square") =>
  "https://data.wien.gv.at/daten/geo?service=WFS&request=GetFeature&version=1.1.0&typeName=ogdwien:" +
  (kind === "street" ? "STRASSENGRAPHOGD" : "STRUKPLATZOGD") +
  "&srsName=EPSG:4326&outputFormat=json";
