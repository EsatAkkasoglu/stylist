// Rehberler (get_guide reader + table of contents), Kit (get_kit tree + source), Bağlan (live connection test).
import { test, expect, openView, expectLive, isToolCall, rail } from "./fixtures";
import type { Page } from "@playwright/test";

/** the guide's table of contents: side nav on wide containers, a <details> above the text on narrow ones */
async function guideToc(page: Page) {
  const side = page.getByRole("navigation", { name: "Bu rehberde" });
  const details = page.locator("details", { hasText: /^Bu rehberde ·/ });
  await expect(side.or(details).first()).toBeVisible();
  if (await side.isVisible()) return side;
  await details.locator("summary").click();
  return details;
}

test("guides: a guide renders with a table of contents that jumps to its sections", async ({ page }) => {
  await page.goto("/");
  await expectLive(page);
  const req = page.waitForRequest(r => isToolCall("get_guide")(r) && (r.postData() ?? "").includes('"topic":"creative"'));
  await openView(page, /^Rehberler/);
  await req;
  await expect(page.locator("#guide-title")).toHaveText("Yaratıcı çıta");
  const toc = await guideToc(page);
  const links = toc.getByRole("link");
  expect(await links.count()).toBeGreaterThan(1);
  const second = links.nth(1);
  const target = (await second.getAttribute("href"))!;   // "#guides/creative/<id>"
  await second.click();
  await expect.poll(() => page.evaluate(() => location.hash)).toBe(target);
  await expect(page.locator(`[id="${target.split("/").pop()}"]`)).toBeFocused();

  // another topic from the topic list
  await page.getByRole("navigation", { name: "Rehber konuları" }).getByRole("button", { name: /Ses$/ }).click();
  await expect(page.locator("#guide-title")).toHaveText("Ses");
  await expect.poll(() => page.evaluate(() => location.hash)).toBe("#guides/sound");
});

test("guides: warm deep link #guides/sound opens the sound guide", async ({ page }) => {
  await page.goto("/");
  await expectLive(page);
  const req = page.waitForRequest(r => isToolCall("get_guide")(r) && (r.postData() ?? "").includes('"topic":"sound"'));
  await page.evaluate(() => { location.hash = "guides/sound"; });
  await expect(rail(page).getByRole("button", { name: /^Rehberler/ })).toHaveAttribute("aria-current", "page");
  await expect(page.locator("#guide-title")).toHaveText("Ses");
  await req;
  await expect(page.getByText(/dk okuma$/)).toBeVisible();   // the reader shows the fetched guide, not only the static title
});

test("guides: cold deep link #guides/sound opens the sound guide", async ({ page }) => {
  await page.goto("/#guides/sound");
  await expectLive(page);
  await expect(rail(page).getByRole("button", { name: /^Rehberler/ })).toHaveAttribute("aria-current", "page");
  await expect(page.locator("#guide-title")).toHaveText("Ses");
  await expect(page.getByText(/dk okuma$/)).toBeVisible();
});

test("kit: lists files and opens the audio/mix_pro.py source", async ({ page }) => {
  await page.goto("/");
  await expectLive(page);
  const firstLoad = page.waitForRequest(r => isToolCall("get_kit")(r) && (r.postData() ?? "").includes('"file":"audio/mix_pro.py"'));
  await openView(page, /^Kit/);
  await firstLoad;   // the default file is read through get_kit; reads are cached, so re-opening it below makes no new call
  const tree = page.getByRole("tree", { name: "Kit dosyaları" });
  const items = tree.getByRole("treeitem");
  await expect(items.first()).toBeVisible();
  expect(await items.count()).toBeGreaterThan(5);
  const title = page.locator("#kit-file-title");
  await expect(title).toHaveText("audio/mix_pro.py");   // default file

  // open some other file first, so clicking mix_pro.py really switches the viewer back
  const other = items.filter({ hasNotText: "mix_pro.py" }).and(page.locator("[aria-selected]")).first();
  await other.click();
  await expect(title).not.toHaveText("audio/mix_pro.py");
  await expect(page.getByRole("region", { name: /kaynak kodu$/ })).toBeVisible();

  await items.filter({ hasText: "mix_pro.py" }).first().click();
  await expect(title).toHaveText("audio/mix_pro.py");
  const code = page.getByRole("region", { name: "audio/mix_pro.py kaynak kodu" });
  await expect(code).toBeVisible();
  await expect(code).toContainText("def ");
  await expect(code).toContainText("import");
});

test("connect: the live connection test passes all three steps", async ({ page }) => {
  await page.goto("/");
  await expectLive(page);
  await openView(page, /^Bağlan/);
  const section = page.getByRole("region", { name: "Bağlantıyı test et" });
  await section.getByRole("button", { name: "Testi başlat" }).click();
  await expect(section.getByRole("button", { name: "Yeniden test et" })).toBeEnabled();
  await expect(section.getByText("başarılı", { exact: true })).toHaveCount(3);
  await expect(section.getByText("başarısız", { exact: true })).toHaveCount(0);
  await expect(section).toContainText("stylist-router");
  await expect(section).toContainText(/7 araç: /);
});
