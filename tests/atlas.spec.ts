import { test, expect } from "@playwright/test";
test.beforeEach(async ({ page }) => {
  page.on("pageerror", (err) => {
    throw err;
  });
  await page.goto("./", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".result-bar strong")).toHaveText(/\d+ places/);
});
test("name searches, linked timelines and language", async ({ page }) => {
  const q = page.locator(".search-field input");
  await q.fill("Meistersingerstrasse");
  await expect(page.locator(".result")).toHaveCount(1);
  await expect(page.locator(".result")).toContainText("Mahlerstraße");
  await q.fill("Dollfussplatz");
  await page.locator('[data-id="rooseveltplatz"]').click();
  await expect(page.locator(".detail ol")).toContainText(
    "Hermann-Göring-Platz",
  );
  await expect(page.locator(".detail ol")).toContainText("1946Rooseveltplatz");
  await page.getByText("DE", { exact: true }).click();
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator(".detail")).toContainText("Quellen");
  await expect(page.locator(".selected")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(q).toHaveValue("Dollfussplatz");
  await q.fill("ÖsterreichXXXX");
  await page.getByRole("button", { name: "Alle Orte anzeigen" }).click();
  await expect(page.locator(".result").first()).toContainText("Rathausplatz");
});
test("filters, year, outer municipality and attribution", async ({ page }) => {
  await page.locator(".filter").click();
  await expect(page.locator("dialog")).toHaveCount(0);
  await page.locator('select[name="district"]').selectOption("25");
  await page.locator('select[name="town"]').selectOption("Perchtoldsdorf");
  await page.locator('select[name="kind"]').selectOption("street");
  await page.locator(".filter").click();
  await expect(page.locator(".applied button")).toHaveCount(3);
  await expect(page.locator(".result")).toContainText("Elisabethstraße");
  await page.locator(".ticks button").nth(1).click();
  await expect(page.locator(".empty")).toBeVisible();
  await page.locator(".all-years").click();
  await page.locator(".result").click();
  await expect(page.locator(".notice")).toBeVisible();
  await page.locator(".back").click();
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(page.locator(".applied")).toHaveCount(0);
  await page.getByTitle("Sources", { exact: true }).click();
  await expect(page.locator("a[download]").first()).toHaveAttribute(
    "href",
    "./places.geojson",
  );
  await expect(
    page.locator('a[download][href="./footprints.geojson"]'),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByTitle("Share map").click();
  await expect(page.locator("dialog input")).toHaveValue(page.url());
});
test("change basemap, select from map, play timeline and sort", async ({
  page,
}) => {
  await expect(
    page.locator(".modern img.leaflet-tile-loaded").first(),
  ).toBeVisible();
  await page.getByText("1938 aerial", { exact: true }).click();
  await expect(
    page.locator(".archive img.leaflet-tile-loaded").first(),
  ).toBeVisible();
  await page.getByText("Modern map", { exact: true }).click();
  await expect(page.locator(".cluster, .place-pin")).toHaveCount(0);
  const square = page.locator('.trace-target[aria-label="Rathausplatz"]');
  await square.hover();
  await expect(page.locator(".history-tip")).toContainText(
    "Adolf-Hitler-Platz",
  );
  await square.click();
  await expect(page.locator(".outline-info")).toContainText(
    "Present-day site outline",
  );
  await expect(page.locator(".trace-target.selected")).toBeInViewport({
    ratio: 1,
  });
  await expect(page.locator(".detail")).toBeVisible();
  await page.locator(".back").click();
  await page.locator(".play").click();
  await expect(page.locator(".ticks [aria-pressed=true]")).toHaveText("1938");
  await page.locator(".play").click();
  await page.locator(".all-years").click();
  await page.locator(".sort select").selectOption("az");
  await expect(page.locator(".result").first()).toContainText("Ahornergasse");
});
test("mobile map and list navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator(".mobile-count").click();
  await expect(page.locator(".results")).toBeVisible();
  await page.locator(".search-field input").fill("Maurer Hauptplatz");
  await page.locator(".result").first().click();
  await expect(page.locator(".detail")).toContainText("before incorporation");
  await expect(page.locator(".map-region")).toBeVisible();
  await page.locator(".back").click();
  await page.locator(".search-field input").click();
  await page.locator(".show-map").click();
  await expect(page.locator(".mobile-count")).toHaveText("1 place");
  await page.getByTitle("About the atlas").click();
  await expect(page.locator("dialog")).toBeVisible();
});
test("earlier names, dedications and credited portraits", async ({ page }) => {
  const q = page.locator(".search-field input");
  await q.fill("Maximilianstrasse");
  const mahler = page.locator('[data-id="mahlerstrasse"]');
  await expect(mahler).toContainText("Maximilianstraße");
  await q.fill("Gustav Mahler");
  await expect(mahler).toContainText("Gustav Mahler");
  await mahler.click();
  const names = page.locator(".detail ol li");
  await expect(names).toHaveText([
    "1861Maximilianstraße",
    "1919Mahlerstraße",
    "1938Meistersingerstraße",
    "1946Mahlerstraße",
  ]);
  await expect(names.first().locator("a")).toHaveAttribute(
    "href",
    /Maximilianstra%C3%9Fe_\(1\)$/,
  );
  const bio = page.getByRole("region", { name: "Gustav Mahler" });
  const portrait = bio.getByRole("img", { name: "Portrait of Gustav Mahler" });
  await portrait.scrollIntoViewIfNeeded();
  await portrait.evaluate((image: HTMLImageElement) => image.decode());
  await expect(bio.locator(".portrait-credit")).toContainText("Public domain");
  await page.getByText("DE", { exact: true }).click();
  await expect(bio).toContainText("Wiener Hofoper");
  await expect(bio.locator(".portrait-credit")).toContainText("Gemeinfrei");
  await page.locator(".back").click();
  await q.fill("Bertha von Suttner");
  await page.locator('[data-id="rilkeplatz"]').click();
  await expect(
    page.locator('.profile a[href*="nobelprize.org"]'),
  ).toHaveAttribute("href", /1905\/suttner/);
});

