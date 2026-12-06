// Kurgu: build_brief turns a request into a markdown brief; plan_edit turns the default beats into shots.
import { test, expect, openView, expectLive, expectOnline, isToolCall, rail } from "./fixtures";

test("build_brief: a request produces a markdown production brief", async ({ page }) => {
  await page.goto("/");
  await expectLive(page);
  await openView(page, /^Kurgu/);
  await page.getByRole("textbox", { name: /^İstek/ }).fill("Bir çay fincanının fabrikadan masaya yolculuğu");
  const req = page.waitForRequest(isToolCall("build_brief"));
  await page.getByRole("button", { name: "Brif oluştur" }).click();
  expect((await req).postData()).toContain('"style":"blueprint"');
  await expect(page.getByText(/^Üretim brifi ·/)).toBeVisible();
  const body = page.locator(".prose-stylist").first();   // the brief rendered as markdown
  await expect(body.getByRole("heading").first()).toBeVisible();
  expect(await body.getByRole("heading").count()).toBeGreaterThan(2);
  await expect(body).toContainText(/blueprint/i);
});

test("build_brief: empty request is refused with a visible error, no call is made", async ({ page }) => {
  await page.goto("/");
  await expectLive(page);
  await openView(page, /^Kurgu/);
  let calls = 0;
  page.on("request", r => { if (isToolCall("build_brief")(r)) calls++; });
  await page.getByRole("button", { name: "Brif oluştur" }).click();
  await expect(page.getByRole("textbox", { name: /^İstek/ })).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByRole("textbox", { name: /^İstek/ })).toBeFocused();
  expect(calls).toBe(0);
});

test("plan_edit: the default beats produce a shot list", async ({ page }) => {
  await page.goto("/");
  await expectLive(page);
  await openView(page, /^Kurgu/);
  await page.getByRole("radio", { name: /^Kurgu planı/ }).click();
  const req = page.waitForRequest(isToolCall("plan_edit"));
  await page.getByRole("button", { name: "Kurgu planı çıkar" }).click();
  const args = JSON.parse((await req).postData() ?? "{}").params.arguments as { style: string; beats: unknown[] };
  expect(args.style).toBe("blueprint");
  expect(args.beats.length).toBeGreaterThan(0);
  const shots = page.getByRole("list", { name: "Çekimler" }).getByRole("listitem");
  await expect(shots.first()).toBeVisible();
  expect(await shots.count()).toBeGreaterThanOrEqual(args.beats.length);
  await expect(page.getByRole("group", { name: /^Çekim zaman çizelgesi/ }).getByRole("button")).toHaveCount(await shots.count());
});

test("warm deep link #plan/engraving selects the engraving style", async ({ page }) => {
  await page.goto("/");
  await expectLive(page);
  await page.evaluate(() => { location.hash = "plan/engraving"; });
  await expect(rail(page).getByRole("button", { name: /^Kurgu/ })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("button", { name: /Copperplate Engraving/ })).toBeVisible();
});

test("the style picker finds a style by its English name, in any case", async ({ page }) => {
  await page.goto("/?mock=1#plan");
  await expectOnline(page);
  await page.getByRole("button", { name: /Blueprint/ }).first().click();
  const search = page.getByRole("combobox", { name: "Stil ara" });
  await search.fill("INK WASH");   // Turkish lower case alone would turn "Ink" into "ınk"
  await expect(page.getByRole("option", { name: /Chinese Ink Wash/ })).toBeVisible();
  await search.press("Enter");
  await expect(page.getByRole("button", { name: /Chinese Ink Wash/ })).toBeVisible();
});

test("cold deep link #plan/engraving opens Kurgu with the engraving style", async ({ page }) => {
  await page.goto("/#plan/engraving");
  await expectLive(page);
  await expect(rail(page).getByRole("button", { name: /^Kurgu/ })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("button", { name: /Copperplate Engraving/ })).toBeVisible();
});

// One skill today: the field shows it as text (no radio to pick) and the brief routes to it by default.
for (const mode of ["live", "mock"] as const) {
  test(`build_brief routes to the stylist-operator skill (${mode})`, async ({ page }) => {
    await page.goto(mode === "mock" ? "/?mock=1" : "/");
    if (mode === "live") await expectLive(page); else await expectOnline(page);
    await openView(page, /^Kurgu/);
    await page.getByRole("textbox", { name: /^İstek/ }).fill("Bir çay fincanının fabrikadan masaya yolculuğu");
    await expect(page.getByRole("radiogroup", { name: "Skill" })).toHaveCount(0);
    await expect(page.getByText("Operatör (stylist-operator)")).toBeVisible();
    const req = mode === "live" ? page.waitForRequest(isToolCall("build_brief")) : null;
    await page.getByRole("button", { name: "Brif oluştur" }).click();
    if (req) expect((await req).postData()).not.toContain("lemo-opuscar");
    const body = page.locator(".prose-stylist").first();
    await expect(body).toContainText("stylist-operator");
    await expect(body).not.toContainText("TREATMENT.md");
  });
}
