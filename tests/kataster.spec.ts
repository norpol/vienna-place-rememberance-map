import { test, expect } from "@playwright/test";
const route = "./geschichten/hinterhainbach-kataster/";
test("atlas links to the comparison from both languages", async ({ page }) => {
  for (const lang of ["de", "en"]) {
    await page.goto("./?lang=" + lang + "&place=anlage-hinter-hainbach", {
      waitUntil: "domcontentloaded",
    });
    const link = page.locator(".detail .cadastral-link");
    await expect(link).toHaveAttribute(
      "href",
      route + (lang === "de" ? "" : "en/"),
    );
    await link.click();
    await expect(page.locator("h1")).toContainText("86");
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
      "href",
      /hinterhainbach-kataster\/(en\/)?$/,
    );
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 820 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
    }
  }
});
test("parcel hypothesis stays separate from the modern outline in both languages", async ({
  page,
}) => {
  for (const suffix of ["", "en/"]) {
    await page.goto(route + suffix);
    await expect(page.locator("#parzelle-900")).toContainText("900/3");
    await expect(
      page.locator("#rekonstruktion svg path[stroke-dasharray]"),
    ).toHaveCount(1);
    await expect(page.locator("#kataster a[href*='/01204/900/']")).toHaveCount(
      3,
    );
    await expect(page.locator("#perimeter")).toHaveCount(1);
    const schema = JSON.parse(
      (await page.locator('script[type="application/ld+json"]').textContent())!,
    );
    expect(schema.datePublished).toBe("2026-12-26");
    expect(schema.dateModified).toBe("2026-12-26");
  }
});

test.describe("Cadastral comparison without scripts", () => {
  test.use({ javaScriptEnabled: false });
  for (const suffix of ["", "en/"]) {
    test(
      "adverts, file links and parcel detail " + (suffix ? "en" : "de"),
      async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 740 });
        await page.goto(route + suffix);
        const map = page.locator("#rekonstruktion");
        await expect(page.locator("#inserate")).toContainText("Hainbach Nr. 6");
        await expect(page.locator("#inserate")).toContainText("Eigentümerin");
        await expect(
          page.locator(
            "a[href$='/anno/otb19331119.jpg'] img[src$='beschluss.webp']",
          ),
        ).toHaveCount(1);
        await expect(map.locator(".linked")).toBeHidden();
        await expect(map.locator("label[for=case-layer]")).toContainText("196");
        for (const date of ["1956", "heute", "1938"]) {
          await map.locator("label[for=survey-" + date + "]").click();
          await expect(map.locator("image.layer-" + date)).toBeVisible();
          await expect(map.locator("image:visible")).toHaveCount(1);
        }
        await map.locator("label[for=case-layer]").click();
        await expect(map.locator(".linked")).toBeVisible();
        await map.locator("label[for=detail-900]").click();
        await expect(map.locator(".overview")).toBeHidden();
        await expect(map.getByText("900/2", { exact: true })).toBeVisible();
        await expect(map.locator(".close-up path")).toHaveCount(7);
        await expect(map.locator(".survey-view")).not.toHaveCSS(
          "transform",
          "none",
        );
        await map.locator("label[for=detail-900]").click();
        await expect(map.locator(".overview")).toBeVisible();
        await expect(map.locator(".linked")).toBeVisible();
      },
    );
  }
});
