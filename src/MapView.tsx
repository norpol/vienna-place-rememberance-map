import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { Maximize, Minus, Plus, Map as MapIcon, Images } from "lucide-react";
import {
  date,
  markerName,
  types,
  category,
  mapKey,
  eventIndex,
  type MapKey,
  type Place,
  type Landmark,
} from "./atlas";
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

const boundsCache = new WeakMap<Place, L.LatLngBounds>();
function boundsFor(p: Place) {
  let bounds = boundsCache.get(p);
  if (!bounds) {
    bounds = p.footprint
      ? (L.GeoJSON.geometryToLayer(p.footprint) as L.Polyline).getBounds()
      : L.latLngBounds([p.coords]);
    boundsCache.set(p, bounds);
  }
  return bounds;
}
function fit(map: L.Map, list: Place[], detail = false) {
  if (!list.length) return;
  const { x, y } = map.getSize();
  const bounds = L.latLngBounds([]);
  for (const p of list) bounds.extend(boundsFor(p));
  const short = detail && window.matchMedia("(max-width:760px)").matches;
  const top = detail && !short ? 177 : short ? 72 : 115;
  map.fitBounds(bounds, {
    paddingTopLeft: [Math.min(x * 0.12, 72), Math.min(top, y * 0.31)],
    paddingBottomRight: [
      Math.min(x * 0.16, 88),
      Math.min(short ? 42 : detail ? 132 : 180, y * 0.35),
    ],
    maxZoom: list.length === 1 ? (list[0].footprint ? 17.5 : 16) : 16,
    animate: false,
  });
}

function historyLabel(p: Place, de: boolean, year: number) {
  const box = document.createElement("div"),
    head = document.createElement("strong"),
    change = document.createElement("span");
  const event =
    p.history.find((h) => h.duringRule && h.year === year) ??
    p.history[eventIndex(p)];
  const when = event.duringRule ? event.year : date(p, de);
  if (p.firstNaming) {
    const replacement = p.history.at(-1)!;
    head.textContent = event.name + " (" + when + ")";
    change.textContent =
      "→ " + replacement.name + " (" + replacement.year + ")";
  } else {
    head.textContent = p.history[0].name;
    if (p.sharedName) head.textContent += " · " + types[p.kind][de ? 1 : 0];
    change.textContent = when + " · " + event.name;
  }
  box.append(head, " ", change);
  return box;
}

