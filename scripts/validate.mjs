import { readFileSync, readdirSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
import { outcome } from "../src/atlas.ts";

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
  const year = p.history[1].year;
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
