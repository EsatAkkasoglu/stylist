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
  await expect(page.getByRole("button", { name: /Bakır Gravür/ })).toBeVisible();
});

test("cold deep link #plan/engraving opens Kurgu with the engraving style", async ({ page }) => {
  await page.goto("/#plan/engraving");
  await expectLive(page);
  await expect(rail(page).getByRole("button", { name: /^Kurgu/ })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("button", { name: /Bakır Gravür/ })).toBeVisible();
});

// the user's complaint: the Skill field had one option. Both skills are choosable and the brief follows the choice.
for (const mode of ["live", "mock"] as const) {
  test(`build_brief with the operator skill routes to stylist-operator (${mode})`, async ({ page }) => {
    await page.goto(mode === "mock" ? "/?mock=1" : "/");
    if (mode === "live") await expectLive(page); else await expectOnline(page);
    await openView(page, /^Kurgu/);
    await page.getByRole("textbox", { name: /^İstek/ }).fill("Bir çay fincanının fabrikadan masaya yolculuğu");
    const skills = page.getByRole("radiogroup", { name: "Skill" });
    await expect(skills.getByRole("radio")).toHaveCount(2);
    await skills.getByRole("radio", { name: /^Operatör/ }).check();
    const req = mode === "live" ? page.waitForRequest(isToolCall("build_brief")) : null;
    await page.getByRole("button", { name: "Brif oluştur" }).click();
    if (req) expect((await req).postData()).toContain('"skill":"stylist-operator"');
    const body = page.locator(".prose-stylist").first();
    await expect(body).toContainText("stylist-operator");
    await expect(body).not.toContainText("TREATMENT.md");
  });
}
