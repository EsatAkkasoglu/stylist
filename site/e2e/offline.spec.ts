// Recorded answers: ?mock=1 works with /mcp unreachable; a live failure falls back to them and says so.
import { test, expect, openView, expectOnline, expectLive } from "./fixtures";

test("?mock=1 works offline: no /mcp request, data still shows", async ({ page }) => {
  let hits = 0;
  await page.route("**/mcp", r => { hits++; return r.abort(); });
  await page.goto("/?mock=1");
  await expectOnline(page);
  await expect(page.getByRole("button", { name: /^Dene: .+ görünümünde$/ })).toHaveCount(7);
  await openView(page, /^Bağlan/);   // the server facts live in the Bağlan view
  await expect(page.locator('dl[aria-label="Sunucu yetenekleri"]')).toContainText("stylist-router");
  await expect(page.locator('dl[aria-label="Sunucu yetenekleri"]')).toContainText("kayıtlı yanıtlar");
  await openView(page, /^Stiller/);
  await expect(page.locator('[role=search] p[aria-live="polite"]')).toHaveText("100 / 100 stil");
  await openView(page, /^Ses/);
  await expect(page.getByRole("button", { name: /^(Çal|Durdur): / }).first()).toBeVisible();
  await openView(page, /^Kit/);
  await expect(page.getByRole("region", { name: "audio/mix_pro.py kaynak kodu" })).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);
  expect(hits).toBe(0);
});

test.describe("live failure falls back to recorded answers and shows the banner", () => {
  // the failed /mcp request itself is logged by the browser; nothing else may be
  test.use({ allowConsole: /^Failed to load resource: (the server responded with a status of 500|net::ERR_FAILED)/ });

  for (const kind of ["500", "abort"] as const) {
    test(`router ${kind === "500" ? "answers HTTP 500" : "is unreachable"}`, async ({ page }) => {
      await page.route("**/mcp", r => (kind === "500" ? r.fulfill({ status: 500, body: "" }) : r.abort()));
      await page.goto("/");
      const banner = page.getByRole("alert").filter({ hasText: "Canlı sunucuya ulaşılamadı" });
      await expect(banner).toBeVisible();
      await expect(banner).toContainText(kind === "500" ? "HTTP 500" : "Sunucuya ulaşılamadı");
      await expectOnline(page);   // online on recorded answers
      await openView(page, /^Bağlan/);
      await expect(page.locator('dl[aria-label="Sunucu yetenekleri"]')).toContainText("kayıtlı yanıtlar");
      await openView(page, /^Stiller/);
      await expect(page.locator('[role=search] p[aria-live="polite"]')).toHaveText("100 / 100 stil");

      // the router comes back: "Tekrar dene" reconnects live and the banner goes away
      await page.unroute("**/mcp");
      const relist = page.waitForResponse(r => r.url().endsWith("/mcp") && (r.request().postData() ?? "").includes('"name":"list_styles"'));
      await banner.getByRole("button", { name: "Tekrar dene" }).click();
      await expect(banner).toBeHidden();
      await expectLive(page);
      expect((await relist).ok()).toBe(true);   // the open view re-reads its data from the live router
      await expect(page.locator('[role=search] p[aria-live="polite"]')).toHaveText("100 / 100 stil");
    });
  }
});
