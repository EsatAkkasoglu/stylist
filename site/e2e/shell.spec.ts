// Boot against the live router, rail / tab bar navigation to every view, no horizontal page scroll anywhere.
import { test, expect, VIEWS, rail, openView, expectLive, expectOnline, expectNoHorizontalScroll, ALL_STYLES } from "./fixtures";

test("boots online against the live router: stylist-router, 7 tools", async ({ page }) => {
  await page.goto("/");
  await expectLive(page);
  await openView(page, /^Bağlan/);   // server facts live once, in the Bağlan view; the status bar stays quiet
  const caps = page.locator('dl[aria-label="Sunucu yetenekleri"]');
  await expect(caps).toContainText("stylist-router");
  await expect(caps.locator("div", { has: page.getByText("Araç", { exact: true }) }).locator("dd")).toHaveText("7");
  await expect(caps).toContainText("canlı /mcp");
});

test("overview lists the 7 tool cards from tools/list", async ({ page }) => {
  await page.goto("/");
  await expectLive(page);
  await expect(page.getByRole("button", { name: /^Dene: .+ görünümünde$/ })).toHaveCount(7);
  for (const tool of ["build_brief", "list_styles", "get_style", "plan_edit", "get_guide", "search_sfx", "get_kit"])
    await expect(page.getByRole("button", { name: new RegExp(`^Dene: ${tool},`) })).toBeVisible();
});

test("every view is reachable from the rail / tab bar, updates the hash and never scrolls sideways", async ({ page }) => {
  await page.goto("/");
  await expectLive(page);
  await expect(rail(page).getByRole("list").getByRole("button")).toHaveCount(VIEWS.length);
  // each view's own first content, so the overflow check runs on a loaded view
  const ready: Record<string, () => Promise<void>> = {
    "": () => expect(page.getByRole("button", { name: /^Dene: .+ görünümünde$/ })).toHaveCount(7),
    "#styles": () => expect(page.locator('[role=search] p[aria-live="polite"]')).toHaveText(ALL_STYLES),
    "#plan": () => expect(page.getByRole("button", { name: "Brif oluştur" })).toBeEnabled(),
    "#sound": () => expect(page.getByRole("button", { name: /^(Çal|Durdur): / }).first()).toBeVisible(),
    "#guides": () => expect(page.locator("#guide-title")).toHaveText("Yaratıcı çıta"),
    "#kit": () => expect(page.getByRole("region", { name: "audio/mix_pro.py kaynak kodu" })).toBeVisible(),
    "#connect": () => expect(page.getByRole("heading", { name: "Bağlantıyı test et" })).toBeVisible(),
  };
  for (const v of [...VIEWS.slice(1), VIEWS[0]]) {
    await openView(page, v.name);
    await ready[v.hash]!();
    await expect.poll(() => page.evaluate(() => location.hash)).toBe(v.hash);
    await expectNoHorizontalScroll(page);
  }
});

test("browser back returns to the previous view", async ({ page }) => {
  await page.goto("/");
  await expectLive(page);
  await openView(page, /^Stiller/);
  await openView(page, /^Kit/);
  await page.goBack();
  await expect(rail(page).getByRole("button", { name: /^Stiller/ })).toHaveAttribute("aria-current", "page");
});

// the hero exists only on the overview: leaving it from inside the page must land on the new view's heading
test("leaving the overview from the rail and from the hero lands on the view heading", async ({ page }) => {
  await page.goto("/?mock=1");
  await expectOnline(page);
  await openView(page, /^Stiller/);
  const h2 = page.locator("#workspace h2").first();
  await expect(h2).toBeInViewport();
  await openView(page, /^Genel bakış/);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByRole("button", { name: "Claude'a bağla" }).click();
  await expect(page).toHaveURL(/#connect$/);
  await expect(page.locator("#workspace h2").first()).toBeInViewport();
});