test("postwar names have distinct biographies and sources on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.locator(".mobile-count").click();
  await page.locator(".search-field input").fill("Josef Palme");
  await page.locator('[data-id="josef-palme-platz"]').click();
  await expect(page.locator(".detail ol li")).toHaveText([
    "BeforeHauptplatz",
    "1938Adolf-Hitler-Platz",
    "1945Karl-Seitz-Platz",
    "1966Josef-Palme-Platz",
  ]);
  const palme = page.getByRole("region", { name: "Josef Palme", exact: true });
  await page.getByRole("button", { name: "About Josef Palme" }).click();
  await expect(palme).toBeFocused();
  await expect(palme).toContainText("22 October 1935");
  await expect(palme.locator(".portrait-link")).toHaveAttribute(
    "href",
    "https://www.parlament.gv.at/person/1149",
  );
  await expect(palme.locator('a[href*="matricula-online"]')).toHaveCount(1);
  await expect(
    page.getByRole("region", { name: "Karl Seitz", exact: true }),
  ).toContainText("Karl-Seitz-Platz");
  await page.getByText("DE", { exact: true }).click();
  await expect(palme).toContainText("Bürgermeister");
  expect(
    await page
      .locator(".detail")
      .evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBe(0);
});

test("settlement records, former sites and research leads", async ({
  page,
}) => {
  const q = page.locator(".search-field input");
  await q.fill("Perlmuttersiedlung");
  await page.locator(".ticks button").filter({ hasText: "1944" }).click();
  await expect(page.locator(".result")).toHaveCount(1);
  await page.locator(".result").click();
  await expect(page.locator(".detail .eyebrow")).toHaveText("Settlement");
  const tip = page.locator(".place-tip");
  await expect(tip).toBeInViewport({ ratio: 1 });
  const box = await tip.boundingBox();
  expect(box!.width).toBeGreaterThan(150);
  expect(box!.height).toBeLessThan(80);
  await expect(page.locator(".outline-info")).toContainText(
    "Present-day site outline",
  );
  await expect(page.locator(".detail")).toContainText("14 January 1944");
  await expect(page.locator(".detail ol a")).toHaveCount(2);
  await page.locator(".back").click();
  await page.locator(".all-years").click();
  await q.fill("Friedplatz");
  await page.locator('[data-id="friedplatz"]').click();
  await expect(page.locator(".detail")).toContainText("Former site");
  await expect(page.locator(".detail h2")).toHaveText("Friedplatz");
  await page.locator(".back").click();
  await q.fill("Herbert-Norkus-Platz");
  await page
    .getByRole("button", { name: "Research in outer districts" })
    .click();
  await expect(page.locator("dialog")).toContainText("Marktplatz");
  await expect(page.locator('dialog a[href$="/1492527"]')).toHaveCount(1);
});
test("uncertain and multiple change dates", async ({ page }) => {
  const q = page.locator(".search-field input");
  await q.fill("Horst-Wessel-Heim");
  await expect(page.locator(".result")).toContainText("Undated");
  const year = (year: string) =>
    page.locator(".ticks button").filter({ hasText: year }).click();
  await year("1938");
  await expect(page.locator(".result")).toHaveCount(0);
  await q.fill("Kaiserin-Elisabeth-Spital");
  await expect(page.locator(".result")).toHaveCount(1);
  await year("1941");
  await expect(page.locator(".result")).toHaveCount(1);
  await q.fill("Bundesgerichtshof");
  await expect(page.locator(".changed")).toContainText("Wiener Außensenate");
  await year("1940");
  await expect(page.locator(".changed")).toHaveText("Verwaltungsgerichtshof");
});

