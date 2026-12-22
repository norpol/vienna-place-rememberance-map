import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet.markercluster";
import "leaflet.markercluster/dist/MarkerCluster.css";
import { Maximize, Minus, Plus, Map as MapIcon, Images } from "lucide-react";
import { date, markerName, type Place, type Landmark } from "./atlas";
import "leaflet/dist/leaflet.css";

const center: L.LatLngTuple = [48.209, 16.366];
const tilePath = (historic: boolean, { x, y, z }: L.Coords) => {
  const ext = historic ? "jpeg" : "png";
  const local =
    (z === 13 && x >= 4464 && x <= 4472 && y >= 2837 && y <= 2843) ||
    (z === 12 && x >= 2231 && x <= 2237 && y >= 1417 && y <= 1423) ||
    (z === 11 &&
      x >= 1115 &&
      x <= (historic ? 1118 : 1119) &&
      y >= 708 &&
      y <= (historic ? 711 : 712));
  const path = local
    ? "./overview/" + (historic ? "1938" : "modern")
    : "https://maps.wien.gv.at/" +
      (historic ? "wmts/lb1938/grau" : "basemap/bmapgrau/normal") +
      "/google3857";
  return path + "/" + z + "/" + y + "/" + x + "." + ext;
};

// The 1938 service returns both 404s and solid off-white JPEGs beyond the flight area.
class AtlasTiles extends L.TileLayer {
  historic: boolean;
  constructor(historic: boolean) {
    super("", {
      maxZoom: 19,
      minZoom: 9,
      className: historic ? "archive" : "modern",
      keepBuffer: 1,
    });
    this.historic = historic;
  }
  getTileUrl(c: L.Coords) {
    return tilePath(this.historic, c);
  }
  createTile(c: L.Coords, done: L.DoneCallback) {
    const tile = document.createElement("img");
    tile.alt = "";
    tile.crossOrigin = "anonymous";
    const fallback = () => {
      tile.classList.add("unavailable");
      this.fire("missing");
      tile.style.display = "none";
      done(undefined, tile);
    };
    tile.onerror = fallback;
    tile.onload = () => {
      if (this.historic) {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 16;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(tile, 0, 0, 16, 16);
        const pixels = ctx.getImageData(0, 0, 16, 16).data;
        if (pixels.every((v) => v > 249)) return fallback();
        if (pixels.filter((v) => v > 250).length > 360)
          tile.classList.add("partial");
      }
      done(undefined, tile);
    };
    tile.src = this.getTileUrl(c);
    return tile;
  }
}

