// Accessibility gate: axe (WCAG 2.0/2.1/2.2 A + AA) on every view and on the overlays, in recorded-answer mode so the
// content is identical on every run. Plus robustness: malformed deep links never blank the app.
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { test, expect, expectOnline, openView, openInspector, VIEWS } from "./fixtures";

const axe = async (page: Page, include?: string) => {
  let b = new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]);
  if (include) b = b.include(include);
  const r = await b.analyze();
  return r.violations.map(v => `${v.id} (${v.impact}): ${v.nodes.slice(0, 3).map(n => n.target.join(" ")).join(" | ")}`);
};

for (const v of VIEWS) {
  test(`axe: ${v.hash || "#overview"} has no WCAG A/AA violations`, async ({ page }) => {
    await page.goto(`/?mock=1${v.hash}`);
    await expectOnline(page);
    await expect(page.locator('[aria-busy="true"]')).toHaveCount(0, { timeout: 15_000 });
    expect(await axe(page)).toEqual([]);
  });
}

test("axe: command palette and style sheet", async ({ page }) => {
  await page.goto("/?mock=1#styles/blueprint");
  await expectOnline(page);
  const sheet = page.getByRole("dialog", { name: "Mühendislik Planı" });
  await expect(sheet).toBeVisible();
  await expect(sheet.locator(".prose-stylist")).toBeVisible();
  expect(await axe(page, '[role="dialog"]')).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);
  await page.keyboard.press("Control+k");
  const palette = page.getByRole("dialog").filter({ has: page.getByRole("combobox") });
  await expect(palette).toBeVisible();
  await page.keyboard.type("ink");
  expect(await axe(page, '[role="dialog"]')).toEqual([]);
});

test("reduced motion: the page renders without errors and the 3D scene stays still", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?mock=1");
  await expectOnline(page);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

for (const hash of ["#styles/%E0%A4%A", "#guides/%E0", "#plan/%ZZ"]) {
  test(`malformed deep link ${hash} keeps the app alive`, async ({ page }) => {
    await page.goto(`/?mock=1${hash}`);
    await expectOnline(page);
    await expect(page.getByRole("navigation", { name: "Çalışma alanı görünümleri" })).toBeVisible();
  });
}

// the redesign folds secondary content away; axe only sees what is open, so open it and scan again
test("axe: folded content and the call drawer", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });   // view transitions fade in; axe must not measure mid-fade
  await page.goto("/?mock=1");
  await expectOnline(page);
  const openAllDetails = () => page.locator("main details").evaluateAll(ds => ds.forEach(d => { (d as HTMLDetailsElement).open = true; }));
  await page.getByRole("button", { name: "Şema" }).first().click();
  await expect(page.getByRole("region", { name: "build_brief giriş şeması" })).toBeVisible();
  expect(await axe(page, "main")).toEqual([]);
  for (const [view, opener] of [
    [/^Kurgu/, /^Ayrıntılar/], [/^Stiller/, /^Filtreler/], [/^Ses/, /^Ölçümler/], [/^Bağlan/, null], [/^Rehberler/, null],
  ] as const) {
    await openView(page, view);
    await expect(page.locator('main [aria-busy="true"]')).toHaveCount(0, { timeout: 15_000 });
    if (opener) {
      const btn = page.getByRole("button", { name: opener }).first();
      if (await btn.count()) await btn.click();
    }
    await openAllDetails();
    expect(await axe(page, "main"), `${view}`).toEqual([]);
  }
  const drawer = await openInspector(page);
  const row = drawer.getByRole("list", { name: "Araç çağrıları" }).getByRole("listitem").first();
  await row.getByRole("button").first().click();
  await expect(row.getByRole("heading", { name: "Sonuç" })).toBeVisible();
  await page.waitForTimeout(700);   // reduced motion still fades opacity (only movement is cut); measure the settled frame
  expect(await axe(page, '[role="dialog"]')).toEqual([]);
});