test("bridge and station have distinct results and readable map labels", async ({
  page,
}) => {
  await page.locator(".search-field input").fill("Friedensbruecke");
  await expect(page.locator(".result-kind")).toHaveText(["Bridge", "Station"]);
  await page.locator('[data-id="friedensbruecke"]').click();
  const tip = page.locator(".place-tip:visible");
  await expect(tip).toHaveText(
    "Friedensbrücke · Bridge 1941 · Brigittenauer Brücke",
  );
  await expect(page.locator(".detail ol")).toContainText("1946Friedensbrücke");
  const station = page.getByRole("button", {
    name: "Friedensbrücke · Station",
    exact: true,
  });
  await station.hover();
  await expect(tip).toHaveText(
    "Friedensbrücke · Station 1941 · Brigittenauer Brücke",
  );
  await station.click();
  await expect(page.locator(".detail ol")).toContainText("1945Friedensbrücke");
  await page.mouse.move(1, 1);
  await page.getByText("DE", { exact: true }).click();
  await expect(page.locator(".selected")).toHaveAttribute(
    "aria-label",
    "Friedensbrücke · Station",
  );
  await page.locator(".back").click();
  await expect(page.locator(".result-kind")).toHaveText(["Brücke", "Station"]);
});

test("restoration compares exact prior names and keeps later renamings separate", async ({
  page,
}) => {
  const outcome = (name: string) =>
    page.locator(".outcomes").getByRole("button", { name, exact: true });
  const result = (id: string) => page.locator('[data-id="' + id + '"]');
  await outcome("Not restored").click();
  await expect(page).toHaveURL(/restoration=not-restored/);
  await expect(result("rooseveltplatz")).toHaveCount(1);
  await expect(result("rilkeplatz")).toHaveCount(0);
  await expect(result("friedplatz")).toHaveCount(1);
  await page.getByLabel("No later name change recorded").check();
  await expect(result("philharmonikerstrasse")).toHaveCount(1);
  await expect(result("rooseveltplatz")).toHaveCount(0);
  await expect(result("friedplatz")).toHaveCount(0);
  await expect(result("verwaltungsgerichtshof")).toHaveCount(0);
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator(".refine input")).toBeChecked();
  await outcome("Restored").click();
  await expect(result("mahlerstrasse")).toHaveCount(1);
  await expect(result("rilkeplatz")).toHaveCount(1);
  await page.getByLabel("Renamed again").check();
  await expect(result("mahlerstrasse")).toHaveCount(0);
  await expect(result("rilkeplatz")).toHaveCount(1);
  await result("rilkeplatz").click();
  await expect(page.locator(".detail ol")).toContainText("1945Suttnerplatz");
  await page.locator(".back").click();
  await expect(page.locator(".refine input")).toBeChecked();
  await expect(page).toHaveURL(/restoration=changed-again/);
});

