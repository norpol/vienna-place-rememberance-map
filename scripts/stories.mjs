import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import assert from "node:assert/strict";
import hinterhainbach from "../stories/hinterhainbach.mjs";

import kataster from "../stories/kataster.mjs";
const stories = { hinterhainbach };
const companions = { hinterhainbach: { "hinterhainbach-kataster": kataster } };
const site = "https://norpol.github.io/vienna-place-rememberance-map/";
const repo = "https://github.com/norpol/vienna-place-rememberance-map";
const read = (file) => JSON.parse(readFileSync(file, "utf8"));
const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
const url = (slug, lang) =>
  site + "geschichten/" + slug + "/" + (lang === "de" ? "" : "en/");

// Project the same WGS84 contour as the atlas onto a fixed Web Mercator tile mosaic.
function projection(map) {
  const { z, left, top, view } = map;
  const size = 256 * 2 ** z;
  return ([lon, lat]) => {
    const x = ((lon + 180) / 360) * size - 256 * left;
    const y =
      ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * size -
      256 * top;
    assert(
      x > view[0] &&
        x < view[0] + view[2] &&
        y > view[1] &&
        y < view[1] + view[3],
      "Clipped story outline",
    );
    return x.toFixed(2) + "," + y.toFixed(2);
  };
}
function mapSvg(feature, map, folder) {
  const { view, caption } = map;
  const project = projection(map);
  const { type, coordinates } = feature.geometry;
  const area = type.includes("Polygon");
  const line = type.includes("LineString");
  const paths =
    type === "MultiPolygon"
      ? coordinates.flat()
      : type === "Polygon" || type === "MultiLineString"
        ? coordinates
        : type === "LineString"
          ? [coordinates]
          : [];
  assert(area || line || type === "Point", "Unsupported article geometry");
  const path = paths
    .map((points) => "M" + points.map(project).join("L") + (area ? "Z" : ""))
    .join(" ");
  const shape =
    type === "Point"
      ? 'circle cx="' +
        project(coordinates).split(",")[0] +
        '" cy="' +
        project(coordinates).split(",")[1] +
        '" r="7"'
      : 'path d="' + path + '"';
  return `<svg class="local-map" viewBox="${view.join(" ")}" role="img" aria-labelledby="map-title">
 <title id="map-title">${escape(caption)}</title>
 <image href="${folder}heute.webp" width="1024" height="1024"/>
 <image class="air" href="${folder}1938.webp" width="1024" height="1024"/>
 <${shape} id="perimeter" fill="${line ? "none" : "#c44329"}" fill-rule="evenodd" fill-opacity="0.10" stroke="#fffaf4" stroke-width="6" stroke-linejoin="round"/>
 <${shape} fill="none" stroke="#b53a21" stroke-width="3.1" stroke-linejoin="round"/>
 </svg>`;
}
function page(place, feature, story, lang, slug) {
  const {
    id,
    story: { slug: parent },
  } = place.properties;
  const de = lang === "de",
    alt = de ? "en" : "de";
  const t = (a, b) => (de ? a : b);
  const base = de ? "../../" : "../../../",
    folder = base + "quellen/" + parent + "/";
  const home = base + (de ? "?lang=de" : "");
  const atlas = home + (de ? "&amp;" : "?") + "place=" + id;
  const brand = t("Wien umbenannt", "Vienna Renamed");
  const archive = repo + "/tree/main/archiv/" + parent;
  const {
    headline,
    subtitle,
    description,
    sections,
    sourceGroups,
    updated,
    published = updated,
    map,
  } = story({ t, folder, archive, project: projection });
  const canonical = url(slug, lang);
  const title = escape(headline + " · " + brand);
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline,
    description,
    inLanguage: lang,
    datePublished: published,
    dateModified: updated,
    mainEntityOfPage: canonical,
    author: { "@type": "Organization", name: brand, url: site },
    image: site + "quellen/" + slug + "/1938.webp",
    contentLocation: {
      "@type": "Place",
      name: place.properties.history.at(-1).name,
      geo: {
        "@type": "GeoCoordinates",
        latitude: place.geometry.coordinates[1],
        longitude: place.geometry.coordinates[0],
      },
    },
    citation: sourceGroups.flatMap((g) => g.entries.map((a) => a[1])),
  };
  const html = `<!doctype html>
<html lang="${lang}"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><meta name="description" content="${escape(description)}">
<link rel="canonical" href="${canonical}">
${["de", "en", "x-default"].map((l) => `<link rel="alternate" hreflang="${l}" href="${url(slug, l === "en" ? "en" : "de")}">`).join("\n")}
<meta property="og:type" content="article"><meta property="og:title" content="${title}">
<meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${canonical}">
<meta property="og:image" content="${schema.image}"><meta property="og:locale" content="${de ? "de_AT" : "en_GB"}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/mark.svg" type="image/svg+xml">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll("<", "\\u003c")}</script>
<link rel="stylesheet" href="/src/story.css">${slug === parent ? "" : '<link rel="stylesheet" href="/src/kataster.css">'}
</head><body>
<header><div class="mast"><a class="brand" href="${home}"><img width="35" height="34" src="/mark.svg" alt="">${brand}</a>
<nav><a href="${atlas}">← ${t("Zur Karte", "Back to map")}</a><a href="${de ? "en/" : "../"}" hreflang="${alt}" lang="${alt}">${alt.toUpperCase()}</a></nav></div></header>
<main><article>
<div class="opening"><div class="kicker">${t("Ortsgeschichte", "Local history")}　 /　${escape(map.location)}</div>
<h1>${headline}</h1><p class="lead">${subtitle}</p>
<div class="byline"><time datetime="${updated}">${new Intl.DateTimeFormat(de ? "de-AT" : "en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(updated))}</time>
<a href="#hinweise">${t("KI-generierter Text", "AI-generated text")}</a>
<a href="#quellen">${t("Quellen und Belege", "Sources and records")} ↓</a></div>
</div>
<aside aria-label="${t("Kartenausschnitt", "Map detail")}">
<figure class="inset">
<fieldset><legend>${t("Karte vergleichen", "Compare maps")}</legend>
<input id="today" name="map" type="radio" checked><label for="today">${t("Heute", "Today")}</label>
<input id="then" name="map" type="radio"><label for="then">${t("Luftbild 1938", "1938 aerial")}</label>
${mapSvg(feature, map, folder)}
</fieldset>
<figcaption><span class="key"></span>${escape(map.caption)}
<div class="credits"><a href="https://basemap.at/">basemap.at</a> · <a href="https://data.wien.gv.at/">Stadt Wien</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a><br>
${feature.properties.source === "osm" ? `<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap · ODbL</a> ${feature.properties.objects.map((o) => `<a href="https://www.openstreetmap.org/${o[0] === "r" ? "relation" : "way"}/${o.slice(1)}">${o}</a>`).join(" ")}` : ""}</div></figcaption>
<a class="atlas" href="${atlas}">${t("Im Atlas öffnen", "Open in atlas")} ↗</a></figure>
<nav class="contents" aria-label="${t("Inhalt", "Contents")}">${sections.map(({ id, short }) => `<a href="#${id}">${short}</a>`).join("")}</nav>
</aside>
<div class="text">
${sections.map(({ id, title, html }) => `<section id="${id}"><h2>${title}</h2>${html}</section>`).join("")}
<div class="notice" id="hinweise"><strong>${t("Hinweise willkommen", "Help improve this article")}</strong><p>${t("Dieser Text wurde mit KI erstellt und kann Fehler enthalten. Kennen Sie weitere Quellen oder möchten Sie etwas berichtigen?", "This article was generated with AI and may contain errors. Do you have a correction, a photograph or a source?")} <a href="${repo}/issues">${t("Hinweis auf GitHub geben", "Contribute on GitHub")} ↗</a></p></div>
<section id="quellen"><h2>${t("Quellen und Belege", "Sources and records")}</h2>
<p>${t("Die Links führen zu den Sammlungen. Kopien, Signaturen und Prüfsummen finden Sie im", "Links lead to the collections. Copies, identifiers and checksums are in the")} <a href="${slug === parent ? archive : archive.replace("/tree/", "/blob/") + "/kataster.md"}">${t("Quellenarchiv auf GitHub", "GitHub source archive")}</a>.</p>
${sourceGroups.map(({ id, title, entries }) => `<section class="source" id="${id}"><h3>${title}</h3><ul>${entries.map(([label, link]) => `<li><a href="${escape(link)}">${label} ↗</a></li>`).join("")}</ul></section>`).join("")}
</section></div></article>
<footer><a href="${atlas}">← ${t("Zur Karte", "Back to map")}</a><a href="${repo}/issues">${t("Hinweise und Korrekturen", "Feedback and corrections")} ↗</a></footer>
</main></body></html>`;
  for (const [, anchor] of html.matchAll(/href="#([^"]+)"/g))
    assert(html.includes('id="' + anchor + '"'), "Unknown anchor " + anchor);
  for (const [, name] of html.matchAll(
    /(?:src|href)="(?:\.\.\/)+quellen\/([^"]+)"/g,
  ))
    assert(existsSync("public/quellen/" + name), name);
  return html;
}
export function generateStories() {
  const places = read("public/places.geojson").features.filter(
    (f) => f.properties.story,
  );
  const outlines = read("public/footprints.geojson").features;
  const input = ["index.html"],
    urls = [site];
  for (const p of places) {
    const {
      id,
      story: { slug },
    } = p.properties;
    const feature = outlines.find((f) => f.properties.id === id) ?? p;
    assert(
      /^[a-z0-9-]+$/.test(slug) && stories[slug],
      "Missing story for " + id,
    );
    for (const [route, render] of Object.entries({
      [slug]: stories[slug],
      ...companions[slug],
    })) {
      for (const lang of ["de", "en"]) {
        const dir = "geschichten/" + route + "/" + (lang === "en" ? "en/" : "");
        const dest = dir + "index.html";
        assert(!input.includes(dest));
        mkdirSync(dir, { recursive: true });
        writeFileSync(dest, page(p, feature, render, lang, route));
        input.push(dest);
        urls.push(url(route, lang));
      }
    }
  }
  writeFileSync(
    "public/sitemap.xml",
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => "<url><loc>" + u + "</loc></url>").join("\n")}
</urlset>\n`,
  );
  return input.map((p) => resolve(p));
}
