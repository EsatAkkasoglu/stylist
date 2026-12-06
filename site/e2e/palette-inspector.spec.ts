// Command palette (Control+K, type, Enter) and the inspector's call log (params, result, "Tekrar çalıştır").
import { test, expect, openView, expectLive, openInspector, isToolCall } from "./fixtures";

test("Control+K opens the palette, typing finds a style, Enter opens it", async ({ page }) => {
  await page.goto("/");
  await expectLive(page);
  await page.keyboard.press("Control+K");
  const palette = page.getByRole("dialog", { name: "Komut paleti" });
  await expect(palette).toBeVisible();
  const input = palette.getByRole("combobox", { name: "Komut ara" });
  await expect(input).toBeFocused();
  await input.fill("copperplate engr");
  await expect(palette.getByRole("option", { selected: true })).toContainText("engraving");
  const req = page.waitForRequest(r => isToolCall("get_style")(r) && (r.postData() ?? "").includes('"style":"engraving"'));
  await input.press("Enter");
  await expect(palette).toBeHidden();
  await req;
  await expect(page.getByRole("dialog", { name: "Copperplate Engraving" })).toBeVisible();
  await expect.poll(() => page.evaluate(() => location.hash)).toBe("#styles/engraving");

  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Copperplate Engraving" })).toBeHidden();
  await page.keyboard.press("Control+K");
  await expect(palette).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(palette).toBeHidden();
});

test("inspector logs calls with params and result; Tekrar çalıştır runs the call again", async ({ page }) => {
  await page.goto("/");
  await expectLive(page);
  await openView(page, /^Kurgu/);
  await page.getByRole("radio", { name: /^Kurgu planı/ }).click();
  await page.getByRole("button", { name: "Kurgu planı çıkar" }).click();
  await expect(page.getByRole("list", { name: "Çekimler" })).toBeVisible();

  const panel = await openInspector(page);
  const log = panel.getByRole("list", { name: "Araç çağrıları" });
  const rows = log.getByRole("listitem").filter({ hasText: "plan_edit" });
  await expect(rows).toHaveCount(1);
  // the run selected its call, so the detail is open
  const row = rows.first();
  await expect(row.getByRole("button", { name: /plan_edit/, expanded: true })).toBeVisible();
  await expect(row.getByRole("heading", { name: "Parametreler" })).toBeVisible();
  await expect(row).toContainText('"blueprint"');
  await expect(row).toContainText("beats");
  await expect(row.getByRole("heading", { name: "Sonuç" })).toBeVisible();
  await expect(row.getByRole("button", { name: "Sonucu kopyala" })).toBeVisible();

  const again = page.waitForRequest(isToolCall("plan_edit"));
  await row.getByRole("button", { name: "Tekrar çalıştır" }).click();
  await again;
  await expect(rows).toHaveCount(2);
  const newest = rows.first();
  await expect(newest.getByRole("button", { name: /plan_edit/, expanded: true })).toBeVisible();
  await expect(newest.getByLabel("başarılı")).toBeVisible();
  await expect(newest.getByRole("button", { name: "Sonucu kopyala" })).toBeVisible();
});