test("mobile inline filters update map and list and persist in links", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page
    .locator(".outcomes")
    .getByRole("button", { name: "Not restored" })
    .click();
  await page.locator(".filter").click();
  await page.locator('select[name="year"]').selectOption("1938");
  await page.locator('select[name="site"]').selectOption("former");
  await page.locator('select[name="profile"]').selectOption("portrait");
  await expect(page.locator(".mobile-count")).toHaveText("1 place");
  await expect(page.locator("dialog")).toHaveCount(0);
  const marker = page.locator(".trace-target");
  await expect(marker).toBeInViewport({ ratio: 1 });
  const markerAboveTimeline = async () => {
    const pin = await marker.boundingBox();
    const timeline = await page.locator(".timeline").boundingBox();
    return !!pin && !!timeline && pin.y + pin.height < timeline.y;
  };
  await expect.poll(markerAboveTimeline).toBe(true);
  await page.locator(".filter").click();
  await expect.poll(markerAboveTimeline).toBe(true);
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator(".mobile-count")).toHaveText("1 place");
  await page.locator(".mobile-count").click();
  await expect(page.locator(".result")).toContainText("Friedplatz");
  await page
    .locator(".applied button")
    .filter({ hasText: "With portrait" })
    .click();
  await expect(page.locator(".result")).toHaveCount(3);
  await page.getByText("DE", { exact: true }).click();
  await expect(page.locator(".outcomes [aria-pressed=true]")).toHaveText(
    "Nicht rückbenannt",
  );
  await page.locator(".reset-filters").click();
  await expect(page.locator(".result").first()).toContainText("Rathausplatz");
  await expect(page).toHaveURL(/\?lang=de$/);
  await page.locator(".search-field input").fill("Reichshochschule");
  await page.locator('[data-id="angewandte"]').click();
  await expect(page.locator(".trace-target.selected")).toBeInViewport({
    ratio: 1,
  });
  await expect(page.locator(".detail .outline-info")).toContainText(
    "Heutiger Umriss",
  );
  await expect(page.locator(".place-tip")).toHaveCount(0);
  await expect(
    page.locator(".detail").evaluate((el) => el.scrollWidth - el.clientWidth),
  ).resolves.toBe(0);
  await page.locator(".back").click();
  await page.locator(".show-map").click();
  await page.locator(".outcomes button").last().click();
  await page.getByTitle("Filter löschen").click();
  await expect(page.locator(".mobile-count")).toHaveText("1 Ort");
  await expect(page).toHaveURL(/q=Reichshochschule/);
  await expect(page).not.toHaveURL(/restoration=/);
});

test("retained names distinguish current usage, the 1938 list and postwar interpretations", async ({
  page,
}) => {
  await page
    .locator(".outcomes")
    .getByRole("button", { name: "Not restored" })
    .click();
  await page.getByLabel("No later name change recorded").check();
  await expect(page.locator(".result")).toHaveCount(36);
  const status = page.locator(".outcome-note");
  await expect(status.filter({ hasText: "Still in use today" })).toHaveCount(
    36,
  );
  await expect(
    status.filter({ hasText: "Current wording unverified" }),
  ).toHaveCount(0);
  const guide = page.locator(".results .postwar-guide");
  await guide.locator("summary").click();
  await expect(guide).toContainText("absolutely necessary");
  await expect(guide.locator('a[href$="/3182898"]')).toBeVisible();
  await page.locator('[data-id="jurekgasse"]').click();
  const after = page.locator(".postwar");
  await expect(after.locator("h3")).toHaveText("After 1945");
  await expect(after.locator('a.ref[href*="bm15blog"]')).toBeVisible();
  await expect(page.locator('.detail a[href$="/3313752"]')).toBeVisible();
  await expect(page.locator(".profile h4")).toHaveText([
    "Henriette von Arnstein",
    "Wilhelm August Jurek",
  ]);
  await page.getByText("DE", { exact: true }).click();
  await expect(after.locator("h3")).toHaveText("Nach 1945");
  await expect(after.locator("p").first()).toContainText("Bezirksmuseum");
  await after.locator("summary").click();
  await expect(after).toContainText("Rückbenennungen");
});

