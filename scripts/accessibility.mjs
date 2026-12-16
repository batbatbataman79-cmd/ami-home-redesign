import { chromium } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
const b = await chromium.launch({ channel: "chrome" });
const c = await b.newContext({ viewport: { width: 390, height: 844 } });
const page = await c.newPage();
const root = (process.env.BASE_URL || "http://127.0.0.1:4176/") + "#/";
await page.goto(root + "product/bergamo");
const seen = new Set();
for (const path of [
  "product/bergamo",
  "catalog/sofas",
  "favorites",
  "compare",
  "cart",
  "checkout",
  "rooms",
  "login",
  "account",
  "",
]) {
  await page.goto(root + path);
  await page.waitForTimeout(380);
  if (path === "product/bergamo") {
    await page.locator(".buyRow .buy").click();
    await page.locator(".buyRow button").last().click();
    await page.locator(".gallery .fav").click();
  }
  if (path === "login") await page.getByText("Войти в демо-кабинет").click();
  await page.waitForTimeout(500);
  await page.locator(".notice>div").waitFor({ state: "hidden" });
  let { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  for (const a of violations) {
    let key = a.id + a.nodes[0].html.slice(0, 40);
    if (!seen.has(key))
      console.log(
        path,
        a.id,
        a.nodes[0].html.slice(0, 50),
        a.nodes[0].failureSummary.slice(0, 180),
      );
    seen.add(key);
  }
}
console.log("unique", seen.size);
if (seen.size) process.exitCode = 1;
await b.close();
