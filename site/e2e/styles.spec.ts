// Styles: the 100-style catalog, search, the get_style sheet (open, STYLE.md, Escape) and deep links.
import { test, expect, openView, expectLive, isToolCall, rail } from "./fixtures";

const count = (page: import("@playwright/test").Page) => page.locator('[role=search] p[aria-live="polite"]');
const cards = (page: import("@playwright/test").Page) => page.locator('#workspace button[aria-haspopup="dialog"]');

test("catalog shows 100 styles and search narrows them", async ({ page }) => {
  await page.goto("/");
  await expectLive(page);
  await openView(page, /^Stiller/);
  await expect(count(page)).toHaveText("100 / 100 stil");
  await expect(cards(page)).toHaveCount(100);

  await page.getByRole("searchbox", { name: "Stil ara" }).fill("gravür");
  await expect(count(page)).not.toHaveText("100 / 100 stil");
  const n = await cards(page).count();
  expect(n).toBeGreaterThan(0);
  expect(n).toBeLessThan(100);
  await expect(count(page)).toHaveText(`${n} / 100 stil`);
  await expect(cards(page).filter({ hasText: "Bakır Gravür" })).toHaveCount(1);

  await page.getByRole("searchbox", { name: "Stil ara" }).fill("zzzz-yok");
  await expect(page.getByText("Bu filtrelerle stil yok")).toBeVisible();
  await page.getByRole("button", { name: "Filtreleri temizle" }).click();
  await expect(count(page)).toHaveText("100 / 100 stil");
});

test("a card opens the get_style sheet with STYLE.md; Escape closes it", async ({ page }) => {
  await page.goto("/");
  await expectLive(page);
  await openView(page, /^Stiller/);
  await page.getByRole("searchbox", { name: "Stil ara" }).fill("blueprint");
  const card = cards(page).filter({ hasText: "Mühendislik Planı" });
  const req = page.waitForRequest(r => isToolCall("get_style")(r) && (r.postData() ?? "").includes('"style":"blueprint"'));
  await card.click();
  await req;
  const sheet = page.getByRole("dialog", { name: "Mühendislik Planı" });
  await expect(sheet).toBeVisible();
  await expect(sheet.getByRole("heading", { name: "STYLE.md" })).toBeVisible();
  await expect(sheet.locator(".prose-stylist").getByRole("heading", { name: "Blueprint — Style Prompt" })).toBeVisible();
  await expect(sheet.locator(".prose-stylist").getByRole("heading", { name: /Camera grammar/ })).toBeAttached();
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
  const sheet = page.getByRole("dialog", { name: "Mühendislik Planı" });
  await expect(sheet).toBeVisible();
  await expect(sheet.locator(".prose-stylist").getByRole("heading", { name: "Blueprint — Style Prompt" })).toBeVisible();
  await expect(rail(page).getByRole("button", { name: /^Stiller/ })).toHaveAttribute("aria-current", "page");
});

test("cold deep link #styles/blueprint opens Styles with the blueprint sheet", async ({ page }) => {
  await page.goto("/#styles/blueprint");
  await expectLive(page);
  await expect(rail(page).getByRole("button", { name: /^Stiller/ })).toHaveAttribute("aria-current", "page");
  const sheet = page.getByRole("dialog", { name: "Mühendislik Planı" });
  await expect(sheet).toBeVisible();
  await expect(sheet.locator(".prose-stylist").getByRole("heading", { name: "Blueprint — Style Prompt" })).toBeVisible();
  await expect.poll(() => page.evaluate(() => location.hash)).toBe("#styles/blueprint");
});