test("mobile search links biographical evidence to the postwar review", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.locator(".search-field input").fill("Julius von Schlosser");
  await page.locator('[data-id="schlossergasse"]').click();
  await expect(page.locator('.postwar a[href$="#page=306"]')).toBeVisible();
  await expect(page.locator(".postwar p").first()).toContainText(
    "did not establish membership",
  );
  await page.locator(".detail .postwar-guide summary").click();
  await expect(page.locator(".detail .postwar-guide a").first()).toBeVisible();
  expect(
    await page
      .locator(".detail")
      .evaluate((e) => e.scrollWidth - e.clientWidth),
  ).toBeLessThanOrEqual(1);
});

test("Jewish heritage has independent evidence and intersects the campaign list", async ({
  page,
}) => {
  const campaign = page.locator('select[name="campaign"]');
  const results = page.locator(".result");
  const heritage = page.locator(".heritage-toggle");
  await campaign.selectOption("antisemitic-1938");
  await expect(results).toHaveCount(84);
  await page
    .locator(".outcomes")
    .getByRole("button", { name: "Not restored" })
    .click();
  await page.locator(".refine input").check();
  await expect(results).toHaveCount(8);
  await page.locator(".outcomes button").first().click();
  await heritage.click();
  await expect(results).toHaveCount(49);
  await expect(page.locator(".badges .jewish")).toHaveCount(49);
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(campaign).toHaveValue("antisemitic-1938");
  await expect(heritage).toHaveAttribute("aria-pressed", "true");
  await campaign.selectOption("");
  await expect(results).toHaveCount(51);
  await page.locator('[data-id="buedingergasse"]').click();
  await expect(page.locator(".heritage-block .ref").first()).toBeVisible();
  await page.getByText("DE", { exact: true }).click();
  await expect(page.locator(".heritage-block h3")).toHaveText("Jüdisches Erbe");
});

test("first official dedications are dated separately and excluded from restoration groups", async ({
  page,
}) => {
  await page
    .locator(".outcomes")
    .getByRole("button", { name: "Not restored" })
    .click();
  await expect(page.locator(".result")).toHaveCount(62);
  await expect(page.locator('[data-id="danilovatzgasse"]')).toHaveCount(1);
  await expect(
    page.locator('[data-id="kuhngasse"], [data-id="pleischlgasse"]'),
  ).toHaveCount(0);
  await page.locator('select[name="campaign"]').selectOption("first-names");
  await expect(page.locator(".result")).toHaveCount(7);
  await expect(page.locator(".outcomes button").last()).toBeDisabled();
  await page.locator(".ticks button").filter({ hasText: "1940" }).click();
  await expect(page.locator(".result")).toHaveCount(3);
  await expect(page.locator('[data-id="pleischlgasse"]')).toContainText(
    "Julius-Eckel-Gasse",
  );
  const reinhardt = page.locator('[data-id="max-reinhardt-gasse"]');
  await expect(reinhardt).toContainText("Max-Reinhardt-Gasse · 1949");
  await expect(page.locator('[data-id="moerthgasse"]')).toContainText(
    "Mörthgasse · 1949",
  );
  await reinhardt.click();
  await expect(page.locator(".detail ol .rename")).toHaveText(
    "1940Josef-Reiter-Gasse",
  );
  await page.locator(".back").click();
  await page.locator(".ticks button").filter({ hasText: "1942" }).click();
  await page.locator(".result").click();
  await expect(page.locator(".detail ol li")).toHaveText([
    "1942Karl-Penka-Gasse",
    "1949Himmelmutterweg",
  ]);
  await expect(page.locator(".detail")).toContainText("racist theory");
});

