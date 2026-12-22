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
  await page.locator("form select").nth(0).selectOption("25");
  await page.locator("form select").nth(1).selectOption("Perchtoldsdorf");
  await page.locator("form select").nth(2).selectOption("street");
  await page.locator("form button[type=submit]").click();
  await expect(page.locator(".result")).toContainText("Elisabethstraße");
  await page.locator(".ticks button").nth(1).click();
  await expect(page.locator(".empty")).toBeVisible();
  await page.locator(".all-years").click();
  await page.locator(".result").click();
  await expect(page.locator(".notice")).toBeVisible();
  await page.locator(".back").click();
  await page.locator(".filter").click();
  await page.locator("form .text-button").click();
  await page.locator("form button[type=submit]").click();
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
