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
  await expect(page.locator("a[download]")).toHaveAttribute(
    "href",
    "./places.geojson",
  );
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
  for (const selector of [".cluster", ".place-pin"]) {
    const marker = page.locator(selector).filter({ visible: true });
    const index = await marker.evaluateAll((nodes) =>
      nodes.findIndex((n) => {
        const r = n.getBoundingClientRect();
        return n.contains(
          document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2),
        );
      }),
    );
    expect(index).toBeGreaterThanOrEqual(0);
    await marker.nth(index).click();
    await page.waitForTimeout(600);
  }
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
  expect(box!.height).toBeLessThan(45);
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
  await expect(tip).toHaveText("Friedensbrücke · Bridge · 1941");
  await expect(page.locator(".detail ol")).toContainText("1946Friedensbrücke");
  const station = page.getByRole("button", {
    name: "Friedensbrücke · Station",
    exact: true,
  });
  await station.hover();
  await expect(tip).toHaveText("Friedensbrücke · Station · 1941");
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
    page.getByRole("button", { name, exact: true });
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
  await page.getByRole("button", { name: "Not restored" }).click();
  await page.locator(".filter").click();
  await page.locator('select[name="year"]').selectOption("1938");
  await page.locator('select[name="site"]').selectOption("former");
  await page.locator('select[name="profile"]').selectOption("portrait");
  await expect(page.locator(".mobile-count")).toHaveText("1 place");
  await expect(page.locator("dialog")).toHaveCount(0);
  const marker = page.locator(".place-pin");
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
  const tip = page.locator(".place-tip");
  await expect(tip).toBeInViewport({ ratio: 1 });
  const box = await tip.boundingBox();
  expect(box!.width).toBeLessThanOrEqual(310);
  expect(box!.height).toBeLessThan(90);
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
  await page.getByRole("button", { name: "Not restored" }).click();
  await page.getByLabel("No later name change recorded").check();
  await expect(page.locator(".result")).toHaveCount(36);
  const status = page.locator(".outcome-note");
  await expect(status.filter({ hasText: "Still in use today" })).toHaveCount(
    35,
  );
  await expect(
    status.filter({ hasText: "Current wording unverified" }),
  ).toHaveCount(1);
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