test("first names link to the 1949 bulletin and show both dates on the map", async ({
  page,
}) => {
  const campaign = page.locator('select[name="campaign"]');
  const q = page.locator(".search-field input");
  for (const [term, year, first, replacement, sheet] of [
    ["Pöstiongasse", "1938", "Poestiongasse", "Kuhngasse", "3153432"],
    ["Julius Eckel", "1940", "Julius-Eckel-Gasse", "Pleischlgasse", "3153430"],
    ["Jihlava", "1939", "Iglauer Straße", "Werfelstraße", "3153432"],
    [
      "Camillo Andreas Horn",
      "1943",
      "Horngasse",
      "Käthe-Leichter-Gasse",
      "3153430",
    ],
    ["Johann Moerth", "1940", "Kroygasse", "Mörthgasse", "3153434"],
  ]) {
    await campaign.selectOption("first-names");
    await q.fill(term);
    await expect(page.locator(".result")).toContainText(replacement);
    await campaign.selectOption("february-1949");
    await page.locator(".result").click();
    await expect(page.locator(".detail ol li")).toHaveText([
      year + first,
      "1949" + replacement,
    ]);
    await expect(page.locator(".place-tip:visible")).toHaveText(
      `${first} (${year}) → ${replacement} (1949)`,
    );
    await expect(
      page.locator(`.campaign-links a[href$="/${sheet}"]`),
    ).toBeVisible();
    await page.locator(".back").click();
  }
  await q.fill("Kroygasse");
  await page.locator(".result").click();
  await page.getByText("DE", { exact: true }).click();
  await expect(page.locator(".detail")).toContainText("1901–1943");
  await expect(page.locator(".detail")).toContainText("1911");
});

test("the two Pleischlgasse histories stay separate and link across districts", async ({
  page,
}) => {
  await page.locator(".search-field input").fill("Pleischlgasse");
  await expect(page.locator(".result")).toHaveCount(2);
  await page.locator('[data-id="klabundgasse"]').click();
  await page.getByText("DE", { exact: true }).click();
  await expect(page.locator(".detail ol li")).toHaveText([
    "1933Klabundgasse",
    "1938Pleischlgasse",
    "1947Klabundgasse",
  ]);
  await page
    .getByRole("link", { name: /Siehe auch · Pleischlgasse · 11/ })
    .click();
  await expect(page.locator(".detail ol li")).toHaveText([
    "1940Julius-Eckel-Gasse",
    "1949Pleischlgasse",
  ]);
  await expect(page.locator(".detail")).toContainText(
    "Verband der Köche Österreichs",
  );
  await page
    .getByRole("link", { name: /Siehe auch · Klabundgasse · 19/ })
    .click();
  await expect(page.locator(".detail h2")).toHaveText("Klabundgasse");
});

test("an uncertain earlier name and alternate spellings retain the sourced timeline", async ({
  page,
}) => {
  const q = page.locator(".search-field input");
  await q.fill("Josef Danilowatz");
  await page.locator(".ticks button").filter({ hasText: "1942" }).click();
  await page.locator(".result").click();
  await expect(page.locator(".detail ol li")).toHaveText([
    "BeforeWintergasse",
    "1942Josef-Winter-Gasse",
    "1955Danilovatzgasse",
  ]);
  await expect(page.locator(".detail ol a")).toHaveCount(3);
  await expect(page.locator(".detail")).toContainText(
    "official remains unclear",
  );
  await page.locator(".back").click();
  await page.locator(".all-years").click();
  await q.fill("Herbert-Rüdiger-Platz");
  await page.locator(".result").click();
  await expect(page.locator(".detail ol .rename")).toHaveText(
    "1938Herbert-Rudiger-Platz",
  );
  await expect(page.locator(".aliases")).toContainText("Herbert-Rüdiger-Platz");
  await expect(page.locator('.detail a[href*="mai-1947"]')).toBeVisible();
});

test("unresolved names are searchable in both languages and excluded from map counts", async ({
  page,
}) => {
  const q = page.locator(".search-field input");
  const note = page.locator(".results .research-note");
  for (const [term, title, source] of [
    ["Inzersdorf Kirchenplatz", "Adolf-Hitler-Platz", "mai-1947"],
    ["Puschmanngasse", "Holzknechtgasse", "1492437"],
    ["Matthias-Claudius-Gasse", "Heinrich-Heine-Gasse", "1492526"],
    ["Lindenheimweg", "Igelsteig", "findbuch.at"],
    ["Adolf-Hitler-Kaserne", "Maria-Theresien-Kaserne", "denkmal-heer.at"],
  ]) {
    await q.fill(term);
    await expect(page.locator(".result")).toHaveCount(0);
    await expect(page.locator(".trace-target")).toHaveCount(0);
    await expect(note.locator("h3")).toContainText(title);
    await expect(note.locator("small")).toContainText("outside the count");
    await expect(note.locator(`a[href*="${source}"]`)).toBeVisible();
    await page.getByText("DE", { exact: true }).click();
    await expect(note.locator("small")).toContainText("nicht mitgezählt");
    await page.getByText("EN", { exact: true }).click();
  }
  await q.fill("");
  await page.locator('select[name="campaign"]').selectOption("wildlife");
  await expect(page.locator(".result")).toHaveCount(8);
});

