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
  await page.locator(".empty button").click();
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
