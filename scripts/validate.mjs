import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";

const data = JSON.parse(readFileSync("public/places.geojson", "utf8"));
assert.equal(data.type, "FeatureCollection");
const ids = new Set(),
  types = new Set(),
  coords = new Set();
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
    ["square", "street", "building", "bridge", "station", "park"].includes(
      p.kind,
    ),
    "unknown place type",
  );
  types.add(p.kind);
  check(
    p.history.length >= 2 && p.history[0].year === null,
    "missing earlier name",
  );
  const year = p.history[1].year;
  check(year >= 1938 && year <= 1945, "out-of-period change");
  check(
    !p.preIncorporation ||
      (year === 1938 && p.municipality !== "Wien" && !p.incorporationUnclear),
    "incorporation flag",
  );
  let prior = 0;
  for (const [i, h] of p.history.entries()) {
    check(
      h.name.trim() && p.history[i - 1]?.name !== h.name,
      "missing name or no change",
    );
    if (h.year !== null) {
      check(Number.isInteger(h.year) && h.year >= prior, "out-of-order dates");
      prior = h.year;
    }
  }
  check(p.note.en && p.note.de, "missing translation");
  check(
    p.sources.length &&
      p.sources.every((s) => s.title && new URL(s.url).protocol === "https:"),
    "missing citation",
  );
  if (p.photo)
    check(
      p.photo.credit &&
        p.photo.license &&
        p.photo.url &&
        existsSync("public/" + p.id + ".jpg"),
      "incomplete image credit",
    );
}
assert.equal(types.size, 6);
assert(
  ids.has("elisabethstrasse") &&
    ids.has("mahlerstrasse") &&
    ids.has("friedensbruecke-station"),
);
console.log(ids.size + " distinct locations validated.");
