// Shared e2e fixture: every test fails if the page logged a console error or threw, unless the test allows that
// message (only the /mcp failure tests do). Plus small helpers that read the UI the way a user does.
import { readFileSync } from "node:fs";
import { test as base, expect, type Page } from "@playwright/test";

type Fixtures = { allowConsole: RegExp | null; consoleGuard: void };

export const test = base.extend<Fixtures>({
  allowConsole: [null, { option: true }],
  consoleGuard: [async ({ page, allowConsole }, use) => {
    const errors: string[] = [];
    page.on("console", m => { if (m.type() === "error" && !allowConsole?.test(m.text())) errors.push(`console: ${m.text()}`); });
    page.on("pageerror", e => errors.push(`pageerror: ${e.message}`));
    await use();
    expect(errors, "console errors / page errors during the test").toEqual([]);
  }, { auto: true }],
});
export { expect };

export const VIEWS = [
  { name: /^Genel bakış/, hash: "" },
  { name: /^Stiller/, hash: "#styles" },
  { name: /^Kurgu/, hash: "#plan" },
  { name: /^Ses/, hash: "#sound" },
  { name: /^Rehberler/, hash: "#guides" },
  { name: /^Kit/, hash: "#kit" },
  { name: /^Bağlan/, hash: "#connect" },
] as const;

/** the catalogue size, from the recorded list_styles answer (re-recorded by scripts/snapshot.mjs with the server) */
const recorded = JSON.parse(readFileSync(new URL("../src/mcp/fixtures.json", import.meta.url), "utf8")) as { calls: { name: string; args: object; result: { content: { text: string }[] } }[] };
export const STYLE_COUNT: number = JSON.parse(recorded.calls.find(c => c.name === "list_styles" && !Object.keys(c.args).length)!.result.content[0]!.text).length;
/** the catalogue toolbar's live count with nothing filtered */
export const ALL_STYLES = `${STYLE_COUNT} / ${STYLE_COUNT} stil`;

export const rail = (page: Page) => page.getByRole("navigation", { name: "Çalışma alanı görünümleri" });

/** open a view from the rail (desktop) / tab bar (mobile) and wait until it is the current page */
export async function openView(page: Page, name: RegExp) {
  const btn = rail(page).getByRole("button", { name });
  await btn.click();
  await expect(btn).toHaveAttribute("aria-current", "page");
}

/** the status bar's live region says "MCP bağlı". 30 s: on a just-started preview server the first /mcp answer
 *  waits for the router module's cold import (measured 15.6 s on a loaded machine; the app's own timeout is 20 s). */
export async function expectOnline(page: Page) {
  await expect(page.getByRole("status").filter({ hasText: /^MCP / })).toHaveText("MCP bağlı", { timeout: 30_000 });
}

/** online against the real router: no silent fallback to recorded answers */
export async function expectLive(page: Page) {
  await expectOnline(page);
  await expect(page.getByTitle(/Canlı sunucuya ulaşılamadı/)).toHaveCount(0);
  await expect(page.getByRole("alert").filter({ hasText: "Canlı sunucuya ulaşılamadı" })).toHaveCount(0);
}

/** the call log is a drawer at every width (sheet on phones); the status bar button opens it. Returns the dialog. */
export async function openInspector(page: Page) {
  const sheet = page.getByRole("dialog", { name: "Araç çağrıları" });
  if (await sheet.isVisible()) return sheet;
  await page.getByRole("button", { name: /^Araç çağrılarını aç( \(\d+\+?\))?$/ }).click();
  await expect(sheet).toBeVisible();
  return sheet;
}

/** body of a tools/call request, for waitForRequest predicates */
export const isToolCall = (tool: string) => (req: { method(): string; url(): string; postData(): string | null }) =>
  req.method() === "POST" && req.url().endsWith("/mcp") && (req.postData() ?? "").includes(`"name":"${tool}"`);

export async function expectNoHorizontalScroll(page: Page) {
  const { sw, cw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  expect(sw, `page scrollWidth ${sw} > clientWidth ${cw}`).toBeLessThanOrEqual(cw);
}