function fit(map: L.Map, list: Place[]) {
  if (!list.length) return;
  const { y } = map.getSize();
  // Keep markers clear of the layer buttons and the timeline on short maps.
  map.fitBounds(L.latLngBounds(list.map((p) => p.coords)), {
    paddingTopLeft: [32, Math.min(95, y * 0.34)],
    paddingBottomRight: [60, Math.min(132, y * 0.44)],
    maxZoom: 16,
    animate: false,
  });
}
type Props = {
  places: Place[];
  year: number;
  selected?: Place;
  focus?: Landmark;
  de: boolean;
  aerial: boolean;
  filtered: boolean;
  onLayer: (a: boolean) => void;
  onSelect: (p: Place) => void;
  highlight: string;
};
export default function MapView({
  places,
  year,
  selected,
  focus,
  de,
  aerial,
  filtered,
  onLayer,
  onSelect,
  highlight,
}: Props) {
  const div = useRef<HTMLDivElement>(null);
  const instance = useRef<L.Map | null>(null);
  const markers = useRef(new Map<string, L.Marker>());
  const cluster = useRef<L.MarkerClusterGroup | null>(null);
  const [missing, setMissing] = useState(false);
  const [error, setError] = useState(false);
  const select = useRef(onSelect);
  select.current = onSelect;
  const prev = useRef<{ center: L.LatLng; zoom: number } | null>(null);
  useEffect(() => {
    const map = L.map(div.current!, {
      zoomControl: false,
      attributionControl: false,
      zoomSnap: 0.25,
      minZoom: 9,
      maxZoom: 19,
      maxBounds: [
        [47.79, 15.78],
        [48.6, 17.0],
      ],
      maxBoundsViscosity: 1,
      zoomAnimation: true,
      fadeAnimation: false,
      markerZoomAnimation: false,
    });
    map.setView(center, div.current!.clientWidth < 650 ? 12.5 : 12.75);
    // Keep an overview visible while requesting higher resolution street detail.
    const preview = new AtlasTiles(false);
    preview.options.minZoom = 14;
    preview.options.maxNativeZoom = 13;
    preview.options.bounds = L.latLngBounds(
      map.unproject([4464 * 256, 2844 * 256], 13),
      map.unproject([4473 * 256, 2837 * 256], 13),
    );
    preview.addTo(map);
    const streets = new AtlasTiles(false);
    streets.on("missing", () => setError(true)).addTo(map);
    streets.on("load", () =>
      setError(!!div.current?.querySelector(".modern .unavailable")),
    );
    L.control
      .scale({ position: "bottomleft", imperial: false, maxWidth: 90 })
      .addTo(map);
    const resize = new ResizeObserver(() =>
      map.invalidateSize({ pan: true, animate: false }),
    );
    resize.observe(div.current!);
    instance.current = map;
    return () => {
      resize.disconnect();
      map.remove();
      instance.current = null;
    };
  }, []);
  useEffect(() => {
    const map = instance.current!;
    if (!aerial) return;
    const layer = new AtlasTiles(true);
    const check = () =>
      setMissing(
        !!div.current?.querySelector(
          ".archive .unavailable, .archive .partial",
        ),
      );
    layer
      .on("missing", () => setMissing(true))
      .on("load", check)
      .addTo(map);
    map.on("moveend", check);
    return () => {
      map.off("moveend", check);
      layer.remove();
      setMissing(false);
    };
  }, [aerial]);
  useEffect(() => {
    const map = instance.current!;
    const group = L.markerClusterGroup({
      maxClusterRadius: 76,
      showCoverageOnHover: false,
      animate: false,
      iconCreateFunction(c) {
        const count = c.getChildCount();
        const size = count > 9 ? 42 : 35;
        return L.divIcon({
          className: "cluster",
          iconSize: [size, size],
          html:
            "<span aria-label='" +
            count +
            (de ? " Orte" : " places") +
            "'>" +
            count +
            "</span>",
        });
      },
    });
    cluster.current = group;
    const all = new Map<string, L.Marker>();
    for (const p of places) {
      const chosen = p.id === selected?.id;
      const icon = L.divIcon({
        className: "place-pin" + (chosen ? " selected" : ""),
        iconSize: [28, 36],
        iconAnchor: [14, 34],
        tooltipAnchor: [0, -34],
        html: '<svg viewBox="0 0 32 40"><path d="M16 38S2 24 2 15a14 14 0 1 1 28 0c0 9-14 23-14 23Z" stroke="#fffaf1" stroke-width="2"/><circle fill="#fffaf1" cx="16" cy="15" r="5"/></svg>',
      });
      const name = markerName(p, de);
      const marker = L.marker(p.coords, {
        icon,
        alt: name,
        keyboard: true,
        riseOnHover: true,
        zIndexOffset: chosen ? 1000 : 0,
      });
      marker.on("add", () =>
        marker.getElement()?.setAttribute("aria-label", name),
      );
      const label = document.createElement("div");
      const eventDate = p.history.some((h) => h.duringRule && h.year === year)
        ? year
        : date(p, de);
      label.textContent = p.firstNaming
        ? `${p.history[0].name} (${eventDate}) → ${name} (${p.history.at(-1)!.year})`
        : `${name} · ${eventDate}`;
      marker.bindTooltip(label, {
        direction: "top",
        className: "place-tip",
        permanent: chosen && !focus,
      });
      marker.on("click", () => select.current(p));
      all.set(p.id, marker);
      if (chosen) marker.addTo(map);
      else group.addLayer(marker);
    }
    group.on("layeradd", (e) => {
      const m = e.layer;
      if (m instanceof L.MarkerCluster)
        m.getElement()?.setAttribute(
          "aria-label",
          m.getChildCount() + (de ? " Orte" : " places"),
        );
    });
    group.addTo(map);
    markers.current = all;
    return () => {
      group.remove();
      if (selected) all.get(selected.id)?.remove();
    };
  }, [places, selected, de, year, focus]);
  useEffect(() => {
    const map = instance.current!;
    if (selected) {
      if (!prev.current)
        prev.current = { center: map.getCenter(), zoom: map.getZoom() };
      if (focus) {
        const [lon, lat] = focus.coordinates;
        const label = document.createElement("div");
        label.textContent = focus.title;
        const pin = L.marker([lat, lon], {
          zIndexOffset: 2000,
          icon: L.divIcon({
            className: "monument-pin",
            iconSize: [24, 24],
            tooltipAnchor: [0, -12],
          }),
          interactive: false,
          keyboard: false,
        }).bindTooltip(label, {
          className: "place-tip monument-tip",
          permanent: true,
          direction: "top",
        });
        map.setView([lat, lon], Math.max(map.getZoom(), 16), {
          animate: false,
        });
        pin.addTo(map);
        return () => {
          pin.remove();
        };
      }
      map.setView(selected.coords, Math.max(map.getZoom(), 16), {
        animate: false,
      });
    } else if (prev.current && !filtered) {
      map.setView(prev.current.center, prev.current.zoom, { animate: false });
      prev.current = null;
    } else if (filtered) {
      prev.current = null;
      const fitResults = () => fit(map, places);
      fitResults();
      map.on("resize", fitResults);
      return () => {
        map.off("resize", fitResults);
      };
    } else
      map.setView(center, div.current!.clientWidth < 650 ? 12.5 : 12.75, {
        animate: false,
      });
  }, [selected, places, filtered, focus]);
  useEffect(() => {
    const m = markers.current.get(highlight);
    if (!m || selected) return;
    const el = cluster.current?.getVisibleParent(m)?.getElement();
    el?.classList.add("emphasis");
    if (m.getElement()) m.openTooltip();
    return () => {
      el?.classList.remove("emphasis");
      m.closeTooltip();
    };
  }, [highlight, selected]);
  return (
    <>
      <div
        className="cartography"
        ref={div}
        aria-label={de ? "Karte von Groß-Wien" : "Map of Greater Vienna"}
      />
      <div
        className="layers floating"
        role="group"
        aria-label={de ? "Grundkarte" : "Map layer"}
      >
        <button aria-pressed={!aerial} onClick={() => onLayer(false)}>
          <MapIcon />
          {de ? "Heute" : "Modern map"}
        </button>
        <button aria-pressed={aerial} onClick={() => onLayer(true)}>
          <Images />
          {de ? "Luftbild 1938" : "1938 aerial"}
        </button>
      </div>
      <div className="controls">
        <div className="floating">
          <button
            title={de ? "Vergrößern" : "Zoom in"}
            onClick={() => instance.current?.zoomIn()}
          >
            <Plus />
          </button>
          <button
            title={de ? "Verkleinern" : "Zoom out"}
            onClick={() => instance.current?.zoomOut()}
          >
            <Minus />
          </button>
        </div>
        <button
          className="floating"
          title={de ? "Alle Treffer anzeigen" : "Fit all results"}
          onClick={() => fit(instance.current!, places)}
        >
          <Maximize />
        </button>
      </div>
      {(aerial || error) && (
        <div className="coverage" role="status">
          {aerial
            ? missing
              ? de
                ? "Luftbild 1938 · Lücken in der Abdeckung"
                : "1938 aerial · gaps in coverage"
              : de
                ? "Luftbild der Stadt Wien · Herbst 1938"
                : "City of Vienna aerial survey · Autumn 1938"
            : de
              ? "Kartenausschnitt nicht verfügbar"
              : "Some map tiles are unavailable"}
        </div>
      )}
      <div className="credit">
        {focus && (
          <>
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noreferrer"
            >
              © OpenStreetMap contributors
            </a>{" "}
            ·{" "}
          </>
        )}
        <a href="https://basemap.at/" target="_blank" rel="noreferrer">
          basemap.at
        </a>{" "}
        ·{" "}
        <a href="https://data.wien.gv.at/" target="_blank" rel="noreferrer">
          Datenquelle: Stadt Wien – data.wien.gv.at
        </a>
      </div>
    </>
  );
}
