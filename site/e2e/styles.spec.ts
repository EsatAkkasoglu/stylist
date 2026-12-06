// Styles: the style catalog, search, the get_style sheet (open, STYLE.md, Escape) and deep links.
import { test, expect, openView, expectLive, isToolCall, rail, ALL_STYLES, STYLE_COUNT } from "./fixtures";

const count = (page: import("@playwright/test").Page) => page.locator('[role=search] p[aria-live="polite"]');
const cards = (page: import("@playwright/test").Page) => page.locator('#workspace button[aria-haspopup="dialog"]');

test("catalog shows every style and search narrows them", async ({ page }) => {
  await page.goto("/");
  await expectLive(page);
  await openView(page, /^Stiller/);
  expect(STYLE_COUNT).toBe(135);
  await expect(count(page)).toHaveText(ALL_STYLES);
  await expect(cards(page)).toHaveCount(STYLE_COUNT);

  await page.getByRole("searchbox", { name: "Stil ara" }).fill("engraving");
  await expect(count(page)).not.toHaveText(ALL_STYLES);
  const n = await cards(page).count();
  expect(n).toBeGreaterThan(0);
  expect(n).toBeLessThan(STYLE_COUNT);
  await expect(count(page)).toHaveText(`${n} / ${STYLE_COUNT} stil`);
  await expect(cards(page).filter({ hasText: "Copperplate Engraving" })).toHaveCount(1);

  // categories are English in the data and Turkish on the chips
  await page.getByRole("searchbox", { name: "Stil ara" }).fill("");
  await page.getByRole("group", { name: "Kategori" }).getByRole("button", { name: /^Veri ve Haritalar/ }).click();
  await expect(page.locator('li[data-slug="transit-map"]')).toContainText("Veri ve Haritalar");
  await expect(count(page)).not.toHaveText(ALL_STYLES);
  await page.getByRole("group", { name: "Kategori" }).getByRole("button", { name: /^Tümü/ }).click();

  await page.getByRole("searchbox", { name: "Stil ara" }).fill("zzzz-yok");
  await expect(page.getByText("Bu filtrelerle stil yok")).toBeVisible();
  await page.getByRole("button", { name: "Filtreleri temizle" }).click();
  await expect(count(page)).toHaveText(ALL_STYLES);
});

test("a card opens the get_style sheet with STYLE.md; Escape closes it", async ({ page }) => {
  await page.goto("/");
  await expectLive(page);
  await openView(page, /^Stiller/);
  await page.getByRole("searchbox", { name: "Stil ara" }).fill("blueprint");
  const card = cards(page).filter({ hasText: /^Blueprint$/ });
  const req = page.waitForRequest(r => isToolCall("get_style")(r) && (r.postData() ?? "").includes('"style":"blueprint"'));
  await card.click();
  await req;
  const sheet = page.getByRole("dialog", { name: "Blueprint" });
  await expect(sheet).toBeVisible();
  await expect(sheet).toContainText("Çizgi Diyagramlar");
  await expect(sheet).toContainText("anlatımlı");
  await expect(sheet.getByRole("heading", { name: "Örnek film" })).toBeVisible();
  await expect(sheet).toContainText("Revision Four");
  await expect(sheet.getByText("Üretim katmanı")).toBeVisible();
  await expect(sheet.getByRole("heading", { name: "STYLE.md" })).toBeVisible();
  await expect(sheet.locator(".prose-stylist").getByRole("heading", { name: "Blueprint", exact: true })).toBeVisible();
  await expect(sheet.locator(".prose-stylist").getByRole("heading", { name: /^6. Camera/ })).toBeAttached();
  await expect.poll(() => page.evaluate(() => location.hash)).toBe("#styles/blueprint");

  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  await expect.poll(() => page.evaluate(() => location.hash)).toBe("#styles");
  await expect(card).toBeFocused();
});

test("warm deep link: setting #styles/blueprint after load opens the sheet", async ({ page }) => {
  await page.goto("/");
  await expectLive(page);
  await page.evaluate(() => { location.hash = "styles/blueprint"; });
  const sheet = page.getByRole("dialog", { name: "Blueprint" });
  await expect(sheet).toBeVisible();
  await expect(sheet.locator(".prose-stylist").getByRole("heading", { name: "Blueprint", exact: true })).toBeVisible();
  await expect(rail(page).getByRole("button", { name: /^Stiller/ })).toHaveAttribute("aria-current", "page");
});

test("cold deep link #styles/blueprint opens Styles with the blueprint sheet", async ({ page }) => {
  await page.goto("/#styles/blueprint");
  await expectLive(page);
  await expect(rail(page).getByRole("button", { name: /^Stiller/ })).toHaveAttribute("aria-current", "page");
  const sheet = page.getByRole("dialog", { name: "Blueprint" });
  await expect(sheet).toBeVisible();
  await expect(sheet.locator(".prose-stylist").getByRole("heading", { name: "Blueprint", exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => location.hash)).toBe("#styles/blueprint");
});
