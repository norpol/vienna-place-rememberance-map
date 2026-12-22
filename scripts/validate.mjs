import { readFileSync, readdirSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
import { campaigns, eventIndex, outcome } from "../src/atlas.ts";

const data = JSON.parse(readFileSync("public/places.geojson", "utf8"));
assert.equal(data.type, "FeatureCollection");
const ids = new Set(),
  types = new Set(),
  coords = new Set(),
  people = new Set(),
  portraits = new Set();
const isLink = (url) => new URL(url).protocol === "https:";
const cited = (sources) =>
  sources.length && sources.every((s) => s.title.trim() && isLink(s.url));
const bilingual = (text) => text.en.trim() && text.de.trim();
const inPeriod = (year) =>
  Number.isInteger(year) && year >= 1938 && year <= 1945;
for (const { type, geometry, properties: p } of data.features) {
  const check = (ok, message) => assert(ok, p.id + " — " + message);
  check(type === "Feature" && geometry.type === "Point", "expected a point");
  check(/^[a-z0-9-]+$/.test(p.id) && !ids.has(p.id), "invalid or duplicate ID");
  ids.add(p.id);
  const [x, y] = geometry.coordinates;
  check(x > 16.05 && x < 16.8 && y > 47.95 && y < 48.43, "outside the region");
  check(!coords.has(x + "," + y), "possible duplicate coordinates");
  coords.add(x + "," + y);
  check(
    p.districts.length &&
      p.districts.every((d) => Number.isInteger(d) && d >= 1 && d <= 26) &&
      p.municipality,
    "missing historical geography",
  );
  check(
    [
      "square",
      "street",
      "building",
      "bridge",
      "station",
      "park",
      "settlement",
      "viewpoint",
    ].includes(p.kind),
    "unknown place type",
  );
  types.add(p.kind);
  check(p.history.length >= 2, "missing earlier name");
  const year = p.history[eventIndex(p)].year;
  const groups = new Set();
  for (const { id, source } of p.campaigns ?? []) {
    check(
      Object.hasOwn(campaigns, id) && !groups.has(id),
      "invalid or repeated campaign",
    );
    check(
      p.sources.some((s) => s.url === source),
      "uncited campaign",
    );
    groups.add(id);
  }
  check(
    (p.firstNaming ?? false) === groups.has("first-names"),
    "inconsistent first naming",
  );
  if (p.firstNaming)
    check(
      !p.earlier && inPeriod(year) && p.history[1].year > 1945,
      "invalid first naming history",
    );
  if (p.heritage)
    check(
      bilingual(p.heritage) && cited(p.heritage.sources),
      "missing heritage evidence",
    );
  for (const l of p.landmarks ?? []) {
    const [lon, lat] = l.coordinates;
    const listed = l.sources.find((s) =>
      s.title.startsWith("Wiki Loves Monuments"),
    );
    if (listed || l.bda || l.kind === "building") {
      check(
        Number.isInteger(l.bda) &&
          listed?.title.endsWith("BDA " + l.bda) &&
          /^#Q[0-9]+$/.test(new URL(listed.url).hash),
        "invalid monument inventory reference",
      );
    }
    check(
      l.title.trim() &&
        ["memorial", "building"].includes(l.kind) &&
        bilingual(l) &&
        cited(l.sources),
      "invalid landmark",
    );
    check(
      lon > 16.05 && lon < 16.8 && lat > 47.95 && lat < 48.43,
      "invalid landmark coordinates",
    );
    check(
      l.sources.some(
        (s) => new URL(s.url).hostname === "www.openstreetmap.org",
      ),
      "missing map reference",
    );
  }
  check(
    p.yearUnknown ? year === null && !p.approximateYear : inPeriod(year),
    "out-of-period change",
  );
  if (p.alternateYear !== undefined)
    check(
      inPeriod(p.alternateYear) && year && year !== p.alternateYear,
      "invalid alternative year",
    );
  check(
    !p.preIncorporation ||
      (year === 1938 && p.municipality !== "Wien" && !p.incorporationUnclear),
    "incorporation flag",
  );
  check(bilingual(p.note), "missing translation");
  check(cited(p.sources), "missing citation");
  if (outcome(p) === "retained" || p.postwar) {
    check(p.postwar && bilingual(p.postwar), "missing postwar research");
    check(cited(p.postwar.sources), "missing source for postwar research");
  }
  const timeline = [...(p.earlier ?? []), ...p.history];
  let prior = 0;
  for (const [i, h] of timeline.entries()) {
    check(
      h.name.trim() && timeline[i - 1]?.name !== h.name,
      "missing name or no change",
    );
    check(
      p.sources.some((s) => s.url === h.source),
      "unlisted source for " + h.name,
    );
    if (h.year !== null) {
      check(Number.isInteger(h.year) && h.year >= prior, "out-of-order dates");
      prior = h.year;
    }
    if (h.duringRule)
      check(
        inPeriod(h.year) && p.history.indexOf(h) > 1,
        "invalid secondary renaming",
      );
  }
  for (const alias of p.aliases ?? [])
    check(
      alias.trim() && !timeline.some((h) => h.name === alias),
      "invalid alias",
    );
  for (const person of p.people ?? []) {
    check(
      person.name.trim() && bilingual(person.bio) && cited(person.sources),
      "incomplete biography",
    );
    check(
      timeline.some((h) => person.forName.split(" · ")[0] === h.name),
      "unlinked dedication",
    );
    const [birth, death] = person.years
      .replace(/^ca\. /, "")
      .split("–")
      .map(Number);
    check(
      /^(?:ca\. )?\d{4}–\d{4}$/.test(person.years) && birth < death,
      "invalid lifespan",
    );
    people.add(person.name);
    const pic = person.portrait;
    if (pic) {
      check(
        /^portraits\/[a-z0-9-]+\.(jpg|png|gif)$/.test(pic.file) &&
          existsSync("public/" + pic.file),
        "missing portrait",
      );
      check(
        pic.credit &&
          isLink(pic.url) &&
          pic.license &&
          (pic.license === "Public domain" || isLink(pic.licenseUrl)),
        "incomplete portrait credit",
      );
      portraits.add(pic.file);
    }
  }
  if (p.photo)
    check(
      p.photo.credit &&
        p.photo.license &&
        isLink(p.photo.url) &&
        existsSync("public/" + p.id + ".jpg"),
      "incomplete image credit",
    );
}
for (const { properties: p } of data.features) {
  const related = new Set();
  for (const id of p.relatedPlaces ?? []) {
    assert(
      id !== p.id && ids.has(id) && !related.has(id),
      p.id + " — invalid or duplicate related place: " + id,
    );
    related.add(id);
  }
}
assert.equal(types.size, 8);
assert(
  ids.has("elisabethstrasse") &&
    ids.has("mahlerstrasse") &&
    ids.has("friedensbruecke-station"),
);
for (const file of readdirSync("public/portraits"))
  assert(portraits.has("portraits/" + file), "Unused portrait: " + file);
console.log(
  ids.size +
    " distinct locations, " +
    people.size +
    " people and " +
    portraits.size +
    " portraits validated.",
);

const shapes = JSON.parse(readFileSync("public/footprints.geojson", "utf8"));
const drawn = new Set();
assert.equal(shapes.type, "FeatureCollection");
for (const {
  properties: { id, source },
  geometry: { type, coordinates },
} of shapes.features) {
  assert(ids.has(id) && !drawn.has(id), "Invalid shape reference " + id);
  assert(["street", "square", "osm"].includes(source));
  assert(
    ["LineString", "MultiLineString", "Polygon", "MultiPolygon"].includes(type),
  );
  const flat = coordinates.flat(Infinity);
  assert(flat.length >= 4 && flat.length % 2 === 0);
  for (let i = 0; i < flat.length; i += 2) {
    assert(
      flat[i] > 16.05 &&
        flat[i] < 16.8 &&
        flat[i + 1] > 47.95 &&
        flat[i + 1] < 48.43,
      id,
    );
  }
  drawn.add(id);
}
for (const { properties: p } of data.features)
  if (p.kind === "street") assert(drawn.has(p.id), "Missing street " + p.id);
console.log(
  drawn.size +
    " mapped features, " +
    (ids.size - drawn.size) +
    " approximate locations.",
);