test("memorials have separate map points, shareable URLs and source links", async ({
  page,
}) => {
  await page.locator('select[name="landmark"]').selectOption("any");
  await expect(page.locator(".result")).toHaveCount(18);
  await page.locator('select[name="landmark"]').selectOption("wlm");
  await expect(page.locator(".result")).toHaveCount(12);
  await page.locator('select[name="landmark"]').selectOption("memorial");
  await expect(page.locator(".result")).toHaveCount(12);
  await page.locator(".search-field input").fill("Marcusdenkmal");
  await page.locator(".result").click();
  await page.locator('[aria-controls="landmarks"]').click();
  await expect(page.locator("#landmarks")).toBeFocused();
  const card = page.locator(".landmark");
  await expect(card).toContainText("1 July 1948");
  await expect(card.locator('a[href$="/node/1775907400"]')).toBeVisible();
  await expect(card.locator('a[href*="wikipedia.org"]')).toContainText(
    "BDA 20389",
  );
  await card.locator("button").click();
  await expect(page.locator(".monument-tip")).toHaveText(
    "Marcusdenkmal · Resselpark",
  );
  await expect(page.locator(".monument-pin")).toBeInViewport();
  await expect(page).toHaveURL(/poi=Marcusdenkmal/);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator(".monument-tip")).toBeInViewport({ ratio: 1 });
  await page.getByText("DE", { exact: true }).click();
  await expect(card).toContainText("1. Juli 1948");
  await card.locator("button").click();
  await expect(page.locator(".monument-pin")).toHaveCount(0);
  await expect(page.locator(".trace-target.selected")).toHaveAttribute(
    "aria-label",
    "Marcusgasse",
  );
  await expect(page.locator(".trace-target.selected")).toBeInViewport({
    ratio: 1,
  });
  await expect(page).not.toHaveURL(/poi=/);
});

test("research leads stay outside the map and settlement sources are accessible", async ({
  page,
}) => {
  const q = page.locator(".search-field input");
  await q.fill("Schweizer Haus");
  await expect(page.locator(".result")).toHaveCount(0);
  await expect(page.locator(".research-note")).toContainText("Gerngross");
  await expect(page.locator('.research-note a[href*="shh.at"]')).toBeVisible();
  await q.fill("Regine Perlmutter");
  await page.locator(".result").click();
  await expect(page.locator(".detail")).toContainText("86 building plots");
  await expect(page.locator('.detail a[href*="anno.onb.ac.at"]')).toHaveCount(
    7,
  );
  await expect(page.locator(".heritage-block")).toContainText(
    "Leon and Charli",
  );
});

test("map legend filters the network and keyboard selection fits the entire street", async ({
  page,
}) => {
  const legend = page.locator(".map-key");
  const targets = page.locator(".trace-target");
  await expect(targets).toHaveCount(186);
  for (const [label, total] of [
    ["Restored", 117],
    ["Not restored", 62],
    ["First named", 7],
  ] as const) {
    const button = legend.getByRole("button", { name: label, exact: true });
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(targets).toHaveCount(total);
    await expect(page.locator(".result")).toHaveCount(total);
  }
  await legend.getByText("First named").click();
  await expect(targets).toHaveCount(186);
  await page.locator(".search-field input").fill("Berliner Straße");
  const road = page.locator(
    '.trace-target[aria-label="Heiligenstädter Straße"]',
  );
  await road.press("Enter");
  await expect(road).toHaveAttribute("aria-pressed", "true");
  await expect(road).toBeInViewport({ ratio: 1 });
  await expect(page.locator(".outline-info")).toContainText(
    "Section with approximate endpoints",
  );
  const trace = await road.boundingBox();
  expect(trace!.height).toBeGreaterThan(150);
  await page.getByText("1938 aerial", { exact: true }).click();
  await expect(road).toBeInViewport({ ratio: 1 });
});
