// Sample films on the style cards: poster only at rest, the 6 s loop only after a 2 s mouse rest, gone on leave;
// "İzle" opens the whole film (Turkish subtitles when dubbed). Touch has no hover: the button is always there.
import AxeBuilder from "@axe-core/playwright";
import { test, expect, expectOnline } from "./fixtures";

const films = (urls: string[]) => urls.filter(u => /\/[a-z0-9-]+\.mp4(\?|$)/.test(u) && !/\/assets\//.test(u));   // same origin or the R2 bucket

test("hover: nothing loads before the 2 s rest, only the loop after it, and it stops on leave", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "hover needs a mouse");
  const req: string[] = [];
  page.on("request", r => req.push(r.url()));
  await page.goto("/?mock=1#styles");
  await expectOnline(page);
  const card = page.locator('li[data-slug="blueprint"]');
  await card.scrollIntoViewIfNeeded();
  await expect(card.locator("img")).toBeVisible();
  expect(films(req)).toEqual([]);

  await card.hover();
  await page.waitForTimeout(1200);
  expect(films(req), "no film before the dwell").toEqual([]);
  await expect(card.locator("video")).toHaveAttribute("src", /blueprint-loop\.mp4$/, { timeout: 3_000 });
  await expect.poll(() => films(req).length).toBeGreaterThan(0);
  expect(films(req).every(u => u.endsWith("blueprint-loop.mp4")), "only the loop, never the whole film").toBe(true);

  await page.mouse.move(2, 2);
  await expect(card.locator("video")).toHaveCount(0);
  const n = films(req).length;
  await page.waitForTimeout(600);
  expect(films(req).length, "nothing more after leaving").toBe(n);
});

test("scrolling the playing card away stops the loop (no IntersectionObserver needed)", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "hover needs a mouse");
  await page.goto("/?mock=1#styles");
  await expectOnline(page);
  const card = page.locator('li[data-slug="blueprint"]');
  await card.scrollIntoViewIfNeeded();
  await card.hover();
  await expect(card.locator("video")).toHaveCount(1, { timeout: 3_500 });
  await page.mouse.wheel(0, 2000);
  await expect(card.locator("video")).toHaveCount(0);
});

test("İzle opens the whole film with Turkish subtitles; Escape closes it", async ({ page }) => {
  await page.goto("/?mock=1#styles");
  await expectOnline(page);
  const card = page.locator('li[data-slug="blueprint"]');
  await card.scrollIntoViewIfNeeded();
  const play = card.getByRole("button", { name: /^İzle/ });
  if ((page.viewportSize()?.width ?? 0) < 700) await expect(play).toBeVisible();   // touch: always shown
  else await card.hover();
  await play.click();
  const dlg = page.getByRole("dialog", { name: "Örnek film: Blueprint" });
  await expect(dlg.locator("video")).toHaveAttribute("src", /\/blueprint\.mp4$/);
  await expect(dlg.locator('track[srclang="tr"]')).toHaveAttribute("src", /blueprint\.tr\.vtt$/);
  await expect(dlg).toContainText("CC BY 4.0");
  await expect(dlg.getByRole("button", { name: "Tam ekran" })).toBeVisible();
  await page.waitForTimeout(500);   // the window fades in; measure the settled frame
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).include('[role="dialog"]').analyze();
  expect(r.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(" ")).join(" | ")}`)).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(dlg).toHaveCount(0);
});
