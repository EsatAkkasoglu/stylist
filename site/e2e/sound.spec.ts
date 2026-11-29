// Ses: search_sfx returns rows, filters re-run the search, play toggles a sound.
import { test, expect, openView, expectLive, isToolCall } from "./fixtures";

const playButtons = (page: import("@playwright/test").Page) => page.getByRole("button", { name: /^(Çal|Durdur): / });

test("search returns rows and a query narrows them", async ({ page }) => {
  await page.goto("/");
  await expectLive(page);
  const first = page.waitForRequest(isToolCall("search_sfx"));
  await openView(page, /^Ses/);
  expect(JSON.parse((await first).postData() ?? "{}").params.arguments).toEqual({ limit: 12 });
  await expect(playButtons(page)).toHaveCount(12);

  const next = page.waitForRequest(r => isToolCall("search_sfx")(r) && (r.postData() ?? "").includes('"query":"paper"'));
  await page.getByRole("searchbox", { name: "Arama sözcükleri" }).fill("paper");
  await next;
  await expect(page.getByText("Aranıyor…")).toBeHidden();
  const n = await playButtons(page).count();
  expect(n).toBeGreaterThan(0);
  expect(n).toBeLessThanOrEqual(12);
});

test("play toggles a sound without errors", async ({ page }) => {
  await page.goto("/");
  await expectLive(page);
  await openView(page, /^Ses/);
  await expect(playButtons(page).first()).toBeVisible();
  // long sounds only (>= 5 s), so the clip cannot end between the two clicks
  const filtered = page.waitForRequest(r => isToolCall("search_sfx")(r) && (r.postData() ?? "").includes('"min_ms":5000'));
  await page.getByRole("spinbutton", { name: "En kısa süre, milisaniye" }).fill("5000");
  await filtered;
  await expect(page.getByText("Aranıyor…")).toBeHidden();
  const btn = page.getByRole("article").first().getByRole("button").first();   // the row's play / stop button
  const title = (await btn.getAttribute("aria-label"))!.replace(/^Çal: /, "");
  await btn.click();
  await expect(btn).toHaveAttribute("aria-pressed", "true");
  await expect(btn).toHaveAccessibleName(`Durdur: ${title}`);
  await btn.click();
  await expect(btn).toHaveAttribute("aria-pressed", "false");
  await expect(btn).toHaveAccessibleName(`Çal: ${title}`);
  await expect(page.getByRole("alert").filter({ hasText: "Dosya çalınamadı" })).toHaveCount(0);
});
