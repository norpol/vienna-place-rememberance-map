import { test, expect } from "@playwright/test";
const route = "./geschichten/hinterhainbach/";
const site = "https://norpol.github.io/vienna-place-rememberance-map/";
const issues = "https://github.com/norpol/vienna-place-rememberance-map/issues";

test("the atlas finds the story by family name and links to the outlined settlement", async ({
  page,
}) => {
  await page.goto("./?lang=de", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".featured-story")).toHaveAttribute("href", route);
  await page.locator(".search-field input").fill("Gutmann");
  await page.locator('[data-id="anlage-hinter-hainbach"]').click();
  await expect(page.locator(".detail h2")).toHaveText("Hinterhainbach");
  await expect(page.locator(".trace-target.selected")).toBeInViewport();
  await expect(page.locator(".detail .editorial-note a")).toHaveAttribute(
    "href",
    issues,
  );
  await page.locator(".detail .story-link").click();
  await expect(page.locator("h1")).toHaveText(
    "Hinterhainbach und die Familie Guttmann",
  );
  await expect(page.locator("#kinder")).toContainText("Leon");
  await expect(page.locator("#spuren")).toContainText("Bezirksmuseum Penzing");
  await expect(page.locator(".notice")).toContainText("Fehler");
  await expect(page.locator(".notice a")).toHaveAttribute("href", issues);
  await page.locator("nav a[hreflang=en]").click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.locator(".atlas").click();
  await expect(page.locator(".detail h2")).toHaveText("Hinterhainbach");
  await expect(page.locator(".detail .story-link")).toHaveAttribute(
    "href",
    route + "en/",
  );
});

test("static pages have canonical URLs, language pairs, structured data and a sitemap", async ({
  request,
}) => {
  const sitemap = await (await request.get("./sitemap.xml")).text();
  const start = await (await request.get("./")).text();
  for (const [lang, rel] of [
    ["de", route],
    ["en", route + "en/"],
  ]) {
    const url = new URL(rel, site).href;
    const page = await request.get(rel);
    expect(page.ok()).toBeTruthy();
    const html = await page.text();
    expect(html).toContain('rel="canonical" href="' + url + '"');
    expect(html).toContain('hreflang="de"');
    expect(html).toContain('hreflang="en"');
    expect(html).toContain("Regine Perlmutter");
    expect(html).not.toContain("@" + "{t(");
    const schema = JSON.parse(
      html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)![1],
    );
    expect(schema).toMatchObject({
      "@type": "Article",
      inLanguage: lang,
      mainEntityOfPage: url,
    });
    expect(schema.citation.length).toBeGreaterThan(30);
    expect(sitemap).toContain("<loc>" + url + "</loc>");
    expect(start).toContain(rel);
  }
});

test.describe("Reading without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  for (const [lang, rel] of [
    ["de", route],
    ["en", route + "en/"],
  ]) {
    test(
      lang + " has a usable map and readable sources on a narrow phone",
      async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 710 });
        await page.goto(rel);
        await expect(page.locator(".kicker")).toContainText("Penzing");
        await expect(page.locator(".local-map path#perimeter")).toHaveAttribute(
          "d",
          /^M.+Z$/,
        );
        await expect(page.locator(".air")).toHaveCSS("opacity", "0");
        await page.locator("label[for=then]").click();
        await expect(page.locator(".air")).toHaveCSS("opacity", "1");
        await page.locator("label[for=today]").click();
        await expect(page.locator(".air")).toHaveCSS("opacity", "0");
        await expect(page.locator("#iro a")).toHaveCount(9);
        for (const width of [320, 390, 768, 1024, 1440]) {
          await page.setViewportSize({ width, height: 800 });
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth),
          ).toBe(width);
        }
        await expect(page.locator(".local-map")).toBeVisible();
        expect(
          (await page.locator(".local-map").boundingBox())!.width,
        ).toBeLessThan(450);
      },
    );
  }
});