type Trace = {
  p: Place;
  anchor: L.LatLng;
  paint: (hot: boolean) => void;
  refresh: () => void;
};
function drawAtlas(
  map: L.Map,
  list: Place[],
  selected: Place | undefined,
  de: boolean,
  year: number,
  focus: Landmark | undefined,
  select: (p: Place) => void,
) {
  const traces = new Map<string, Trace>();
  const layers = L.layerGroup().addTo(map),
    labels = L.layerGroup().addTo(map);
  const tip = L.tooltip({
    className: "place-tip history-tip",
    direction: "top",
    offset: [0, -9],
  });
  let hovered = "",
    fromList = "",
    active = "";
  const show = (id: string, at?: L.LatLng) => {
    const target = traces.get(id);
    if (active !== id) {
      traces.get(active)?.paint(false);
      active = id;
      target?.paint(true);
      tip.remove();
    }
    if (!target) return;
    // Anchor the selection above the northern edge so the label does not
    // obscure a vertical street. Compact views already show a details panel.
    const fixed = !at && selected === target.p;
    const pos =
      at ??
      (fixed
        ? L.latLng(boundsFor(target.p).getNorth(), target.anchor.lng)
        : target.anchor);
    const pt = map.latLngToContainerPoint(pos);
    const { x, y } = map.getSize();
    if (
      pt.x < 0 ||
      pt.y < 0 ||
      pt.x > x ||
      pt.y > y ||
      (fixed && (pt.y < 145 || y < 415))
    ) {
      tip.remove();
      return;
    }
    const side = pt.y < 112 ? "bottom" : "top";
    if (!tip.isOpen() || tip.options.direction !== side) {
      tip.options.direction = side;
      tip.options.offset = L.point(0, side === "bottom" ? 10 : -10);
      tip.setContent(historyLabel(target.p, de, year));
      tip.setLatLng(pos).addTo(map);
    }
    const half = (tip.getElement()?.offsetWidth ?? 0) / 2 + 6;
    pt.x = Math.max(half, Math.min(x - half, pt.x));
    tip.setLatLng(map.containerPointToLatLng(pt));
  };
  const reset = () => show(fromList || (!focus && selected?.id) || "");
  // Draw borders beneath the network so adjacent sections read as one route.
  const sorted = [...list].sort(
    (a, b) => Number(a === selected) - Number(b === selected),
  );
  const entries = sorted.map((p) => {
    const point = !p.footprint;
    const area = p.footprint?.geometry.type.endsWith("Polygon");
    const anchor = boundsFor(p).getCenter();
    const make = (): L.Path =>
      point
        ? L.circleMarker(anchor)
        : (L.GeoJSON.geometryToLayer(p.footprint!) as L.Polyline);
    const casing = make(),
      ink = make(),
      hit = make();
    for (const layer of [ink, casing]) layer.options.interactive = false;
    casing.setStyle({ color: "#fffdf4", fill: false }).addTo(layers);
    return { p, anchor, area, casing, ink, hit };
  });
  for (const { p, ink } of entries)
    ink.setStyle({ color: "var(--" + category(p) + ")" }).addTo(layers);
  for (const { p, anchor, area, casing, ink, hit } of entries) {
    const chosen = p === selected;
    const color = "var(--" + category(p) + ")";
    const dot = p.footprint
      ? L.circleMarker(anchor, {
          interactive: false,
          stroke: true,
          color: "#fffdf4",
          weight: 1.75,
          fillColor: color,
          fill: true,
        })
      : null;
    const paint = (hot: boolean) => {
      const z = map.getZoom(),
        strong = hot || chosen;
      const weight =
        (area
          ? z < 14
            ? 2.6
            : 3.4
          : Math.max(4, Math.min(10, 4.4 + (z - 12) * 0.78))) +
        (strong ? 2.6 : 0);
      const opacity = selected && !strong ? 0.32 : 1;
      const pen = area ? weight : weight + 0.5;
      const a = boundsFor(p);
      const size = map
        .latLngToLayerPoint(a.getNorthEast())
        .distanceTo(map.latLngToLayerPoint(a.getSouthWest()));
      if (dot) {
        if (size < (area ? 11 : 8)) {
          dot
            .setRadius(strong ? 6 : 4.7)
            .setStyle({ opacity, fillOpacity: opacity });
          if (!layers.hasLayer(dot)) layers.addLayer(dot);
        } else layers.removeLayer(dot);
      } else {
        (ink as L.CircleMarker).setRadius(strong ? 7 : 5);
        (casing as L.CircleMarker).setRadius(strong ? 7 : 5);
        (hit as L.CircleMarker).setRadius(13);
      }
      casing.setStyle({
        weight: pen + (strong ? 5 : 3),
        opacity: opacity * 0.96,
      });
      ink.setStyle({
        weight: dot ? pen : 3.3,
        opacity,
        fill: !!area || !dot,
        fillOpacity: !dot ? 1 : (strong ? 0.52 : 0.36) * opacity,
        fillColor: dot ? color : "#fffdf4",
      });
      hit.setStyle({
        weight: Math.max(
          pen + 9,
          window.matchMedia("(pointer:coarse)").matches ? 23 : 17,
        ),
        opacity: 0,
        fill: !!area || !dot,
        fillOpacity: 0,
      });
      if (strong) {
        casing.bringToFront();
        ink.bringToFront();
        dot?.bringToFront();
      }
    };
    hit.options.bubblingMouseEvents = false;
    hit.options.className = chosen ? "trace-target selected" : "trace-target";
    hit.addTo(layers);
    const el = hit.getElement()!;
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", markerName(p, de));
    el.setAttribute("aria-description", mapKey[category(p)][de ? 1 : 0]);
    el.setAttribute("aria-pressed", String(chosen));
    const enter = (e: L.LeafletMouseEvent) => {
      hovered = p.id;
      show(p.id, e.latlng);
    };
    const leave = () => {
      hovered = "";
      reset();
    };
    hit
      .on("mouseover", enter)
      .on("mousemove", enter)
      .on("mouseout", leave)
      .on("click", () => select(p));
    el.addEventListener("focus", () => show(p.id, anchor));
    el.addEventListener("blur", leave);
    el.addEventListener("keydown", (ev) => {
      const key = (ev as KeyboardEvent).key;
      if (key === "Enter" || key === " ") {
        ev.preventDefault();
        ev.stopPropagation();
        select(p);
      }
    });
    const refresh = () => {
      const visible = map.getBounds().intersects(boundsFor(p));
      el.setAttribute("tabindex", visible ? "0" : "-1");
      if (visible) paint(active === p.id);
    };
    traces.set(p.id, { p, anchor, paint, refresh });
    paint(false);
  }
  // Use the pre-change name on the overview. Reserve space around nearby
  // places and map controls before placing each label.
  const positionLabels = () => {
    labels.clearLayers();
    if (selected) return;
    const { x, y } = map.getSize();
    const occupied: L.Bounds[] = [];
    const visible = [...traces.values()]
      .map((t) => ({ ...t, pt: map.latLngToContainerPoint(t.anchor) }))
      .filter(({ pt }) => pt.x > 0 && pt.y > 0 && pt.x < x && pt.y < y);
    const measuring = document.createElement("canvas").getContext("2d")!;
    measuring.font = 'bold 14px "Source Sans 3 Variable", sans-serif';
    for (const { p, pt, anchor } of visible) {
      if (occupied.length >= Math.max(3, Math.floor((x * y) / 52000))) break;
      const text = p.history[0].name;
      if (text.length > 30 || pt.y < 100 || pt.y > y - 178) continue;
      const width = Math.ceil(measuring.measureText(text).width) + 10;
      for (const dx of [11, -width - 11]) {
        const left = pt.x + dx;
        const box = L.bounds([left, pt.y - 13], [left + width, pt.y + 13]);
        if (
          left < 5 ||
          left + width > x - (pt.y < 190 ? 78 : 7) ||
          occupied.some((b) => b.intersects(box)) ||
          visible.some((v) => v.p !== p && box.contains(v.pt))
        )
          continue;
        const label = document.createElement("span");
        label.textContent = text;
        L.marker(anchor, {
          interactive: false,
          keyboard: false,
          icon: L.divIcon({
            className: "atlas-label " + category(p),
            html: label,
            iconSize: [width, 20],
            iconAnchor: [-dx, 10],
          }),
        }).addTo(labels);
        occupied.push(
          L.bounds([left - 38, pt.y - 40], [left + width + 38, pt.y + 40]),
        );
        break;
      }
    }
  };
  const redraw = () => {
    hovered = "";
    for (const t of traces.values()) t.refresh();
    positionLabels();
    reset();
  };
  const hide = () => {
    tip.remove();
    labels.clearLayers();
  };
  map.on("movestart", hide).on("moveend", redraw);
  redraw();
  return {
    highlight: (id: string) => {
      fromList = selected ? "" : id;
      if (!hovered) reset();
    },
    remove: () => {
      map.off("movestart", hide).off("moveend", redraw);
      labels.remove();
      tip.remove();
      layers.remove();
    },
  };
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
  activeKey: MapKey | "";
  onKey: (key: MapKey | "") => void;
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
  activeKey,
  onKey,
}: Props) {
  const div = useRef<HTMLDivElement>(null);
  const instance = useRef<L.Map | null>(null);
  const overlay = useRef<ReturnType<typeof drawAtlas> | null>(null);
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
      const fitPlace = () => fit(map, [selected], true);
      fitPlace();
      map.on("resize", fitPlace);
      return () => {
        map.off("resize", fitPlace);
      };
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
    const layer = drawAtlas(
      instance.current!,
      places,
      selected,
      de,
      year,
      focus,
      (p) => select.current(p),
    );
    overlay.current = layer;
    return () => {
      layer.remove();
      overlay.current = null;
    };
  }, [places, selected, de, year, focus]);
  useEffect(() => {
    overlay.current?.highlight(highlight);
  }, [highlight, places, selected, de, year, focus]);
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
      {!selected && (
        <div
          className="map-key floating"
          role="group"
          aria-label={
            de ? "Frühere Namen nach 1945" : "Earlier names after 1945"
          }
        >
          {(Object.keys(mapKey) as MapKey[]).map((id) => (
            <button
              key={id}
              aria-pressed={id === activeKey}
              onClick={() => onKey(id === activeKey ? "" : id)}
            >
              <span className={"swatch " + id} />
              {mapKey[id][de ? 1 : 0]}
            </button>
          ))}
        </div>
      )}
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
                ? "Luftbild 1938 mit Lücken · heutige Umrisse"
                : "1938 aerial with gaps · present-day outlines"
              : de
                ? "Luftbild Herbst 1938 · heutige Umrisse"
                : "Autumn 1938 aerial · present-day outlines"
            : de
              ? "Kartenausschnitt nicht verfügbar"
              : "Some map tiles are unavailable"}
        </div>
      )}
      <div className="credit">
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
        >
          © OpenStreetMap contributors
        </a>{" "}
        ·{" "}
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
